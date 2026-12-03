var e=`// SPDX-License-Identifier: MIT
// Copyright (c) 2026 Senova Systems LLC and contributors
import * as React from "react"
import { BulletChart, BulletLegend, bulletRating } from "@/components/ui/bullet-chart"
import { SegmentedControl, SegmentedControlItem } from "@/components/ui/segmented-control"
import type { Meta } from "@/lib/meta"

export const meta = {
  title: "Bullet Chart",
  description: "A compact KPI bar: poor, ok and good bands in tints of one hue, the actual value as a bar, a target tick, and the label and value on one row. Horizontal or vertical.",
  category: "Charts",
  tags: ["bullet", "kpi", "target", "goal", "quota", "scorecard", "progress", "dataviz"],
  agent: "Use for actual-vs-target KPIs in a dense scorecard; it replaces gauges. Props: label, value, target, ranges [poorEnd, okEnd, max], invert (lower is better), valueFormat, orientation ('horizontal'|'vertical'), size ('sm'|'md'). Exposed as a meter reading '$84k of $100k target, good'. For a single progress value without bands use Meter or Progress.",
} satisfies Meta

const money = (v: number) => (v >= 1000000 ? \`$\${(v / 1000000).toFixed(2)}M\` : v >= 10000 ? \`$\${Math.round(v / 1000)}k\` : v >= 1000 ? \`$\${(v / 1000).toFixed(1)}k\` : \`$\${v}\`)
const pct = (v: number) => \`\${v}%\`
const days = (v: number) => \`\${v} days\`

type Period = "quarter" | "year"

interface Kpi {
  label: string
  description: string
  format: (v: number) => string
  invert?: boolean
  quarter: { value: number; target: number; ranges: [number, number, number] }
  year: { value: number; target: number; ranges: [number, number, number] }
}

const KPIS: Kpi[] = [
  {
    label: "Revenue booked",
    description: "Closed-won, net of discounts",
    format: money,
    quarter: { value: 84000, target: 100000, ranges: [60000, 80000, 120000] },
    year: { value: 371000, target: 400000, ranges: [260000, 340000, 480000] },
  },
  {
    label: "New pipeline",
    description: "Qualified opportunities created",
    format: money,
    quarter: { value: 312000, target: 280000, ranges: [180000, 240000, 360000] },
    year: { value: 1060000, target: 1120000, ranges: [760000, 960000, 1400000] },
  },
  {
    label: "Win rate",
    description: "Won ÷ closed opportunities",
    format: pct,
    quarter: { value: 24, target: 30, ranges: [20, 27, 40] },
    year: { value: 28, target: 30, ranges: [20, 27, 40] },
  },
  {
    label: "Average deal size",
    description: "New business only",
    format: money,
    quarter: { value: 18200, target: 20000, ranges: [14000, 17500, 26000] },
    year: { value: 19400, target: 20000, ranges: [14000, 17500, 26000] },
  },
  {
    label: "Sales cycle",
    description: "Median days to close, lower is better",
    format: days,
    invert: true,
    quarter: { value: 41, target: 35, ranges: [35, 45, 60] },
    year: { value: 38, target: 35, ranges: [35, 45, 60] },
  },
]

const REPS = [
  { name: "Maya", quarter: 112, year: 104 },
  { name: "Diego", quarter: 91, year: 97 },
  { name: "Priya", quarter: 78, year: 88 },
  { name: "Tom", quarter: 64, year: 71 },
]

export default function Example() {
  const [period, setPeriod] = React.useState<Period>("quarter")
  const onTrack = KPIS.filter((k) => bulletRating(k[period].value, k[period].ranges, k.invert) === "good").length

  return (
    <div className="grid w-full max-w-4xl grid-cols-1 gap-4 @2xl:grid-cols-[minmax(0,1fr)_15rem]">
      <section aria-labelledby="bullet-team" className="min-w-0 rounded-xl border bg-card p-5 shadow-xs">
        <div className="flex flex-wrap items-start justify-between gap-3">
          <div>
            <h3 id="bullet-team" className="text-sm font-medium">Northwind sales · West team</h3>
            <p className="mt-0.5 text-sm text-muted-foreground">
              {period === "quarter" ? "Q4 to date, 9 weeks in" : "Fiscal 2026 to date"} · {onTrack} of {KPIS.length} on track
            </p>
          </div>
          <SegmentedControl aria-label="Period" size="sm" value={period} onChange={(v) => setPeriod(v as Period)}>
            <SegmentedControlItem value="quarter">Quarter</SegmentedControlItem>
            <SegmentedControlItem value="year">Year</SegmentedControlItem>
          </SegmentedControl>
        </div>
        <div className="mt-5 grid gap-5">
          {KPIS.map((k) => (
            <BulletChart
              key={k.label}
              label={k.label}
              description={k.description}
              value={k[period].value}
              target={k[period].target}
              ranges={k[period].ranges}
              invert={k.invert}
              valueFormat={k.format}
            />
          ))}
        </div>
        <BulletLegend className="mt-5 border-t pt-4" />
      </section>

      <section aria-labelledby="bullet-reps" className="flex flex-col rounded-xl border bg-card p-5 shadow-xs">
        <h3 id="bullet-reps" className="text-sm font-medium">Quota attainment</h3>
        <p className="mt-0.5 text-sm text-muted-foreground">By rep, target 100%</p>
        <div className="mb-5 mt-5 flex justify-between gap-1">
          {REPS.map((r) => (
            <BulletChart
              key={r.name}
              orientation="vertical"
              size="sm"
              label={r.name}
              value={r[period]}
              target={100}
              ranges={[70, 90, 125]}
              valueFormat={pct}
              color="var(--color-chart-2)"
              length={280}
            />
          ))}
        </div>
        <p className="mt-auto border-t pt-4 text-xs text-muted-foreground">
          <span className="font-medium tabular-nums text-foreground">{Math.round(REPS.reduce((a, r) => a + r[period], 0) / REPS.length)}%</span> team average ·{" "}
          {REPS.filter((r) => r[period] >= 100).length} of {REPS.length} reps at quota
        </p>
      </section>
    </div>
  )
}
`;export{e as default};