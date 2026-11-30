// SPDX-License-Identifier: MIT
// Copyright (c) 2026 Senova Systems LLC and contributors
//
// Finds squeezed layouts in examples at phone, tablet and preview widths: overlapping text, text clipped by its box,
// phrases crushed to one word per line, and horizontal overflow. Each example renders in a @container wrapper, so
// container-query breakpoints (@md:) respond to the preview width.
//   BASE=http://127.0.0.1:5173 node scripts/audit-layout.mjs [slug ...] > layout.json
import { createRequire } from "node:module"
import { readdirSync } from "node:fs"
import { join } from "node:path"
import { inspect } from "./inspect-layout.mjs"
const { chromium } = createRequire(import.meta.url)("playwright")
const root = new URL("..", import.meta.url).pathname
const BASE = process.env.BASE ?? "http://127.0.0.1:5173"
const WIDTHS = (process.env.WIDTHS ?? "360,640,900").split(",").filter(Boolean).map(Number)
// BOX=360 also renders each item in a 360px-wide box on a 1440px screen: the case screen-width breakpoints (sm:, md:)
// get wrong, as in index cards, side panels and sidebars. Use container queries (@md:, @xl:) to pass it.
const BOX = Number(process.env.BOX ?? 0)
// KIND=blocks audits blocks (rendered full width at device sizes) instead of examples.
const KIND = process.env.KIND === "blocks" ? "blocks" : "components"
const DIR = KIND === "blocks" ? "blocks" : "examples"
const slugs = process.argv.slice(2).length ? process.argv.slice(2) : readdirSync(join(root, "src", DIR)).filter((f) => f.endsWith(".tsx")).map((f) => f.slice(0, -4))
const jobs = slugs.flatMap((s) => [...WIDTHS.map((w) => [s, w]), ...(BOX ? [[s, -BOX]] : [])])
const browser = await chromium.launch()
const out = {}
let i = 0
async function worker() {
  const page = await browser.newPage()
  while (i < jobs.length) {
    const [slug, w] = jobs[i++]
    const boxed = w < 0, width = boxed ? 1440 : w, label = boxed ? `box ${-w}px on 1440` : `${w}px`
    await page.setViewportSize({ width, height: 900 })
    try {
      await page.goto(`${BASE}/view/${KIND}/${slug}`, { waitUntil: "load", timeout: 30000 })
      await page.waitForSelector("#view-root", { timeout: 15000 })
      if (boxed) await page.addStyleTag({ content: `#view-root{width:${-w}px!important;max-width:${-w}px!important;margin:0!important;overflow:hidden}` })
      await page.waitForTimeout(700)
      const p = await page.evaluate(inspect)
      if (p.length) (out[`${DIR}/${slug}.tsx`] ??= {})[label] = p
    } catch (e) { (out[`${DIR}/${slug}.tsx`] ??= {})[label] = ["error: " + String(e.message).split("\n")[0]] }
    process.stderr.write(".")
  }
  await page.close()
}
await Promise.all(Array.from({ length: Number(process.env.CONC ?? 5) }, worker))
await browser.close()
process.stderr.write(`\n${Object.keys(out).length} ${DIR} with layout problems\n`)
console.log(JSON.stringify(out, null, 1))
