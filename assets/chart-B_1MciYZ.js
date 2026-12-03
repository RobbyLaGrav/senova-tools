var e=`// SPDX-License-Identifier: MIT
// Copyright (c) 2026 Senova Systems LLC and contributors
import * as React from "react"
import {
  ChartGrid,
  ChartLegend,
  ChartShell,
  ChartTooltip,
  XAxis,
  YAxis,
  bandScale,
  barPath,
  cartesianMargins,
  curvePath,
  formatTick,
  formatValue,
  linearScale,
  niceTicks,
  resolveSeries,
} from "@/components/ui/chart"
import type { Meta } from "@/lib/meta"

export const meta = {
  title: "Chart",
  description: "The shared chart core: measured responsive frame, nice scales, smooth paths, hairline axes, a following tooltip and a toggleable legend.",
  category: "Charts",
  tags: ["chart", "svg", "scale", "axis", "tooltip", "legend", "primitives", "dataviz"],
  agent: "Use the ready charts (LineChart, AreaChart, BarChart, DonutChart...) first. Reach for these primitives only to build a custom chart: ChartShell gives sizing, keyboard inspection, role=img summary and a hidden table; linearScale/bandScale/niceTicks map data; curvePath/barPath draw; ChartGrid, XAxis, YAxis, ChartTooltip and ChartLegend finish it.",
} satisfies Meta

const DATA = [
  { month: "Jan", actual: 182000, target: 170000 },
  { month: "Feb", actual: 194500, target: 180000 },
  { month: "Mar", actual: 176200, target: 190000 },
  { month: "Apr", actual: 211800, target: 200000 },
  { month: "May", actual: 236400, target: 210000 },
  { month: "Jun", actual: 228900, target: 220000 },
  { month: "Jul", actual: 251300, target: 230000 },
  { month: "Aug", actual: 268700, target: 240000 },
]

const SERIES = resolveSeries([
  { key: "actual", label: "Net revenue" },
  { key: "target", label: "Plan", color: "var(--color-muted-foreground)" },
])
const KEYS = ["actual", "target"]

export default function Example() {
  const [active, setActive] = React.useState<number | null>(null)
  // Every series can be hidden here (the chart shows a hint when nothing is left), so each legend chip always toggles.
  const [hidden, setHidden] = React.useState<Set<string>>(() => new Set())
  const toggle = (key: string) => setHidden((prev) => { const next = new Set(prev); if (next.has(key)) next.delete(key); else next.add(key); return next })
  const height = 260
  const ticks = niceTicks(0, Math.max(...DATA.map((d) => Math.max(d.actual, d.target))), 5)
  const geo = (width: number) => {
    const m = cartesianMargins({ yLabels: ticks.ticks.map((t) => formatTick(t, "currency")), showXAxis: true, showYAxis: true })
    return { m, band: bandScale(DATA.length, [m.left, width - m.right], 0.4), y: linearScale([0, ticks.max], [height - m.bottom, m.top]) }
  }
  return (
    <div className="w-full max-w-3xl rounded-xl border bg-card p-5 shadow-xs">
      <div className="mb-4 flex flex-wrap items-end justify-between gap-3">
        <div>
          <p className="text-sm text-muted-foreground">Revenue vs plan · 2026</p>
          <p className="text-2xl font-semibold tracking-tight tabular-nums">{formatValue(1749800, "currency")}</p>
        </div>
        <ChartLegend items={SERIES} hidden={hidden} onToggle={toggle} />
      </div>
      <ChartShell
        height={height}
        summary="Net revenue against plan, January to August 2026. Revenue beat plan in 7 of 8 months, reaching $268.7K in August."
        table={{ caption: "Revenue vs plan", columns: ["Month", "Net revenue", "Plan"], rows: DATA.map((d) => [d.month, formatValue(d.actual, "currency"), formatValue(d.target, "currency")]) }}
        count={DATA.length}
        active={active}
        onActiveChange={setActive}
        indexAt={(x, _y, { width }) => geo(width).band.indexAt(x)}
        describe={(i) => \`\${DATA[i]!.month}: revenue \${formatValue(DATA[i]!.actual, "currency")}, plan \${formatValue(DATA[i]!.target, "currency")}\`}
        overlay={({ width }) => {
          if (active == null) return null
          const { band, y } = geo(width)
          const d = DATA[active]!
          const diff = ((d.actual - d.target) / d.target) * 100
          return (
            <ChartTooltip
              x={band(active) + band.bandwidth / 2}
              y={y(Math.max(d.actual, d.target))}
              containerWidth={width}
              containerHeight={height}
              title={\`\${d.month} 2026\`}
              items={SERIES.filter((s) => !hidden.has(s.key)).map((s) => ({ label: s.label, value: formatValue(d[s.key as "actual"], "currency"), color: s.color, shape: s.key === "target" ? "line" : "square" }))}
              footer={<span className={diff >= 0 ? "text-success" : "text-destructive"}>{diff >= 0 ? "+" : ""}{diff.toFixed(1)}% vs plan</span>}
            />
          )
        }}
      >
        {({ width }) => {
          const { m, band, y } = geo(width)
          const bw = Math.min(28, band.bandwidth)
          const cx = (i: number) => band(i) + band.bandwidth / 2
          return (
            <>
              <ChartGrid y={y.ticks.map(y)} x0={m.left} x1={width - m.right} y0={m.top} y1={height - m.bottom} />
              <YAxis ticks={y.ticks} scale={y} x={m.left - 10} format="currency" />
              <XAxis y={height - m.bottom + 10} items={DATA.map((d, i) => ({ x: cx(i), label: d.month }))} />
              {!hidden.has("actual")
                ? DATA.map((d, i) => (
                    <path
                      key={d.month}
                      d={barPath(cx(i) - bw / 2, y(d.actual), bw, y(0) - y(d.actual), 4)}
                      fill={SERIES[0]!.color}
                      className="transition-opacity duration-200"
                      opacity={active != null && active !== i ? 0.5 : 1}
                    />
                  ))
                : null}
              {hidden.size === KEYS.length ? (
                <text x={(m.left + width - m.right) / 2} y={(m.top + height - m.bottom) / 2} textAnchor="middle" className="fill-muted-foreground text-xs">
                  All series hidden. Pick one in the legend.
                </text>
              ) : null}
              {!hidden.has("target") ? (
                <path d={curvePath(DATA.map((d, i) => [cx(i), y(d.target)]), "linear")} fill="none" stroke={SERIES[1]!.color} strokeWidth={2} strokeDasharray="4 4" strokeLinecap="round" />
              ) : null}
            </>
          )
        }}
      </ChartShell>
    </div>
  )
}
`;export{e as default};