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
const { chromium } = createRequire(import.meta.url)("playwright")
const root = new URL("..", import.meta.url).pathname
const BASE = process.env.BASE ?? "http://127.0.0.1:5173"
const WIDTHS = (process.env.WIDTHS ?? "360,640,900").split(",").map(Number)
// KIND=blocks audits blocks (rendered full width at device sizes) instead of examples.
const KIND = process.env.KIND === "blocks" ? "blocks" : "components"
const DIR = KIND === "blocks" ? "blocks" : "examples"
const slugs = process.argv.slice(2).length ? process.argv.slice(2) : readdirSync(join(root, "src", DIR)).filter((f) => f.endsWith(".tsx")).map((f) => f.slice(0, -4))
const jobs = slugs.flatMap((s) => WIDTHS.map((w) => [s, w]))
const browser = await chromium.launch()
const out = {}
let i = 0
function inspect() {
  const rootEl = document.querySelector("#view-root")
  const problems = []
  const over = document.documentElement.scrollWidth - innerWidth
  if (over > 2) problems.push(`wider than the screen by ${over}px`)
  const walker = document.createTreeWalker(rootEl, NodeFilter.SHOW_TEXT)
  const texts = []
  for (let n = walker.nextNode(); n; n = walker.nextNode()) {
    const t = n.textContent.trim()
    if (!t || !n.parentElement) continue
    const el = n.parentElement, cs = getComputedStyle(el)
    if (cs.visibility === "hidden" || +cs.opacity < 0.2 || el.closest("[aria-hidden=true],svg,[data-sr-only],.sr-only")) continue
    const r = document.createRange(); r.selectNodeContents(n)
    // Crop each line box to the scroll/clip boxes around it, so text scrolled or clamped out of view isn't "overlapping".
    let clipBox = null
    for (let p = el; p && p !== rootEl; p = p.parentElement) {
      const ps = getComputedStyle(p)
      if (/(hidden|clip|auto|scroll)/.test(ps.overflowX + ps.overflowY)) {
        const q = p.getBoundingClientRect()
        clipBox = clipBox ? new DOMRect(Math.max(q.left, clipBox.left), Math.max(q.top, clipBox.top), Math.min(q.right, clipBox.right) - Math.max(q.left, clipBox.left), Math.min(q.bottom, clipBox.bottom) - Math.max(q.top, clipBox.top)) : q
      }
    }
    const crop = (x) => (clipBox ? new DOMRect(Math.max(x.left, clipBox.left), Math.max(x.top, clipBox.top), Math.min(x.right, clipBox.right) - Math.max(x.left, clipBox.left), Math.min(x.bottom, clipBox.bottom) - Math.max(x.top, clipBox.top)) : x)
    const rects = [...r.getClientRects()].filter((x) => x.width > 1 && x.height > 1).map(crop).filter((x) => x.width > 1 && x.height > 1)
    if (!rects.length) continue
    texts.push({ t, el, rects })
    const words = t.split(/\s+/).length
    if (words >= 3 && rects.length >= words && rects.every((x) => x.width < 90)) problems.push(`one word per line: "${t.slice(0, 40)}"`)
  }
  for (let a = 0; a < texts.length; a++) for (let b = a + 1; b < texts.length; b++) {
    const A = texts[a], B = texts[b]
    if (A.el === B.el || A.el.contains(B.el) || B.el.contains(A.el)) continue
    for (const ra of A.rects) for (const rb of B.rects) {
      const w = Math.min(ra.right, rb.right) - Math.max(ra.left, rb.left), h = Math.min(ra.bottom, rb.bottom) - Math.max(ra.top, rb.top)
      if (w > 4 && h > 4 && w * h > 0.3 * Math.min(ra.width * ra.height, rb.width * rb.height)) { problems.push(`text overlaps: "${A.t.slice(0, 25)}" × "${B.t.slice(0, 25)}"`); a = b = texts.length; break }
    }
  }
  for (const el of rootEl.querySelectorAll("*")) {
    const cs = getComputedStyle(el)
    if (!/(hidden|clip)/.test(cs.overflowX) || cs.textOverflow === "ellipsis" || el.closest("[aria-hidden=true],.sr-only") || el.clientWidth <= 2 || cs.position === "absolute" && el.clientWidth <= 2) continue
    if (el.scrollWidth > el.clientWidth + 3 && el.clientWidth > 0 && (el.textContent ?? "").trim() && !el.querySelector("canvas,iframe,img,svg[width]")) {
      const lines = el.scrollWidth - el.clientWidth
      if (lines > 6) { problems.push(`clipped by ${lines}px: "${el.textContent.trim().slice(0, 30)}"`); if (problems.length > 12) break }
    }
  }
  return [...new Set(problems)].slice(0, 8)
}
async function worker() {
  const page = await browser.newPage()
  while (i < jobs.length) {
    const [slug, w] = jobs[i++]
    await page.setViewportSize({ width: w, height: 900 })
    try {
      await page.goto(`${BASE}/view/${KIND}/${slug}`, { waitUntil: "load", timeout: 30000 })
      await page.waitForSelector("#view-root", { timeout: 15000 }); await page.waitForTimeout(700)
      const p = await page.evaluate(inspect)
      if (p.length) (out[`${DIR}/${slug}.tsx`] ??= {})[`${w}px`] = p
    } catch (e) { (out[`${DIR}/${slug}.tsx`] ??= {})[`${w}px`] = ["error: " + String(e.message).split("\n")[0]] }
    process.stderr.write(".")
  }
  await page.close()
}
await Promise.all(Array.from({ length: Number(process.env.CONC ?? 5) }, worker))
await browser.close()
process.stderr.write(`\n${Object.keys(out).length} ${DIR} with layout problems\n`)
console.log(JSON.stringify(out, null, 1))
