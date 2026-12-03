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
  chartColor,
  formatTick,
  formatValue,
  linearScale,
  niceTicks,
  toNumber,
  useEnterAnimation,
  useHiddenSeries,
  type ChartDatum,
  type ValueFormat,
} from "@/components/ui/chart"

export interface ScatterChartProps extends Omit<React.ComponentProps<"div">, "children"> {
  data: ChartDatum[]
  /** Keys of the x and y values. */
  x: string
  y: string
  /** Optional key whose value sets bubble area. */
  size?: string
  /** Optional key that groups points into coloured series (with a legend). */
  category?: string
  /** Optional key used as the point's name in tooltips. */
  name?: string
  /** Colours per category value; defaults to the chart palette in first-seen order. */
  colors?: Record<string, string>
  height?: number
  xFormat?: ValueFormat
  yFormat?: ValueFormat
  sizeFormat?: ValueFormat
  xLabel?: string
  yLabel?: string
  sizeLabel?: string
  /** Bubble radius range in px. Default [4, 22]. */
  sizeRange?: [number, number]
  showGrid?: boolean
  showLegend?: boolean
  animate?: boolean
  label?: string
}

function Dots({ children, animate }: { children: React.ReactNode; animate: boolean }) {
  const ref = useEnterAnimation<SVGGElement>([{ opacity: 0, transform: "translateY(6px)" }, { opacity: 1, transform: "none" }], { duration: 500 }, animate)
  return <g ref={ref}>{children}</g>
}

/**
 * Scatter plot of x against y, with optional bubble size and category colouring, nearest-point tooltip and keyboard stepping.
 * Use for correlation and outliers. Give axis labels (\`xLabel\`, \`yLabel\`) so the encodings are named.
 */
