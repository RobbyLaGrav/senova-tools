// SPDX-License-Identifier: AGPL-3.0-or-later
// Copyright (c) 2026 Senova Systems LLC and contributors
//
// Render examples and blocks in Chromium and report runtime errors.
//   node scripts/smoke.mjs                       every example and block
//   node scripts/smoke.mjs button blocks/hero-x  only these (bare name = example or block, whichever exists)
//   SHOT=dir node scripts/smoke.mjs ...           also save screenshots to dir
//   DARK=1                                       render in dark mode
// Needs the dev server running (npx vite) on BASE (default http://127.0.0.1:5173).
import { createRequire } from "node:module"
const { chromium } = createRequire(import.meta.url)("playwright")
import { readdirSync, existsSync, mkdirSync } from "node:fs"
import { join } from "node:path"

const root = new URL("..", import.meta.url).pathname
const BASE = process.env.BASE ?? "http://127.0.0.1:5173"
const list = (d) => readdirSync(join(root, "src", d)).filter((f) => f.endsWith(".tsx")).map((f) => f.replace(/\.tsx$/, ""))
const examples = new Set(list("examples")), blocks = new Set(list("blocks"))
let targets = process.argv.slice(2).map((a) => {
  if (a.includes("/")) { const [k, s] = a.split("/"); return [k === "blocks" ? "blocks" : "components", s] }
  return [blocks.has(a) && !examples.has(a) ? "blocks" : "components", a]
})
if (!targets.length) targets = [...[...examples].map((s) => ["components", s]), ...[...blocks].map((s) => ["blocks", s])]

const shot = process.env.SHOT
if (shot && !existsSync(shot)) mkdirSync(shot, { recursive: true })
const browser = await chromium.launch()
const CONC = Number(process.env.CONC ?? 6)
const failures = []
let i = 0
async function worker() {
  const ctx = await browser.newContext({ viewport: { width: 1280, height: 800 }, colorScheme: process.env.DARK ? "dark" : "light" })
  const page = await ctx.newPage()
  while (i < targets.length) {
    const [kind, slug] = targets[i++]
    const errs = []
    const onConsole = (m) => { if (m.type() === "error" && !/favicon|Failed to load resource|fonts\.g/.test(m.text())) errs.push(m.text().slice(0, 300)) }
    const onErr = (e) => errs.push("pageerror: " + String(e.message).slice(0, 300))
    page.on("console", onConsole); page.on("pageerror", onErr)
    try {
      await page.goto(`${BASE}/view/${kind}/${slug}`, { waitUntil: "load", timeout: 30000 })
      await page.waitForSelector("#view-root", { timeout: 15000 })
      await page.waitForTimeout(700)
      const txt = await page.$eval("#view-root", (n) => ({ html: n.innerHTML.length, failed: n.textContent?.includes("Preview failed") }))
      if (txt.failed) errs.push("render: Preview failed")
      if (txt.html < 40) errs.push("render: empty output")
      if (shot) await page.screenshot({ path: join(shot, `${kind}-${slug}.png`), fullPage: kind === "blocks" })
    } catch (e) { errs.push("load: " + String(e.message).split("\n")[0]) }
    page.off("console", onConsole); page.off("pageerror", onErr)
    if (errs.length) failures.push({ kind, slug, errs })
    process.stdout.write(errs.length ? "x" : ".")
  }
  await ctx.close()
}
await Promise.all(Array.from({ length: Math.min(CONC, targets.length) }, worker))
await browser.close()
console.log(`\n${targets.length - failures.length}/${targets.length} rendered cleanly`)
for (const f of failures) console.log(`\n✗ ${f.kind}/${f.slug}\n  ${[...new Set(f.errs)].slice(0, 4).join("\n  ")}`)
process.exit(failures.length ? 1 : 0)
