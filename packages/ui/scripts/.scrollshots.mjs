// SPDX-License-Identifier: MIT
// Copyright (c) 2026 Senova Systems LLC and contributors
import { createRequire } from "node:module"
const { chromium } = createRequire(import.meta.url)("playwright")
const [dark = "0", w = "1440", h = "900", ...ys] = process.argv.slice(2)
const b = await chromium.launch()
const p = await b.newPage({ viewport: { width: +w, height: +h }, colorScheme: dark === "1" ? "dark" : "light" })
await p.goto("http://127.0.0.1:4173/"); await p.waitForTimeout(2500)
for (const y of ys) {
  await p.mouse.wheel(0, 0)
  await p.evaluate(async (y) => { const cur = scrollY; const steps = 12; for (let i = 1; i <= steps; i++) { scrollTo(0, cur + ((y - cur) * i) / steps); await new Promise((r) => setTimeout(r, 40)) } }, +y)
  await p.waitForTimeout(1800)
  await p.screenshot({ path: `/tmp/claude-0/landing/scroll-${dark}-${w}-${y}.png` })
}
await b.close()
