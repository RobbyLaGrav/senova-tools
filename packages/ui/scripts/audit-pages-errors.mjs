// SPDX-License-Identifier: MIT
// Copyright (c) 2026 Senova Systems LLC and contributors
//
// Opens every component page (and the index pages, scrolled top to bottom so every card mounts) the way a visitor
// does, and lists previews that failed ("Preview failed: ...") plus uncaught errors and console errors per page.
// Unlike smoke.mjs, which renders each example alone, this catches problems from the docs page around the example.
//   BASE=http://127.0.0.1:4173 node scripts/audit-pages-errors.mjs [slug ...]
import { createRequire } from "node:module"
import { readdirSync } from "node:fs"
const { chromium } = createRequire(import.meta.url)("playwright")
const BASE = process.env.BASE ?? "http://127.0.0.1:5173"
const list = (d) => readdirSync(new URL(`../src/${d}/`, import.meta.url)).filter((f) => f.endsWith(".tsx")).map((f) => f.slice(0, -4))
const args = process.argv.slice(2)
const routes = args.length ? args.map((s) => (s.startsWith("/") ? s : `/components/${s}`)) : ["/", "/components", "/blocks", "/templates", ...list("examples").map((s) => `/components/${s}`)]
const browser = await chromium.launch()
const out = {}
let i = 0
async function worker() {
  const page = await browser.newPage({ viewport: { width: 1440, height: 900 } })
  const errs = []
  page.on("pageerror", (e) => errs.push("uncaught: " + e.message.split("\n")[0]))
  page.on("console", (m) => { if (m.type() === "error") errs.push("console: " + m.text().split("\n")[0].slice(0, 200)) })
  while (i < routes.length) {
    const r = routes[i++]
    errs.length = 0
    try {
      await page.goto(BASE + r, { waitUntil: "load", timeout: 30000 })
      await page.waitForTimeout(1200)
      // Scroll through long pages so lazy cards mount.
      await page.evaluate(async () => { for (let y = 0; y < document.documentElement.scrollHeight; y += 700) { scrollTo(0, y); await new Promise((r) => setTimeout(r, 120)) } scrollTo(0, 0) })
      await page.waitForTimeout(800)
      const failed = await page.evaluate(() => [...document.querySelectorAll("div")].filter((d) => d.textContent?.startsWith("Preview failed:") && d.children.length === 0).map((d) => d.textContent.slice(0, 160)))
      const p = [...new Set([...failed, ...errs])]
      if (p.length) out[r] = p.slice(0, 8)
    } catch (e) { out[r] = ["error: " + String(e.message).split("\n")[0]] }
    process.stderr.write(".")
  }
  await page.close()
}
await Promise.all(Array.from({ length: Number(process.env.CONC ?? 6) }, worker))
await browser.close()
process.stderr.write(`\n${routes.length} pages, ${Object.keys(out).length} with errors\n`)
console.log(JSON.stringify(out, null, 1))
