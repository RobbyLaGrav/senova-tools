var e=`// SPDX-License-Identifier: MIT
// Copyright (c) 2026 Senova Systems LLC and contributors
"use client"
import * as React from "react"
import { Download, Target, TrendingUp } from "@/components/ui/icons"
import { BarChart } from "@/components/ui/bar-chart"
import { ChartCard } from "@/components/ui/chart-card"
import { Stat, StatGroup } from "@/components/ui/stat"
import { Avatar } from "@/components/ui/avatar"
import { Badge } from "@/components/ui/badge"
import { Button } from "@/components/ui/button"
import { SegmentedControl, SegmentedControlItem } from "@/components/ui/segmented-control"
import { Toaster, toast } from "@/components/ui/toast"
import { cn, formatCurrency, formatCompact } from "@/lib/utils"
import type { Meta } from "@/lib/meta"

export const meta = {
  title: "Forecast: quota attainment and commit",
  description: "A sales forecast with closed, commit and best-case by month, quota attainment bars per rep and a forecast-category breakdown you can switch by quarter.",
  category: "CRM",
  tags: ["crm", "forecast", "quota", "sales", "commit", "best case", "attainment", "revenue"],
  agent: "Use as /forecast for sales managers. Replace FORECAST and REPS per quarter; categories follow Closed / Commit / Best case. Quarter switch swaps datasets locally.",
  height: 860,
} satisfies Meta

type Quarter = "q4" | "q1"

const FORECAST: Record<Quarter, { label: string; quota: number; months: { month: string; closed: number; commit: number; best: number }[] }> = {
  q4: {
    label: "Q4 FY26",
    quota: 360000,
    months: [
      { month: "Oct", closed: 112400, commit: 0, best: 0 },
      { month: "Nov", closed: 98600, commit: 14200, best: 8800 },
      { month: "Dec", closed: 18400, commit: 71000, best: 46500 },
    ],
  },
  q1: {
    label: "Q1 FY27",
    quota: 390000,
    months: [
      { month: "Jan", closed: 0, commit: 96400, best: 52000 },
      { month: "Feb", closed: 0, commit: 48200, best: 61000 },
      { month: "Mar", closed: 0, commit: 22800, best: 74500 },
    ],
  },
}

const REPS: Record<Quarter, { name: string; region: string; quota: number; closed: number; commit: number; best: number }[]> = {
  q4: [
    { name: "Maya Chen", region: "Commercial · Central", quota: 120000, closed: 96800, commit: 38000, best: 21000 },
    { name: "Diego Alvarez", region: "Commercial · North", quota: 100000, closed: 71200, commit: 31200, best: 9800 },
    { name: "Priya Raman", region: "Residential", quota: 80000, closed: 41800, commit: 9800, best: 18500 },
    { name: "Tom Becker", region: "Medical & specialty", quota: 60000, closed: 19600, commit: 6200, best: 6000 },
  ],
  q1: [
    { name: "Maya Chen", region: "Commercial · Central", quota: 130000, closed: 0, commit: 71200, best: 42000 },
    { name: "Diego Alvarez", region: "Commercial · North", quota: 110000, closed: 0, commit: 48600, best: 51000 },
    { name: "Priya Raman", region: "Residential", quota: 85000, closed: 0, commit: 28800, best: 61500 },
    { name: "Tom Becker", region: "Medical & specialty", quota: 65000, closed: 0, commit: 18800, best: 33000 },
  ],
}

function AttainmentBar({ quota, closed, commit, best }: { quota: number; closed: number; commit: number; best: number }) {
  const max = Math.max(quota, closed + commit + best) * 1.05
  const pct = (n: number) => \`\${(n / max) * 100}%\`
  return (
    <div className="relative h-3 w-full overflow-hidden rounded-full bg-muted" role="img" aria-label={\`\${Math.round((closed / quota) * 100)}% of quota closed\`}>
      <div className="absolute inset-0 flex">
        <span className="h-full bg-chart-1" style={{ width: pct(closed) }} />
        <span className="h-full bg-chart-1/55" style={{ width: pct(commit) }} />
        <span className="h-full bg-[repeating-linear-gradient(135deg,var(--color-chart-1)_0_3px,transparent_3px_6px)] opacity-40" style={{ width: pct(best) }} />
      </div>
      <span className="absolute inset-y-[-2px] w-0.5 rounded-full bg-foreground" style={{ left: pct(quota) }} />
    </div>
  )
}

export default function CrmSalesForecast() {
  const [q, setQ] = React.useState<Quarter>("q4")
  const f = FORECAST[q]
  const reps = REPS[q]
  const closed = f.months.reduce((s, m) => s + m.closed, 0)
  const commit = f.months.reduce((s, m) => s + m.commit, 0)
  const best = f.months.reduce((s, m) => s + m.best, 0)
  const gap = Math.max(0, f.quota - closed - commit)
  const exportCsv = () => {
    const rows = [["Rep", "Region", "Quota", "Closed", "Commit", "Best case"], ...reps.map((r) => [r.name, r.region, r.quota, r.closed, r.commit, r.best])]
    const a = document.createElement("a")
    a.href = URL.createObjectURL(new Blob([rows.map((r) => r.join(",")).join("\\n")], { type: "text/csv" }))
    a.download = \`forecast-\${q}.csv\`
    a.click()
    URL.revokeObjectURL(a.href)
    toast.success(\`Exported forecast-\${q}.csv\`, { description: \`\${f.label} · \${reps.length} reps\` })
  }

  return (
    <div className="min-h-[860px] bg-background px-4 py-8 text-foreground sm:px-6 lg:px-8">
      <div className="mx-auto flex max-w-6xl flex-col gap-6">
        <div className="flex flex-wrap items-end justify-between gap-4">
          <div>
            <p className="flex items-center gap-1.5 text-sm text-muted-foreground"><Target className="size-4" /> Team quota {formatCurrency(f.quota)}</p>
            <h1 className="text-2xl font-semibold tracking-tight">Sales forecast</h1>
          </div>
          <div className="flex items-center gap-2">
            <SegmentedControl aria-label="Quarter" value={q} onChange={(v) => setQ(v as Quarter)} size="sm">
              <SegmentedControlItem value="q4">Q4 FY26</SegmentedControlItem>
              <SegmentedControlItem value="q1">Q1 FY27</SegmentedControlItem>
            </SegmentedControl>
            <Button variant="outline" size="sm" onPress={exportCsv}><Download /> Export</Button>
          </div>
        </div>

        <StatGroup>
          <Stat variant="plain" label="Closed won" value={formatCurrency(closed)} footnote={\`\${Math.round((closed / f.quota) * 100)}% of quota\`} />
          <Stat variant="plain" label="Commit" value={formatCurrency(commit)} footnote="High-confidence, rep-called" />
          <Stat variant="plain" label="Best case" value={formatCurrency(best)} footnote="Upside if it breaks our way" />
          <Stat variant="plain" label="Gap to quota" value={formatCurrency(gap)} delta={gap === 0 ? "Covered" : \`\${Math.round((gap / f.quota) * 100)}% short\`} trend={gap === 0 ? "up" : "down"} />
        </StatGroup>

        <div className="grid gap-6 lg:grid-cols-[minmax(0,1.3fr)_minmax(0,1fr)]">
          <ChartCard
            title={\`Forecast by month · \${f.label}\`}
            value={formatCurrency(closed + commit)}
            deltaLabel={<span className="inline-flex items-center gap-1"><TrendingUp className="size-3.5" /> closed + commit</span>}
          >
            <BarChart
              key={q}
              data={f.months}
              index="month"
              series={[
                { key: "closed", label: "Closed", color: "var(--color-chart-1)" },
                { key: "commit", label: "Commit", color: "color-mix(in oklab, var(--color-chart-1) 55%, transparent)" },
                { key: "best", label: "Best case", color: "color-mix(in oklab, var(--color-chart-1) 22%, transparent)" },
              ]}
              type="stacked"
              height={260}
              barSize={56}
              valueFormat={(v) => \`$\${formatCompact(v)}\`}
              showLegend
              legendPosition="bottom"
            />
          </ChartCard>

          <section className="flex flex-col rounded-xl border bg-card">
            <header className="px-5 pt-5">
              <h2 className="text-sm font-medium text-muted-foreground">Quota attainment</h2>
              <div className="mt-2 flex flex-wrap gap-3 text-xs text-muted-foreground">
                <span className="inline-flex items-center gap-1.5"><span className="size-2 rounded-full bg-chart-1" />Closed</span>
                <span className="inline-flex items-center gap-1.5"><span className="size-2 rounded-full bg-chart-1/55" />Commit</span>
                <span className="inline-flex items-center gap-1.5"><span className="size-2 rounded-full bg-chart-1/25" />Best case</span>
                <span className="inline-flex items-center gap-1.5"><span className="h-3 w-0.5 rounded-full bg-foreground" />Quota</span>
              </div>
            </header>
            <ul className="flex flex-1 flex-col justify-around gap-5 p-5">
              {reps.map((r) => {
                const att = Math.round(((r.closed + r.commit) / r.quota) * 100)
                return (
                  <li key={r.name}>
                    <div className="mb-2 flex items-center gap-3">
                      <Avatar name={r.name} size="sm" />
                      <div className="min-w-0 flex-1">
                        <div className="truncate text-sm font-medium">{r.name}</div>
                        <div className="truncate text-xs text-muted-foreground">{r.region}</div>
                      </div>
                      <div className="text-right">
                        <div className={cn("text-sm font-semibold tabular-nums", att >= 100 ? "text-success" : att < 60 ? "text-destructive" : "")}>{att}%</div>
                        <div className="text-[11px] tabular-nums text-muted-foreground">of {formatCompact(r.quota)}</div>
                      </div>
                    </div>
                    <AttainmentBar {...r} />
                  </li>
                )
              })}
            </ul>
          </section>
        </div>

        <section className="overflow-hidden rounded-xl border bg-card">
          <div className="overflow-x-auto">
            <table className="w-full min-w-[640px] text-sm">
              <thead className="bg-muted/40 text-left text-xs text-muted-foreground">
                <tr>
                  <th className="px-5 py-2.5 font-medium">Rep</th>
                  <th className="px-5 py-2.5 text-right font-medium">Quota</th>
                  <th className="px-5 py-2.5 text-right font-medium">Closed</th>
                  <th className="px-5 py-2.5 text-right font-medium">Commit</th>
                  <th className="px-5 py-2.5 text-right font-medium">Best case</th>
                  <th className="px-5 py-2.5 text-right font-medium">Forecast call</th>
                </tr>
              </thead>
              <tbody className="divide-y">
                {reps.map((r) => {
                  const call = r.closed + r.commit
                  return (
                    <tr key={r.name}>
                      <td className="px-5 py-3 font-medium">{r.name}</td>
                      <td className="px-5 py-3 text-right tabular-nums text-muted-foreground">{formatCurrency(r.quota)}</td>
                      <td className="px-5 py-3 text-right tabular-nums">{formatCurrency(r.closed)}</td>
                      <td className="px-5 py-3 text-right tabular-nums">{formatCurrency(r.commit)}</td>
                      <td className="px-5 py-3 text-right tabular-nums text-muted-foreground">{formatCurrency(r.best)}</td>
                      <td className="px-5 py-3 text-right">
                        <Badge variant={call >= r.quota ? "success" : call >= r.quota * 0.8 ? "warning" : "destructive"} className="tabular-nums">{formatCurrency(call)}</Badge>
                      </td>
                    </tr>
                  )
                })}
              </tbody>
            </table>
          </div>
        </section>
      </div>
      <Toaster />
    </div>
  )
}
`;export{e as default};