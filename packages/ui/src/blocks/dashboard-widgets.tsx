// SPDX-License-Identifier: MIT
// Copyright (c) 2026 Senova Systems LLC and contributors
"use client"
import * as React from "react"
import { MoreHorizontal, Plus, RotateCw } from "@/components/ui/icons"
import { ChartCard } from "@/components/ui/chart-card"
import { LineChart } from "@/components/ui/line-chart"
import { RadarChart } from "@/components/ui/radar-chart"
import { PieChart } from "@/components/ui/pie-chart"
import { ScatterChart } from "@/components/ui/scatter-chart"
import { Heatmap } from "@/components/ui/heatmap"
import { Gauge } from "@/components/ui/gauge"
import { BarList } from "@/components/ui/bar-list"
import { Sparkline } from "@/components/ui/sparkline"
import { Button } from "@/components/ui/button"
import { Menu, MenuItem, MenuPopover, MenuTrigger } from "@/components/ui/menu"
import type { Meta } from "@/lib/meta"

export const meta = {
  title: "Dashboard: mixed widget grid",
  description: "A configurable-looking widget board mixing chart types: sessions line with period picker, radar, pie, scatter, contribution heatmap, utilisation gauge, top-list and sparkline tiles.",
  category: "Dashboard",
  tags: ["widgets", "chart grid", "custom dashboard", "bento", "mixed charts", "board"],
  agent: "Use as a starting point for user-customisable dashboards. Each widget is a ChartCard; replace its data and period handler. The ⋯ menus are where remove/duplicate/resize actions would go.",
  height: 1000,
} satisfies Meta

const SESSIONS: Record<string, { d: string; web: number; ios: number; android: number }[]> = {
  "7d": ["Sat", "Sun", "Mon", "Tue", "Wed", "Thu", "Fri"].map((d, i) => ({ d, web: [4.1, 3.6, 5.2, 5.6, 5.4, 5.9, 6.2][i], ios: [2.8, 3.1, 2.6, 2.7, 2.9, 3.0, 3.4][i], android: [1.9, 2.2, 1.7, 1.8, 1.9, 2.0, 2.3][i] })),
  "30d": Array.from({ length: 30 }, (_, i) => ({ d: `Nov ${i + 1}`, web: Math.round((4.4 + i * 0.05 + Math.sin(i / 2) * 0.6) * 10) / 10, ios: Math.round((2.6 + i * 0.02 + Math.cos(i / 3) * 0.3) * 10) / 10, android: Math.round((1.7 + i * 0.015 + Math.sin(i / 4) * 0.2) * 10) / 10 })),
}

const RADAR = [
  { skill: "Speed", us: 86, them: 72 },
  { skill: "Reliability", us: 92, them: 80 },
  { skill: "Design", us: 78, them: 85 },
  { skill: "Support", us: 88, them: 64 },
  { skill: "Price", us: 70, them: 76 },
  { skill: "Integrations", us: 74, them: 82 },
]

const PLANS = [
  { name: "Free", value: 6120 },
  { name: "Pro", value: 2840 },
  { name: "Team & Enterprise", value: 1550 },
]

const ACCOUNTS = [
  { seats: 12, arr: 14, nps: 40, segment: "SMB" },
  { seats: 28, arr: 32, nps: 55, segment: "SMB" },
  { seats: 45, arr: 51, nps: 62, segment: "Mid-market" },
  { seats: 80, arr: 96, nps: 48, segment: "Mid-market" },
  { seats: 64, arr: 70, nps: 71, segment: "Mid-market" },
  { seats: 150, arr: 210, nps: 66, segment: "Enterprise" },
  { seats: 220, arr: 260, nps: 58, segment: "Enterprise" },
  { seats: 18, arr: 22, nps: 35, segment: "SMB" },
  { seats: 110, arr: 140, nps: 74, segment: "Enterprise" },
  { seats: 36, arr: 40, nps: 50, segment: "SMB" },
]

const HEAT = Array.from({ length: 52 * 7 }, (_, i) => {
  const t = Date.UTC(2025, 11, 1) + i * 86400000
  const dow = i % 7
  const v = dow === 0 || dow === 6 ? (i % 5 === 0 ? 2 : 0) : Math.max(0, Math.round(3 + Math.sin(i / 6) * 3 + ((i * 37) % 5) - 1))
  return { date: new Date(t).toISOString().slice(0, 10), value: v }
})

const PAGES = [
  { name: "/dashboard", value: 18420 },
  { name: "/projects/:id", value: 12210 },
  { name: "/settings/billing", value: 4380 },
  { name: "/reports", value: 3120 },
]

