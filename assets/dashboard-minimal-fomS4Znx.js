var e=`// SPDX-License-Identifier: MIT
// Copyright (c) 2026 Senova Systems LLC and contributors
"use client"
import * as React from "react"
import { Button as AriaButton } from "react-aria-components"
import { AreaChart } from "@/components/ui/area-chart"
import { cn } from "@/lib/utils"
import type { Meta } from "@/lib/meta"

export const meta = {
  title: "Dashboard: calm and minimal",
  description: "A quiet dashboard with one serif headline number, a soft area chart, three supporting figures and a short note, laid out with generous whitespace and no chrome.",
  category: "Dashboard",
  tags: ["minimal", "calm", "simple", "editorial", "whitespace", "founder", "overview"],
  agent: "Use when a product needs a home that answers one question at a glance (a creator, newsletter or solo-founder tool). Replace SERIES per range and the three FIGURES. Range buttons switch the dataset.",
  height: 780,
} satisfies Meta

const RANGES = ["7D", "30D", "90D", "1Y"] as const
type Range = (typeof RANGES)[number]

function make(n: number, base: number, growth: number, label: (i: number) => string) {
  return Array.from({ length: n }, (_, i) => ({ t: label(i), value: Math.round(base + i * growth + Math.sin(i / 2.6) * base * 0.06) }))
}

const SERIES: Record<Range, { headline: string; change: string; data: { t: string; value: number }[] }> = {
  "7D": { headline: "$3,140", change: "+6% on last week", data: make(7, 410, 9, (i) => ["Sat", "Sun", "Mon", "Tue", "Wed", "Thu", "Fri"][i]) },
  "30D": { headline: "$12,480", change: "+18% on October", data: make(30, 340, 4.2, (i) => \`Nov \${i + 1}\`) },
  "90D": { headline: "$33,920", change: "+31% on the prior 90 days", data: make(13, 2100, 85, (i) => \`Wk \${i + 36}\`) },
  "1Y": { headline: "$118,300", change: "+64% year on year", data: make(12, 6100, 520, (i) => ["Dec", "Jan", "Feb", "Mar", "Apr", "May", "Jun", "Jul", "Aug", "Sep", "Oct", "Nov"][i]) },
}

const FIGURES = [
  { label: "Paying members", value: "1,284", note: "+42 this month" },
  { label: "Open rate", value: "61%", note: "steady" },
  { label: "Churned", value: "9", note: "lowest since June" },
]

export default function DashboardMinimal() {
  const [range, setRange] = React.useState<Range>("30D")
  const s = SERIES[range]

  return (
    <div className="min-h-svh bg-background">
      <div className="mx-auto flex max-w-3xl flex-col px-6 py-14 sm:py-20">
        <div className="flex items-center justify-between text-sm text-muted-foreground">
          <span className="flex items-center gap-2"><span className="size-2 rounded-full bg-primary" /> Fieldnote Weekly</span>
          <span>Friday, Nov 28</span>
        </div>

        <p className="mt-16 text-sm text-muted-foreground">Revenue</p>
        <p key={range} className="mt-2 animate-fade-in font-display text-6xl tracking-tight sm:text-7xl">{s.headline}</p>
        <p className="mt-3 text-sm text-muted-foreground">{s.change}</p>

        <div className="mt-10">
          <AreaChart key={range} data={s.data} index="t" series={[{ key: "value", label: "Revenue" }]} valueFormat="currency" height={180} showYAxis={false} showGrid={false} curve="monotone" />
        </div>
        <div className="mt-4 flex justify-center gap-1" role="group" aria-label="Range">
          {RANGES.map((r) => (
            <AriaButton
              key={r}
              onPress={() => setRange(r)}
              aria-pressed={range === r}
              className={cn(
                "h-7 rounded-full px-3 text-xs font-medium outline-none transition-colors data-[focus-visible]:ring-2 data-[focus-visible]:ring-ring",
                range === r ? "bg-foreground text-background" : "text-muted-foreground data-[hovered]:text-foreground",
              )}
            >
              {r}
            </AriaButton>
          ))}
        </div>

        <dl className="mt-20 grid grid-cols-1 gap-10 sm:grid-cols-3">
          {FIGURES.map((f) => (
            <div key={f.label}>
              <dt className="text-sm text-muted-foreground">{f.label}</dt>
              <dd className="mt-2 text-3xl font-medium tabular-nums tracking-tight">{f.value}</dd>
              <dd className="mt-1 text-xs text-muted-foreground">{f.note}</dd>
            </div>
          ))}
        </dl>

        <p className="mt-20 max-w-xl border-l-2 border-primary/40 pl-4 text-sm leading-6 text-muted-foreground">
          Tuesday's issue on pricing psychology was your best-read post this quarter. Consider a follow-up before the holiday slowdown.
        </p>
      </div>
    </div>
  )
}
`;export{e as default};