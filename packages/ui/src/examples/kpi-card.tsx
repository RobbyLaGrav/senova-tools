// SPDX-License-Identifier: MIT
// Copyright (c) 2026 Senova Systems LLC and contributors
import { useEffect, useRef, useState } from "react"
import { CircleDollarSign, Clock, ShoppingCart, Users, UserMinus, Zap } from "@/components/ui/icons"
import { KpiCard } from "@/components/ui/kpi-card"
import { SegmentedControl, SegmentedControlItem } from "@/components/ui/segmented-control"
import type { Meta } from "@/lib/meta"

export const meta = {
  title: "KPI Card",
  description: "A KPI tile with an Intl-formatted value, a delta coloured by whether up is good, a target bar, an inline sparkline, an info tooltip and a loading skeleton, in three sizes.",
  category: "Data Display",
  tags: ["kpi", "metric", "stat", "dashboard", "delta", "target", "sparkline", "scorecard"],
  agent: "Use for headline numbers on dashboards when you have raw numbers and the previous period. Pass `value` and `previous` as numbers with `format` (number, currency, percent, compact, duration); set `goodDirection=\"down\"` for churn, cost or latency, `target` for a goal bar, `trend` for the sparkline and `loading` while fetching. Use Stat instead when values are already formatted strings.",
} satisfies Meta

type Range = "7d" | "30d" | "q"

interface Metric {
  value: number
  previous: number
  trend: number[]
  target?: number
}

const DATA: Record<Range, { revenue: Metric; customers: Metric; churn: Metric; response: Metric; orders: Metric; credits: Metric }> = {
  "7d": {
    revenue: { value: 48210, previous: 44960, trend: [5.9, 6.4, 6.1, 7.2, 6.8, 7.6, 8.2], target: 60000 },
    customers: { value: 312, previous: 287, trend: [38, 41, 44, 40, 47, 49, 53] },
    churn: { value: 0.021, previous: 0.024, trend: [2.6, 2.5, 2.5, 2.3, 2.4, 2.2, 2.1] },
    response: { value: 252, previous: 214, trend: [208, 215, 230, 226, 241, 248, 252] },
    orders: { value: 1284, previous: 1190, trend: [160, 172, 181, 178, 190, 196, 207] },
    credits: { value: 0.64, previous: 0.58, trend: [52, 54, 57, 58, 60, 62, 64] },
  },
  "30d": {
    revenue: { value: 196400, previous: 171250, trend: [38, 41, 43, 40, 46, 48, 51, 49, 54, 58], target: 220000 },
    customers: { value: 1186, previous: 1240, trend: [140, 132, 128, 125, 122, 119, 121, 117, 118, 116] },
    churn: { value: 0.026, previous: 0.022, trend: [2.1, 2.2, 2.2, 2.3, 2.4, 2.4, 2.5, 2.5, 2.6, 2.6] },
    response: { value: 198, previous: 236, trend: [244, 238, 231, 226, 219, 214, 210, 206, 201, 198] },
    orders: { value: 5120, previous: 4870, trend: [460, 470, 480, 490, 500, 505, 510, 515, 520, 528] },
    credits: { value: 0.71, previous: 0.66, trend: [60, 62, 63, 65, 66, 67, 68, 69, 70, 71] },
  },
  q: {
    revenue: { value: 571800, previous: 498300, trend: [148, 152, 161, 166, 170, 178, 183, 190, 196], target: 540000 },
    customers: { value: 3420, previous: 2960, trend: [310, 322, 340, 351, 366, 372, 389, 401, 412] },
    churn: { value: 0.019, previous: 0.019, trend: [2.0, 1.9, 2.0, 1.9, 1.9, 1.8, 1.9, 1.9, 1.9] },
    response: { value: 207, previous: 221, trend: [226, 224, 219, 221, 216, 212, 214, 209, 207] },
    orders: { value: 15840, previous: 14210, trend: [1500, 1560, 1610, 1680, 1720, 1760, 1810, 1850, 1900] },
    credits: { value: 0.82, previous: 0.69, trend: [66, 68, 71, 73, 75, 77, 79, 80, 82] },
  },
}

