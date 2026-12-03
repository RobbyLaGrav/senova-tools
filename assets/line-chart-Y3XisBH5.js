var e=`// SPDX-License-Identifier: MIT
// Copyright (c) 2026 Senova Systems LLC and contributors
import { LineChart } from "@/components/ui/line-chart"
import type { Meta } from "@/lib/meta"

export const meta = {
  title: "Line Chart",
  description: "Multi-series line chart with monotone smoothing, draw-in animation, crosshair tooltip, keyboard inspection and a toggleable legend.",
  category: "Charts",
  tags: ["line", "trend", "time series", "graph", "dataviz"],
  agent: "Use for trends over time with 1-4 series. Props: data (rows), index (x key), series (keys or {key,label,color}), valueFormat ('number'|'compact'|'currency'|'percent'|fn), curve ('monotone'|'linear'|'step'). Use AreaChart for volumes, BarChart for categories, Sparkline inside tables.",
} satisfies Meta

const DATA = [
  { week: "Sep 1", organic: 4210, paid: 2890, referral: 1120 },
  { week: "Sep 8", organic: 4580, paid: 3120, referral: 1240 },
  { week: "Sep 15", organic: 4390, paid: 3480, referral: 1190 },
  { week: "Sep 22", organic: 5120, paid: 3310, referral: 1420 },
  { week: "Sep 29", organic: 5480, paid: 2960, referral: 1580 },
  { week: "Oct 6", organic: 5310, paid: 3640, referral: 1510 },
  { week: "Oct 13", organic: 6020, paid: 3920, referral: 1730 },
  { week: "Oct 20", organic: 6390, paid: 3580, referral: 1960 },
  { week: "Oct 27", organic: 6150, paid: 4110, referral: 2080 },
  { week: "Nov 3", organic: 6840, paid: 4380, referral: 2240 },
  { week: "Nov 10", organic: 7210, paid: 4020, referral: 2410 },
  { week: "Nov 17", organic: 7590, paid: 4460, referral: 2630 },
]

export default function Example() {
  return (
    <div className="w-full max-w-3xl">
      <div className="mb-1">
        <h3 className="text-sm font-medium">Weekly visitors by channel</h3>
        <p className="text-sm text-muted-foreground">Hover or focus the chart and use arrow keys.</p>
      </div>
      <LineChart
        data={DATA}
        index="week"
        series={[
          { key: "organic", label: "Organic search" },
          { key: "paid", label: "Paid" },
          { key: "referral", label: "Referral" },
        ]}
        label="Weekly visitors by channel"
        height={280}
      />
    </div>
  )
}
`;export{e as default};