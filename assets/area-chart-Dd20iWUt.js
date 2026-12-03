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
  areaPath,
  cartesianMargins,
  curvePath,
  formatTick,
  formatValue,
  labelStep,
  linearScale,
  niceTicks,
  pointScale,
  resolveSeries,
  seriesTable,
  summarizeSeries,
  toNumber,
  useEnterAnimation,
  useHiddenSeries,
  useSafeId,
  type ChartDatum,
  type ChartSeriesInput,
  type Curve,
  type Point,
  type ValueFormat,
} from "@/components/ui/chart"

export interface AreaChartProps extends Omit<React.ComponentProps<"div">, "children"> {
  data: ChartDatum[]
  /** Key of the x value in each row. */
  index: string
  /** Series to draw: data keys, or { key, label, color }. */
  series: ChartSeriesInput[]
  height?: number
  /** "default" overlaps areas, "stacked" sums them, "percent" stacks to 100%. */
  type?: "default" | "stacked" | "percent"
  curve?: Curve
  valueFormat?: ValueFormat
  xFormat?: (value: string) => string
  /** Gradient wash (default) or a flat 10% fill. */
  fill?: "gradient" | "solid" | "none"
  showGrid?: boolean
  showXAxis?: boolean
  showYAxis?: boolean
  showLegend?: boolean
  legendPosition?: "top" | "bottom"
  minValue?: number
  maxValue?: number
  animate?: boolean
  label?: string
  onActiveChange?: (row: ChartDatum | null) => void
}

function AnimatedGroup({ animate, delay, children, className }: { animate: boolean; delay: number; children: React.ReactNode; className?: string }) {
  const ref = useEnterAnimation<SVGGElement>(
    [
      { clipPath: "inset(0 100% 0 0)", opacity: 0.4 },
      { clipPath: "inset(0 0 0 0)", opacity: 1 },
    ],
    { duration: 800, delay },
    animate,
  )
  return (
    <g ref={ref} className={className}>
      {children}
    </g>
  )
}

/**
 * Area chart with gradient fills, overlapping or stacked (absolute or 100%), crosshair tooltip and toggleable legend.
 * Use for volumes over time. \`type="stacked"\` shows composition; keep to 2-4 series.
 */
