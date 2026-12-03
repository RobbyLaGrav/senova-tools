var e=`// SPDX-License-Identifier: MIT
// Copyright (c) 2026 Senova Systems LLC and contributors
import { BarChart } from "@/components/ui/bar-chart"
import type { Meta } from "@/lib/meta"

export const meta = {
  title: "Bar Chart",
  description: "Vertical or horizontal bars, grouped or stacked, with rounded data ends, 2px stack gaps, hover highlight and tooltip.",
  category: "Charts",
  tags: ["bar", "column", "stacked", "grouped", "histogram", "dataviz"],
  agent: "Use to compare categories. Props: data, index, series, layout ('vertical'|'horizontal'), type ('grouped'|'stacked'|'percent'), valueFormat, showValues. For a ranked list with long labels use BarList; for trends over time prefer LineChart.",
} satisfies Meta

const QUARTERS = [
  { quarter: "Q1 2025", new: 184000, expansion: 62000, churn: -38000 },
  { quarter: "Q2 2025", new: 212000, expansion: 74000, churn: -41000 },
  { quarter: "Q3 2025", new: 198000, expansion: 91000, churn: -35000 },
  { quarter: "Q4 2025", new: 246000, expansion: 103000, churn: -44000 },
  { quarter: "Q1 2026", new: 261000, expansion: 118000, churn: -39000 },
  { quarter: "Q2 2026", new: 289000, expansion: 127000, churn: -36000 },
]

const SIGNUPS = [
  { day: "Mon", web: 412, ios: 268, android: 190 },
  { day: "Tue", web: 468, ios: 301, android: 214 },
  { day: "Wed", web: 521, ios: 322, android: 236 },
  { day: "Thu", web: 498, ios: 344, android: 251 },
  { day: "Fri", web: 452, ios: 371, android: 262 },
  { day: "Sat", web: 286, ios: 398, android: 287 },
  { day: "Sun", web: 241, ios: 352, android: 249 },
]

const REGIONS = [
  { region: "North America", revenue: 482000 },
  { region: "Europe", revenue: 356000 },
  { region: "Asia Pacific", revenue: 241000 },
  { region: "Latin America", revenue: 98000 },
  { region: "Middle East", revenue: 61000 },
]

export default function Example() {
  return (
    <div className="grid w-full max-w-4xl gap-x-10 gap-y-8 @2xl:grid-cols-2">
      <div className="@2xl:col-span-2">
        <h3 className="mb-1 text-sm font-medium">Net new ARR by quarter</h3>
        <BarChart
          data={QUARTERS}
          index="quarter"
          series={[{ key: "new", label: "New business" }, { key: "expansion", label: "Expansion" }, { key: "churn", label: "Churn", color: "var(--color-chart-5)" }]}
          valueFormat="currency"
          label="Net new ARR by quarter"
          height={240}
        />
      </div>
      <div>
        <h3 className="mb-1 text-sm font-medium">Sign-ups by platform</h3>
        <BarChart data={SIGNUPS} index="day" series={["web", "ios", "android"].map((k) => ({ key: k, label: k === "ios" ? "iOS" : k[0]!.toUpperCase() + k.slice(1) }))} type="stacked" label="Sign-ups by platform" height={220} />
      </div>
      <div>
        <h3 className="mb-1 text-sm font-medium">Revenue by region</h3>
        <BarChart data={REGIONS} index="region" series={[{ key: "revenue", label: "Revenue" }]} layout="horizontal" showValues showXAxis={false} showGrid={false} valueFormat="currency" label="Revenue by region" height={220} />
      </div>
    </div>
  )
}
`;export{e as default};