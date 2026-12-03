var e=`// SPDX-License-Identifier: MIT
// Copyright (c) 2026 Senova Systems LLC and contributors
"use client"
import * as React from "react"
import { AreaChart as AreaIcon, BarChart3, Calendar, Download, LineChart as LineIcon, PieChart, Save, Share2 } from "@/components/ui/icons"
import { BarChart } from "@/components/ui/bar-chart"
import { LineChart } from "@/components/ui/line-chart"
import { AreaChart } from "@/components/ui/area-chart"
import { DonutChart } from "@/components/ui/donut-chart"
import { Button } from "@/components/ui/button"
import { Select, SelectItem } from "@/components/ui/select"
import { Switch } from "@/components/ui/switch"
import { Tabs, TabList, Tab } from "@/components/ui/tabs"
import { Badge } from "@/components/ui/badge"
import { Toaster, toast } from "@/components/ui/toast"
import { Dialog, DialogContent, DialogHeader, DialogTitle, DialogDescription, DialogFooter } from "@/components/ui/dialog"
import { TextField } from "@/components/ui/text-field"
import { cn, formatCurrency } from "@/lib/utils"
import type { Meta } from "@/lib/meta"

export const meta = {
  title: "Report builder: chart type, metric and breakdown",
  description: "A lightweight report builder: choose a metric, group-by and date range, switch between bar, line, area and donut views, and read the numbers in a table below.",
  category: "CRM",
  tags: ["crm", "reports", "analytics", "chart", "report builder", "metrics", "dashboard"],
  agent: "Use as /reports/new. Replace DATA (rows per month per segment) and METRICS. Everything is computed client-side from DATA; swap in a query to your warehouse.",
  height: 880,
} satisfies Meta

type MetricId = "revenue" | "jobs" | "newCustomers"
type GroupId = "segment" | "crew"

const METRICS: { id: MetricId; label: string; format: (n: number) => string }[] = [
  { id: "revenue", label: "Revenue", format: (n) => formatCurrency(n) },
  { id: "jobs", label: "Jobs completed", format: (n) => n.toLocaleString() },
  { id: "newCustomers", label: "New customers", format: (n) => n.toLocaleString() },
]

const MONTHS = ["Jun", "Jul", "Aug", "Sep", "Oct", "Nov"]

const GROUPS: Record<GroupId, { label: string; keys: string[] }> = {
  segment: { label: "Customer segment", keys: ["Residential", "Commercial", "Move-out", "Post-construction"] },
  crew: { label: "Crew", keys: ["Crew A", "Crew B", "Crew C"] },
}

// Base values per metric and series; each month is scaled by a small seasonal curve.
const BASE: Record<MetricId, Record<string, number>> = {
  revenue: { Residential: 38000, Commercial: 52000, "Move-out": 9400, "Post-construction": 7800, "Crew A": 41000, "Crew B": 36000, "Crew C": 30200 },
  jobs: { Residential: 312, Commercial: 188, "Move-out": 41, "Post-construction": 12, "Crew A": 214, "Crew B": 189, "Crew C": 150 },
  newCustomers: { Residential: 34, Commercial: 6, "Move-out": 18, "Post-construction": 3, "Crew A": 22, "Crew B": 21, "Crew C": 18 },
}
const SEASON = [0.86, 0.92, 1.04, 0.97, 1.06, 1.12]
const JITTER: Record<string, number[]> = {
  Residential: [1, 1.03, 0.97, 1.02, 1, 1.05], Commercial: [1, 0.98, 1.02, 1.04, 1.06, 1.03], "Move-out": [1.2, 1.3, 1.4, 0.9, 0.8, 0.95],
  "Post-construction": [0.6, 0.9, 1.4, 1.1, 0.8, 1.3], "Crew A": [1, 1.02, 1, 1.05, 1.03, 1.06], "Crew B": [0.97, 1, 1.04, 0.98, 1.01, 1.02], "Crew C": [0.9, 0.95, 1.02, 1.04, 1.08, 1.1],
}

const CHARTS = [
  { id: "bar", label: "Bar", icon: <BarChart3 /> },
  { id: "line", label: "Line", icon: <LineIcon /> },
  { id: "area", label: "Area", icon: <AreaIcon /> },
  { id: "donut", label: "Donut", icon: <PieChart /> },
]

export default function CrmReports() {
  const [chart, setChart] = React.useState("bar")
  const [metric, setMetric] = React.useState<MetricId>("revenue")
  const [group, setGroup] = React.useState<GroupId>("segment")
  const [stacked, setStacked] = React.useState(true)
  const m = METRICS.find((x) => x.id === metric)!
  const keys = GROUPS[group].keys

  const data = MONTHS.map((month, i) => {
    const row: Record<string, string | number> = { month }
    keys.forEach((k) => { row[k] = Math.round(BASE[metric][k]! * SEASON[i]! * JITTER[k]![i]!) })
    return row
  })
  const totals = keys.map((k) => ({ name: k, value: data.reduce((s, r) => s + (r[k] as number), 0) }))
  const grand = totals.reduce((s, t) => s + t.value, 0)
  const series = keys.map((k) => ({ key: k, label: k }))
  const valueFormat = metric === "revenue" ? "currency" : "number"
  const [name, setName] = React.useState<string | null>(null)
  const [draftName, setDraftName] = React.useState("")
  const title = \`\${m.label} by \${GROUPS[group].label.toLowerCase()}\`
  const slug = (name ?? title).toLowerCase().replace(/[^a-z0-9]+/g, "-").replace(/(^-|-$)/g, "")
  const exportCsv = () => {
    const rows = [[GROUPS[group].label, ...MONTHS, "Total"], ...totals.map((t) => [t.name, ...data.map((r) => r[t.name] as number), t.value])]
    const a = document.createElement("a")
    a.href = URL.createObjectURL(new Blob([rows.map((r) => r.join(",")).join("\\n")], { type: "text/csv" }))
    a.download = \`\${slug}.csv\`
    a.click()
    URL.revokeObjectURL(a.href)
    toast.success(\`Downloaded \${slug}.csv\`, { description: \`\${totals.length} rows × \${MONTHS.length} months\` })
  }

  return (
    <div className="min-h-[880px] bg-background text-foreground">
      <div className="border-b px-4 py-4 sm:px-6">
        <div className="mx-auto flex max-w-6xl flex-wrap items-center justify-between gap-3">
          <div className="min-w-0">
            <p className="text-xs text-muted-foreground">Reports / {name ?? "Untitled report"}</p>
            <h1 className="truncate text-xl font-semibold tracking-tight">{m.label} by {GROUPS[group].label.toLowerCase()}</h1>
          </div>
          <div className="flex items-center gap-2">
            <Button variant="ghost" size="sm" onPress={() => { navigator.clipboard?.writeText(\`https://app.brightside.clean/reports/\${slug}\`).catch(() => {}); toast.success("Share link copied", { description: "Anyone on your team with the link can view this report." }) }}><Share2 /> Share</Button>
            <Button variant="outline" size="sm" onPress={exportCsv}><Download /> CSV</Button>
            <Dialog onOpenChange={(o) => { if (o) setDraftName(name ?? title) }}>
              <Button size="sm"><Save /> Save report</Button>
              <DialogContent size="sm">
                {({ close }) => (
                  <form
                    className="flex flex-col gap-4"
                    onSubmit={(e) => {
                      e.preventDefault()
                      if (!draftName.trim()) return
                      setName(draftName.trim())
                      toast.success(\`Saved “\${draftName.trim()}”\`, { description: "Find it under Reports → Saved." })
                      close()
                    }}
                  >
                    <DialogHeader>
                      <DialogTitle>Save report</DialogTitle>
                      <DialogDescription>Keeps the metric, grouping and chart type.</DialogDescription>
                    </DialogHeader>
                    <TextField label="Report name" value={draftName} onChange={setDraftName} isRequired autoFocus />
                    <DialogFooter>
                      <Button variant="outline" onPress={close}>Cancel</Button>
                      <Button type="submit" isDisabled={!draftName.trim()}>Save</Button>
                    </DialogFooter>
                  </form>
                )}
              </DialogContent>
            </Dialog>
          </div>
        </div>
      </div>

      <div className="mx-auto grid max-w-6xl gap-6 px-4 py-6 sm:px-6 lg:grid-cols-[260px_minmax(0,1fr)]">
        <aside className="flex flex-col gap-4 rounded-xl border bg-card p-4 lg:self-start">
          <h2 className="text-xs font-medium uppercase tracking-wider text-muted-foreground">Configure</h2>
          <Select label="Metric" selectedKey={metric} onSelectionChange={(k) => setMetric(k as MetricId)}>
            {METRICS.map((x) => <SelectItem key={x.id} id={x.id}>{x.label}</SelectItem>)}
          </Select>
          <Select label="Group by" selectedKey={group} onSelectionChange={(k) => setGroup(k as GroupId)}>
            {(Object.keys(GROUPS) as GroupId[]).map((g) => <SelectItem key={g} id={g}>{GROUPS[g].label}</SelectItem>)}
          </Select>
          <Select label="Date range" defaultSelectedKey="6m">
            <SelectItem id="6m">Last 6 months</SelectItem>
            <SelectItem id="q">This quarter</SelectItem>
            <SelectItem id="ytd">Year to date</SelectItem>
          </Select>
          <Switch isSelected={stacked} onChange={setStacked} isDisabled={chart === "line" || chart === "donut"} description="Bar and area only">Stack series</Switch>
          <div className="rounded-lg bg-muted/50 p-3 text-xs text-muted-foreground">
            <span className="flex items-center gap-1.5 font-medium text-foreground"><Calendar className="size-3.5" /> Jun 1 – Nov 28, 2026</span>
            <span className="mt-1 block">Data refreshed 6 minutes ago</span>
          </div>
        </aside>

        <div className="flex min-w-0 flex-col gap-6">
          <section className="relative overflow-hidden rounded-xl border bg-card">
            <div className="flex flex-wrap items-start justify-between gap-3 px-5 pt-5">
              <div>
                <div className="text-sm text-muted-foreground">Total {m.label.toLowerCase()}</div>
                <div className="mt-1 flex items-center gap-2">
                  <span className="text-2xl font-semibold tabular-nums tracking-tight">{m.format(grand)}</span>
                  <Badge variant="success" size="sm">+12.6% vs prior</Badge>
                </div>
              </div>
              <Tabs variant="segment" selectedKey={chart} onSelectionChange={(k) => setChart(String(k))}>
                <TabList aria-label="Chart type">
                  {CHARTS.map((c) => <Tab key={c.id} id={c.id} icon={c.icon} aria-label={c.label}><span className="hidden sm:inline">{c.label}</span></Tab>)}
                </TabList>
              </Tabs>
            </div>
            <div className="px-5 pb-5 pt-4">
              {chart === "bar" ? (
                <BarChart key={\`b-\${metric}-\${group}-\${stacked}\`} data={data} index="month" series={series} type={stacked ? "stacked" : "grouped"} height={300} valueFormat={valueFormat} showLegend legendPosition="bottom" />
              ) : chart === "line" ? (
                <LineChart key={\`l-\${metric}-\${group}\`} data={data} index="month" series={series} height={300} valueFormat={valueFormat} legendPosition="bottom" />
              ) : chart === "area" ? (
                <AreaChart key={\`a-\${metric}-\${group}-\${stacked}\`} data={data} index="month" series={series} type={stacked ? "stacked" : "default"} height={300} valueFormat={valueFormat} showLegend legendPosition="bottom" />
              ) : (
                <DonutChart key={\`d-\${metric}-\${group}\`} data={totals} height={280} valueFormat={valueFormat} centerLabel={\`Total \${m.label.toLowerCase()}\`} />
              )}
            </div>
          </section>

          <section className="overflow-hidden rounded-xl border bg-card">
            <div className="overflow-x-auto">
              <table className="w-full min-w-[600px] text-sm">
                <thead className="bg-muted/40 text-xs text-muted-foreground">
                  <tr>
                    <th className="px-4 py-2.5 text-left font-medium">{GROUPS[group].label}</th>
                    {MONTHS.map((mo) => <th key={mo} className="px-3 py-2.5 text-right font-medium">{mo}</th>)}
                    <th className="px-4 py-2.5 text-right font-medium">Total</th>
                    <th className="px-4 py-2.5 text-right font-medium">Share</th>
                  </tr>
                </thead>
                <tbody className="divide-y">
                  {totals.map((t, i) => (
                    <tr key={t.name}>
                      <td className="px-4 py-2.5 font-medium"><span className="inline-flex items-center gap-2"><span className="size-2 rounded-full" style={{ background: \`var(--color-chart-\${(i % 5) + 1})\` }} />{t.name}</span></td>
                      {data.map((r) => <td key={r.month as string} className="px-3 py-2.5 text-right tabular-nums text-muted-foreground">{m.format(r[t.name] as number)}</td>)}
                      <td className="px-4 py-2.5 text-right font-medium tabular-nums">{m.format(t.value)}</td>
                      <td className={cn("px-4 py-2.5 text-right tabular-nums")}>{Math.round((t.value / grand) * 100)}%</td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          </section>
        </div>
      </div>
      <Toaster />
    </div>
  )
}
`;export{e as default};