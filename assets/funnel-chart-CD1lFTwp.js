var e=`// SPDX-License-Identifier: MIT
// Copyright (c) 2026 Senova Systems LLC and contributors
import { FunnelChart } from "@/components/ui/funnel-chart"
import type { Meta } from "@/lib/meta"

export const meta = {
  title: "Funnel Chart",
  description: "Conversion funnel with tapered connectors, share of the first stage on every column and drop-off chips between steps.",
  category: "Charts",
  tags: ["funnel", "conversion", "pipeline", "drop-off", "growth", "dataviz"],
  agent: "Use for ordered, shrinking stages (visit, signup, activation, paid). Props: data ({name,value}[]), valueFormat, color, showDropOff. Use BarChart for unordered categories.",
} satisfies Meta

const STAGES = [
  { name: "Visited pricing", value: 48210 },
  { name: "Started trial", value: 12940 },
  { name: "Connected data", value: 7820 },
  { name: "Invited team", value: 4310 },
  { name: "Upgraded", value: 1876 },
]

export default function Example() {
  return (
    <div className="w-full min-w-0 max-w-3xl">
      <div className="mb-4 flex items-end justify-between">
        <div>
          <h3 className="text-sm font-medium">Trial to paid · October</h3>
          <p className="text-sm text-muted-foreground">Overall conversion 3.9%</p>
        </div>
      </div>
      <FunnelChart data={STAGES} label="Trial to paid funnel, October" height={280} />
    </div>
  )
}
`;export{e as default};