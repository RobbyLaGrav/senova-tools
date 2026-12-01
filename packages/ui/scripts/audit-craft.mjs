// SPDX-License-Identifier: MIT
// Copyright (c) 2026 Senova Systems LLC and contributors
//
// Checks the Senova craft rules (docs/design/craft-rules.md) on every component example, every block and the docs
// site's pages, in light, dark, phone (touch), reduced-motion and keyboard runs. Prints a table of rules with the
// number of pages that break each one, and writes every finding to OUT (default craft.json).
//   BASE=http://127.0.0.1:5173 node scripts/audit-craft.mjs [slug ...]
//   KINDS=components,blocks,site  RULES=concentric,contrast  CONC=6  OUT=craft.json  CONCENTRIC=tight|strict
import { createRequire } from "node:module"
import { readdirSync, readFileSync, writeFileSync } from "node:fs"
import { join } from "node:path"
import { inspectCraft } from "./inspect-craft.mjs"
const { chromium } = createRequire(import.meta.url)("playwright")
const root = new URL("..", import.meta.url).pathname
const BASE = process.env.BASE ?? "http://127.0.0.1:5173"
const KINDS = (process.env.KINDS ?? "components,blocks,site").split(",")
const ONLY = process.env.RULES ? process.env.RULES.split(",") : null
const OUT = process.env.OUT ?? "craft.json"
const list = (d) => readdirSync(join(root, "src", d)).filter((f) => f.endsWith(".tsx")).map((f) => f.slice(0, -4))
const args = process.argv.slice(2)
const DOCS = ["introduction", "installation", "organisation", "theming", "dark-mode", "accessibility", "registry", "contributing"]

const pages = []
if (KINDS.includes("components")) for (const s of list("examples")) if (!args.length || args.includes(s)) pages.push({ key: `components/${s}`, url: `/view/components/${s}`, view: true })
if (KINDS.includes("blocks")) for (const s of list("blocks")) if (!args.length || args.includes(s)) pages.push({ key: `blocks/${s}`, url: `/view/blocks/${s}`, view: true })
if (KINDS.includes("site") && !args.length) for (const r of ["/", "/components", "/blocks", "/templates", "/themes", "/icons", "/agents", ...DOCS.map((d) => `/docs/${d}`), "/components/button", "/components/data-grid", "/blocks/crm-daylight-inbox", "/templates/template-daylight-crm"]) pages.push({ key: `site${r}`, url: r, view: false })

// Which rules each run measures.
const RUNS = {
  light: { ctx: { viewport: { width: 1280, height: 800 }, colorScheme: "light" }, mode: "light", rules: ["concentric", "tabular", "targets", "hover", "touch-action", "tap-flash", "overscroll", "gutter", "wrap", "measure", "truncation", "alt", "names", "contrast", "accent", "keyboard", "anchors", "grid", "tracking"] },
  dark: { ctx: { viewport: { width: 1280, height: 800 }, colorScheme: "dark" }, mode: "dark", rules: ["contrast", "elevation"] },
  phone: { ctx: { viewport: { width: 390, height: 844 }, hasTouch: true, isMobile: true, colorScheme: "light" }, mode: "phone", rules: ["field-size", "targets"] },
  reduced: { ctx: { viewport: { width: 1280, height: 800 }, reducedMotion: "reduce" }, mode: "reduced", rules: ["motion"] },
}
const pick = (rules) => (ONLY ? rules.filter((r) => ONLY.includes(r)) : rules)

const results = {} // rule -> key -> findings
const note = (rule, key, items) => { if (items?.length) ((results[rule] ??= {})[key] = items) }

async function focusCheck(page) {
  // Tab through the page; each stop must look different focused than blurred (on itself, its parent or a neighbour).
  const missing = []
  await page.evaluate(() => document.activeElement?.blur?.())
  for (let k = 0; k < 24; k++) {
    await page.keyboard.press("Tab")
    const r = await page.evaluate(async () => {
      const el = document.activeElement
      const host = document.querySelector("#view-root") ?? document.querySelector("#root")
      if (!el || el === document.body || !host?.contains(el)) return { done: true }
      if (window.__seen?.has(el)) return { done: true }
      ;(window.__seen ??= new Set()).add(el)
      const nodes = [el, el.parentElement, el.parentElement?.parentElement, el.nextElementSibling, el.previousElementSibling, ...el.children].filter(Boolean).slice(0, 9)
      const snap = () => nodes.map((n) => { const s = getComputedStyle(n); return [s.outlineStyle, s.outlineWidth, s.outlineColor, s.boxShadow, s.borderTopColor, s.backgroundColor, s.color, s.textDecorationLine].join("|") })
      const a = snap()
      el.blur()
      // React Aria moves its data-focus-visible attributes on the next render
      await new Promise((r) => requestAnimationFrame(() => requestAnimationFrame(r)))
      const b = snap()
      const changed = a.some((v, i) => v !== b[i])
      const d = `${el.tagName.toLowerCase()}${el.getAttribute("role") ? `[role=${el.getAttribute("role")}]` : ""} "${(el.getAttribute("aria-label") || el.textContent || "").trim().slice(0, 30)}"`
      return { changed, d }
    })
    if (r.done) break
    if (!r.changed) missing.push(r.d)
  }
  return missing
}

