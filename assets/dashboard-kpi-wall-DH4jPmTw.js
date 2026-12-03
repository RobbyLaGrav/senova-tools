var e=`// SPDX-License-Identifier: MIT
// Copyright (c) 2026 Senova Systems LLC and contributors
"use client"
import * as React from "react"
import { ArrowDownRight, ArrowUpRight } from "@/components/ui/icons"
import { Sparkline } from "@/components/ui/sparkline"
import { StatusDot } from "@/components/ui/status-dot"
import { Tracker } from "@/components/ui/tracker"
import { cn } from "@/lib/utils"
import type { Meta } from "@/lib/meta"

export const meta = {
  title: "Dashboard: dark TV KPI wall",
  description: "Dense, always-dark KPI wall for office TVs and war rooms: a live clock, a hero revenue tile, twelve compact metric tiles with sparklines and targets, and service uptime strips.",
  category: "Dashboard",
  tags: ["kpi wall", "tv dashboard", "dark", "war room", "big screen", "metrics", "noc"],
  agent: "Use on a wall display or kiosk route. It forces dark mode via the \`dark\` class on its root. Replace TILES (value, delta, target, spark) and SERVICES; refresh data on an interval.",
  height: 820,
} satisfies Meta

interface Tile {
  label: string
  value: string
  delta: number
  invert?: boolean
  target?: string
  pct?: number
  spark: number[]
  color: string
}

const TILES: Tile[] = [
  { label: "New MRR", value: "$38.2k", delta: 12.1, target: "$40k", pct: 95, spark: [3, 4, 4, 6, 5, 7, 8, 8, 9, 11, 10, 12], color: "var(--color-chart-2)" },
  { label: "Signups", value: "1,942", delta: 8.4, target: "2,000", pct: 97, spark: [12, 14, 13, 15, 17, 16, 18, 19, 18, 21, 20, 22], color: "var(--color-chart-3)" },
  { label: "Activation", value: "44.1%", delta: 3.2, target: "45%", pct: 98, spark: [38, 39, 40, 40, 41, 41, 42, 43, 42, 43, 44, 44], color: "var(--color-chart-2)" },
  { label: "Churn", value: "1.8%", delta: -0.3, invert: true, spark: [2.4, 2.3, 2.3, 2.2, 2.1, 2.1, 2.0, 2.0, 1.9, 1.9, 1.8, 1.8], color: "var(--color-chart-2)" },
  { label: "NPS", value: "61", delta: 4, spark: [52, 54, 55, 55, 56, 57, 58, 58, 59, 60, 60, 61], color: "var(--color-chart-5)" },
  { label: "Open tickets", value: "128", delta: 14.6, invert: true, spark: [90, 94, 92, 98, 101, 104, 108, 112, 115, 120, 124, 128], color: "var(--color-chart-1)" },
  { label: "p95 latency", value: "184ms", delta: -9.2, invert: true, spark: [220, 214, 210, 205, 202, 199, 196, 194, 190, 188, 186, 184], color: "var(--color-chart-2)" },
  { label: "Error rate", value: "0.04%", delta: 33, invert: true, spark: [0.02, 0.02, 0.03, 0.02, 0.03, 0.03, 0.03, 0.04, 0.03, 0.04, 0.04, 0.04], color: "var(--color-chart-1)" },
  { label: "Deploys today", value: "23", delta: 9.5, spark: [14, 16, 15, 18, 19, 17, 20, 21, 19, 22, 21, 23], color: "var(--color-chart-3)" },
  { label: "Pipeline", value: "$2.8M", delta: 6.7, target: "$3M", pct: 93, spark: [2.1, 2.2, 2.2, 2.3, 2.4, 2.4, 2.5, 2.6, 2.6, 2.7, 2.7, 2.8], color: "var(--color-chart-4)" },
  { label: "Win rate", value: "31%", delta: -1.2, spark: [33, 34, 33, 32, 33, 32, 32, 31, 32, 31, 31, 31], color: "var(--color-chart-1)" },
  { label: "Daily active", value: "28.4k", delta: 5.1, spark: [24, 25, 24, 26, 26, 27, 26, 27, 28, 27, 28, 28.4], color: "var(--color-chart-3)" },
  { label: "Gross margin", value: "78.4%", delta: 1.6, target: "80%", pct: 98, spark: [75, 75, 76, 76, 77, 77, 77, 78, 78, 78, 78, 78.4], color: "var(--color-chart-5)" },
  { label: "Cash runway", value: "38 mo", delta: 2.7, spark: [34, 34, 35, 35, 35, 36, 36, 37, 37, 37, 38, 38], color: "var(--color-chart-2)" },
]

const HOURLY = [8, 7, 6, 6, 7, 9, 13, 18, 24, 29, 33, 35, 36, 38, 37, 39, 41, 40, 38, 35, 31, 26, 19, 14]

const SERVICES = [
  { name: "API", uptime: "99.99%", bad: [] as number[] },
  { name: "Dashboard", uptime: "99.97%", bad: [17] },
  { name: "Webhooks", uptime: "99.82%", bad: [6, 7, 24] },
  { name: "Search", uptime: "100%", bad: [] as number[] },
]

function Delta({ v, invert }: { v: number; invert?: boolean }) {
  const good = (v >= 0) !== !!invert
  const Icon = v >= 0 ? ArrowUpRight : ArrowDownRight
  return (
    <span className={cn("inline-flex items-center gap-0.5 text-xs font-semibold tabular-nums", good ? "text-success" : "text-destructive")}>
      <Icon className="size-3.5" />{Math.abs(v)}%
    </span>
  )
}

export default function DashboardKpiWall() {
  const [now, setNow] = React.useState<Date | null>(null)
  React.useEffect(() => {
    setNow(new Date())
    const t = setInterval(() => setNow(new Date()), 1000)
    return () => clearInterval(t)
  }, [])

  return (
    <div className="dark min-h-svh bg-background text-foreground [color-scheme:dark]">
      <div className="flex min-h-svh flex-col gap-3 p-3 sm:p-4">
        <header className="flex flex-wrap items-center justify-between gap-3 px-1">
          <div className="flex items-center gap-3">
            <span className="size-6 rounded-md bg-gradient-to-br from-brand-from to-brand-to" />
            <h1 className="text-lg font-semibold tracking-tight">Orbit · Company pulse</h1>
            <StatusDot tone="success" pulse size="sm" label={<span className="text-xs text-muted-foreground">Live · refreshes every 30s</span>} />
          </div>
          <p className="font-mono text-2xl font-medium tabular-nums tracking-tight text-foreground/90" suppressHydrationWarning>
            {now ? now.toLocaleTimeString("en-US", { hour12: false }) : "--:--:--"}
            <span className="ml-3 text-sm text-muted-foreground">{now ? now.toLocaleDateString("en-US", { weekday: "short", month: "short", day: "numeric" }) : ""}</span>
          </p>
        </header>

        <div className="grid flex-1 grid-cols-2 gap-3 md:grid-cols-4 xl:grid-cols-6">
          <section className="col-span-2 row-span-2 flex flex-col justify-between gap-4 rounded-2xl border bg-card p-5">
            <div className="flex items-center justify-between">
              <h2 className="text-sm font-medium uppercase tracking-wider text-muted-foreground">Revenue today</h2>
              <Delta v={18.4} />
            </div>
            <div>
              <p className="text-5xl font-semibold tabular-nums tracking-tight sm:text-6xl">$184,920</p>
              <p className="mt-1 text-sm text-muted-foreground">Target $160k · 116% · best Friday this year</p>
            </div>
            <Sparkline data={HOURLY} type="bar" width="100%" height={90} color="var(--color-chart-2)" label="Revenue by hour" />
          </section>
          {TILES.map((t) => (
            <section key={t.label} className="flex min-w-0 flex-col justify-between rounded-2xl border bg-card p-4">
              <div className="flex items-center justify-between gap-2">
                <h2 className="truncate text-[11px] font-medium uppercase tracking-wider text-muted-foreground">{t.label}</h2>
                <Delta v={t.delta} invert={t.invert} />
              </div>
              <p className="mt-2 text-3xl font-semibold tabular-nums tracking-tight">{t.value}</p>
              <Sparkline className="mt-2 block" data={t.spark} width="100%" height={28} color={t.color} label={\`\${t.label} trend\`} />
              {t.target ? (
                <div className="mt-2 flex items-center gap-2 text-[11px] text-muted-foreground">
                  <span className="h-1 flex-1 overflow-hidden rounded-full bg-muted"><span className="block h-full rounded-full bg-foreground/70" style={{ width: \`\${t.pct}%\` }} /></span>
                  {t.target}
                </div>
              ) : null}
            </section>
          ))}
        </div>

        <section className="grid gap-3 rounded-2xl border bg-card p-4 md:grid-cols-4">
          {SERVICES.map((s) => (
            <div key={s.name} className="min-w-0">
              <div className="mb-1.5 flex items-center justify-between text-xs">
                <span className="flex items-center gap-1.5 font-medium"><StatusDot tone={s.bad.length > 2 ? "warning" : "success"} size="sm" />{s.name}</span>
                <span className="tabular-nums text-muted-foreground">{s.uptime}</span>
              </div>
              <Tracker height={18} aria-label={\`\${s.name} uptime, 30 days\`} data={Array.from({ length: 30 }, (_, i) => ({ status: s.bad.includes(i) ? "degraded" : "operational" }))} />
            </div>
          ))}
        </section>
      </div>
    </div>
  )
}
`;export{e as default};