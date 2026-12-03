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
  curvePath,
  formatTick,
  formatValue,
  labelStep,
  linearScale,
  niceTicks,
  resolveSeries,
  textWidth,
  toNumber,
  useEnterAnimation,
  useHiddenSeries,
  type ChartDatum,
  type ChartSeriesInput,
  type ChartTableProps,
  type Curve,
  type Point,
  type ResolvedSeries,
  type ValueFormat,
} from "@/components/ui/chart"

export interface ComboChartProps extends Omit<React.ComponentProps<"div">, "children"> {
  /** Rows of data, one per x position. */
  data: ChartDatum[]
  /** Key of the x value in each row (e.g. "month"). */
  index: string
  /** Series drawn as bars: data keys, or { key, label, color }. */
  bars: ChartSeriesInput[]
  /** Series drawn as lines on top of the bars. */
  lines: ChartSeriesInput[]
  /** Plot lines against their own right-hand axis (default) or share the bars' left axis. */
  lineAxis?: "secondary" | "shared"
  /** Bars side by side or stacked. */
  barType?: "grouped" | "stacked"
  /** Format for bar values and the left axis. */
  valueFormat?: ValueFormat
  /** Format for line values and the right axis. Defaults to \`valueFormat\`. */
  lineFormat?: ValueFormat
  /** Format x labels and tooltip titles. */
  xFormat?: (value: string) => string
  /** Plot height in px. Default 280. */
  height?: number
  curve?: Curve
  /** Point markers on the lines: always (default), on the hovered x, or never. */
  showDots?: "always" | "hover" | "never"
  showGrid?: boolean
  showXAxis?: boolean
  showYAxis?: boolean
  /** Defaults to true. */
  showLegend?: boolean
  legendPosition?: "top" | "bottom"
  /** Max bar thickness in px. Default 32. */
  barSize?: number
  /** Left (bar) axis bounds. */
  minValue?: number
  maxValue?: number
  /** Right (line) axis bounds when \`lineAxis="secondary"\`. Default min is min(0, data). */
  lineMinValue?: number
  lineMaxValue?: number
  /** Small caption above the left axis, e.g. "Revenue". */
  yLabel?: string
  /** Small caption above the right axis, e.g. "Margin %". */
  y2Label?: string
  animate?: boolean
  /** Accessible name, e.g. "Monthly revenue and gross margin". */
  label?: string
  onActiveChange?: (row: ChartDatum | null) => void
}

const NICE = [1, 2, 2.5, 5, 10]

/** Ticks for the right axis with exactly \`intervals\` steps, so its labels sit on the left axis gridlines. */
function alignedTicks(lo: number, hi: number, intervals: number) {
  if (hi <= lo) hi = lo + 1
  const raw = (hi - lo) / Math.max(1, intervals)
  let mag = 10 ** Math.floor(Math.log10(raw))
  for (let guard = 0; guard < 40; guard++) {
    for (const n of NICE) {
      const step = n * mag
      if (step < raw - 1e-12) continue
      const start = Math.floor(lo / step + 1e-9) * step
      const end = start + step * intervals
      if (end >= hi - 1e-9) {
        const ticks = Array.from({ length: intervals + 1 }, (_, i) => parseFloat((start + i * step).toFixed(10)))
        return { min: ticks[0]!, max: ticks[intervals]!, ticks }
      }
    }
    mag *= 10
  }
  return niceTicks(lo, hi, intervals)
}

function GrowGroup({ animate, delay, children, className }: { animate: boolean; delay: number; children: React.ReactNode; className?: string }) {
  const ref = useEnterAnimation<SVGGElement>([{ transform: "scaleY(0)" }, { transform: "scaleY(1)" }], { duration: 650, delay }, animate)
  return (
    <g ref={ref} className={cn("origin-bottom [transform-box:fill-box]", className)}>
      {children}
    </g>
  )
}

function DrawnLine({ d, color, animate, delay, dim }: { d: string; color: string; animate: boolean; delay: number; dim: boolean }) {
  const ref = useEnterAnimation<SVGGElement>([{ opacity: 0, transform: "translateY(6px)" }, { opacity: 1, transform: "translateY(0)" }], { duration: 650, delay }, animate)
  return (
    <g ref={ref} className={cn("transition-opacity duration-200", dim && "opacity-25")}>
      {/* A card-coloured halo keeps the line legible where it crosses bars. */}
      <path d={d} fill="none" strokeWidth={5} strokeLinecap="round" strokeLinejoin="round" className="stroke-card transition-[d] duration-500 ease-out-expo" />
      <path d={d} fill="none" stroke={color} strokeWidth={2.25} strokeLinecap="round" strokeLinejoin="round" className="transition-[d] duration-500 ease-out-expo" />
    </g>
  )
}

