// SPDX-License-Identifier: MIT
// Copyright (c) 2026 Senova Systems LLC and contributors
//
// Clicks every button in every example and block and reports the ones that change nothing (no DOM change other
// than hover/focus/press attributes, no dialog, no URL change). Every control in a demo should show what it does.
//   BASE=http://127.0.0.1:4173 node scripts/audit-dead-buttons.mjs [slug | blocks/slug ...] > dead.json
import { createRequire } from "node:module"
import { readdirSync } from "node:fs"
import { join } from "node:path"
const { chromium } = createRequire(import.meta.url)("playwright")
const root = new URL("..", import.meta.url).pathname
const BASE = process.env.BASE ?? "http://127.0.0.1:4173"
const list = (d) => readdirSync(join(root, "src", d)).filter((f) => f.endsWith(".tsx")).map((f) => f.slice(0, -4))
let targets = process.argv.slice(2).map((a) => (a.includes("/") ? a.split("/") : ["components", a]))
if (!targets.length) targets = [...list("examples").map((s) => ["components", s]), ...list("blocks").map((s) => ["blocks", s])]
const IGNORE_ATTR = /^(data-(hovered|pressed|focused|focus-visible|focus-within|active)|tabindex)$/
const browser = await chromium.launch()
const out = {}
let i = 0
async function worker() {
  const ctx = await browser.newContext({ viewport: { width: 1280, height: 860 } })
  await ctx.grantPermissions(["clipboard-read", "clipboard-write"]).catch(() => {})
  const page = await ctx.newPage()
  while (i < targets.length) {
    const [kind, slug] = targets[i++]
    try {
      await page.goto(`${BASE}/view/${kind}/${slug}`, { waitUntil: "load", timeout: 30000 })
      await page.waitForSelector("#view-root", { timeout: 15000 })
      await page.waitForTimeout(600)
      const count = await page.evaluate(() => {
        const els = [...document.querySelectorAll('#view-root button, #view-root [role="button"], #view-root a[href="#"], #view-root a:not([href])')]
          .filter((el) => { const r = el.getBoundingClientRect(); return r.width > 4 && r.height > 4 && !el.closest("[inert]") && !el.hasAttribute("disabled") && el.getAttribute("aria-disabled") !== "true" && getComputedStyle(el).visibility !== "hidden" })
        els.forEach((el, n) => el.setAttribute("data-audit", String(n)))
        return els.length
      })
      const dead = []
      for (let n = 0; n < Math.min(count, Number(process.env.MAX_CONTROLS ?? 80)); n++) {
        const sel = `[data-audit="${n}"]`
        if (!(await page.$(sel))) continue
        const label = await page.$eval(sel, (el) => (el.getAttribute("aria-label") || el.textContent || el.getAttribute("title") || "").replace(/\s+/g, " ").trim().slice(0, 60))
        await page.evaluate(([ign, sel]) => {
          const re = new RegExp(ign); window.__mut = 0; window.__url = location.href
          const self = document.querySelector(sel)
          window.__mo?.disconnect()
          // React Aria toggles the pressed element's own style/data attributes during a press: not a visible action.
          window.__mo = new MutationObserver((ms) => { for (const m of ms) if (m.type !== "attributes" || !(re.test(m.attributeName ?? "") || (m.attributeName === "style" && self && (m.target === self || self.contains(m.target))))) window.__mut++ })
          window.__mo.observe(document.body, { subtree: true, childList: true, characterData: true, attributes: true })
        }, [IGNORE_ATTR.source, sel])
        try { await page.click(sel, { timeout: 1500, noWaitAfter: true }) } catch { continue }
        await page.waitForTimeout(450)
        const changed = await page.evaluate(() => window.__mut > 0 || location.href !== window.__url || !!document.querySelector('[role="dialog"],[role="alertdialog"],[role="menu"],[role="listbox"],[role="tooltip"]'))
        if (!changed) dead.push(label || `(unlabelled #${n})`)
        await page.keyboard.press("Escape").catch(() => {})
        await page.waitForTimeout(120)
        if (!page.url().includes(`/view/${kind}/${slug}`)) { await page.goto(`${BASE}/view/${kind}/${slug}`).catch(() => {}); await page.waitForTimeout(500) }
      }
      if (dead.length) out[`${kind === "blocks" ? "blocks" : "examples"}/${slug}.tsx`] = [...new Set(dead)]
    } catch (e) { out[`${kind}/${slug}`] = ["(audit error) " + String(e.message).split("\n")[0]] }
    process.stderr.write(".")
  }
  await ctx.close()
}
await Promise.all(Array.from({ length: Number(process.env.CONC ?? 6) }, worker))
await browser.close()
process.stderr.write(`\n${Object.keys(out).length} files with dead controls\n`)
console.log(JSON.stringify(out, null, 1))
