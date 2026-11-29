// SPDX-License-Identifier: MIT
// Copyright (c) 2026 Senova Systems LLC and contributors
//
// Reports examples that are wider than the docs preview (~880px) or a phone (390px), and blocks wider than a phone.
//   BASE=http://127.0.0.1:4173 node scripts/audit-fit.mjs > fit.json
import { createRequire } from "node:module"
import { readdirSync } from "node:fs"
import { join } from "node:path"
const { chromium } = createRequire(import.meta.url)("playwright")
const root = new URL("..", import.meta.url).pathname
const BASE = process.env.BASE ?? "http://127.0.0.1:4173"
const list = (d) => readdirSync(join(root, "src", d)).filter((f) => f.endsWith(".tsx")).map((f) => f.slice(0, -4))
const jobs = [...list("examples").flatMap((s) => [["components", s, 880], ["components", s, 390]]), ...list("blocks").map((s) => ["blocks", s, 390])]
const browser = await chromium.launch()
const out = {}
let i = 0
async function worker() {
  const page = await browser.newPage()
  while (i < jobs.length) {
    const [kind, slug, w] = jobs[i++]
    await page.setViewportSize({ width: w, height: 900 })
    try {
      await page.goto(`${BASE}/view/${kind}/${slug}`, { waitUntil: "load", timeout: 30000 })
      await page.waitForSelector("#view-root", { timeout: 15000 }); await page.waitForTimeout(500)
      // Examples are measured with the preview's own padding removed; overflow = content wider than the viewport.
      const over = await page.evaluate(() => Math.max(document.documentElement.scrollWidth, document.querySelector("#view-root")?.scrollWidth ?? 0) - innerWidth)
      if (over > 2) (out[`${kind === "blocks" ? "blocks" : "examples"}/${slug}.tsx`] ??= []).push(`${w}px: ${over}px too wide`)
    } catch (e) { (out[`${kind}/${slug}`] ??= []).push("error " + String(e.message).split("\n")[0]) }
    process.stderr.write(".")
  }
  await page.close()
}
await Promise.all(Array.from({ length: Number(process.env.CONC ?? 4) }, worker))
await browser.close()
process.stderr.write(`\n${Object.keys(out).length} files overflow\n`)
console.log(JSON.stringify(out, null, 1))