export function AreaChart({
  data,
  index,
  series,
  height = 260,
  type = "default",
  curve = "monotone",
  valueFormat = "number",
  xFormat = (v) => v,
  fill = "gradient",
  showGrid = true,
  showXAxis = true,
  showYAxis = true,
  showLegend,
  legendPosition = "top",
  minValue,
  maxValue,
  animate = true,
  label = "Area chart",
  onActiveChange,
  className,
  ...props
}: AreaChartProps) {
  const id = useSafeId("area")
  const resolved = React.useMemo(() => resolveSeries(series), [series])
  const keys = React.useMemo(() => resolved.map((s) => s.key), [resolved])
  const [hidden, toggle] = useHiddenSeries(keys)
  const [hoverKey, setHoverKey] = React.useState<string | null>(null)
  const [active, setActive] = React.useState<number | null>(null)
  const visible = resolved.filter((s) => !hidden.has(s.key))
  const stacked = type !== "default"
  const fmt: ValueFormat = type === "percent" ? "percent" : valueFormat

  // stacks[seriesIndex][rowIndex] = [base, top]
  const stacks = React.useMemo(() => {
    const totals = data.map((d) => visible.reduce((a, s) => a + (toNumber(d[s.key]) ?? 0), 0))
    const acc = data.map(() => 0)
    return visible.map((s) =>
      data.map((d, i) => {
        let v = toNumber(d[s.key]) ?? 0
        if (type === "percent") v = totals[i] ? (v / totals[i]!) * 100 : 0
        if (!stacked) return [0, v] as [number, number]
        const base = acc[i]!
        acc[i] = base + v
        return [base, base + v] as [number, number]
      }),
    )
  }, [data, visible, type, stacked])

  const tops = stacks.flatMap((s) => s.map((p) => p[1]))
  const lo = minValue ?? (stacked ? 0 : Math.min(0, ...tops))
  const hi = type === "percent" ? 100 : (maxValue ?? (tops.length ? Math.max(...tops) : 1))
  const tickCount = height < 160 ? 3 : 5
  const ticks = niceTicks(lo, hi, tickCount)
  const labels = data.map((d) => xFormat(String(d[index] ?? "")))

  const layout = (width: number) => {
    const m = cartesianMargins({ yLabels: ticks.ticks.map((t) => formatTick(t, fmt)), showXAxis, showYAxis })
    const x = pointScale(data.length, [m.left + 2, width - m.right - 2])
    const y = linearScale([lo, hi], [height - m.bottom, m.top], { tickCount })
    return { m, x, y }
  }

  const setActiveIndex = (i: number | null) => {
    setActive(i)
    onActiveChange?.(i == null ? null : data[i] ?? null)
  }

  const legend =
    (showLegend ?? resolved.length > 1) ? (
      <ChartLegend items={resolved} hidden={hidden} onToggle={toggle} onHover={setHoverKey} align={legendPosition === "top" ? "end" : "center"} />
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
        const top = Math.max(...stacks.map((s) => s[active]![1]), lo)
        const total = visible.reduce((a, s) => a + (toNumber(data[active]![s.key]) ?? 0), 0)
        return (
          <ChartTooltip
            x={x(active)}
            y={y(top)}
            containerWidth={width}
            containerHeight={height}
            title={labels[active]}
            items={[...visible].reverse().map((s) => ({
              label: s.label,
              value:
                type === "percent"
                  ? \`\${formatValue(toNumber(data[active]![s.key]), valueFormat)} · \${formatValue(total ? ((toNumber(data[active]![s.key]) ?? 0) / total) * 100 : 0, "percent")}\`
                  : formatValue(toNumber(data[active]![s.key]), valueFormat),
              color: s.color,
            }))}
            footer={
              stacked && visible.length > 1 ? (
                <span className="flex justify-between gap-4">
                  Total <span className="font-medium tabular-nums text-foreground">{formatValue(total, valueFormat)}</span>
                </span>
              ) : undefined
            }
          />
        )
      }}
    >
      {({ width }) => {
        const { m, x, y } = layout(width)
        const step = labelStep(data.length, width - m.left - m.right, labels)
        return (
          <>
            <defs>
              {visible.map((s) => (
                <linearGradient key={s.key} id={\`\${id}-\${s.index}\`} x1="0" x2="0" y1="0" y2="1">
                  <stop offset="0%" stopColor={s.color} stopOpacity={stacked ? 0.42 : 0.3} />
                  <stop offset="100%" stopColor={s.color} stopOpacity={stacked ? 0.12 : 0.01} />
                </linearGradient>
              ))}
            </defs>
            {showGrid ? <ChartGrid y={y.ticks.map(y)} x0={m.left} x1={width - m.right} y0={m.top} y1={height - m.bottom} /> : null}
            {showYAxis ? <YAxis ticks={y.ticks} scale={y} x={m.left - 10} format={fmt} /> : null}
            {showXAxis ? (
              <XAxis
                y={height - m.bottom + 10}
                clampEdges={{ left: 0, right: width }}
                items={labels.map((l, i) => ({ x: x(i), label: l })).filter((_, i) => i % step === 0)}
              />
            ) : null}
            {visible.map((s, si) => {
              const top: Point[] = stacks[si]!.map((p, i) => [x(i), y(p[1])])
              const base: Point[] = stacks[si]!.map((p, i) => [x(i), y(Math.max(p[0], lo))])
              const dim = hoverKey != null && hoverKey !== s.key
              return (
                <AnimatedGroup key={s.key} animate={animate} delay={si * 50} className={cn("transition-opacity duration-300", dim && "opacity-30")}>
                  {fill !== "none" ? (
                    <path
                      d={areaPath(top, base, curve)}
                      fill={fill === "gradient" ? \`url(#\${id}-\${s.index})\` : s.color}
                      fillOpacity={fill === "solid" ? 0.12 : 1}
                      className="transition-[d] duration-500 ease-out-expo"
                    />
                  ) : null}
                  <path
                    d={curvePath(top, curve)}
                    fill="none"
                    stroke={s.color}
                    strokeWidth={2}
                    strokeLinejoin="round"
                    strokeLinecap="round"
                    className="transition-[d] duration-500 ease-out-expo"
                  />
                </AnimatedGroup>
              )
            })}
            {active != null ? (
              <>
                <line
                  x1={Math.round(x(active)) + 0.5}
                  x2={Math.round(x(active)) + 0.5}
                  y1={m.top}
                  y2={height - m.bottom}
                  className="stroke-foreground/25"
                  shapeRendering="crispEdges"
                />
                {visible.map((s, si) => (
                  <circle key={s.key} cx={x(active)} cy={y(stacks[si]![active]![1])} r={4.5} fill={s.color} className="stroke-card" strokeWidth={2} />
                ))}
              </>
            ) : null}
          </>
        )
      }}
    </ChartShell>
  )
}
`;export{e as default};