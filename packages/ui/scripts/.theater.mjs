// SPDX-License-Identifier: MIT
// Copyright (c) 2026 Senova Systems LLC and contributors
import { createRequire } from "node:module"
const { chromium } = createRequire(import.meta.url)("playwright")
const b = await chromium.launch(); const p = await b.newPage({ viewport: { width: 1440, height: 900 } })
await p.goto("http://127.0.0.1:5173/"); await p.waitForTimeout(+(process.argv[3] ?? 15000))
await p.evaluate(() => window.scrollTo(0, 620)); await p.waitForTimeout(400)
await p.screenshot({ path: process.argv[2] }); await b.close()
