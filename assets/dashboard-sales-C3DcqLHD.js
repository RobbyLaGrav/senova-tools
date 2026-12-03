var e=`// SPDX-License-Identifier: MIT
// Copyright (c) 2026 Senova Systems LLC and contributors
"use client"
import * as React from "react"
import { CalendarClock, Crown, Medal, Trophy } from "@/components/ui/icons"
import { Gauge } from "@/components/ui/gauge"
import { BarChart } from "@/components/ui/bar-chart"
import { Avatar } from "@/components/ui/avatar"
import { Badge } from "@/components/ui/badge"
import { Progress } from "@/components/ui/progress"
import { Button } from "@/components/ui/button"
import { Toaster, toast } from "@/components/ui/toast"
import { Select, SelectItem } from "@/components/ui/select"
import { Tabs, TabList, Tab } from "@/components/ui/tabs"
import { cn } from "@/lib/utils"
import type { Meta } from "@/lib/meta"

export const meta = {
  title: "Dashboard: sales performance",
  description: "Sales team dashboard with quarterly quota gauge, bookings vs target by month, a rep leaderboard with attainment bars and the deals expected to close this week.",
  category: "Dashboard",
  tags: ["sales", "quota", "leaderboard", "pipeline", "deals", "crm"],
  agent: "Use for revenue teams and sales managers. Replace REPS, DEALS and BOOKINGS; the team select filters the leaderboard and the week/month tabs filter closing deals.",
  height: 900,
} satisfies Meta

type Team = "all" | "enterprise" | "midmarket"

const REPS = [
  { name: "Elena Duarte", team: "enterprise", closed: 612000, quota: 540000, deals: 9 },
  { name: "Marcus Bell", team: "midmarket", closed: 388000, quota: 360000, deals: 21 },
  { name: "Priya Raman", team: "enterprise", closed: 471000, quota: 540000, deals: 7 },
  { name: "Kenji Watanabe", team: "midmarket", closed: 296000, quota: 360000, deals: 18 },
  { name: "Aisha Bello", team: "midmarket", closed: 251000, quota: 360000, deals: 15 },
  { name: "Tom Fischer", team: "enterprise", closed: 318000, quota: 540000, deals: 5 },
]

const BOOKINGS = [
  { month: "Jul", booked: 420, target: 400 },
  { month: "Aug", booked: 380, target: 420 },
  { month: "Sep", booked: 510, target: 440 },
  { month: "Oct", booked: 470, target: 460 },
  { month: "Nov", booked: 556, target: 480 },
  { month: "Dec", booked: 202, target: 520 },
]

const DEALS = [
  { company: "Mosaic Health", owner: "Elena Duarte", amount: 184000, stage: "Contract sent", probability: 90, close: "Today", window: "week" },
  { company: "Brightwave Energy", owner: "Priya Raman", amount: 126000, stage: "Negotiation", probability: 70, close: "Dec 1", window: "week" },
  { company: "Quarry & Co", owner: "Marcus Bell", amount: 42000, stage: "Contract sent", probability: 85, close: "Dec 2", window: "week" },
  { company: "Tidepool", owner: "Kenji Watanabe", amount: 54000, stage: "Proposal", probability: 50, close: "Dec 3", window: "week" },
  { company: "Northwind Freight", owner: "Tom Fischer", amount: 220000, stage: "Negotiation", probability: 60, close: "Dec 14", window: "month" },
  { company: "Fieldnote", owner: "Aisha Bello", amount: 36000, stage: "Proposal", probability: 40, close: "Dec 19", window: "month" },
]

const money = (n: number) => new Intl.NumberFormat("en", { style: "currency", currency: "USD", notation: n >= 100000 ? "compact" : "standard", maximumFractionDigits: n >= 100000 ? 1 : 0 }).format(n)
const RANK_ICON = [<Crown key="1" className="size-3.5 text-warning" />, <Trophy key="2" className="size-3.5 text-muted-foreground" />, <Medal key="3" className="size-3.5 text-chart-4" />]

export default function DashboardSales() {
  const [team, setTeam] = React.useState<Team>("all")
  const [closeWindow, setCloseWindow] = React.useState("week")
  const reps = REPS.filter((r) => team === "all" || r.team === team).sort((a, b) => b.closed / b.quota - a.closed / a.quota)
  const deals = DEALS.filter((d) => closeWindow === "month" || d.window === "week")
  const closed = REPS.reduce((s, r) => s + r.closed, 0)
  const quota = REPS.reduce((s, r) => s + r.quota, 0)
  const weighted = deals.reduce((s, d) => s + (d.amount * d.probability) / 100, 0)

  return (
    <div className="min-h-svh bg-background">
      <div className="mx-auto flex max-w-7xl flex-col gap-6 p-4 sm:p-6 lg:p-8">
        <header className="flex flex-col gap-4 sm:flex-row sm:items-end sm:justify-between">
          <div>
            <Badge variant="outline" size="sm">Q4 FY26 · 33 days left</Badge>
            <h1 className="mt-2 text-2xl font-semibold tracking-tight">Sales performance</h1>
          </div>
          <div className="flex items-end gap-2">
            <Select aria-label="Team" selectedKey={team} onSelectionChange={(k) => setTeam(k as Team)} className="w-44">
              <SelectItem id="all">All teams</SelectItem>
              <SelectItem id="enterprise">Enterprise</SelectItem>
              <SelectItem id="midmarket">Mid-market</SelectItem>
            </Select>
            <Button variant="outline" onPress={() => toast.info(\`Forecast: \${money(closed + weighted)} by quarter end\`, { description: \`\${Math.round(((closed + weighted) / quota) * 100)}% of quota · \${money(closed)} closed plus \${money(weighted)} weighted pipeline\` })}>Forecast</Button>
          </div>
        </header>

        <div className="grid gap-4 lg:grid-cols-[minmax(0,1fr)_minmax(0,2fr)]">
          <section className="flex flex-col items-center rounded-2xl border bg-gradient-to-b from-primary/[0.06] to-card p-6 shadow-xs">
            <h2 className="self-start text-sm font-medium text-muted-foreground">Quarter attainment</h2>
            <Gauge
              className="mt-4"
              value={Math.round((closed / quota) * 100)}
              max={120}
              valueFormat={(n) => \`\${Math.round(n)}%\`}
              label={\`\${money(closed)} of \${money(quota)}\`}
              thresholds={[
                { value: 0, color: "var(--color-destructive)", label: "Behind" },
                { value: 70, color: "var(--color-warning)", label: "At risk" },
                { value: 90, color: "var(--color-success)", label: "On track" },
              ]}
              size={240}
            />
            <dl className="mt-6 grid w-full grid-cols-3 divide-x rounded-xl border bg-background text-center">
              <div className="p-3"><dt className="text-[11px] text-muted-foreground">Won deals</dt><dd className="mt-0.5 font-semibold tabular-nums">75</dd></div>
              <div className="p-3"><dt className="text-[11px] text-muted-foreground">Win rate</dt><dd className="mt-0.5 font-semibold tabular-nums">31%</dd></div>
              <div className="p-3"><dt className="text-[11px] text-muted-foreground">Cycle</dt><dd className="mt-0.5 font-semibold tabular-nums">38d</dd></div>
            </dl>
          </section>
          <section className="rounded-2xl border bg-card p-5 shadow-xs">
            <div className="flex flex-wrap items-baseline justify-between gap-2">
              <h2 className="text-sm font-medium text-muted-foreground">Bookings vs target</h2>
              <p className="text-xs text-muted-foreground">Thousands of USD</p>
            </div>
            <p className="mt-1 text-2xl font-semibold tracking-tight tabular-nums">$2.54M <span className="text-sm font-normal text-success">+8.4% vs plan</span></p>
            <BarChart
              className="mt-4"
              data={BOOKINGS}
              index="month"
              series={[{ key: "booked", label: "Booked" }, { key: "target", label: "Target", color: "color-mix(in oklab, var(--color-muted-foreground) 35%, transparent)" }]}
              valueFormat={(n) => \`$\${n}k\`}
              height={250}
              legendPosition="top"
            />
          </section>
        </div>

        <div className="grid gap-4 lg:grid-cols-2">
          <section className="rounded-2xl border bg-card shadow-xs">
            <div className="flex items-center justify-between px-5 pt-5">
              <h2 className="text-base font-semibold tracking-tight">Leaderboard</h2>
              <span className="text-xs text-muted-foreground">Attainment to quota</span>
            </div>
            <ol className="mt-3 divide-y">
              {reps.map((r, i) => {
                const pct = (r.closed / r.quota) * 100
                return (
                  <li key={r.name} className="flex items-center gap-3 px-5 py-3">
                    <span className="flex w-5 justify-center text-xs font-medium tabular-nums text-muted-foreground">{RANK_ICON[i] ?? i + 1}</span>
                    <Avatar name={r.name} size="sm" />
                    <div className="min-w-0 flex-1">
                      <div className="flex items-center justify-between gap-2 text-sm">
                        <span className="truncate font-medium">{r.name}</span>
                        <span className="shrink-0 tabular-nums text-muted-foreground">{money(r.closed)}</span>
                      </div>
                      <div className="mt-1.5 flex items-center gap-2">
                        <Progress aria-label={\`\${r.name} attainment\`} value={Math.min(100, pct)} size="sm" tone={pct >= 100 ? "success" : pct >= 75 ? "primary" : "warning"} className="flex-1" />
                        <span className={cn("w-10 text-right text-xs font-medium tabular-nums", pct >= 100 ? "text-success" : "text-muted-foreground")}>{Math.round(pct)}%</span>
                      </div>
                    </div>
                  </li>
                )
              })}
            </ol>
          </section>
          <section className="rounded-2xl border bg-card shadow-xs">
            <Tabs selectedKey={closeWindow} onSelectionChange={(k) => setCloseWindow(String(k))} className="gap-0">
              <div className="flex flex-wrap items-center justify-between gap-2 px-5 pt-4">
                <h2 className="text-base font-semibold tracking-tight">Closing soon</h2>
                <TabList aria-label="Close window">
                  <Tab id="week">This week</Tab>
                  <Tab id="month">This month</Tab>
                </TabList>
              </div>
            </Tabs>
            <p className="px-5 pt-3 text-xs text-muted-foreground">Weighted pipeline <span className="font-medium tabular-nums text-foreground">{money(weighted)}</span> across {deals.length} deals</p>
            <ul className="mt-2 divide-y">
              {deals.map((d) => (
                <li key={d.company} className="grid grid-cols-[minmax(0,1fr)_auto] items-center gap-x-3 gap-y-1 px-5 py-3 sm:grid-cols-[minmax(0,1fr)_auto_auto]">
                  <div className="min-w-0">
                    <p className="truncate text-sm font-medium">{d.company}</p>
                    <p className="flex items-center gap-1.5 text-xs text-muted-foreground"><Avatar name={d.owner} size="xs" className="scale-90" />{d.owner}</p>
                  </div>
                  <div className="hidden text-right sm:block">
                    <Badge variant={d.probability >= 80 ? "success" : d.probability >= 60 ? "info" : "secondary"} size="sm">{d.stage} · {d.probability}%</Badge>
                  </div>
                  <div className="text-right">
                    <p className="text-sm font-semibold tabular-nums">{money(d.amount)}</p>
                    <p className="flex items-center justify-end gap-1 text-xs text-muted-foreground"><CalendarClock className="size-3" />{d.close}</p>
                  </div>
                </li>
              ))}
            </ul>
          </section>
        </div>
      </div>
      <Toaster />
    </div>
  )
}
`;export{e as default};