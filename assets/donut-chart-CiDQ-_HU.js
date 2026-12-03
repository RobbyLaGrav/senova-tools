var e=`// SPDX-License-Identifier: MIT
// Copyright (c) 2026 Senova Systems LLC and contributors
import { DonutChart } from "@/components/ui/donut-chart"
import type { Meta } from "@/lib/meta"

export const meta = {
  title: "Donut Chart",
  description: "Part-to-whole donut with a centre total, slices that expand on hover or arrow keys, and a legend with values and percentages.",
  category: "Charts",
  tags: ["donut", "pie", "ring", "share", "composition", "dataviz"],
  agent: "Use for 2-6 shares of one whole. Props: data ({name,value,color?}[]), centerLabel/centerValue, valueFormat, legendPosition ('right'|'bottom'), variant ('donut'|'pie'). Use BarList or BarChart for more categories or precise comparison.",
} satisfies Meta

const SPEND = [
  { name: "Compute", value: 48200 },
  { name: "Storage", value: 21400 },
  { name: "Networking", value: 12800 },
  { name: "Databases", value: 17600 },
  { name: "Observability", value: 6300 },
]

const DEVICES = [
  { name: "Desktop", value: 6240 },
  { name: "Mobile", value: 4180 },
  { name: "Tablet", value: 910 },
]

export default function Example() {
  return (
    <div className="grid w-full max-w-4xl items-start gap-8 @2xl:grid-cols-[1.9fr_1fr]">
      <div>
        <h3 className="mb-3 text-sm font-medium">Cloud spend · November</h3>
        <DonutChart data={SPEND} valueFormat="currency" centerLabel="This month" label="Cloud spend by service" height={220} />
      </div>
      <div>
        <h3 className="mb-3 text-sm font-medium">Sessions by device</h3>
        <DonutChart data={DEVICES} legendPosition="bottom" thickness={0.16} valueFormat="compact" centerLabel="Sessions" label="Sessions by device" height={180} />
      </div>
    </div>
  )
}
`;export{e as default};