// SPDX-License-Identifier: MIT
// Copyright (c) 2026 Senova Systems LLC and contributors
import { createRequire } from "node:module"
const { chromium } = createRequire(import.meta.url)("playwright")
const B = "http://127.0.0.1:4173"
const out = "/tmp/claude-0/landing"
const b = await chromium.launch()
async function shoot(name, { w, h, dark, full, scale = 1, wait = 9000, scroll = 0 }) {
  const ctx = await b.newContext({ viewport: { width: w, height: h }, deviceScaleFactor: scale, colorScheme: dark ? "dark" : "light" })
  const p = await ctx.newPage(); const errs = []
  p.on("pageerror", (e) => errs.push(e.message)); p.on("console", (m) => m.type() === "error" && !/fonts|favicon/.test(m.text()) && errs.push(m.text().slice(0, 160)))
  await p.goto(B + "/", { waitUntil: "load" }); await p.waitForTimeout(wait)
  if (full) { await p.evaluate(async () => { for (let y = 0; y < document.body.scrollHeight; y += 500) { scrollTo(0, y); await new Promise((r) => setTimeout(r, 160)) } scrollTo(0, 0) }); await p.waitForTimeout(2500) }
  if (scroll) { await p.evaluate((y) => scrollTo(0, y), scroll); await p.waitForTimeout(1200) }
  await p.screenshot({ path: `${out}/${name}.png`, fullPage: !!full })
  console.log(name, "errors:", errs.length, errs.slice(0, 3).join(" | ")); await ctx.close()
}
await shoot("hero-desktop", { w: 1440, h: 900, scale: 2, wait: 3000 })
await shoot("theater-desktop", { w: 1440, h: 900, scale: 2, wait: 16000, scroll: 640 })
await shoot("full-desktop-light", { w: 1440, h: 900, full: true })
await shoot("full-desktop-dark", { w: 1440, h: 900, full: true, dark: true })
await shoot("hero-mobile-light", { w: 390, h: 844, scale: 2, wait: 4000 })
await shoot("full-mobile-dark", { w: 390, h: 844, full: true, dark: true, scale: 2 })
await b.close()
