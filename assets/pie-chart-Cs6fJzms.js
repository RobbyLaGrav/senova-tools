var e=`// SPDX-License-Identifier: MIT
// Copyright (c) 2026 Senova Systems LLC and contributors
import { PieChart } from "@/components/ui/pie-chart"
import type { Meta } from "@/lib/meta"

export const meta = {
  title: "Pie Chart",
  description: "Pie chart with outside labels on leader lines, slices that lift on hover and a tooltip with value and share.",
  category: "Charts",
  tags: ["pie", "share", "composition", "proportion", "dataviz"],
  agent: "Use for 2-5 shares when labels can sit outside. Props: data ({name,value,color?}[]), valueFormat, showLabels, showLegend. Prefer DonutChart when a centre total matters, BarList for many categories.",
} satisfies Meta

const PLANS = [
  { name: "Team", value: 1840 },
  { name: "Business", value: 960 },
  { name: "Starter", value: 2310 },
  { name: "Enterprise", value: 290 },
]

const TICKETS = [
  { name: "Billing", value: 412 },
  { name: "Integrations", value: 286 },
  { name: "Bugs", value: 198 },
  { name: "Onboarding", value: 154 },
]

export default function Example() {
  return (
    <div className="grid w-full max-w-4xl gap-8 @2xl:grid-cols-2">
      <div>
        <h3 className="text-sm font-medium">Active workspaces by plan</h3>
        <PieChart data={PLANS} label="Active workspaces by plan" />
      </div>
      <div>
        <h3 className="text-sm font-medium">Support tickets by topic</h3>
        <PieChart data={TICKETS} showLabels={false} showLegend label="Support tickets by topic" height={200} />
      </div>
    </div>
  )
}
`;export{e as default};