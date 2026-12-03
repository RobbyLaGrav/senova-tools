var e=`// SPDX-License-Identifier: MIT
// Copyright (c) 2026 Senova Systems LLC and contributors
import * as React from "react"
import { ChartCard } from "@/components/ui/chart-card"
import { AreaChart } from "@/components/ui/area-chart"
import { BarChart } from "@/components/ui/bar-chart"
import type { Meta } from "@/lib/meta"

export const meta = {
  title: "Chart Card",
  description: "The standard dashboard tile: title, headline value, coloured delta, period picker and a slot for any chart.",
  category: "Charts",
  tags: ["kpi", "dashboard", "tile", "metric", "card", "stat"],
  agent: "Wrap any chart for dashboards. Props: title, value, delta (number = signed %), deltaLabel, invertDelta (down is good), periods + period/onPeriodChange, action, footer; children is the chart. Turn the chart's axes down (showYAxis={false}) in small tiles.",
} satisfies Meta

const PERIODS = [
  { id: "7d", label: "Last 7 days" },
  { id: "30d", label: "Last 30 days" },
  { id: "90d", label: "Last 90 days" },
]

function series(n: number, base: number, drift: number, seed: number) {
  let v = base
  return Array.from({ length: n }, (_, i) => {
    v += drift + Math.sin(i * 1.7 + seed) * base * 0.06
    return { day: \`Day \${i + 1}\`, value: Math.round(v) }
  })
}

const BY_PERIOD = {
  "7d": { value: "$12,840", delta: 8.2, data: series(7, 1600, 40, 1) },
  "30d": { value: "$48,210", delta: 12.4, data: series(30, 1300, 18, 2) },
  "90d": { value: "$139,600", delta: 21.7, data: series(90, 1100, 7, 3) },
} as const

const LATENCY = [
  { hour: "00:00", p95: 182 }, { hour: "04:00", p95: 171 }, { hour: "08:00", p95: 214 },
  { hour: "12:00", p95: 236 }, { hour: "16:00", p95: 228 }, { hour: "20:00", p95: 196 },
]

export default function Example() {
  const [period, setPeriod] = React.useState<keyof typeof BY_PERIOD>("30d")
  const cur = BY_PERIOD[period]
  return (
    <div className="grid w-full max-w-4xl gap-4 @2xl:grid-cols-[1.5fr_1fr]">
      <ChartCard
        title="Gross volume"
        value={cur.value}
        delta={cur.delta}
        deltaLabel="vs previous period"
        periods={PERIODS}
        period={period}
        onPeriodChange={(p) => setPeriod(p as keyof typeof BY_PERIOD)}
      >
        <AreaChart data={[...cur.data]} index="day" series={[{ key: "value", label: "Volume" }]} valueFormat="currency" showXAxis={false} height={150} label="Gross volume" />
      </ChartCard>
      <ChartCard title="API latency (p95)" value="236 ms" delta={-6.1} invertDelta deltaLabel="vs yesterday" footer="Healthy · SLO 300 ms">
        <BarChart data={LATENCY} index="hour" series={[{ key: "p95", label: "p95", color: "var(--color-chart-2)" }]} showYAxis={false} showGrid={false} valueFormat={(v) => \`\${v} ms\`} height={150} label="API latency p95 by hour" />
      </ChartCard>
    </div>
  )
}
`;export{e as default};