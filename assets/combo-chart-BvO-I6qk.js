var e=`// SPDX-License-Identifier: MIT
// Copyright (c) 2026 Senova Systems LLC and contributors
import * as React from "react"
import { ComboChart } from "@/components/ui/combo-chart"
import { ChartCard } from "@/components/ui/chart-card"
import { SegmentedControl, SegmentedControlItem } from "@/components/ui/segmented-control"
import { formatCurrency } from "@/lib/utils"
import type { Meta } from "@/lib/meta"

export const meta = {
  title: "Combo Chart",
  description: "Bars and lines on one shared x axis with an optional second y axis, a tooltip that lists every series, a toggleable legend and arrow-key inspection.",
  category: "Charts",
  tags: ["combo", "dual axis", "bar and line", "revenue", "margin", "pareto", "dataviz"],
  agent: "Use when two related measures share a time axis but not a unit (revenue as bars, margin % as a line). Props: data, index, bars, lines, lineAxis ('secondary' right axis | 'shared'), valueFormat (bars/left), lineFormat (lines/right), barType ('grouped'|'stacked'). One measure? Use BarChart or LineChart.",
} satisfies Meta

const MONTHS = [
  { month: "Dec", revenue: 412000, cogs: 161000 },
  { month: "Jan", revenue: 398000, cogs: 158000 },
  { month: "Feb", revenue: 421000, cogs: 163000 },
  { month: "Mar", revenue: 447000, cogs: 168000 },
  { month: "Apr", revenue: 462000, cogs: 171000 },
  { month: "May", revenue: 489000, cogs: 186000 },
  { month: "Jun", revenue: 476000, cogs: 189000 },
  { month: "Jul", revenue: 503000, cogs: 184000 },
  { month: "Aug", revenue: 528000, cogs: 187000 },
  { month: "Sep", revenue: 551000, cogs: 190000 },
  { month: "Oct", revenue: 584000, cogs: 197000 },
  { month: "Nov", revenue: 618000, cogs: 203000 },
].map((m) => ({ month: m.month, revenue: m.revenue, margin: Math.round(((m.revenue - m.cogs) / m.revenue) * 1000) / 10 }))

const MRR = [
  { week: "Oct 6", newMrr: 18400, expansion: 6200, churned: 7100 },
  { week: "Oct 13", newMrr: 21100, expansion: 5400, churned: 9800 },
  { week: "Oct 20", newMrr: 16900, expansion: 8100, churned: 6400 },
  { week: "Oct 27", newMrr: 23800, expansion: 7300, churned: 8900 },
  { week: "Nov 3", newMrr: 19600, expansion: 9400, churned: 5200 },
  { week: "Nov 10", newMrr: 25200, expansion: 8800, churned: 7600 },
  { week: "Nov 17", newMrr: 27900, expansion: 10100, churned: 6900 },
].map((w) => ({ ...w, net: w.newMrr + w.expansion - w.churned }))

type Range = "6m" | "12m"

/** Revenue for the 12 months before the chart starts. */
const PRIOR_YEAR_REVENUE = 4712000

export default function Example() {
  const [range, setRange] = React.useState<Range>("12m")
  const data = range === "6m" ? MONTHS.slice(-6) : MONTHS
  const prev = range === "6m" ? MONTHS.slice(0, 6) : null
  const total = data.reduce((a, d) => a + d.revenue, 0)
  const prevTotal = prev ? prev.reduce((a, d) => a + d.revenue, 0) : PRIOR_YEAR_REVENUE
  const avgMargin = data.reduce((a, d) => a + d.margin, 0) / data.length

  return (
    <div className="grid w-full max-w-4xl gap-4">
      <ChartCard
        title="Revenue and gross margin"
        value={formatCurrency(total)}
        delta={Math.round(((total - prevTotal) / prevTotal) * 1000) / 10}
        deltaLabel={\`last \${range === "6m" ? "6" : "12"} months \${range === "6m" ? "vs the 6 before" : "vs prior year"} · avg margin \${avgMargin.toFixed(1)}%\`}
        action={
          <SegmentedControl aria-label="Range" size="sm" value={range} onChange={(v) => setRange(v as Range)}>
            <SegmentedControlItem value="6m">6M</SegmentedControlItem>
            <SegmentedControlItem value="12m">12M</SegmentedControlItem>
          </SegmentedControl>
        }
      >
        <ComboChart
          data={data}
          index="month"
          bars={[{ key: "revenue", label: "Revenue" }]}
          lines={[{ key: "margin", label: "Gross margin", color: "var(--color-chart-2)" }]}
          valueFormat="currency"
          lineFormat="percent"
          lineMinValue={0}
          lineMaxValue={80}
          yLabel="Revenue"
          y2Label="Gross margin"
          label="Monthly revenue and gross margin"
          height={260}
        />
      </ChartCard>
      <ChartCard title="MRR movement by week" description="Stacked new and expansion MRR, with net new MRR on the same axis.">
        <ComboChart
          data={MRR}
          index="week"
          bars={[
            { key: "newMrr", label: "New", color: "var(--color-chart-3)" },
            { key: "expansion", label: "Expansion", color: "color-mix(in oklab, var(--color-chart-3) 45%, var(--color-card))" },
          ]}
          lines={[{ key: "net", label: "Net new MRR", color: "var(--color-foreground)" }]}
          lineAxis="shared"
          barType="stacked"
          valueFormat="currency"
          label="Weekly MRR movement"
          height={200}
        />
      </ChartCard>
    </div>
  )
}
`;export{e as default};