async function pressCheck(page) {
  // Force :active on buttons (transitions off) and look for any visible change.
  await page.addStyleTag({ content: "*,*::before,*::after{transition:none!important}" })
  const client = await page.context().newCDPSession(page)
  await client.send("DOM.enable"); await client.send("CSS.enable")
  const { root: doc } = await client.send("DOM.getDocument", { depth: -1 })
  const { nodeIds } = await client.send("DOM.querySelectorAll", { nodeId: doc.nodeId, selector: "#view-root button:not([disabled]), #view-root [role=button]:not([aria-disabled=true])" })
  const fn = `function(){const r=this.getBoundingClientRect();if(r.width<4||r.height<4)return null;const s=getComputedStyle(this);return [s.transform,s.scale,s.translate,s.backgroundColor,s.boxShadow,s.filter,s.opacity,s.color,s.borderTopColor].join('|')+'@@'+this.tagName.toLowerCase()+' "'+((this.getAttribute('aria-label')||this.textContent||'').trim().slice(0,30))+'"'}`
  const missing = []
  for (const nodeId of nodeIds.slice(0, 10)) {
    try {
      const { object } = await client.send("DOM.resolveNode", { nodeId })
      const before = (await client.send("Runtime.callFunctionOn", { objectId: object.objectId, functionDeclaration: fn, returnByValue: true })).result.value
      if (!before) continue
      await client.send("CSS.forcePseudoState", { nodeId, forcedPseudoClasses: ["active", "hover"] })
      const hoverOnly = (await client.send("Runtime.callFunctionOn", { objectId: object.objectId, functionDeclaration: fn, returnByValue: true })).result.value
      await client.send("CSS.forcePseudoState", { nodeId, forcedPseudoClasses: ["hover"] })
      const hov = (await client.send("Runtime.callFunctionOn", { objectId: object.objectId, functionDeclaration: fn, returnByValue: true })).result.value
      await client.send("CSS.forcePseudoState", { nodeId, forcedPseudoClasses: [] })
      // pressing must change something beyond what hover already changed
      if (hoverOnly === hov) missing.push(before.split("@@")[1])
    } catch {}
  }
  await client.detach()
  return missing
}

function sourceChecks() {
  // 19. safe-area aware edges: anything fixed to the bottom of a phone screen pads for the home indicator.
  const findings = {}
  for (const dir of ["components", "blocks", "examples"]) {
    for (const f of readdirSync(join(root, "src", dir)).filter((x) => x.endsWith(".tsx"))) {
      const text = readFileSync(join(root, "src", dir, f), "utf8")
      const lines = text.split("\n")
      lines.forEach((l, i) => {
        if (/["'`][^"'`]*\bfixed\b[^"'`]*\bbottom-(0|\d|\[)[^"'`]*["'`]|["'`][^"'`]*\bbottom-(0|\d|\[)[^"'`]*\bfixed\b[^"'`]*["'`]/.test(l) && !/safe/.test(l)) (findings[`${dir}/${f}`] ??= []).push(`line ${i + 1}`)
      })
    }
  }
  return findings
}

const browser = await chromium.launch()
let done = 0
const total = pages.length * Object.keys(RUNS).length
for (const [name, run] of Object.entries(RUNS)) {
  const rules = pick(run.rules)
  const extra = name === "light" ? pick(["focus", "press"]) : []
  if (!rules.length && !extra.length) { done += pages.length; continue }
  const context = await browser.newContext(run.ctx)
  await context.addInitScript((m) => { try { localStorage.setItem("senova-mode", m === "dark" ? "dark" : "light") } catch {} }, run.mode)
  let i = 0
  async function worker() {
    const page = await context.newPage()
    while (i < pages.length) {
      const p = pages[i++]
      try {
        await page.goto(BASE + p.url, { waitUntil: "load", timeout: 30000 })
        if (p.view) await page.waitForSelector("#view-root", { timeout: 15000 })
        await page.waitForTimeout(p.view ? 600 : 1500)
        if (rules.length) {
          const r = await page.evaluate(inspectCraft, { rules, mode: run.mode, concentric: process.env.CONCENTRIC ?? "tight" })
          for (const [rule, items] of Object.entries(r.items)) note(rule, `${p.key}${name === "light" ? "" : ` (${name})`}`, items)
        }
        if (extra.includes("focus") && p.view) note("focus", p.key, await focusCheck(page))
        if (extra.includes("press") && p.view) note("press", p.key, await pressCheck(page))
      } catch (e) { note("errors", `${p.key} (${name})`, [String(e.message).split("\n")[0]]) }
      if (++done % 50 === 0) process.stderr.write(`${done}/${total}\n`)
    }
    await page.close()
  }
  await Promise.all(Array.from({ length: Number(process.env.CONC ?? 6) }, worker))
  await context.close()
}
await browser.close()
if (!ONLY || ONLY.includes("safe-area")) for (const [k, v] of Object.entries(sourceChecks())) note("safe-area", k, v)

// The hover check reads stylesheets, which are shared: keep one copy.
if (results.hover) { const all = new Set(Object.values(results.hover).flat()); results.hover = { stylesheets: [...all] } }

writeFileSync(OUT, JSON.stringify(results, null, 1))
const ORDER = ["concentric", "tabular", "targets", "focus", "hover", "motion", "field-size", "touch-action", "overscroll", "gutter", "wrap", "measure", "truncation", "alt", "names", "press", "elevation", "contrast", "safe-area", "accent", "keyboard", "anchors", "grid", "tracking", "tap-flash", "errors"]
console.log(`${pages.length} pages checked\n`)
for (const r of ORDER) {
  const v = results[r] ?? {}
  const n = Object.keys(v).length
  console.log(`${n ? "✗" : "✓"} ${r.padEnd(13)} ${String(n).padStart(4)} pages  ${Object.values(v).reduce((a, b) => a + b.length, 0)} findings`)
}
process.exitCode = Object.keys(results).filter((r) => r !== "errors").length ? 1 : 0
