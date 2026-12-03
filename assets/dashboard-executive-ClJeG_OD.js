var e=`// SPDX-License-Identifier: MIT
// Copyright (c) 2026 Senova Systems LLC and contributors
"use client"
import * as React from "react"
import { ArrowRight, AlertCircle as CircleAlert, Lightbulb, Sparkles, TrendingUp, Users } from "@/components/ui/icons"
import { LineChart } from "@/components/ui/line-chart"
import { DeltaBadge } from "@/components/ui/chart-card"
import { Sparkline } from "@/components/ui/sparkline"
import { Badge } from "@/components/ui/badge"
import { Button } from "@/components/ui/button"
import { Toaster, toast } from "@/components/ui/toast"
import { Avatar } from "@/components/ui/avatar"
import { Tabs, TabList, Tab } from "@/components/ui/tabs"
import { cn } from "@/lib/utils"
import type { Meta } from "@/lib/meta"

export const meta = {
  title: "Dashboard: executive summary",
  description: "Board-ready executive summary: a written narrative of the month with highlighted numbers, four headline cards, revenue vs plan, ranked insights with owners and a risks watchlist.",
  category: "Dashboard",
  tags: ["executive", "summary", "insights", "board", "narrative", "ceo", "report"],
  agent: "Use for leadership weekly/monthly views or investor updates. Replace NARRATIVE, HEADLINES, PLAN, INSIGHTS and RISKS; the narrative is plain JSX so it can come from an LLM summary of the same data.",
  height: 900,
} satisfies Meta

const HEADLINES = [
  { label: "Revenue", value: "$4.82M", delta: 9.2, note: "vs plan +4%", spark: [3.6, 3.8, 3.9, 4.1, 4.2, 4.4, 4.5, 4.6, 4.8] },
  { label: "Gross margin", value: "78.4%", delta: 1.6, note: "best quarter yet", spark: [74, 75, 75, 76, 76, 77, 77, 78, 78.4] },
  { label: "Burn multiple", value: "0.9×", delta: -18, invert: true, note: "down from 1.1×", spark: [1.4, 1.3, 1.3, 1.2, 1.1, 1.1, 1.0, 0.95, 0.9] },
  { label: "Headcount", value: "184", delta: 3.4, note: "6 open roles", spark: [162, 165, 168, 171, 174, 176, 178, 181, 184] },
]

const PLAN = ["Jan", "Feb", "Mar", "Apr", "May", "Jun", "Jul", "Aug", "Sep", "Oct", "Nov"].map((m, i) => ({
  month: m,
  actual: Math.round((3.1 + i * 0.16 + Math.sin(i) * 0.08) * 100) / 100,
  plan: Math.round((3.0 + i * 0.15) * 100) / 100,
}))

const INSIGHTS = [
  { kind: "win", title: "Enterprise expansion is carrying growth", body: "Net revenue retention reached 121% in enterprise, driven by seat expansion at Mosaic Health and Halcyon Labs. Mid-market NRR is flat at 104%.", owner: "Elena Duarte", tag: "Revenue" },
  { kind: "watch", title: "EMEA pipeline coverage dropped to 2.1×", body: "Below the 3× target for Q1. Two senior AE hires start in January; marketing is shifting $40k from paid social to EMEA events.", owner: "Marcus Bell", tag: "Sales" },
  { kind: "idea", title: "Self-serve upgrades convert 2× faster with in-app trials", body: "The 14-day Business trial experiment lifted upgrade rate from 3.1% to 6.4%. Recommend rolling out to all workspaces in December.", owner: "Ruth Okafor", tag: "Product" },
]

const RISKS = [
  { title: "Largest customer renewal (8% of ARR)", due: "Jan 31", level: "High" },
  { title: "SOC 2 Type II audit window", due: "Dec 15", level: "Medium" },
  { title: "Cloud commit true-up", due: "Feb 1", level: "Low" },
]

const KIND = {
  win: { icon: <TrendingUp className="size-4" />, tone: "bg-success/12 text-success" },
  watch: { icon: <CircleAlert className="size-4" />, tone: "bg-warning/18 text-warning" },
  idea: { icon: <Lightbulb className="size-4" />, tone: "bg-info/12 text-info" },
}

const N = ({ children }: { children: React.ReactNode }) => <span className="font-semibold text-foreground">{children}</span>

export default function DashboardExecutive() {
  const [period, setPeriod] = React.useState("month")

  return (
    <div className="min-h-svh bg-background">
      <div className="mx-auto flex max-w-6xl flex-col gap-8 p-4 sm:p-8 lg:p-10">
        <header className="flex flex-col gap-4 sm:flex-row sm:items-end sm:justify-between">
          <div>
            <p className="text-sm font-medium text-muted-foreground">Halcyon · Executive summary</p>
            <h1 className="mt-1 font-display text-3xl tracking-tight sm:text-4xl">November 2026</h1>
          </div>
          <Tabs selectedKey={period} onSelectionChange={(k) => setPeriod(String(k))} variant="segment">
            <TabList aria-label="Period">
              <Tab id="month">Month</Tab>
              <Tab id="quarter">Quarter</Tab>
              <Tab id="ytd">YTD</Tab>
            </TabList>
          </Tabs>
        </header>

        <section className="relative overflow-hidden rounded-2xl border bg-gradient-to-br from-primary/[0.06] via-card to-card p-6 sm:p-8">
          <Badge variant="soft" size="sm"><Sparkles /> Summary</Badge>
          <p className="mt-4 max-w-3xl text-lg leading-8 text-muted-foreground sm:text-xl sm:leading-9">
            A strong month. Revenue landed at <N>$4.82M</N>, <N>4% ahead of plan</N>, with enterprise expansion contributing{" "}
            <N>62% of net new ARR</N>. Margin improved to <N>78.4%</N> as the infra migration completed. The main watch item is{" "}
            <N>EMEA pipeline coverage at 2.1×</N>; hiring and a budget shift are in motion.
          </p>
          <div className="mt-6 flex flex-wrap items-center gap-3 text-sm text-muted-foreground">
            <Avatar name="Jonah Ward" size="xs" /> Prepared by Jonah Ward, CFO · updated Nov 28
            <Button variant="link" size="sm" onPress={() => toast.success("Board pack opened", { description: "Q4 board pack · 38 pages · shared with 6 directors" })}>Open full board pack <ArrowRight /></Button>
          </div>
        </section>

        <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-4">
          {HEADLINES.map((h) => (
            <div key={h.label} className="rounded-2xl border bg-card p-5 shadow-xs">
              <p className="text-sm text-muted-foreground">{h.label}</p>
              <div className="mt-1 flex items-baseline justify-between gap-2">
                <p className="text-3xl font-semibold tabular-nums tracking-tight">{h.value}</p>
                <DeltaBadge delta={h.delta} invert={h.invert} />
              </div>
              <Sparkline className="mt-3 block" data={h.spark} width="100%" height={30} color="var(--color-muted-foreground)" showLast={false} label={\`\${h.label} trend\`} />
              <p className="mt-2 text-xs text-muted-foreground">{h.note}</p>
            </div>
          ))}
        </div>

        <div className="grid gap-6 lg:grid-cols-[minmax(0,1.3fr)_minmax(0,1fr)]">
          <section className="min-w-0">
            <h2 className="text-base font-semibold tracking-tight">Revenue vs plan</h2>
            <p className="text-sm text-muted-foreground">Monthly, $M</p>
            <LineChart
              className="mt-4"
              data={PLAN}
              index="month"
              series={[{ key: "actual", label: "Actual" }, { key: "plan", label: "Plan", color: "var(--color-muted-foreground)" }]}
              valueFormat={(n) => \`$\${n.toFixed(1)}M\`}
              height={240}
              minValue={2.5}
              legendPosition="top"
            />
            <h2 className="mt-8 text-base font-semibold tracking-tight">Risks to watch</h2>
            <ul className="mt-3 divide-y rounded-2xl border">
              {RISKS.map((r) => (
                <li key={r.title} className="flex items-center gap-3 px-4 py-3 text-sm">
                  <span className={cn("size-2 shrink-0 rounded-full", r.level === "High" ? "bg-destructive" : r.level === "Medium" ? "bg-warning" : "bg-muted-foreground/50")} />
                  <span className="min-w-0 flex-1 truncate">{r.title}</span>
                  <span className="shrink-0 text-xs text-muted-foreground">{r.due}</span>
                </li>
              ))}
            </ul>
          </section>
          <section className="min-w-0">
            <h2 className="text-base font-semibold tracking-tight">Key insights</h2>
            <ol className="mt-4 space-y-4">
              {INSIGHTS.map((i, n) => (
                <li key={i.title} className="rounded-2xl border bg-card p-5 shadow-xs">
                  <div className="flex items-start gap-3">
                    <span className={cn("flex size-8 shrink-0 items-center justify-center rounded-lg", KIND[i.kind as keyof typeof KIND].tone)}>{KIND[i.kind as keyof typeof KIND].icon}</span>
                    <div className="min-w-0">
                      <p className="text-xs text-muted-foreground">{n + 1} · {i.tag}</p>
                      <h3 className="mt-0.5 font-semibold leading-snug tracking-tight">{i.title}</h3>
                    </div>
                  </div>
                  <p className="mt-3 text-sm leading-6 text-muted-foreground">{i.body}</p>
                  <p className="mt-3 flex items-center gap-2 text-xs text-muted-foreground"><Users className="size-3.5" /> Owner <Avatar name={i.owner} size="xs" /> {i.owner}</p>
                </li>
              ))}
            </ol>
          </section>
        </div>
      </div>
      <Toaster />
    </div>
  )
}
`;export{e as default};