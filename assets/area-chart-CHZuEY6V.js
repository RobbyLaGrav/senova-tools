var e=`// SPDX-License-Identifier: MIT
// Copyright (c) 2026 Senova Systems LLC and contributors
import * as React from "react"
import { ToggleButton, ToggleButtonGroup } from "react-aria-components"
import { AreaChart } from "@/components/ui/area-chart"
import type { Meta } from "@/lib/meta"

export const meta = {
  title: "Area Chart",
  description: "Gradient-filled area chart, overlapping, stacked or stacked to 100%, with a crosshair tooltip that totals the stack.",
  category: "Charts",
  tags: ["area", "stacked", "volume", "time series", "graph", "dataviz"],
  agent: "Use for volumes or composition over time. Props: data, index, series, type ('default'|'stacked'|'percent'), fill ('gradient'|'solid'|'none'), valueFormat. Prefer LineChart when series cross a lot; keep stacks to 2-4 series.",
} satisfies Meta

const DATA = [
  { month: "Jan", starter: 12400, pro: 28100, enterprise: 41200 },
  { month: "Feb", starter: 13100, pro: 29800, enterprise: 42900 },
  { month: "Mar", starter: 12900, pro: 32400, enterprise: 44100 },
  { month: "Apr", starter: 14200, pro: 34100, enterprise: 47800 },
  { month: "May", starter: 15600, pro: 35900, enterprise: 49200 },
  { month: "Jun", starter: 15100, pro: 38800, enterprise: 53600 },
  { month: "Jul", starter: 16400, pro: 41200, enterprise: 55100 },
  { month: "Aug", starter: 17900, pro: 43600, enterprise: 59800 },
  { month: "Sep", starter: 18300, pro: 46100, enterprise: 63400 },
  { month: "Oct", starter: 19800, pro: 49300, enterprise: 66900 },
]

const TYPES = [
  { id: "default", label: "Overlap" },
  { id: "stacked", label: "Stacked" },
  { id: "percent", label: "100%" },
] as const

export default function Example() {
  const [type, setType] = React.useState<"default" | "stacked" | "percent">("stacked")
  return (
    <div className="w-full max-w-3xl">
      <div className="mb-2 flex items-center justify-between gap-4">
        <div>
          <h3 className="text-sm font-medium">MRR by plan</h3>
          <p className="text-2xl font-semibold tracking-tight tabular-nums">$136,000</p>
        </div>
        <ToggleButtonGroup
          aria-label="Chart type"
          selectionMode="single"
          disallowEmptySelection
          selectedKeys={[type]}
          onSelectionChange={(keys) => setType([...keys][0] as typeof type)}
          className="inline-flex rounded-lg bg-muted p-0.5 text-xs font-medium"
        >
          {TYPES.map((t) => (
            <ToggleButton
              key={t.id}
              id={t.id}
              className="rounded-md px-2.5 py-1 text-muted-foreground outline-none transition-colors data-[hovered]:text-foreground data-[selected]:bg-background data-[selected]:text-foreground data-[selected]:shadow-xs data-[focus-visible]:ring-2 data-[focus-visible]:ring-ring"
            >
              {t.label}
            </ToggleButton>
          ))}
        </ToggleButtonGroup>
      </div>
      <AreaChart
        data={DATA}
        index="month"
        series={[
          { key: "enterprise", label: "Enterprise" },
          { key: "pro", label: "Pro" },
          { key: "starter", label: "Starter" },
        ]}
        type={type}
        valueFormat="currency"
        label="Monthly recurring revenue by plan"
        height={260}
      />
    </div>
  )
}
`;export{e as default};