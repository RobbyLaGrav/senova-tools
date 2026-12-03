var e=`// SPDX-License-Identifier: MIT
// Copyright (c) 2026 Senova Systems LLC and contributors
import * as React from "react"
import { SegmentedControl, SegmentedControlItem } from "@/components/ui/segmented-control"
import { TreemapChart, type TreemapGroup } from "@/components/ui/treemap-chart"
import type { Meta } from "@/lib/meta"

export const meta = {
  title: "Treemap Chart",
  description: "Grouped values as nested rectangles with a squarified layout, labels that fit or hide, hover tooltips and colour by category, value or change.",
  category: "Charts",
  tags: ["treemap", "hierarchy", "part to whole", "spend", "breakdown", "squarified"],
  agent: "Use to compare many parts of a whole at two levels (spend by service, revenue by region and product). For under ~6 parts use DonutChart or BarList. Pass \`data\` as groups with \`children\` {name, value, change?}; \`colorBy\` = category | value | change; \`valueFormat\` for currency.",
} satisfies Meta

const SPEND: TreemapGroup[] = [
  { name: "Compute", color: "var(--color-chart-1)", children: [
    { name: "API servers", value: 18420, change: 6.2 },
    { name: "Background workers", value: 9310, change: 14.8 },
    { name: "Batch jobs", value: 4120, change: -9.5 },
    { name: "Preview envs", value: 1880, change: 22.1 },
  ] },
  { name: "Database", color: "var(--color-chart-2)", children: [
    { name: "Postgres primary", value: 12650, change: 2.4 },
    { name: "Read replicas", value: 6240, change: -3.1 },
    { name: "Redis", value: 2130, change: 0.8 },
  ] },
  { name: "Storage", color: "var(--color-chart-3)", children: [
    { name: "Object storage", value: 7420, change: 4.9 },
    { name: "Backups", value: 3260, change: -12.4 },
    { name: "Block volumes", value: 2210, change: 1.2 },
  ] },
  { name: "Network", color: "var(--color-chart-4)", children: [
    { name: "CDN egress", value: 5980, change: 18.6 },
    { name: "Load balancers", value: 1720, change: 0 },
    { name: "NAT gateway", value: 1140, change: -6.8 },
  ] },
  { name: "Observability", color: "var(--color-chart-5)", children: [
    { name: "Logs", value: 3890, change: 9.4 },
    { name: "Metrics", value: 1460, change: -2.2 },
    { name: "Traces", value: 940, change: 31.0 },
  ] },
]

export default function Example() {
  const [colorBy, setColorBy] = React.useState<"category" | "value" | "change">("category")
  const total = SPEND.flatMap((g) => g.children).reduce((a, c) => a + c.value, 0)
  return (
    <div className="w-full max-w-3xl rounded-2xl border bg-card p-5 shadow-xs">
      <div className="mb-4 flex flex-wrap items-center justify-between gap-3">
        <div>
          <h3 className="text-sm font-semibold tracking-tight">Cloud spend, November</h3>
          <p className="text-xs text-muted-foreground">
            <span className="font-medium tabular-nums text-foreground">\${total.toLocaleString("en")}</span> across 16 services
          </p>
        </div>
        <SegmentedControl aria-label="Colour by" size="sm" value={colorBy} onChange={(v) => setColorBy(v as typeof colorBy)}>
          <SegmentedControlItem value="category">Category</SegmentedControlItem>
          <SegmentedControlItem value="value">Value</SegmentedControlItem>
          <SegmentedControlItem value="change">Change</SegmentedControlItem>
        </SegmentedControl>
      </div>
      <TreemapChart data={SPEND} colorBy={colorBy} valueFormat="currency" height={320} label="Cloud spend by service" />
    </div>
  )
}
`;export{e as default};