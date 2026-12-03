var e=`// SPDX-License-Identifier: MIT
// Copyright (c) 2026 Senova Systems LLC and contributors
"use client"
import * as React from "react"
import { cn } from "@/lib/utils"
import {
  ChartLegend,
  ChartShell,
  ChartTooltip,
  formatValue,
  niceTicks,
  resolveSeries,
  seriesTable,
  toNumber,
  useEnterAnimation,
  useHiddenSeries,
  type ChartDatum,
  type ChartSeriesInput,
  type ValueFormat,
} from "@/components/ui/chart"

export interface RadarChartProps extends Omit<React.ComponentProps<"div">, "children"> {
  /** One row per axis (spoke). */
  data: ChartDatum[]
  /** Key of the axis name in each row. */
  index: string
  series: ChartSeriesInput[]
  height?: number
  /** Max of the radial scale. Defaults to a nice round number above the data. */
  maxValue?: number
  /** Number of grid rings. Default 4. */
  rings?: number
  /** "polygon" (default) or "circle" grid. */
  grid?: "polygon" | "circle"
  valueFormat?: ValueFormat
  showLegend?: boolean
  showDots?: boolean
  animate?: boolean
  label?: string
}

function Shape({ points, color, cx, cy, animate, delay, dim, showDots }: { points: [number, number][]; color: string; cx: number; cy: number; animate: boolean; delay: number; dim: boolean; showDots: boolean }) {
  const ref = useEnterAnimation<SVGGElement>(
    [
      { transform: "scale(0.2)", opacity: 0 },
      { transform: "scale(1)", opacity: 1 },
    ],
    { duration: 650, delay },
    animate,
  )
  const d = points.map(([x, y], i) => \`\${i ? "L" : "M"}\${x.toFixed(2)},\${y.toFixed(2)}\`).join("") + "Z"
  return (
    <g ref={ref} style={{ transformOrigin: \`\${cx}px \${cy}px\` }} className={cn("transition-opacity duration-200", dim && "opacity-20")}>
      <path d={d} fill={color} fillOpacity={0.08} stroke={color} strokeWidth={2} strokeLinejoin="round" className="transition-[d] duration-500 ease-out-expo" />
      {showDots ? points.map(([x, y], i) => <circle key={i} cx={x} cy={y} r={3} fill={color} className="stroke-card" strokeWidth={1.5} />) : null}
    </g>
  )
}

/**
 * Radar (spider) chart: one polygon per series over a spoke-and-ring grid, with per-axis tooltip and a toggleable legend.
 * Use for comparing 2-3 profiles across 5-8 dimensions on the same scale. For precise comparison use a grouped BarChart.
 */
export function RadarChart({
  data,
  index,
  series,
  height = 300,
  maxValue,
  rings = 4,
  grid = "polygon",
  valueFormat = "number",
  showLegend,
  showDots = false,
  animate = true,
  label = "Radar chart",
  className,
  ...props
}: RadarChartProps) {
  const resolved = React.useMemo(() => resolveSeries(series), [series])
  const keys = React.useMemo(() => resolved.map((s) => s.key), [resolved])
  const [hidden, toggle] = useHiddenSeries(keys)
  const [hoverKey, setHoverKey] = React.useState<string | null>(null)
  const [active, setActive] = React.useState<number | null>(null)
  const visible = resolved.filter((s) => !hidden.has(s.key))
  const n = data.length
  const all = data.flatMap((d) => resolved.map((s) => toNumber(d[s.key]) ?? 0))
  const max = maxValue ?? niceTicks(0, Math.max(1, ...all), rings).max
  const axisLabels = data.map((d) => String(d[index] ?? ""))

  const geo = (width: number) => {
    const cx = width / 2
    const cy = height / 2
    const r = Math.max(30, Math.min(width / 2 - 70, height / 2 - 26))
    const angle = (i: number) => (i / n) * Math.PI * 2
    const pt = (i: number, v: number): [number, number] => [cx + (v / max) * r * Math.sin(angle(i)), cy - (v / max) * r * Math.cos(angle(i))]
    return { cx, cy, r, angle, pt }
  }

  const legend =
    (showLegend ?? resolved.length > 1) ? <ChartLegend items={resolved} hidden={hidden} onToggle={toggle} onHover={setHoverKey} align="center" /> : null

  return (
    <ChartShell
      {...props}
      className={className}
      height={height}
      summary={\`\${label}. \${visible.map((s) => \`\${s.label}: \${data.map((d) => \`\${d[index]} \${formatValue(toNumber(d[s.key]), valueFormat)}\`).join(", ")}\`).join(". ")}.\`}
      table={seriesTable(label, data, index, visible, valueFormat)}
      legend={legend}
      legendPosition="bottom"
      count={n}
      active={active}
      onActiveChange={setActive}
      indexAt={(px, py, { width }) => {
        const { cx, cy, r } = geo(width)
        const dx = px - cx
        const dy = py - cy
        if (Math.hypot(dx, dy) > r + 40) return null
        let a = Math.atan2(dx, -dy)
        if (a < 0) a += Math.PI * 2
        return Math.round(a / ((Math.PI * 2) / n)) % n
      }}
      describe={(i) => \`\${axisLabels[i]}: \${visible.map((s) => \`\${s.label} \${formatValue(toNumber(data[i]![s.key]), valueFormat)}\`).join(", ")}\`}
      overlay={({ width }) => {
        if (active == null) return null
        const { pt } = geo(width)
        const top = Math.max(...visible.map((s) => toNumber(data[active]![s.key]) ?? 0))
        const [x, y] = pt(active, top)
        return (
          <ChartTooltip
            x={x}
            y={y}
            containerWidth={width}
            containerHeight={height}
            title={axisLabels[active]}
            items={visible.map((s) => ({ label: s.label, value: formatValue(toNumber(data[active]![s.key]), valueFormat), color: s.color }))}
          />
        )
      }}
    >
      {({ width }) => {
        const { cx, cy, r, angle, pt } = geo(width)
        return (
          <>
            <g aria-hidden className="stroke-border" fill="none">
              {Array.from({ length: rings }, (_, k) => {
                const v = (max * (k + 1)) / rings
                return grid === "circle" ? (
                  <circle key={k} cx={cx} cy={cy} r={(r * (k + 1)) / rings} />
                ) : (
                  <path key={k} d={data.map((_, i) => \`\${i ? "L" : "M"}\${pt(i, v).join(",")}\`).join("") + "Z"} />
                )
              })}
              {data.map((_, i) => {
                const [x, y] = pt(i, max)
                return <line key={i} x1={cx} y1={cy} x2={x} y2={y} className={cn(active === i && "stroke-foreground/30")} />
              })}
            </g>
            {Array.from({ length: rings - 1 }, (_, k) => {
              const v = (max * (k + 1)) / rings
              return (
                <text key={k} x={cx + 4} y={cy - (r * (k + 1)) / rings} dy="-0.25em" className="fill-muted-foreground/80 text-[10px] tabular-nums" aria-hidden>
                  {formatValue(v, valueFormat)}
                </text>
              )
            })}
            {visible.map((s, si) => (
              <Shape
                key={s.key}
                points={data.map((d, i) => pt(i, Math.max(0, toNumber(d[s.key]) ?? 0)))}
                color={s.color}
                cx={cx}
                cy={cy}
                animate={animate}
                delay={si * 60}
                dim={hoverKey != null && hoverKey !== s.key}
                showDots={showDots}
              />
            ))}
            {active != null
              ? visible.map((s) => {
                  const [x, y] = pt(active, toNumber(data[active]![s.key]) ?? 0)
                  return <circle key={s.key} cx={x} cy={y} r={4.5} fill={s.color} className="stroke-card" strokeWidth={2} />
                })
              : null}
            {axisLabels.map((l, i) => {
              const a = angle(i)
              const sin = Math.sin(a)
              const cos = Math.cos(a)
              const x = cx + (r + 14) * sin
              const y = cy - (r + 14) * cos
              return (
                <text
                  key={i}
                  x={x}
                  y={y}
                  dy={cos > 0.3 ? "-0.1em" : cos < -0.3 ? "0.8em" : "0.32em"}
                  textAnchor={Math.abs(sin) < 0.2 ? "middle" : sin > 0 ? "start" : "end"}
                  className={cn("text-xs transition-colors", active === i ? "fill-foreground font-medium" : "fill-muted-foreground")}
                  aria-hidden
                >
                  {l}
                </text>
              )
            })}
          </>
        )
      }}
    </ChartShell>
  )
}
`;export{e as default};