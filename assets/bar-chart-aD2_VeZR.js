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
  bandScale,
  barPath,
  cartesianMargins,
  formatTick,
  formatValue,
  labelStep,
  linearScale,
  niceTicks,
  resolveSeries,
  seriesTable,
  summarizeSeries,
  textWidth,
  toNumber,
  useEnterAnimation,
  useHiddenSeries,
  type ChartDatum,
  type ChartSeriesInput,
  type ValueFormat,
} from "@/components/ui/chart"

export interface BarChartProps extends Omit<React.ComponentProps<"div">, "children"> {
  data: ChartDatum[]
  /** Key of the category in each row. */
  index: string
  /** Series to draw: data keys, or { key, label, color }. */
  series: ChartSeriesInput[]
  height?: number
  /** "vertical" columns (default) or "horizontal" bars. */
  layout?: "vertical" | "horizontal"
  /** Side by side, stacked, or stacked to 100%. */
  type?: "grouped" | "stacked" | "percent"
  valueFormat?: ValueFormat
  xFormat?: (value: string) => string
  /** Max bar thickness in px. Default 28. */
  barSize?: number
  /** Corner radius of the data end. Default 4. */
  radius?: number
  /** Print values at bar tips (single series or totals for stacks). */
  showValues?: boolean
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

function GrowGroup({ animate, delay, horizontal, children, className }: { animate: boolean; delay: number; horizontal: boolean; children: React.ReactNode; className?: string }) {
  const ref = useEnterAnimation<SVGGElement>(
    horizontal ? [{ transform: "scaleX(0)" }, { transform: "scaleX(1)" }] : [{ transform: "scaleY(0)" }, { transform: "scaleY(1)" }],
    { duration: 650, delay },
    animate,
  )
  return (
    <g ref={ref} className={cn("[transform-box:fill-box]", horizontal ? "origin-left" : "origin-bottom", className)}>
      {children}
    </g>
  )
}

/**
 * Bar chart: vertical or horizontal, grouped or stacked (absolute or 100%), rounded data ends, hover highlight and tooltip.
 * Use for comparing categories. For a ranked list with labels use BarList; for time trends prefer LineChart or AreaChart.
 */
export function BarChart({
  data,
  index,
  series,
  height = 260,
  layout = "vertical",
  type = "grouped",
  valueFormat = "number",
  xFormat = (v) => v,
  barSize = 28,
  radius = 4,
  showValues = false,
  showGrid = true,
  showXAxis = true,
  showYAxis = true,
  showLegend,
  legendPosition = "top",
  minValue,
  maxValue,
  animate = true,
  label = "Bar chart",
  onActiveChange,
  className,
  ...props
}: BarChartProps) {
  const resolved = React.useMemo(() => resolveSeries(series), [series])
  const keys = React.useMemo(() => resolved.map((s) => s.key), [resolved])
  const [hidden, toggle] = useHiddenSeries(keys)
  const [hoverKey, setHoverKey] = React.useState<string | null>(null)
  const [active, setActive] = React.useState<number | null>(null)
  const visible = resolved.filter((s) => !hidden.has(s.key))
  const horizontal = layout === "horizontal"
  const stacked = type !== "grouped"
  const fmt: ValueFormat = type === "percent" ? "percent" : valueFormat

  const totals = data.map((d) => visible.reduce((a, s) => a + (toNumber(d[s.key]) ?? 0), 0))
  // segments[row][series] = [from, to]
  const segments = data.map((d, i) => {
    let acc = 0
    return visible.map((s) => {
      let v = toNumber(d[s.key]) ?? 0
      if (type === "percent") v = totals[i] ? (v / totals[i]!) * 100 : 0
      if (!stacked) return [0, v] as [number, number]
      const from = acc
      acc += v
      return [from, acc] as [number, number]
    })
  })
  const ends = segments.flatMap((r) => r.flatMap((s) => s))
  const lo = minValue ?? Math.min(0, ...ends)
  const hi = type === "percent" ? 100 : (maxValue ?? Math.max(0, ...ends))
  const tickCount = height < 160 ? 3 : 5
  const ticks = niceTicks(lo, hi, tickCount)
  const labels = data.map((d) => xFormat(String(d[index] ?? "")))
  const valueLabels = ticks.ticks.map((t) => formatTick(t, fmt))

  const geometry = (width: number) => {
    if (horizontal) {
      const catW = showYAxis ? Math.min(160, Math.max(...labels.map((l) => textWidth(l, 12)), 20)) + 12 : 4
      const lastTick = valueLabels[valueLabels.length - 1] ?? ""
      const m = { top: 4, right: Math.max(12, showValues ? textWidth(formatValue(hi, fmt)) + 14 : textWidth(lastTick) / 2 + 4), bottom: showXAxis ? 26 : 4, left: catW }
      const band = bandScale(data.length, [m.top, height - m.bottom], 0.3, 0.12)
      const v = linearScale([lo, hi], [m.left, width - m.right], { tickCount: width < 360 ? 3 : 5 })
      return { m, band, v }
    }
    const m = cartesianMargins({ yLabels: valueLabels, showXAxis, showYAxis })
    if (showValues) m.top = 20
    const band = bandScale(data.length, [m.left, width - m.right], 0.3, 0.12)
    const v = linearScale([lo, hi], [height - m.bottom, m.top], { tickCount })
    return { m, band, v }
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
      indexAt={(px, py, { width }) => {
        const { band, m } = geometry(width)
        if (horizontal) return py < m.top || py > height - m.bottom ? null : band.indexAt(py)
        return px < m.left || px > width - m.right ? null : band.indexAt(px)
      }}
      describe={(i) => \`\${labels[i]}: \${visible.map((s) => \`\${s.label} \${formatValue(toNumber(data[i]![s.key]), valueFormat)}\`).join(", ")}\`}
      overlay={({ width }) => {
        if (active == null || !data[active]) return null
        const { band, v } = geometry(width)
        const end = Math.max(...segments[active]!.map((s) => s[1]), 0)
        const center = band(active) + band.bandwidth / 2
        return (
          <ChartTooltip
            x={horizontal ? v(end) : center}
            y={horizontal ? center : v(end)}
            containerWidth={width}
            containerHeight={height}
            title={labels[active]}
            items={(stacked ? [...visible].reverse() : visible).map((s) => ({
              label: s.label,
              value: formatValue(toNumber(data[active]![s.key]), valueFormat),
              color: s.color,
              shape: "square" as const,
            }))}
            footer={
              stacked && visible.length > 1 ? (
                <span className="flex justify-between gap-4">
                  Total <span className="font-medium tabular-nums text-foreground">{formatValue(totals[active], valueFormat)}</span>
                </span>
              ) : undefined
            }
          />
        )
      }}
    >
      {({ width }) => {
        const { m, band, v } = geometry(width)
        const groupCount = stacked ? 1 : Math.max(1, visible.length)
        const gap = groupCount > 1 ? 3 : 0
        const thick = Math.max(2, Math.min(barSize, (band.bandwidth - gap * (groupCount - 1)) / groupCount))
        const groupW = thick * groupCount + gap * (groupCount - 1)
        const zero = v(Math.max(lo, Math.min(0, hi)))
        const step = horizontal ? 1 : labelStep(data.length, width - m.left - m.right, labels)

        return (
          <>
            {active != null ? (
              horizontal ? (
                <rect x={m.left - 6} width={width - m.left - m.right + 12} y={band(active) - band.step * 0.12} height={band.bandwidth + band.step * 0.24} rx={6} className="fill-foreground/[0.04]" />
              ) : (
                <rect y={m.top} height={height - m.top - m.bottom} x={band(active) - band.step * 0.12} width={band.bandwidth + band.step * 0.24} rx={6} className="fill-foreground/[0.04]" />
              )
            ) : null}
            {showGrid ? (
              horizontal ? (
                <ChartGrid x={v.ticks.map(v)} x0={m.left} x1={width - m.right} y0={m.top} y1={height - m.bottom} />
              ) : (
                <ChartGrid y={v.ticks.map(v)} x0={m.left} x1={width - m.right} y0={m.top} y1={height - m.bottom} />
              )
            ) : null}
            {horizontal ? (
              <>
                {showXAxis ? <XAxis y={height - m.bottom + 10} items={v.ticks.map((t) => ({ x: v(t), label: formatTick(t, fmt) }))} /> : null}
                {showYAxis
                  ? labels.map((l, i) => (
                      <text key={i} x={m.left - 12} y={band(i) + band.bandwidth / 2} dy="0.32em" textAnchor="end" className={cn("fill-muted-foreground text-xs transition-colors", active === i && "fill-foreground")}>
                        {l.length > 24 ? l.slice(0, 23) + "…" : l}
                      </text>
                    ))
                  : null}
              </>
            ) : (
              <>
                {showYAxis ? <YAxis ticks={v.ticks} scale={v} x={m.left - 10} format={fmt} /> : null}
                {showXAxis ? (
                  <XAxis
                    y={height - m.bottom + 10}
                    items={labels.map((l, i) => ({ x: band(i) + band.bandwidth / 2, label: l })).filter((_, i) => i % step === 0)}
                  />
                ) : null}
              </>
            )}

            {visible.map((s, si) => {
              const dimSeries = hoverKey != null && hoverKey !== s.key
              return (
                <GrowGroup key={s.key} animate={animate} delay={si * 50} horizontal={horizontal} className={cn("transition-opacity duration-200", dimSeries && "opacity-25")}>
                  {data.map((_, i) => {
                    const [from, to] = segments[i]![si]!
                    if (to === from) return null
                    const isTop = !stacked || segments[i]!.slice(si + 1).every((seg) => seg[1] === seg[0])
                    const negative = to < from
                    const offset = (groupW - band.bandwidth) / -2 + (stacked ? 0 : si * (thick + gap))
                    const c = band(i) + offset
                    let a = v(from)
                    let b = v(to)
                    // 2px surface gap between stacked segments
                    if (stacked && si > 0 && from !== 0) a += horizontal ? 1 : -1
                    if (stacked && !isTop) b += horizontal ? -1 : 1
                    const r = isTop ? radius : 0
                    const d = horizontal
                      ? barPath(Math.min(a, b), c, Math.abs(b - a), thick, r, negative ? "left" : "right")
                      : barPath(c, Math.min(a, b), thick, Math.abs(b - a), r, negative ? "bottom" : "top")
                    return (
                      <path
                        key={i}
                        d={d}
                        fill={s.color}
                        className={cn("transition-[d,opacity] duration-500 ease-out-expo", active != null && active !== i && "opacity-55")}
                      />
                    )
                  })}
                </GrowGroup>
              )
            })}
            {showValues
              ? data.map((_, i) => {
                  const center = band(i) + band.bandwidth / 2
                  const total = stacked ? (type === "percent" ? 100 : totals[i]!) : null
                  const items = stacked
                    ? [{ val: total!, raw: totals[i]!, off: 0 }]
                    : visible.map((s, si) => ({ val: segments[i]![si]![1], raw: toNumber(data[i]![s.key]) ?? 0, off: (groupW - band.bandwidth) / -2 + si * (thick + gap) + thick / 2 - band.bandwidth / 2 }))
                  return items.map((it, k) => (
                    <text
                      key={\`\${i}-\${k}\`}
                      x={horizontal ? v(it.val) + 6 : center + it.off}
                      y={horizontal ? center + it.off : v(it.val) - 6}
                      dy={horizontal ? "0.32em" : 0}
                      textAnchor={horizontal ? "start" : "middle"}
                      className="fill-foreground text-[11px] font-medium tabular-nums"
                    >
                      {formatValue(it.raw, valueFormat)}
                    </text>
                  ))
                })
              : null}
            {lo < 0 ? (
              horizontal ? (
                <line x1={Math.round(zero) + 0.5} x2={Math.round(zero) + 0.5} y1={m.top} y2={height - m.bottom} className="stroke-foreground/30" shapeRendering="crispEdges" />
              ) : (
                <line y1={Math.round(zero) + 0.5} y2={Math.round(zero) + 0.5} x1={m.left} x2={width - m.right} className="stroke-foreground/30" shapeRendering="crispEdges" />
              )
            ) : null}
          </>
        )
      }}
    </ChartShell>
  )
}
`;export{e as default};