/**
 * Bars plus lines on one shared x axis, with an optional right-hand axis for the lines (revenue as bars, margin % as a line).
 * Tooltip lists every visible series, the legend toggles them and arrow keys step along x. Use BarChart or LineChart when there is one measure.
 */
export function ComboChart({
  data,
  index,
  bars,
  lines,
  lineAxis = "secondary",
  barType = "grouped",
  valueFormat = "number",
  lineFormat,
  xFormat = (v) => v,
  height = 280,
  curve = "monotone",
  showDots = "always",
  showGrid = true,
  showXAxis = true,
  showYAxis = true,
  showLegend = true,
  legendPosition = "top",
  barSize = 32,
  minValue,
  maxValue,
  lineMinValue,
  lineMaxValue,
  yLabel,
  y2Label,
  animate = true,
  label = "Combo chart",
  onActiveChange,
  className,
  ...props
}: ComboChartProps) {
  const secondary = lineAxis === "secondary"
  const lFmt: ValueFormat = secondary ? (lineFormat ?? valueFormat) : valueFormat
  const all = React.useMemo(() => resolveSeries([...bars, ...lines]), [bars, lines])
  const barSeries = all.slice(0, bars.length)
  const lineSeries = all.slice(bars.length)
  const keys = React.useMemo(() => all.map((s) => s.key), [all])
  const [hidden, toggle] = useHiddenSeries(keys)
  const [hoverKey, setHoverKey] = React.useState<string | null>(null)
  const [active, setActive] = React.useState<number | null>(null)
  const visBars = barSeries.filter((s) => !hidden.has(s.key))
  const visLines = lineSeries.filter((s) => !hidden.has(s.key))
  const isLine = (s: ResolvedSeries) => s.index >= bars.length
  const fmtOf = (s: ResolvedSeries) => (isLine(s) ? lFmt : valueFormat)
  const stacked = barType === "stacked"

  // segments[row][barSeries] = [from, to]
  const segments = data.map((d) => {
    let acc = 0
    return visBars.map((s) => {
      const v = toNumber(d[s.key]) ?? 0
      if (!stacked) return [0, v] as [number, number]
      const from = acc
      acc += v
      return [from, acc] as [number, number]
    })
  })
  // With every bar series hidden, keep the left axis where it was so the lines don't jump.
  const domainBars = visBars.length ? visBars : barSeries
  const barEnds = data.flatMap((d) => {
    let acc = 0
    return domainBars.flatMap((s) => {
      const v = toNumber(d[s.key]) ?? 0
      if (!stacked) return [0, v]
      acc += v
      return [acc - v, acc]
    })
  })
  const lineVals = data.flatMap((d) => visLines.map((s) => toNumber(d[s.key]))).filter((v): v is number => v != null)

  const leftVals = secondary ? barEnds : [...barEnds, ...lineVals]
  const lo = minValue ?? Math.min(0, ...leftVals)
  const hi = maxValue ?? (leftVals.length ? Math.max(0, ...leftVals) : 1)
  const tickCount = height < 180 ? 3 : 5
  const left = niceTicks(lo, hi, tickCount)
  const intervals = left.ticks.length - 1
  const rLo = lineMinValue ?? Math.min(0, ...(lineVals.length ? lineVals : [0]))
  const rHi = lineMaxValue ?? (lineVals.length ? Math.max(...lineVals) : 1)
  const right = alignedTicks(rLo, rHi, intervals)
  const labels = data.map((d) => xFormat(String(d[index] ?? "")))
  const showRight = secondary && showYAxis && lineSeries.length > 0

  const layout = (width: number) => {
    const m = cartesianMargins({ yLabels: left.ticks.map((t) => formatTick(t, valueFormat)), showXAxis, showYAxis })
    m.top = (showYAxis && yLabel) || (showRight && y2Label) ? 26 : 10
    if (showRight) m.right = Math.ceil(Math.max(...right.ticks.map((t) => textWidth(formatTick(t, lFmt))), 8)) + 10
    const band = bandScale(data.length, [m.left, width - m.right], 0.32, 0.14)
    const y = linearScale([left.min, left.max], [height - m.bottom, m.top], { nice: false })
    y.ticks = left.ticks
    const y2 = secondary ? linearScale([right.min, right.max], [height - m.bottom, m.top], { nice: false }) : y
    if (secondary) y2.ticks = right.ticks
    const cx = (i: number) => band(i) + band.bandwidth / 2
    return { m, band, y, y2, cx }
  }

  const setActiveIndex = (i: number | null) => {
    setActive(i)
    onActiveChange?.(i == null ? null : data[i] ?? null)
  }

  const visibleAll = [...visBars, ...visLines]
  const describeRow = (i: number) =>
    \`\${labels[i]}: \${visibleAll.map((s) => \`\${s.label} \${formatValue(toNumber(data[i]![s.key]), fmtOf(s))}\`).join(", ")}\`

  const summary = React.useMemo(() => {
    if (!data.length) return \`\${label}. No data.\`
    const parts = visibleAll.map((s) => {
      const vals = data.map((d) => toNumber(d[s.key])).filter((v): v is number => v != null)
      if (!vals.length) return \`\${s.label}: no data\`
      const f = fmtOf(s)
      return \`\${s.label} (\${isLine(s) ? "line" : "bars"}) ranges from \${formatValue(Math.min(...vals), f)} to \${formatValue(Math.max(...vals), f)}, ending at \${formatValue(vals[vals.length - 1], f)}\`
    })
    return \`\${label}, \${labels[0]} to \${labels[labels.length - 1]}. \${parts.join(". ")}.\`
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [data, label, hidden, all])

  const table: ChartTableProps = {
    caption: label,
    columns: [index.charAt(0).toUpperCase() + index.slice(1), ...visibleAll.map((s) => s.label)],
    rows: data.map((d, i) => [labels[i]!, ...visibleAll.map((s) => formatValue(toNumber(d[s.key]), fmtOf(s)))]),
  }

  const legend = showLegend ? (
    <ChartLegend items={all} hidden={hidden} onToggle={toggle} onHover={setHoverKey} align={legendPosition === "top" ? "end" : "center"} />
  ) : null

  return (
    <ChartShell
      {...props}
      className={className}
      height={height}
      summary={summary}
      table={table}
      legend={legend}
      legendPosition={legendPosition}
      count={data.length}
      active={active}
      onActiveChange={setActiveIndex}
      indexAt={(px, _py, { width }) => {
        const { band, m } = layout(width)
        return px < m.left || px > width - m.right ? null : band.indexAt(px)
      }}
      describe={describeRow}
      overlay={({ width }) => {
        if (active == null || !data[active]) return null
        const { y, y2, cx } = layout(width)
        const tops = [
          ...segments[active]!.map((s) => y(Math.max(s[0], s[1]))),
          ...visLines.map((s) => toNumber(data[active]![s.key])).filter((v): v is number => v != null).map((v) => y2(v)),
        ]
        return (
          <ChartTooltip
            x={cx(active)}
            y={tops.length ? Math.min(...tops) : height / 2}
            containerWidth={width}
            containerHeight={height}
            title={labels[active]}
            items={[
              ...(stacked ? [...visBars].reverse() : visBars).map((s) => ({ label: s.label, value: formatValue(toNumber(data[active]![s.key]), valueFormat), color: s.color, shape: "square" as const })),
              ...visLines.map((s) => ({ label: s.label, value: formatValue(toNumber(data[active]![s.key]), lFmt), color: s.color, shape: "line" as const })),
            ]}
          />
        )
      }}
    >
      {({ width }) => {
        const { m, band, y, y2, cx } = layout(width)
        const groupCount = stacked ? 1 : Math.max(1, visBars.length)
        const gap = groupCount > 1 ? 3 : 0
        const thick = Math.max(2, Math.min(barSize, (band.bandwidth - gap * (groupCount - 1)) / groupCount))
        const groupW = thick * groupCount + gap * (groupCount - 1)
        const step = labelStep(data.length, width - m.left - m.right, labels)
        const zero = y(Math.max(left.min, Math.min(0, left.max)))
        return (
          <>
            {active != null ? (
              <rect y={m.top} height={height - m.top - m.bottom} x={band(active) - band.step * 0.12} width={band.bandwidth + band.step * 0.24} rx={6} className="fill-foreground/[0.04]" />
            ) : null}
            {showGrid ? <ChartGrid y={left.ticks.map(y)} x0={m.left} x1={width - m.right} y0={m.top} y1={height - m.bottom} /> : null}
            {showYAxis ? (
              <g className={cn("transition-opacity duration-200", !visBars.length && secondary && "opacity-0")}>
                <YAxis ticks={left.ticks} scale={y} x={m.left - 10} format={valueFormat} />
              </g>
            ) : null}
            {showYAxis && yLabel ? (
              <text x={0} y={8} dy="0.32em" className={cn("fill-muted-foreground text-[11px] font-medium transition-opacity", !visBars.length && secondary && "opacity-0")}>{yLabel}</text>
            ) : null}
            {showRight && y2Label ? (
              <text x={width} y={8} dy="0.32em" textAnchor="end" className={cn("fill-muted-foreground text-[11px] font-medium transition-opacity", !visLines.length && "opacity-0")}>{y2Label}</text>
            ) : null}
            {showRight ? (
              <g className={cn("transition-opacity duration-200", !visLines.length && "opacity-0")}>
                <YAxis ticks={right.ticks} scale={y2} x={width - m.right + 10} format={lFmt} align="right" />
              </g>
            ) : null}
            {showXAxis ? (
              <XAxis y={height - m.bottom + 10} items={labels.map((l, i) => ({ x: cx(i), label: l })).filter((_, i) => i % step === 0)} />
            ) : null}

            {visBars.map((s, si) => {
              const dim = hoverKey != null && hoverKey !== s.key
              return (
                <GrowGroup key={s.key} animate={animate} delay={si * 50} className={cn("transition-opacity duration-200", dim && "opacity-25")}>
                  {data.map((_, i) => {
                    const [from, to] = segments[i]![si]!
                    if (to === from) return null
                    const isTop = !stacked || segments[i]!.slice(si + 1).every((seg) => seg[1] === seg[0])
                    const negative = to < from
                    const c = band(i) + (band.bandwidth - groupW) / 2 + (stacked ? 0 : si * (thick + gap))
                    let a = y(from)
                    let b = y(to)
                    if (stacked && si > 0 && from !== 0) a -= 1
                    if (stacked && !isTop) b += 1
                    return (
                      <path
                        key={i}
                        d={barPath(c, Math.min(a, b), thick, Math.abs(b - a), isTop ? 4 : 0, negative ? "bottom" : "top")}
                        fill={s.color}
                        className={cn("transition-[d,opacity] duration-500 ease-out-expo", active != null && active !== i && "opacity-55")}
                      />
                    )
                  })}
                </GrowGroup>
              )
            })}
            {left.min < 0 ? (
              <line y1={Math.round(zero) + 0.5} y2={Math.round(zero) + 0.5} x1={m.left} x2={width - m.right} className="stroke-foreground/30" shapeRendering="crispEdges" />
            ) : null}

            {active != null ? (
              <line x1={Math.round(cx(active)) + 0.5} x2={Math.round(cx(active)) + 0.5} y1={m.top} y2={height - m.bottom} className="stroke-foreground/20" strokeDasharray="3 3" shapeRendering="crispEdges" />
            ) : null}

            {visLines.map((s, si) => {
              const segs: Point[][] = [[]]
              data.forEach((d, i) => {
                const v = toNumber(d[s.key])
                if (v == null) {
                  if (segs[segs.length - 1]!.length) segs.push([])
                } else segs[segs.length - 1]!.push([cx(i), y2(v)])
              })
              const dim = hoverKey != null && hoverKey !== s.key
              return (
                <g key={s.key}>
                  {segs.filter((p) => p.length > 1).map((pts, k) => (
                    <DrawnLine key={k} d={curvePath(pts, curve)} color={s.color} animate={animate} delay={250 + si * 60} dim={dim} />
                  ))}
                  {data.map((d, i) => {
                    const v = toNumber(d[s.key])
                    if (v == null) return null
                    const on = active === i
                    if (!on && showDots !== "always") return null
                    if (showDots === "never" && !on) return null
                    return (
                      <circle
                        key={i}
                        cx={cx(i)}
                        cy={y2(v)}
                        r={on ? 4.5 : 3}
                        fill={s.color}
                        strokeWidth={on ? 2 : 1.5}
                        className={cn("stroke-card transition-[cx,cy,r,opacity] duration-500 ease-out-expo", dim && "opacity-25")}
                      />
                    )
                  })}
                </g>
              )
            })}
          </>
        )
      }}
    </ChartShell>
  )
}
`;export{e as default};