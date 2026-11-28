// SPDX-License-Identifier: MIT
// Copyright (c) 2026 Senova Systems LLC and contributors
import { createRequire } from "node:module"
const { chromium } = createRequire(import.meta.url)("playwright")
const b = await chromium.launch(); const p = await b.newPage({ viewport: { width: 1440, height: 900 } })
const errs = []; p.on("pageerror", (e) => errs.push(e.message))
await p.goto("http://127.0.0.1:4200/senova-tools/"); await p.waitForTimeout(1500)
await p.click('nav >> text=Components'); await p.waitForTimeout(1200); console.log("after nav:", p.url(), await p.locator("h1").first().textContent())
await p.click('a[href="/senova-tools/components/button"]'); await p.waitForTimeout(1200); console.log("detail:", p.url())
await p.goto("http://127.0.0.1:4200/senova-tools/blocks/template-crm-app"); await p.waitForTimeout(2500)
console.log("iframe:", await p.locator("iframe").first().getAttribute("src"), "| errors:", errs.length)
await b.close()
