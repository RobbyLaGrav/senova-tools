var e=`// SPDX-License-Identifier: MIT
// Copyright (c) 2026 Senova Systems LLC and contributors
"use client"
import * as React from "react"
import { Info } from "@/components/ui/icons"
import { Stat, StatGroup } from "@/components/ui/stat"
import { LineChart } from "@/components/ui/line-chart"
import { BarChart } from "@/components/ui/bar-chart"
import { Tabs, TabList, Tab } from "@/components/ui/tabs"
import { Badge } from "@/components/ui/badge"
import { cn } from "@/lib/utils"
import type { Meta } from "@/lib/meta"

export const meta = {
  title: "Dashboard: SaaS metrics",
  description: "Subscription metrics board: MRR, ARR, net revenue retention and churn tiles, MRR growth line with plan breakdown, MRR movements bars and a colour-scaled cohort retention table.",
  category: "Dashboard",
  tags: ["saas", "mrr", "arr", "churn", "cohort", "retention", "subscriptions"],
  agent: "Use for founders and finance teams on subscription businesses. Replace MRR, MOVEMENTS and COHORTS from your billing data (Stripe, Chargebee). The tabs switch MRR between total and per plan.",
  height: 920,
} satisfies Meta

const MONTHS = ["Dec", "Jan", "Feb", "Mar", "Apr", "May", "Jun", "Jul", "Aug", "Sep", "Oct", "Nov"]
const MRR = MONTHS.map((m, i) => {
  const starter = 18 + i * 0.9 + Math.sin(i) * 0.6
  const pro = 52 + i * 3.4 + Math.cos(i / 2) * 1.5
  const enterprise = 40 + i * 4.8 + (i > 7 ? 6 : 0)
  return { month: m, total: Math.round((starter + pro + enterprise) * 10) / 10, starter: Math.round(starter * 10) / 10, pro: Math.round(pro * 10) / 10, enterprise: Math.round(enterprise * 10) / 10 }
})

const MOVEMENTS = MONTHS.slice(-6).map((m, i) => ({
  month: m,
  new: [9.2, 10.4, 8.8, 11.6, 12.1, 13.4][i],
  expansion: [4.1, 3.6, 5.2, 4.8, 6.3, 7.0][i],
  churned: [3.2, 2.9, 3.8, 2.6, 2.4, 2.1][i],
}))

const COHORTS: { cohort: string; customers: number; retention: number[] }[] = [
  { cohort: "Jun 2026", customers: 214, retention: [100, 88, 81, 77, 74, 72] },
  { cohort: "Jul 2026", customers: 238, retention: [100, 90, 84, 80, 78] },
  { cohort: "Aug 2026", customers: 251, retention: [100, 91, 86, 83] },
  { cohort: "Sep 2026", customers: 276, retention: [100, 93, 88] },
  { cohort: "Oct 2026", customers: 302, retention: [100, 94] },
  { cohort: "Nov 2026", customers: 319, retention: [100] },
]

export default function DashboardSaasMetrics() {
  const [view, setView] = React.useState("total")
  const last = MRR[MRR.length - 1]

  return (
    <div className="min-h-svh bg-background">
      <div className="mx-auto flex max-w-7xl flex-col gap-6 p-4 sm:p-6 lg:p-8">
        <header className="flex flex-col gap-2 sm:flex-row sm:items-end sm:justify-between">
          <div>
            <h1 className="text-2xl font-semibold tracking-tight">Revenue metrics</h1>
            <p className="mt-1 text-sm text-muted-foreground">Synced from Stripe 6 minutes ago · USD</p>
          </div>
          <Badge variant="soft" size="lg">Rule of 40 · 52</Badge>
        </header>

        <StatGroup className="sm:grid-cols-2 sm:grid-flow-row lg:grid-flow-col lg:grid-cols-none">
          <Stat variant="plain" label="MRR" value={\`$\${last.total.toFixed(1)}k\`} delta={6.8} deltaLabel="MoM" />
          <Stat variant="plain" label="ARR" value={\`$\${((last.total * 12) / 1000).toFixed(2)}M\`} delta={71.2} deltaLabel="YoY" />
          <Stat variant="plain" label="Net revenue retention" value="118%" delta="+3 pts" trend="up" deltaLabel="vs Q3" />
          <Stat variant="plain" label="Logo churn" value="1.9%" delta={-0.4} invertTrend deltaLabel="monthly" />
        </StatGroup>

        <div className="grid gap-4 xl:grid-cols-[minmax(0,1.6fr)_minmax(0,1fr)]">
          <section className="rounded-xl border bg-card p-5 shadow-xs">
            <Tabs selectedKey={view} onSelectionChange={(k) => setView(String(k))} variant="pills" className="gap-0">
              <div className="flex flex-wrap items-center justify-between gap-3">
                <div>
                  <h2 className="text-sm font-medium text-muted-foreground">MRR growth</h2>
                  <p className="text-xl font-semibold tracking-tight tabular-nums">+$75.9k <span className="text-sm font-normal text-muted-foreground">in 12 months</span></p>
                </div>
                <TabList aria-label="MRR breakdown">
                  <Tab id="total">Total</Tab>
                  <Tab id="plans">By plan</Tab>
                </TabList>
              </div>
            </Tabs>
            <LineChart
              key={view}
              className="mt-4"
              data={MRR}
              index="month"
              series={view === "total" ? [{ key: "total", label: "MRR" }] : [{ key: "enterprise", label: "Enterprise" }, { key: "pro", label: "Pro" }, { key: "starter", label: "Starter" }]}
              valueFormat={(n) => \`$\${n}k\`}
              height={260}
              showLegend={view !== "total"}
              legendPosition="top"
            />
          </section>
          <section className="rounded-xl border bg-card p-5 shadow-xs">
            <h2 className="text-sm font-medium text-muted-foreground">MRR movements</h2>
            <p className="text-xl font-semibold tracking-tight tabular-nums">+$18.3k <span className="text-sm font-normal text-muted-foreground">net new, Nov</span></p>
            <BarChart
              className="mt-4"
              data={MOVEMENTS}
              index="month"
              type="stacked"
              series={[{ key: "new", label: "New", color: "var(--color-chart-2)" }, { key: "expansion", label: "Expansion", color: "var(--color-chart-3)" }, { key: "churned", label: "Churned", color: "var(--color-chart-1)" }]}
              valueFormat={(n) => \`$\${n}k\`}
              height={260}
              legendPosition="top"
              barSize={26}
            />
          </section>
        </div>

        <section className="rounded-xl border bg-card shadow-xs">
          <div className="flex flex-wrap items-center justify-between gap-2 px-5 pt-5">
            <div>
              <h2 className="text-base font-semibold tracking-tight">Cohort retention</h2>
              <p className="text-sm text-muted-foreground">Share of customers still paying, by signup month</p>
            </div>
            <span className="flex items-center gap-1.5 text-xs text-muted-foreground"><Info className="size-3.5" /> Revenue-weighted retention is in Reports</span>
          </div>
          <div className="mt-4 overflow-x-auto px-5 pb-5">
            <table className="w-full min-w-[620px] border-separate border-spacing-1 text-sm">
              <thead>
                <tr className="text-xs text-muted-foreground">
                  <th className="px-2 py-1 text-left font-medium">Cohort</th>
                  <th className="px-2 py-1 text-right font-medium">Customers</th>
                  {Array.from({ length: 6 }, (_, i) => <th key={i} className="px-2 py-1 text-center font-medium">M{i}</th>)}
                </tr>
              </thead>
              <tbody>
                {COHORTS.map((c) => (
                  <tr key={c.cohort}>
                    <td className="whitespace-nowrap px-2 py-1 font-medium">{c.cohort}</td>
                    <td className="px-2 py-1 text-right tabular-nums text-muted-foreground">{c.customers}</td>
                    {Array.from({ length: 6 }, (_, i) => {
                      const v = c.retention[i]
                      if (v == null) return <td key={i} className="rounded-md bg-muted/40" />
                      const t = (v - 65) / 35
                      return (
                        <td
                          key={i}
                          className={cn("h-9 rounded-md text-center text-xs font-medium tabular-nums", t > 0.55 ? "text-primary-foreground" : "text-foreground")}
                          style={{ background: \`color-mix(in oklab, var(--color-primary) \${Math.round(18 + t * 72)}%, transparent)\` }}
                        >
                          {v}%
                        </td>
                      )
                    })}
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </section>
      </div>
    </div>
  )
}
`;export{e as default};