// SPDX-License-Identifier: MIT
// Copyright (c) 2026 Senova Systems LLC and contributors
import { createRequire } from "node:module"
const { chromium } = createRequire(import.meta.url)("playwright")
const b = await chromium.launch()
for (const [path, name, w, h] of [["/view/blocks/template-crm-app", "template-crm-app", 1440, 900], ["/icons?anim=loop&size=28", "icons-page", 1440, 900], ["/view/blocks/dashboard-cleaning-ops", "dashboard-cleaning-ops", 1440, 900], ["/view/blocks/ai-chat-interface", "ai-chat-interface", 1440, 900]]) {
  const p = await b.newPage({ viewport: { width: w, height: h }, deviceScaleFactor: 2 })
  await p.goto("http://127.0.0.1:4173" + path); await p.waitForTimeout(3500)
  await p.screenshot({ path: `/tmp/claude-0/landing/${name}.png` }); await p.close()
}
await b.close()
