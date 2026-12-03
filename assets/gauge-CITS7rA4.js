var e=`// SPDX-License-Identifier: MIT
// Copyright (c) 2026 Senova Systems LLC and contributors
import * as React from "react"
import { Gauge } from "@/components/ui/gauge"
import { Button } from "@/components/ui/button"
import type { Meta } from "@/lib/meta"

export const meta = {
  title: "Gauge",
  description: "Semicircle gauge with threshold bands, an animated arc or needle and role=meter semantics.",
  category: "Charts",
  tags: ["gauge", "meter", "speedometer", "dial", "kpi", "score"],
  agent: "Use for one value against a known range (CPU, NPS, health score). Props: value, min, max, thresholds ({value,color,label}[]), variant ('arc'|'needle'), valueFormat. For task progress use ProgressBar.",
} satisfies Meta

const LOAD = [
  { value: 60, color: "var(--color-success)", label: "Healthy" },
  { value: 85, color: "var(--color-warning)", label: "Busy" },
  { value: 100, color: "var(--color-destructive)", label: "Saturated" },
]

const NPS = [
  { value: 0, color: "var(--color-destructive)", label: "Needs work" },
  { value: 30, color: "var(--color-warning)", label: "Good" },
  { value: 70, color: "var(--color-success)", label: "Great" },
  { value: 100, color: "var(--color-chart-2)", label: "Excellent" },
]

export default function Example() {
  const [cpu, setCpu] = React.useState(64)
  return (
    <div className="flex w-full max-w-3xl flex-col items-center gap-6">
      <div className="grid w-full items-end justify-items-center gap-8 @xl:grid-cols-3">
        <Gauge value={cpu} thresholds={LOAD} label="CPU load" valueFormat="percent" />
        <Gauge value={42} min={-100} max={100} thresholds={NPS} variant="needle" label="NPS" size={200} />
        <Gauge value={99.2} min={95} max={100} label="Uptime SLO" valueFormat="percent" size={180} thresholds={[{ value: 99, color: "var(--color-warning)", label: "At risk" }, { value: 100, color: "var(--color-chart-1)", label: "On target" }]} />
      </div>
      <div className="flex gap-2">
        <Button size="sm" variant="outline" onPress={() => setCpu((v) => Math.max(0, v - 18))}>Decrease load</Button>
        <Button size="sm" variant="outline" onPress={() => setCpu((v) => Math.min(100, v + 18))}>Increase load</Button>
      </div>
    </div>
  )
}
`;export{e as default};