function WidgetMenu() {
  return (
    <MenuTrigger>
      <Button variant="ghost" size="icon-xs" aria-label="Widget options"><MoreHorizontal /></Button>
      <MenuPopover placement="bottom end">
        <Menu aria-label="Widget options">
          <MenuItem>Edit widget</MenuItem>
          <MenuItem>Duplicate</MenuItem>
          <MenuItem>Resize</MenuItem>
          <MenuItem variant="destructive">Remove</MenuItem>
        </Menu>
      </MenuPopover>
    </MenuTrigger>
  )
}

export default function DashboardWidgets() {
  const [period, setPeriod] = React.useState("30d")

  return (
    <div className="min-h-svh bg-muted/40">
      <div className="mx-auto flex max-w-7xl flex-col gap-4 p-4 sm:p-6">
        <header className="flex flex-wrap items-center justify-between gap-3">
          <div>
            <h1 className="text-xl font-semibold tracking-tight">Product health</h1>
            <p className="text-sm text-muted-foreground">Custom board · 9 widgets · shared with Product</p>
          </div>
          <div className="flex gap-2">
            <Button variant="outline" size="sm"><RotateCw /> Refresh</Button>
            <Button size="sm"><Plus /> Add widget</Button>
          </div>
        </header>

        <div className="grid grid-cols-1 gap-4 md:grid-cols-2 xl:grid-cols-4">
          <ChartCard className="md:col-span-2" title="Sessions by platform" value={period === "7d" ? "71.7k" : "312.4k"} delta={7.9} deltaLabel="vs previous" periods={[{ id: "7d", label: "7 days" }, { id: "30d", label: "30 days" }]} period={period} onPeriodChange={setPeriod} action={<WidgetMenu />}>
            <LineChart key={period} data={SESSIONS[period]} index="d" series={[{ key: "web", label: "Web" }, { key: "ios", label: "iOS" }, { key: "android", label: "Android" }]} valueFormat={(n) => `${n}k`} height={200} legendPosition="bottom" />
          </ChartCard>
          <ChartCard title="Infra utilisation" action={<WidgetMenu />} contentClassName="flex flex-col items-center justify-center">
            <Gauge value={68} valueFormat={(n) => `${Math.round(n)}%`} label="CPU, 14 nodes" size={200} thresholds={[{ value: 0, color: "var(--color-success)" }, { value: 70, color: "var(--color-warning)" }, { value: 90, color: "var(--color-destructive)" }]} />
          </ChartCard>
          <div className="grid gap-4">
            {[
              { label: "DAU / MAU", value: "38%", data: [31, 32, 33, 33, 35, 34, 36, 37, 38] },
              { label: "Crash-free sessions", value: "99.6%", data: [99.1, 99.2, 99.2, 99.3, 99.4, 99.4, 99.5, 99.5, 99.6] },
            ].map((k) => (
              <div key={k.label} className="flex items-center justify-between gap-3 rounded-xl border bg-card p-4 shadow-xs">
                <div>
                  <p className="text-sm text-muted-foreground">{k.label}</p>
                  <p className="text-2xl font-semibold tabular-nums tracking-tight">{k.value}</p>
                </div>
                <Sparkline data={k.data} width={96} height={40} type="area" color="var(--color-chart-2)" label={k.label} />
              </div>
            ))}
          </div>

          <ChartCard title="Competitive scorecard" action={<WidgetMenu />}>
            <RadarChart data={RADAR} index="skill" series={[{ key: "us", label: "Senova" }, { key: "them", label: "Competitor", color: "var(--color-muted-foreground)" }]} height={230} maxValue={100} />
          </ChartCard>
          <ChartCard title="Workspaces by plan" action={<WidgetMenu />} className="relative overflow-hidden">
            <PieChart data={PLANS} height={230} valueFormat="compact" label="Workspaces by plan" />
          </ChartCard>
          <ChartCard className="md:col-span-2" title="Seats vs ARR by account" description="Bubble size is NPS" action={<WidgetMenu />}>
            <ScatterChart data={ACCOUNTS} x="seats" y="arr" size="nps" category="segment" xLabel="Seats" yLabel="ARR ($k)" sizeLabel="NPS" height={230} />
          </ChartCard>

          <ChartCard className="relative overflow-hidden md:col-span-2 xl:col-span-3" title="Deploy activity" description="Production deploys per day, last 12 months" action={<WidgetMenu />}>
            <Heatmap values={HEAT} weeks={52} endDate={HEAT[HEAT.length - 1].date} unit="deploys" label="Deploys per day" />
          </ChartCard>
          <ChartCard className="md:col-span-2 xl:col-span-1" title="Top screens" action={<WidgetMenu />}>
            <BarList data={PAGES} valueFormat="compact" aria-label="Top screens" />
          </ChartCard>
        </div>
      </div>
    </div>
  )
}