const COMPARE: Record<Range, string> = { "7d": "vs previous 7 days", "30d": "vs previous 30 days", q: "vs last quarter" }
const RANGE_NOTE: Record<Range, string> = { "7d": "Nov 22 – 28, 2026", "30d": "Oct 30 – Nov 28, 2026", q: "Q4 to date · Oct 1 – Nov 28" }

export default function Example() {
  const [range, setRange] = useState<Range>("7d")
  const [loading, setLoading] = useState(false)
  const timer = useRef<ReturnType<typeof setTimeout>>(undefined)
  useEffect(() => () => clearTimeout(timer.current), [])

  const change = (r: string) => {
    setRange(r as Range)
    setLoading(true)
    clearTimeout(timer.current)
    timer.current = setTimeout(() => setLoading(false), 450)
  }

  const d = DATA[range]
  const compare = COMPARE[range]

  return (
    <div className="@container w-[880px] max-w-full">
      <div className="mb-4 flex flex-wrap items-end justify-between gap-3">
        <div>
          <h3 className="text-base font-semibold tracking-tight">Northwind Analytics</h3>
          <p className="text-[13px] text-muted-foreground tabular-nums">{RANGE_NOTE[range]}</p>
        </div>
        <SegmentedControl aria-label="Period" value={range} onChange={change} size="sm">
          <SegmentedControlItem value="7d">Last 7 days</SegmentedControlItem>
          <SegmentedControlItem value="30d">30 days</SegmentedControlItem>
          <SegmentedControlItem value="q">Quarter</SegmentedControlItem>
        </SegmentedControl>
      </div>

      <div className="grid grid-cols-1 gap-3 @md:grid-cols-2 @3xl:grid-cols-4">
        <KpiCard
          label="Revenue"
          icon={<CircleDollarSign />}
          format="currency"
          value={d.revenue.value}
          previous={d.revenue.previous}
          trend={d.revenue.trend}
          comparisonLabel={compare}
          info="Recognised revenue from paid invoices, net of refunds."
          loading={loading}
        />
        <KpiCard
          label="New customers"
          icon={<Users />}
          value={d.customers.value}
          previous={d.customers.previous}
          trend={d.customers.trend}
          comparisonLabel={compare}
          info="Accounts that made their first payment in this period."
          loading={loading}
        />
        <KpiCard
          label="Churn rate"
          icon={<UserMinus />}
          format="percent"
          deltaMode="absolute"
          goodDirection="down"
          value={d.churn.value}
          previous={d.churn.previous}
          trend={d.churn.trend}
          comparisonLabel={compare}
          info="Share of paying accounts that cancelled. Lower is better, so a fall shows green."
          loading={loading}
        />
        <KpiCard
          label="First response"
          icon={<Clock />}
          format="duration"
          goodDirection="down"
          value={d.response.value}
          previous={d.response.previous}
          trend={d.response.trend}
          comparisonLabel={compare}
          info="Median time until a support ticket gets its first human reply."
          loading={loading}
        />
      </div>

      <div className="mt-3 grid grid-cols-1 gap-3 @2xl:grid-cols-[1.4fr_1fr]">
        <KpiCard
          size="lg"
          label="Revenue against plan"
          format="currency"
          value={d.revenue.value}
          previous={d.revenue.previous}
          target={d.revenue.target}
          trend={d.revenue.trend}
          comparisonLabel={compare}
          info="The sales plan for this period, set in Planning."
          loading={loading}
        />
        <div className="grid grid-cols-1 gap-3 @md:grid-cols-2 @2xl:grid-cols-1">
          <KpiCard size="sm" label="Orders" icon={<ShoppingCart />} value={d.orders.value} previous={d.orders.previous} trend={d.orders.trend} loading={loading} />
          <KpiCard size="sm" label="Credit usage" icon={<Zap />} format="percent" deltaMode="absolute" goodDirection="neutral" value={d.credits.value} previous={d.credits.previous} trend={d.credits.trend} loading={loading} />
        </div>
      </div>
    </div>
  )
}
