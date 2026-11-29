// SPDX-License-Identifier: MIT
// Copyright (c) 2026 Senova Systems LLC and contributors
//
// Audits every docs-site page (not just single examples) at phone, tablet, laptop and desktop sizes:
//   - layout: overlapping text, clipped text, one word per line, page wider than the screen (inspect-layout.mjs)
//   - fold: on block and template pages the preview frame must end inside the window, so nobody scrolls the page
//     to see the thing they opened
// Writes a first-screen screenshot of each page to SHOTS (if set) for a human look.
//   BASE=http://127.0.0.1:5173 SHOTS=/tmp/site node scripts/audit-site.mjs > site.json
import { createRequire } from "node:module"
import { readdirSync, mkdirSync } from "node:fs"
import { inspect } from "./inspect-layout.mjs"
const { chromium } = createRequire(import.meta.url)("playwright")
const src = new URL("../src/", import.meta.url)
const BASE = process.env.BASE ?? "http://127.0.0.1:5173"
const SHOTS = process.env.SHOTS
const SIZES = (process.env.SIZES ?? "390x844,768x1024,1280x800,1440x900").split(",").map((s) => s.split("x").map(Number))
const list = (d) => readdirSync(new URL(d, src)).filter((f) => f.endsWith(".tsx")).map((f) => f.slice(0, -4))
const blocks = list("blocks/"), examples = list("examples/")
const SAMPLE = Number(process.env.SAMPLE ?? 6)
const pick = (arr, n) => arr.filter((_, i) => i % Math.max(1, Math.floor(arr.length / n)) === 0).slice(0, n)
const DOCS = ["introduction", "installation", "organisation", "theming", "dark-mode", "accessibility", "registry", "contributing"]
const routes = [
  "/", "/components", "/blocks", "/templates", "/themes", "/icons", "/agents",
  ...DOCS.map((d) => `/docs/${d}`),
  ...blocks.filter((b) => b.startsWith("template-")).map((b) => `/templates/${b}`),
  ...pick(blocks.filter((b) => !b.startsWith("template-")), SAMPLE * 2).map((b) => `/blocks/${b}`),
  ...pick(examples, SAMPLE).map((c) => `/components/${c}`),
  ...(process.env.ROUTES ? process.env.ROUTES.split(",") : []),
]
if (SHOTS) mkdirSync(SHOTS, { recursive: true })
const jobs = routes.flatMap((r) => SIZES.map((s) => [r, s]))
const browser = await chromium.launch()
const out = {}
let i = 0
async function worker() {
  const page = await browser.newPage()
  const errors = []
  page.on("pageerror", (e) => errors.push(e.message))
  while (i < jobs.length) {
    const [route, [w, h]] = jobs[i++]
    const key = `${w}x${h}`
    errors.length = 0
    await page.setViewportSize({ width: w, height: h })
    try {
      await page.goto(BASE + route, { waitUntil: "load", timeout: 30000 })
      await page.waitForTimeout(1500)
      const p = await page.evaluate(inspect, "body")
      const fold = await page.evaluate(() => {
        const f = document.querySelector("main iframe")
        if (!f || !/^\/(blocks|templates)\/./.test(location.pathname.replace(/^\/senova-tools/, ""))) return null
        const r = f.getBoundingClientRect()
        return r.bottom > innerHeight + 1 ? `preview frame ends ${Math.round(r.bottom - innerHeight)}px below the window` : null
      })
      if (fold) p.push(fold)
      for (const e of errors) p.push(`page error: ${e.slice(0, 80)}`)
      if (p.length) (out[route] ??= {})[key] = p
      if (SHOTS) await page.screenshot({ path: `${SHOTS}/${(route.slice(1) || "home").replace(/\//g, "_")}-${w}.png` })
    } catch (e) { (out[route] ??= {})[key] = ["error: " + String(e.message).split("\n")[0]] }
    process.stderr.write(".")
  }
  await page.close()
}
await Promise.all(Array.from({ length: Number(process.env.CONC ?? 4) }, worker))
await browser.close()
process.stderr.write(`\n${routes.length} pages × ${SIZES.length} sizes; ${Object.keys(out).length} pages with problems\n`)
console.log(JSON.stringify(out, null, 1))
