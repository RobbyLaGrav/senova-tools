var e=`// SPDX-License-Identifier: MIT
// Copyright (c) 2026 Senova Systems LLC and contributors
"use client"
import * as React from "react"
import { cn } from "@/lib/utils"
import {
  ChartGrid,
  ChartLegend,
  ChartShell,
  ChartTooltip,
  XAxis,
  YAxis,
  cartesianMargins,
  curvePath,
  formatTick,
  formatValue,
  labelStep,
  linearScale,
  niceTicks,
  pointScale,
  resolveSeries,
  textWidth,
  seriesTable,
  summarizeSeries,
  toNumber,
  useEnterAnimation,
  useHiddenSeries,
  type ChartDatum,
  type ChartSeriesInput,
  type Curve,
  type Point,
  type ValueFormat,
} from "@/components/ui/chart"

export interface LineChartProps extends Omit<React.ComponentProps<"div">, "children"> {
  /** Rows of data, one per x position. */
  data: ChartDatum[]
  /** Key of the x value in each row (e.g. "month"). */
  index: string
  /** Series to draw: data keys, or { key, label, color }. */
  series: ChartSeriesInput[]
  /** Plot height in px. Default 260. */
  height?: number
  /** "monotone" (smooth, default), "linear" or "step". */
  curve?: Curve
  valueFormat?: ValueFormat
  /** Format x labels and tooltip titles. */
  xFormat?: (value: string) => string
  showGrid?: boolean
  showXAxis?: boolean
  showYAxis?: boolean
  /** Defaults to true when there is more than one series. */
  showLegend?: boolean
  legendPosition?: "top" | "bottom"
  /** Point markers: on the hovered x (default), always, or never. */
  showDots?: "hover" | "always" | "never"
  /** Y domain bounds. Defaults: min(0, data min) and data max, rounded to nice ticks. */
  minValue?: number
  maxValue?: number
  /** Draw through missing values instead of leaving a gap. */
  connectNulls?: boolean
  /** Draw-in animation on mount. Default true (skipped for reduced motion). */
  animate?: boolean
  /** Accessible name, e.g. "Monthly revenue". */
  label?: string
  onActiveChange?: (row: ChartDatum | null) => void
}

function DrawnPath({ d, color, animate, delay, dim, width = 2 }: { d: string; color: string; animate: boolean; delay: number; dim: boolean; width?: number }) {
  const ref = useEnterAnimation<SVGPathElement>(
    [
      { strokeDasharray: "1 1", strokeDashoffset: 1 },
      { strokeDasharray: "1 1", strokeDashoffset: 0 },
    ],
    { duration: 750, delay },
    animate,
  )
  return (
    <path
      ref={ref}
      d={d}
      pathLength={1}
      fill="none"
      stroke={color}
      strokeWidth={width}
      strokeLinecap="round"
      strokeLinejoin="round"
      className={cn("transition-[d,opacity] duration-500 ease-out-expo", dim && "opacity-25")}
    />
  )
}

/**
 * Multi-series line chart with smooth or linear curves, draw-in animation, crosshair tooltip and a toggleable legend.
 * Pass \`data\`, the x \`index\` key and \`series\` keys. Use AreaChart for volumes, BarChart for discrete categories.
 */
export function LineChart({
  data,
  index,
  series,
  height = 260,
  curve = "monotone",
  valueFormat = "number",
  xFormat = (v) => v,
  showGrid = true,
  showXAxis = true,
  showYAxis = true,
  showLegend,
  legendPosition = "top",
  showDots = "hover",
  minValue,
  maxValue,
  connectNulls = false,
  animate = true,
  label = "Line chart",
  onActiveChange,
  className,
  ...props
}: LineChartProps) {
  const resolved = React.useMemo(() => resolveSeries(series), [series])
  const keys = React.useMemo(() => resolved.map((s) => s.key), [resolved])
  const [hidden, toggle] = useHiddenSeries(keys)
  const [hoverKey, setHoverKey] = React.useState<string | null>(null)
  const [active, setActive] = React.useState<number | null>(null)
  const visible = resolved.filter((s) => !hidden.has(s.key))

  const values = data.flatMap((d) => visible.map((s) => toNumber(d[s.key]))).filter((v): v is number => v != null)
  const lo = minValue ?? Math.min(0, ...values)
  const hi = maxValue ?? (values.length ? Math.max(...values) : 1)
  const ticks = niceTicks(lo, hi, height < 160 ? 3 : 5)
  const labels = data.map((d) => xFormat(String(d[index] ?? "")))

  const layout = (width: number) => {
    const m = cartesianMargins({ yLabels: ticks.ticks.map((t) => formatTick(t, valueFormat)), showXAxis, showYAxis })
    const pad = Math.min(28, Math.max(6, ...labels.map((l) => textWidth(l) / 2)))
    const x = pointScale(data.length, [m.left + (showXAxis ? pad : 6), width - m.right - (showXAxis ? pad : 6)])
    const y = linearScale([lo, hi], [height - m.bottom, m.top], { tickCount: height < 160 ? 3 : 5 })
    return { m, x, y }
  }

  const setActiveIndex = (i: number | null) => {
    setActive(i)
    onActiveChange?.(i == null ? null : data[i] ?? null)
  }

  const legend =
    (showLegend ?? resolved.length > 1) ? (
      <ChartLegend
        items={resolved}
        hidden={hidden}
        onToggle={toggle}
        onHover={setHoverKey}
        align={legendPosition === "top" ? "end" : "center"}
      />
    ) : null

  return (
    <ChartShell
      {...props}
      className={className}
      height={height}
      summary={summarizeSeries(label, data, index, visible, valueFormat)}
      table={seriesTable(label, data, index, visible, valueFormat)}
      legend={legend}
      legendPosition={legendPosition}
      count={data.length}
      active={active}
      onActiveChange={setActiveIndex}
      indexAt={(px, _py, { width }) => layout(width).x.indexAt(px)}
      describe={(i) => \`\${labels[i]}: \${visible.map((s) => \`\${s.label} \${formatValue(toNumber(data[i]![s.key]), valueFormat)}\`).join(", ")}\`}
      overlay={({ width }) => {
        if (active == null || !data[active]) return null
        const { x, y } = layout(width)
        const ys = visible.map((s) => toNumber(data[active]![s.key])).filter((v): v is number => v != null)
        return (
          <ChartTooltip
            x={x(active)}
            y={ys.length ? y(Math.max(...ys)) : height / 2}
            containerWidth={width}
            containerHeight={height}
            title={labels[active]}
            items={visible.map((s) => ({ label: s.label, value: formatValue(toNumber(data[active]![s.key]), valueFormat), color: s.color, shape: "line" as const }))}
          />
        )
      }}
    >
      {({ width }) => {
        const { m, x, y } = layout(width)
        const step = labelStep(data.length, width - m.left - m.right, labels)
        return (
          <>
            {showGrid ? <ChartGrid y={y.ticks.map(y)} x0={m.left} x1={width - m.right} y0={m.top} y1={height - m.bottom} /> : null}
            {showYAxis ? <YAxis ticks={y.ticks} scale={y} x={m.left - 10} format={valueFormat} /> : null}
            {showXAxis ? (
              <XAxis
                y={height - m.bottom + 10}
                clampEdges={{ left: 0, right: width }}
                items={labels.map((l, i) => ({ x: x(i), label: l })).filter((_, i) => i % step === 0)}
              />
            ) : null}
            {active != null ? (
              <line
                x1={Math.round(x(active)) + 0.5}
                x2={Math.round(x(active)) + 0.5}
                y1={m.top}
                y2={height - m.bottom}
                className="stroke-foreground/25"
                strokeWidth={1}
                shapeRendering="crispEdges"
              />
            ) : null}
            {visible.map((s, si) => {
              const segs: Point[][] = [[]]
              data.forEach((d, i) => {
                const v = toNumber(d[s.key])
                if (v == null) {
                  if (!connectNulls && segs[segs.length - 1]!.length) segs.push([])
                } else segs[segs.length - 1]!.push([x(i), y(v)])
              })
              const dim = hoverKey != null && hoverKey !== s.key
              return (
                <g key={s.key}>
                  {segs.filter((p) => p.length).map((pts, k) =>
                    pts.length === 1 ? (
                      <circle key={k} cx={pts[0]![0]} cy={pts[0]![1]} r={2.5} fill={s.color} />
                    ) : (
                      <DrawnPath key={k} d={curvePath(pts, curve)} color={s.color} animate={animate} delay={si * 60} dim={dim} />
                    ),
                  )}
                  {showDots === "always"
                    ? data.map((d, i) => {
                        const v = toNumber(d[s.key])
                        return v == null ? null : <circle key={i} cx={x(i)} cy={y(v)} r={3} fill={s.color} className="stroke-card" strokeWidth={1.5} />
                      })
                    : null}
                </g>
              )
            })}
            {active != null && showDots !== "never"
              ? visible.map((s) => {
                  const v = toNumber(data[active]![s.key])
                  return v == null ? null : (
                    <circle key={s.key} cx={x(active)} cy={y(v)} r={4.5} fill={s.color} className="stroke-card transition-[cy] duration-150" strokeWidth={2} />
                  )
                })
              : null}
          </>
        )
      }}
    </ChartShell>
  )
}
`;export{e as default};