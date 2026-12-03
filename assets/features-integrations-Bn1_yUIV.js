var e=`// SPDX-License-Identifier: MIT
// Copyright (c) 2026 Senova Systems LLC and contributors
"use client"
import * as React from "react"
import { ArrowRight } from "@/components/ui/icons"
import { LinkButton } from "@/components/ui/button"
import type { Meta } from "@/lib/meta"
import { Toaster, toast } from "@/components/ui/toast"

export const meta = {
  title: "Features: integrations hub with connecting lines",
  description: "Integration section with a central product hub wired by animated SVG lines to monogram tiles of popular tools, plus a category list.",
  category: "Marketing",
  tags: ["features", "integrations", "connectors", "hub", "apps", "lines", "automation"],
  agent: "Integrations overview. Replace LEFT/RIGHT tiles (monogram, name, hue) and CATEGORIES. Lines are drawn in a 600×360 SVG; the hub diagram scales down and hides lines on phones.",
  height: 760,
} satisfies Meta

type Tile = { m: string; name: string; hue: number }
const LEFT: Tile[] = [
  { m: "Sf", name: "Salesforce", hue: 230 }, { m: "Hs", name: "HubSpot", hue: 30 }, { m: "St", name: "Stripe", hue: 275 },
]
const RIGHT: Tile[] = [
  { m: "Sl", name: "Slack", hue: 330 }, { m: "Nt", name: "Notion", hue: 60 }, { m: "Lr", name: "Linear", hue: 260 },
]
const CATEGORIES = [
  { name: "CRM & sales", count: 42 }, { name: "Payments & billing", count: 18 }, { name: "Messaging", count: 27 },
  { name: "Docs & wikis", count: 23 }, { name: "Data warehouses", count: 14 }, { name: "Dev tools", count: 39 },
]
const ROWS_Y = [30, 180, 330]

function Mono({ t }: { t: Tile }) {
  return (
    <div className="flex h-[60px] w-full items-center gap-3 rounded-2xl border bg-card p-2.5 pr-4 shadow-sm md:w-[11.5rem]">
      <span className="grid size-10 place-items-center rounded-xl text-sm font-bold" style={{ background: \`oklch(0.93 0.05 \${t.hue})\`, color: \`oklch(0.42 0.14 \${t.hue})\` }}>{t.m}</span>
      <span className="text-sm font-medium">{t.name}</span>
    </div>
  )
}

export default function FeaturesIntegrations() {
  return (
    <section className="bg-background px-4 py-20 sm:px-6 sm:py-24">
      <div className="mx-auto max-w-6xl">
        <div className="mx-auto max-w-2xl text-center">
          <p className="text-sm font-semibold text-primary">160+ integrations</p>
          <h2 className="mt-3 text-balance text-3xl font-semibold tracking-tight sm:text-5xl">Plays nicely with the stack you already pay for</h2>
          <p className="mt-4 text-pretty text-muted-foreground sm:text-lg">Relayer listens to events in one tool and acts in another. No code, no brittle webhooks, full audit log.</p>
        </div>

        <div className="relative mx-auto mt-16 max-w-4xl">
          <svg viewBox="0 0 600 360" className="absolute inset-0 hidden size-full md:block" preserveAspectRatio="none" aria-hidden>
            <defs>
              <linearGradient id="fi-line" x1="0" x2="1"><stop offset="0" stopColor="var(--color-border)" /><stop offset="0.5" stopColor="var(--color-primary)" /><stop offset="1" stopColor="var(--color-border)" /></linearGradient>
            </defs>
            {ROWS_Y.map((y, i) => (
              <g key={i}>
                <path d={\`M125 \${y} C 220 \${y}, 230 180, 300 180\`} fill="none" stroke="var(--color-border)" strokeWidth="1.5" />
                <path d={\`M475 \${y} C 380 \${y}, 370 180, 300 180\`} fill="none" stroke="var(--color-border)" strokeWidth="1.5" />
                <path d={\`M125 \${y} C 220 \${y}, 230 180, 300 180\`} fill="none" stroke="var(--color-primary)" strokeWidth="2" strokeDasharray="6 160" strokeLinecap="round">
                  <animate attributeName="stroke-dashoffset" from="166" to="0" dur={\`\${2.2 + i * 0.4}s\`} repeatCount="indefinite" />
                </path>
                <path d={\`M300 180 C 380 180, 380 \${y}, 475 \${y}\`} fill="none" stroke="var(--color-primary)" strokeWidth="2" strokeDasharray="6 160" strokeLinecap="round">
                  <animate attributeName="stroke-dashoffset" from="166" to="0" dur={\`\${2.6 + i * 0.3}s\`} repeatCount="indefinite" />
                </path>
              </g>
            ))}
          </svg>
          <div className="relative grid items-center gap-6 md:h-[360px] md:grid-cols-3">
            <div className="grid grid-cols-1 gap-3 sm:grid-cols-3 md:flex md:h-full md:flex-col md:items-start md:justify-between">{LEFT.map((t) => <Mono key={t.name} t={t} />)}</div>
            <div className="order-first grid place-items-center md:order-none">
              <div className="relative grid size-28 place-items-center rounded-[2rem] bg-gradient-to-br from-brand-from to-brand-to text-white shadow-xl shadow-brand-to/30">
                <span aria-hidden className="absolute inset-0 rounded-[2rem] ring-8 ring-primary/10 animate-pulse-soft" />
                <svg viewBox="0 0 24 24" className="size-12" aria-hidden><path d="M4 12h6M14 12h6M12 4v6M12 14v6" stroke="currentColor" strokeWidth="2.4" strokeLinecap="round" /><circle cx="12" cy="12" r="2.5" fill="currentColor" /></svg>
              </div>
            </div>
            <div className="grid grid-cols-1 gap-3 sm:grid-cols-3 md:flex md:h-full md:flex-col md:items-end md:justify-between">{RIGHT.map((t) => <Mono key={t.name} t={t} />)}</div>
          </div>
        </div>

        <div className="mx-auto mt-16 grid max-w-4xl grid-cols-2 gap-px overflow-hidden rounded-2xl border bg-border sm:grid-cols-3">
          {CATEGORIES.map((c) => (
            <a key={c.name} href="#" onClick={go(\`/integrations\${path(c.name)}\`)} className="group flex items-center justify-between bg-card px-5 py-4 text-sm transition-colors hover:bg-muted/50">
              <span className="font-medium">{c.name}</span>
              <span className="flex items-center gap-1 text-muted-foreground">{c.count}<ArrowRight className="size-3.5 -translate-x-1 opacity-0 transition-all group-hover:translate-x-0 group-hover:opacity-100" /></span>
            </a>
          ))}
        </div>
        <div className="mt-8 text-center"><LinkButton href="#" onPress={() => toast("Would open /integrations", { description: "All 160+ integrations, searchable by category." })} variant="outline">Browse all integrations<ArrowRight /></LinkButton></div>
      </div>
      <Toaster />
    </section>
  )
}

/** Demo: links say where they would go. Swap href="#" for your real routes. */
function go(to: string) {
  return (e: React.MouseEvent) => {
    e.preventDefault()
    toast(\`Would open \${to}\`)
  }
}
const path = (label: string) => "/" + label.toLowerCase().replace(/&/g, "and").replace(/[^a-z0-9]+/g, "-").replace(/^-|-$/g, "")
`;export{e as default};