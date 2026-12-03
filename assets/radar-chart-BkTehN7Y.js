var e=`// SPDX-License-Identifier: MIT
// Copyright (c) 2026 Senova Systems LLC and contributors
import { RadarChart } from "@/components/ui/radar-chart"
import type { Meta } from "@/lib/meta"

export const meta = {
  title: "Radar Chart",
  description: "Spider chart comparing profiles across dimensions, with polygon or circular grid, per-axis tooltip and toggleable series.",
  category: "Charts",
  tags: ["radar", "spider", "web", "polar", "comparison", "dataviz"],
  agent: "Use to compare 2-3 profiles over 5-8 dimensions on one scale. Props: data (one row per axis), index (axis name key), series, maxValue, grid ('polygon'|'circle'). For precise values use a grouped BarChart.",
} satisfies Meta

const DATA = [
  { skill: "Performance", northwind: 92, lumen: 74 },
  { skill: "Reliability", northwind: 86, lumen: 90 },
  { skill: "Security", northwind: 78, lumen: 88 },
  { skill: "Ease of use", northwind: 71, lumen: 64 },
  { skill: "Integrations", northwind: 88, lumen: 58 },
  { skill: "Support", northwind: 64, lumen: 82 },
]

export default function Example() {
  return (
    <div className="w-full max-w-xl">
      <h3 className="text-sm font-medium">Vendor evaluation scores</h3>
      <p className="text-sm text-muted-foreground">Weighted average of 14 reviewer scorecards, out of 100.</p>
      <RadarChart
        data={DATA}
        index="skill"
        series={[
          { key: "northwind", label: "Northwind Cloud" },
          { key: "lumen", label: "Lumen Platform" },
        ]}
        maxValue={100}
        showDots
        label="Vendor evaluation scores"
        height={300}
      />
    </div>
  )
}
`;export{e as default};