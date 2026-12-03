var e=`// SPDX-License-Identifier: MIT
// Copyright (c) 2026 Senova Systems LLC and contributors
"use client"
import * as React from "react"
import { ArrowRight, Building2, Globe2, Quote, Users } from "@/components/ui/icons"
import { Avatar } from "@/components/ui/avatar"
import { LinkButton } from "@/components/ui/button"
import { NumberTicker } from "@/components/ui/number-ticker"
import { AreaChart } from "@/components/ui/area-chart"
import type { Meta } from "@/lib/meta"

export const meta = {
  title: "Case study: customer story with metrics",
  description: "Customer story page: branded hero with headline results, company facts sidebar, challenge/solution/results narrative, a before-and-after chart, a pull quote and a closing CTA.",
  category: "Content",
  tags: ["case study", "customer story", "success story", "testimonial", "metrics", "results", "b2b"],
  agent: "Use for /customers/<name> pages. Replace CUSTOMER, RESULTS, FACTS, the narrative and CHART data (monthly values before/after adopting your product).",
  height: 1700,
} satisfies Meta

const CUSTOMER = { name: "Kestrel Bank", tagline: "How Kestrel Bank closed its books 4× faster and freed 1,900 hours a quarter with Lumen", logo: "K" }

const RESULTS = [
  { value: 4, suffix: "×", label: "faster month-end close" },
  { value: 1900, suffix: "h", label: "saved per quarter" },
  { value: 99.98, suffix: "%", label: "reconciliation accuracy" },
]

const FACTS = [
  { icon: Building2, label: "Industry", value: "Retail banking" },
  { icon: Users, label: "Team size", value: "140 in finance" },
  { icon: Globe2, label: "Region", value: "Nordics & Baltics" },
]

const CHART = [
  { month: "Jan", days: 12 }, { month: "Feb", days: 11.5 }, { month: "Mar", days: 12 }, { month: "Apr", days: 10 },
  { month: "May", days: 7 }, { month: "Jun", days: 5 }, { month: "Jul", days: 4 }, { month: "Aug", days: 3.5 },
  { month: "Sep", days: 3 }, { month: "Oct", days: 3 }, { month: "Nov", days: 3 },
]

export default function ContentCaseStudy() {
  return (
    <article className="bg-background">
      <header className="relative isolate overflow-hidden bg-gradient-to-br from-[oklch(0.28_0.06_250)] to-[oklch(0.18_0.04_265)] px-4 pb-16 pt-14 text-white sm:px-6 lg:pb-20 lg:pt-20">
        <svg aria-hidden className="absolute inset-0 -z-10 size-full opacity-20" viewBox="0 0 1200 500" preserveAspectRatio="xMidYMid slice">
          {Array.from({ length: 22 }, (_, i) => <path key={i} d={\`M\${-100 + i * 60} 520 L \${300 + i * 60} -20\`} stroke="white" strokeWidth="0.6" />)}
        </svg>
        <div className="mx-auto max-w-6xl">
          <div className="flex items-center gap-3">
            <span className="grid size-10 place-items-center rounded-xl bg-white font-display text-2xl text-[oklch(0.28_0.06_250)]">{CUSTOMER.logo}</span>
            <span className="text-lg font-semibold tracking-tight">{CUSTOMER.name}</span>
            <span className="ml-2 rounded-full border border-white/20 px-2.5 py-0.5 text-xs text-white/70">Customer story</span>
          </div>
          <h1 className="mt-8 max-w-4xl text-balance text-4xl font-semibold leading-[1.08] tracking-tight sm:text-5xl lg:text-6xl">{CUSTOMER.tagline}</h1>
          <dl className="mt-12 grid gap-6 border-t border-white/15 pt-8 sm:grid-cols-3">
            {RESULTS.map((r) => (
              <div key={r.label}>
                <dd className="text-5xl font-semibold tracking-tight tabular-nums">
                  <NumberTicker value={r.value} format={r.value % 1 ? { minimumFractionDigits: 2 } : undefined} />{r.suffix}
                </dd>
                <dt className="mt-1 text-white/65">{r.label}</dt>
              </div>
            ))}
          </dl>
        </div>
      </header>

      <div className="mx-auto grid max-w-6xl gap-12 px-4 py-16 sm:px-6 lg:grid-cols-[16rem_minmax(0,1fr)] lg:py-20">
        <aside className="space-y-6 lg:sticky lg:top-8 lg:self-start">
          <dl className="space-y-4 rounded-2xl border bg-card p-5">
            {FACTS.map((f) => (
              <div key={f.label} className="flex items-start gap-3">
                <f.icon className="mt-0.5 size-4 text-muted-foreground" />
                <div><dt className="text-xs text-muted-foreground">{f.label}</dt><dd className="text-sm font-medium">{f.value}</dd></div>
              </div>
            ))}
          </dl>
          <div className="rounded-2xl border bg-card p-5">
            <p className="text-xs text-muted-foreground">Products used</p>
            <div className="mt-2 flex flex-wrap gap-1.5">{["Close", "Reconcile", "Audit trail"].map((p) => <span key={p} className="rounded-md bg-muted px-2 py-1 text-xs font-medium">{p}</span>)}</div>
          </div>
        </aside>

        <div className="min-w-0 max-w-3xl space-y-14">
          <section>
            <p className="text-sm font-medium text-primary">The challenge</p>
            <h2 className="mt-2 text-2xl font-semibold tracking-tight sm:text-3xl">Twelve days, 40 spreadsheets, zero sleep</h2>
            <p className="mt-4 text-pretty text-[17px] leading-8 text-foreground/85">Kestrel's finance team closed the books across 11 entities using a patchwork of spreadsheets and an on-premise ERP. Each month-end took twelve working days, and a single broken formula could set the whole team back by a week. Auditors had started asking pointed questions.</p>
          </section>

          <figure className="relative rounded-3xl bg-muted/50 p-8 sm:p-10">
            <Quote aria-hidden className="size-8 text-primary/40" />
            <blockquote className="mt-4 text-balance font-display text-3xl leading-[1.2] sm:text-4xl">"We used to dread the last week of the month. Now close is just a Tuesday. My team spends that time on analysis the board actually reads."</blockquote>
            <figcaption className="mt-8 flex items-center gap-3">
              <Avatar name="Freja Halvorsen" size="lg" />
              <div><p className="font-semibold">Freja Halvorsen</p><p className="text-sm text-muted-foreground">CFO, Kestrel Bank</p></div>
            </figcaption>
          </figure>

          <section>
            <p className="text-sm font-medium text-primary">The solution</p>
            <h2 className="mt-2 text-2xl font-semibold tracking-tight sm:text-3xl">One ledger, continuous reconciliation</h2>
            <p className="mt-4 text-pretty text-[17px] leading-8 text-foreground/85">Lumen connected to Kestrel's ERP and 14 bank feeds in the first week. Instead of reconciling at month-end, transactions are matched continuously, and exceptions land in a shared queue with owners and due dates.</p>
            <ul className="mt-6 grid gap-3 sm:grid-cols-2">
              {["Live sync with ERP and bank feeds", "Automated intercompany eliminations", "Exception queue with SLAs", "Audit trail on every adjustment"].map((x) => (
                <li key={x} className="flex items-center gap-2.5 rounded-xl border px-4 py-3 text-sm"><span className="size-1.5 rounded-full bg-primary" />{x}</li>
              ))}
            </ul>
          </section>

          <section>
            <p className="text-sm font-medium text-primary">The results</p>
            <h2 className="mt-2 text-2xl font-semibold tracking-tight sm:text-3xl">Close time fell from 12 days to 3</h2>
            <div className="mt-6 rounded-2xl border bg-card p-5">
              <div className="mb-4 flex items-baseline justify-between">
                <p className="text-sm font-medium">Days to close, 2026</p>
                <p className="text-xs text-muted-foreground">Lumen rolled out in April</p>
              </div>
              <AreaChart data={CHART} index="month" series={[{ key: "days", label: "Days to close", color: "var(--color-primary)" }]} height={220} valueFormat={(v) => \`\${v} days\`} />
            </div>
          </section>

          <div className="flex flex-col items-start justify-between gap-6 rounded-3xl border bg-gradient-to-br from-brand-from/10 to-brand-to/10 p-8 sm:flex-row sm:items-center">
            <div>
              <p className="text-xl font-semibold tracking-tight">See what Lumen could do for your close.</p>
              <p className="mt-1 text-muted-foreground">Get a 30-minute walkthrough with our finance team.</p>
            </div>
            <LinkButton href="#" size="lg">Book a demo<ArrowRight /></LinkButton>
          </div>
        </div>
      </div>
    </article>
  )
}
`;export{e as default};