export function ScatterChart({
  data,
  x,
  y,
  size,
  category,
  name,
  colors,
  height = 300,
  xFormat = "number",
  yFormat = "number",
  sizeFormat = "number",
  xLabel,
  yLabel,
  sizeLabel,
  sizeRange = [4, 22],
  showGrid = true,
  showLegend,
  animate = true,
  label = "Scatter chart",
  className,
  ...props
}: ScatterChartProps) {
  const cats = React.useMemo(() => (category ? [...new Set(data.map((d) => String(d[category] ?? "")))] : ["All"]), [data, category])
  const [hidden, toggle] = useHiddenSeries(cats)
  const [hoverKey, setHoverKey] = React.useState<string | null>(null)
  const [active, setActive] = React.useState<number | null>(null)
  const colorOf = (c: string) => colors?.[c] ?? chartColor(cats.indexOf(c))

  const points = data
    .map((d, i) => ({ d, i, x: toNumber(d[x]), y: toNumber(d[y]), s: size ? (toNumber(d[size]) ?? 0) : 0, c: category ? String(d[category] ?? "") : "All" }))
    .filter((p): p is typeof p & { x: number; y: number } => p.x != null && p.y != null && !hidden.has(p.c))
    .sort((a, b) => a.x - b.x || a.y - b.y)
  const xs = points.map((p) => p.x)
  const ys = points.map((p) => p.y)
  const smax = Math.max(1, ...points.map((p) => p.s))
  const radius = (s: number) => (size ? sizeRange[0] + (sizeRange[1] - sizeRange[0]) * Math.sqrt(Math.max(0, s) / smax) : 5)
  const xt = niceTicks(Math.min(...xs, Infinity) === Infinity ? 0 : Math.min(...xs), Math.max(...xs, 1), 5)
  const yt = niceTicks(Math.min(0, ...ys), Math.max(...ys, 1), 5)

  const geo = (width: number) => {
    const m = cartesianMargins({ yLabels: yt.ticks.map((t) => formatTick(t, yFormat)), showXAxis: true, showYAxis: true })
    if (xLabel) m.bottom += 16
    if (yLabel) m.left += 4
    m.top = yLabel ? 22 : 10
    m.right = 16
    const sx = linearScale([xt.min, xt.max], [m.left + 4, width - m.right])
    const sy = linearScale([yt.min, yt.max], [height - m.bottom, m.top])
    return { m, sx, sy }
  }

  const title = (p: (typeof points)[number]) => (name ? String(p.d[name] ?? "") : category ? p.c : \`Point \${p.i + 1}\`)
  const legend =
    (showLegend ?? cats.length > 1) && category ? (
      <ChartLegend items={cats.map((c) => ({ key: c, label: c, color: colorOf(c) }))} hidden={hidden} onToggle={toggle} onHover={setHoverKey} />
    ) : null

  return (
    <ChartShell
      {...props}
      className={className}
      height={height}
      summary={\`\${label}. \${points.length} points; \${xLabel ?? x} from \${formatValue(Math.min(...xs), xFormat)} to \${formatValue(Math.max(...xs), xFormat)}, \${yLabel ?? y} from \${formatValue(Math.min(...ys), yFormat)} to \${formatValue(Math.max(...ys), yFormat)}.\`}
      table={{
        caption: label,
        columns: [name ?? "Point", xLabel ?? x, yLabel ?? y, ...(size ? [sizeLabel ?? size] : []), ...(category ? [category] : [])],
        rows: points.map((p) => [title(p), formatValue(p.x, xFormat), formatValue(p.y, yFormat), ...(size ? [formatValue(p.s, sizeFormat)] : []), ...(category ? [p.c] : [])]),
      }}
      legend={legend}
      count={points.length}
      active={active}
      onActiveChange={setActive}
      indexAt={(px, py, { width }) => {
        const { sx, sy } = geo(width)
        let best: number | null = null
        let bd = Infinity
        points.forEach((p, k) => {
          const dist = Math.hypot(sx(p.x) - px, sy(p.y) - py) - radius(p.s)
          if (dist < bd) {
            bd = dist
            best = k
          }
        })
        return bd < 24 ? best : null
      }}
      describe={(k) => {
        const p = points[k]!
        return \`\${title(p)}: \${xLabel ?? x} \${formatValue(p.x, xFormat)}, \${yLabel ?? y} \${formatValue(p.y, yFormat)}\${size ? \`, \${sizeLabel ?? size} \${formatValue(p.s, sizeFormat)}\` : ""}\`
      }}
      overlay={({ width }) => {
        if (active == null || !points[active]) return null
        const { sx, sy } = geo(width)
        const p = points[active]!
        return (
          <ChartTooltip
            x={sx(p.x) + radius(p.s) - 4}
            y={sy(p.y)}
            containerWidth={width}
            containerHeight={height}
            title={
              <span className="flex items-center gap-2">
                <span className="size-2 rounded-full" style={{ background: colorOf(p.c) }} />
                {title(p)}
              </span>
            }
            items={[
              { label: xLabel ?? x, value: formatValue(p.x, xFormat) },
              { label: yLabel ?? y, value: formatValue(p.y, yFormat) },
              ...(size ? [{ label: sizeLabel ?? size, value: formatValue(p.s, sizeFormat) }] : []),
            ]}
          />
        )
      }}
    >
      {({ width }) => {
        const { m, sx, sy } = geo(width)
        const ap = active != null ? points[active] : undefined
        return (
          <>
            {showGrid ? <ChartGrid y={sy.ticks.map(sy)} x={sx.ticks.map(sx)} x0={m.left} x1={width - m.right} y0={m.top} y1={height - m.bottom} /> : null}
            <YAxis ticks={sy.ticks} scale={sy} x={m.left - 10} format={yFormat} />
            <XAxis y={height - m.bottom + 10} items={sx.ticks.map((t) => ({ x: sx(t), label: formatTick(t, xFormat) }))} clampEdges={{ left: 0, right: width }} />
            {xLabel ? (
              <text x={(m.left + width - m.right) / 2} y={height - 4} textAnchor="middle" className="fill-muted-foreground text-[11px] font-medium" aria-hidden>
                {xLabel}
              </text>
            ) : null}
            {yLabel ? (
              <text x={m.left - 10} y={8} textAnchor="start" className="fill-muted-foreground text-[11px] font-medium" aria-hidden>
                {yLabel}
              </text>
            ) : null}
            {ap ? (
              <g aria-hidden className="stroke-foreground/25" strokeDasharray="3 3" shapeRendering="crispEdges">
                <line x1={sx(ap.x)} x2={sx(ap.x)} y1={sy(ap.y)} y2={height - m.bottom} />
                <line x1={m.left} x2={sx(ap.x)} y1={sy(ap.y)} y2={sy(ap.y)} />
              </g>
            ) : null}
            <Dots animate={animate}>
              {[...points]
                .map((p, k) => ({ p, k }))
                .sort((a, b) => b.p.s - a.p.s)
                .map(({ p, k }) => {
                  const dim = (hoverKey != null && hoverKey !== p.c) || (active != null && active !== k)
                  return (
                    <circle
                      key={p.i}
                      cx={sx(p.x)}
                      cy={sy(p.y)}
                      r={radius(p.s) + (active === k ? 1.5 : 0)}
                      fill={colorOf(p.c)}
                      fillOpacity={size ? 0.6 : 0.85}
                      stroke={size ? colorOf(p.c) : undefined}
                      strokeWidth={size ? 1.5 : 0}
                      className={cn("transition-[opacity,r,cx,cy] duration-300 ease-out-expo", dim && "opacity-35", !size && "stroke-card")}
                      style={!size ? { strokeWidth: 1.5 } : undefined}
                    />
                  )
                })}
            </Dots>
          </>
        )
      }}
    </ChartShell>
  )
}
`;export{e as default};