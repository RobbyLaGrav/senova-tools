var e=`// SPDX-License-Identifier: MIT
// Copyright (c) 2026 Senova Systems LLC and contributors
"use client"
import * as React from "react"
import { Megaphone, MousePointerClick, Plus, Target, Wallet } from "@/components/ui/icons"
import { Stat, StatGroup } from "@/components/ui/stat"
import { BarChart } from "@/components/ui/bar-chart"
import { DonutChart } from "@/components/ui/donut-chart"
import { DataGrid, type DataGridColumn } from "@/components/ui/data-grid"
import { Badge } from "@/components/ui/badge"
import { Button } from "@/components/ui/button"
import { Switch } from "@/components/ui/switch"
import { Sparkline } from "@/components/ui/sparkline"
import { Select, SelectItem } from "@/components/ui/select"
import type { Meta } from "@/lib/meta"

export const meta = {
  title: "Dashboard: marketing campaigns",
  description: "Growth marketing dashboard: spend, CPA and ROAS tiles, channel performance bars with metric switcher, attribution donut and a sortable campaigns grid with live on/off switches.",
  category: "Dashboard",
  tags: ["marketing", "campaigns", "roas", "cpa", "channels", "attribution", "ads"],
  agent: "Use for performance marketing teams. Replace CHANNELS, ATTRIBUTION and CAMPAIGNS with ad-platform data. The metric select re-plots channel bars; switches toggle campaign status locally.",
  height: 940,
} satisfies Meta

const CHANNELS = [
  { channel: "Google Ads", spend: 42.1, revenue: 168.4, conversions: 1840 },
  { channel: "Meta", spend: 31.6, revenue: 101.1, conversions: 1520 },
  { channel: "LinkedIn", spend: 18.2, revenue: 61.9, conversions: 410 },
  { channel: "TikTok", spend: 9.4, revenue: 22.6, conversions: 640 },
  { channel: "Newsletter", spend: 3.1, revenue: 28.4, conversions: 390 },
  { channel: "Podcasts", spend: 6.8, revenue: 14.9, conversions: 120 },
]

const ATTRIBUTION = [
  { name: "Paid search", value: 38 },
  { name: "Paid social", value: 27 },
  { name: "Organic", value: 19 },
  { name: "Email", value: 10 },
  { name: "Referral", value: 6 },
]

interface Campaign {
  id: string
  name: string
  channel: string
  status: "Active" | "Paused" | "Ended"
  spend: number
  conversions: number
  cpa: number
  roas: number
  trend: number[]
}

const CAMPAIGNS: Campaign[] = [
  { id: "c1", name: "Black Friday · Retargeting", channel: "Meta", status: "Active", spend: 12400, conversions: 612, cpa: 20.26, roas: 4.8, trend: [3, 4, 5, 7, 9, 12, 15] },
  { id: "c2", name: "Brand search · US", channel: "Google Ads", status: "Active", spend: 8900, conversions: 740, cpa: 12.03, roas: 6.1, trend: [8, 8, 9, 9, 10, 10, 11] },
  { id: "c3", name: "Ops leaders · ABM", channel: "LinkedIn", status: "Active", spend: 7600, conversions: 96, cpa: 79.17, roas: 3.4, trend: [2, 3, 3, 4, 4, 5, 5] },
  { id: "c4", name: "Creator UGC test", channel: "TikTok", status: "Paused", spend: 3200, conversions: 188, cpa: 17.02, roas: 2.1, trend: [6, 5, 5, 4, 3, 3, 2] },
  { id: "c5", name: "Competitor keywords", channel: "Google Ads", status: "Active", spend: 6100, conversions: 214, cpa: 28.5, roas: 2.9, trend: [4, 4, 5, 5, 5, 6, 6] },
  { id: "c6", name: "Holiday gift guide", channel: "Newsletter", status: "Active", spend: 900, conversions: 132, cpa: 6.82, roas: 9.4, trend: [1, 2, 4, 6, 7, 9, 10] },
  { id: "c7", name: "Q3 webinar promo", channel: "LinkedIn", status: "Ended", spend: 4300, conversions: 71, cpa: 60.56, roas: 1.6, trend: [5, 6, 6, 5, 3, 2, 1] },
  { id: "c8", name: "Lookalike 2% · EU", channel: "Meta", status: "Paused", spend: 2800, conversions: 104, cpa: 26.92, roas: 2.4, trend: [3, 3, 4, 4, 3, 3, 3] },
]

const METRIC_LABEL = { revenue: "Attributed revenue", spend: "Spend", conversions: "Conversions" }

export default function DashboardMarketing() {
  const [metric, setMetric] = React.useState<"revenue" | "spend" | "conversions">("revenue")
  const [live, setLive] = React.useState<Record<string, boolean>>(() => Object.fromEntries(CAMPAIGNS.map((c) => [c.id, c.status === "Active"])))

  const columns: DataGridColumn<Campaign>[] = [
    {
      id: "name",
      header: "Campaign",
      sortable: true,
      cell: (c) => (
        <div className="min-w-0">
          <p className="truncate font-medium">{c.name}</p>
          <p className="text-xs text-muted-foreground">{c.channel}</p>
        </div>
      ),
    },
    {
      id: "status",
      header: "Status",
      value: (c) => (c.status === "Ended" ? "Ended" : live[c.id] ? "Active" : "Paused"),
      cell: (c) =>
        c.status === "Ended" ? (
          <Badge variant="secondary" size="sm">Ended</Badge>
        ) : (
          <Switch size="sm" aria-label={\`\${c.name} active\`} isSelected={live[c.id]} onChange={(v) => setLive((l) => ({ ...l, [c.id]: v }))}>
            <span className="text-xs text-muted-foreground">{live[c.id] ? "Active" : "Paused"}</span>
          </Switch>
        ),
    },
    { id: "spend", header: "Spend", sortable: true, align: "end", cell: (c) => <span className="tabular-nums">\${c.spend.toLocaleString()}</span> },
    { id: "conversions", header: "Conv.", sortable: true, align: "end", cell: (c) => <span className="tabular-nums">{c.conversions}</span> },
    { id: "cpa", header: "CPA", sortable: true, align: "end", cell: (c) => <span className="tabular-nums">\${c.cpa.toFixed(2)}</span> },
    { id: "roas", header: "ROAS", sortable: true, align: "end", cell: (c) => <span className={c.roas >= 3 ? "font-medium tabular-nums text-success" : "tabular-nums"}>{c.roas.toFixed(1)}×</span> },
    { id: "trend", header: "7 days", label: "Trend", searchable: false, cell: (c) => <Sparkline data={c.trend} width={72} height={24} color="trend" label={\`\${c.name} conversions trend\`} /> },
  ]

  return (
    <div className="min-h-svh bg-background">
      <div className="mx-auto flex max-w-7xl flex-col gap-6 p-4 sm:p-6 lg:p-8">
        <header className="flex flex-col gap-4 sm:flex-row sm:items-end sm:justify-between">
          <div>
            <p className="text-sm font-medium text-primary">Brightwave Growth</p>
            <h1 className="mt-1 text-2xl font-semibold tracking-tight">Campaign performance</h1>
            <p className="mt-1 text-sm text-muted-foreground">November 1–28 · all paid and owned channels</p>
          </div>
          <Button size="sm"><Plus /> New campaign</Button>
        </header>

        <StatGroup className="sm:grid-cols-2 sm:grid-flow-row lg:grid-flow-col lg:grid-cols-none">
          <Stat variant="plain" label="Ad spend" value="$111.2k" delta={9.4} invertTrend deltaLabel="vs Oct" icon={<Wallet />} />
          <Stat variant="plain" label="Attributed revenue" value="$397.3k" delta={21.8} deltaLabel="vs Oct" icon={<Target />} />
          <Stat variant="plain" label="Blended CPA" value="$22.48" delta={-6.1} invertTrend deltaLabel="vs Oct" icon={<MousePointerClick />} />
          <Stat variant="plain" label="ROAS" value="3.57×" delta={11.3} deltaLabel="vs Oct" icon={<Megaphone />} />
        </StatGroup>

        <div className="grid gap-5 lg:grid-cols-[minmax(0,1.7fr)_minmax(0,1fr)]">
          <section className="min-w-0 rounded-xl border bg-card p-5 shadow-xs">
            <div className="flex flex-wrap items-center justify-between gap-3">
              <h2 className="text-sm font-semibold">Channel performance</h2>
              <Select aria-label="Metric" selectedKey={metric} onSelectionChange={(k) => setMetric(k as typeof metric)} className="w-48">
                <SelectItem id="revenue">Attributed revenue</SelectItem>
                <SelectItem id="spend">Spend</SelectItem>
                <SelectItem id="conversions">Conversions</SelectItem>
              </Select>
            </div>
            <BarChart
              key={metric}
              className="mt-4"
              data={CHANNELS}
              index="channel"
              series={[{ key: metric, label: METRIC_LABEL[metric], color: metric === "spend" ? "var(--color-chart-4)" : metric === "conversions" ? "var(--color-chart-2)" : "var(--color-chart-1)" }]}
              valueFormat={metric === "conversions" ? "number" : (n) => \`$\${n}k\`}
              showValues
              height={250}
              barSize={36}
            />
          </section>
          <section className="min-w-0 rounded-xl border bg-card p-5 shadow-xs">
            <h2 className="text-sm font-semibold">Conversions by source</h2>
            <p className="text-xs text-muted-foreground">Data-driven attribution</p>
            <DonutChart className="mt-4" data={ATTRIBUTION} height={180} valueFormat={(n) => \`\${n}%\`} showPercent={false} legendPosition="bottom" centerLabel="Conversions" centerValue="4,920" label="Conversions by source" />
          </section>
        </div>

        <section className="min-w-0">
          <h2 className="mb-3 text-base font-semibold tracking-tight">Campaigns</h2>
          <DataGrid aria-label="Campaigns" columns={columns} rows={CAMPAIGNS} searchPlaceholder="Search campaigns…" selectionMode="none" defaultPageSize={6} pageSizeOptions={[6, 12]} defaultSort={{ column: "roas", direction: "descending" }} />
        </section>
      </div>
    </div>
  )
}
`;export{e as default};