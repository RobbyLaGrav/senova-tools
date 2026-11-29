// SPDX-License-Identifier: MIT
// Copyright (c) 2026 Senova Systems LLC and contributors
import { createRequire } from "node:module"
const { chromium } = createRequire(import.meta.url)("playwright")
const b = await chromium.launch(); const out = "/tmp/claude-0/org"
const errs = []
for (const [path, name, w, h, scroll] of [["/components", "components", 1440, 900, 0], ["/components", "components-scrolled", 1440, 900, 1500], ["/components/date-picker", "component-page", 1440, 900, 0], ["/components/date-picker", "component-related", 1440, 900, 99999], ["/blocks", "blocks", 1440, 900, 0], ["/docs/organisation", "docs-org", 1440, 900, 0], ["/components", "components-mobile", 390, 844, 0]]) {
  const p = await b.newPage({ viewport: { width: w, height: h } })
  p.on("pageerror", (e) => errs.push(name + ": " + e.message)); p.on("console", (m) => m.type() === "error" && !/fonts/.test(m.text()) && errs.push(name + ": " + m.text().slice(0, 160)))
  await p.goto("http://127.0.0.1:4173" + path); await p.waitForTimeout(2500)
  if (scroll) { await p.evaluate((y) => scrollTo(0, Math.min(y, document.body.scrollHeight)), scroll); await p.waitForTimeout(1500) }
  await p.screenshot({ path: `${out}/${name}.png` }); await p.close()
}
console.log("errors:", errs.length, errs.slice(0, 5).join("\n")); await b.close()
