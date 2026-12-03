var e=`// SPDX-License-Identifier: MIT
// Copyright (c) 2026 Senova Systems LLC and contributors
"use client"
import * as React from "react"
import { cn } from "@/lib/utils"
import { ChartLegend, ChartShell, ChartTooltip, arcPath, chartColor, formatValue, prefersReducedMotion, type ValueFormat } from "@/components/ui/chart"

export interface DonutDatum {
  name: string
  value: number
  color?: string
}

export interface DonutChartProps extends Omit<React.ComponentProps<"div">, "children"> {
  /** Slices: { name, value, color? }. Colours default to the chart palette in order. */
  data: DonutDatum[]
  /** "donut" (default) or "pie" (no hole). */
  variant?: "donut" | "pie"
  /** Plot height (and diameter budget) in px. Default 220. */
  height?: number
  /** Ring thickness as a fraction of the radius (donut only). Default 0.24. */
  thickness?: number
  /** Small caption in the centre. Defaults to "Total" or the hovered slice name. */
  centerLabel?: React.ReactNode
  /** Big value in the centre. Defaults to the total or the hovered slice value. */
  centerValue?: React.ReactNode
  valueFormat?: ValueFormat
  showLegend?: boolean
  /** Legend to the right (default) or below. */
  legendPosition?: "right" | "bottom"
  /** Show percentages in the legend. Default true. */
  showPercent?: boolean
  /** Outside labels with leader lines (used by PieChart). */
  showLabels?: boolean
  /** Show a tooltip next to the hovered slice (default for pie; the donut uses its centre). */
  showTooltip?: boolean
  animate?: boolean
  label?: string
  onActiveChange?: (slice: DonutDatum | null) => void
}

function useSweep(animate: boolean) {
  const [t, setT] = React.useState(animate ? 0 : 1)
  React.useEffect(() => {
    if (!animate || prefersReducedMotion()) {
      setT(1)
      return
    }
    let raf = 0
    const start = performance.now()
    const tick = (now: number) => {
      const p = Math.min(1, (now - start) / 700)
      setT(1 - Math.pow(1 - p, 4))
      if (p < 1) raf = requestAnimationFrame(tick)
    }
    raf = requestAnimationFrame(tick)
    return () => cancelAnimationFrame(raf)
  }, [animate])
  return t
}

/**
 * Donut (or pie) chart for part-to-whole with up to ~6 slices: centre total, hover-to-expand slices and a legend with percentages.
 * Use \`variant="pie"\` for a pie; for more categories or precise comparison use BarChart or BarList.
 */
export function DonutChart({
  data,
  variant = "donut",
  height = 220,
  thickness = 0.24,
  centerLabel,
  centerValue,
  valueFormat = "number",
  showLegend = true,
  legendPosition = "right",
  showPercent = true,
  showLabels = false,
  showTooltip,
  animate = true,
  label = "Donut chart",
  onActiveChange,
  className,
  ...props
}: DonutChartProps) {
  const [active, setActive] = React.useState<number | null>(null)
  const sweep = useSweep(animate)
  const slices = data.map((d, i) => ({ ...d, color: d.color ?? chartColor(i), key: d.name }))
  const total = slices.reduce((a, s) => a + Math.max(0, s.value), 0)
  const pct = (v: number) => (total ? (v / total) * 100 : 0)
  const isPie = variant === "pie"
  const tooltip = showTooltip ?? isPie

  const geometry = (width: number) => {
    const labelRoom = showLabels ? 110 : 8
    const r = Math.max(24, Math.min(width / 2 - labelRoom, height / 2 - (showLabels ? 36 : 8)))
    const r0 = isPie ? 0 : r * (1 - thickness)
    const cx = width / 2
    const cy = height / 2
    const pad = slices.length > 1 ? Math.min(0.03, 2 / r) : 0
    let a = 0
    const arcs = slices.map((s) => {
      const span = total ? (Math.max(0, s.value) / total) * Math.PI * 2 * sweep : 0
      const a0 = a
      a += span
      return { a0, a1: a, pad }
    })
    return { r, r0, cx, cy, arcs }
  }

  const setActiveIndex = (i: number | null) => {
    setActive(i)
    onActiveChange?.(i == null ? null : data[i] ?? null)
  }

  const legendItems = slices.map((s) => ({
    key: s.key,
    label: s.name,
    color: s.color,
    detail: showPercent ? (
      <span className="flex gap-2">
        <span className="text-muted-foreground">{formatValue(s.value, valueFormat)}</span>
        <span className="w-11 text-right">{formatValue(pct(s.value), "percent")}</span>
      </span>
    ) : (
      formatValue(s.value, valueFormat)
    ),
  }))

  const legend = showLegend ? (
    <ChartLegend
      items={legendItems}
      orientation={legendPosition === "right" || showPercent ? "vertical" : "horizontal"}
      align="center"
      onHover={(k) => setActive(k == null ? null : slices.findIndex((s) => s.key === k))}
      className={cn(legendPosition === "right" ? "w-full min-w-44 max-w-64 gap-y-2.5 [&>div]:w-full" : showPercent ? "mx-auto w-full max-w-64 gap-y-2 [&>div]:w-full" : "", "[&>div]:transition-opacity")}
      activeKey={active != null ? (slices[active]?.key ?? null) : null}
    />
  ) : null

  const shown = active != null ? slices[active] : null
  const summary = \`\${label}. Total \${formatValue(total, valueFormat)}. \${slices.map((s) => \`\${s.name} \${formatValue(s.value, valueFormat)} (\${formatValue(pct(s.value), "percent")})\`).join(", ")}.\`

  const shell = (
    <ChartShell
      {...(legendPosition === "right" ? {} : props)}
      className={cn(legendPosition === "right" ? "w-full min-w-40 flex-1" : className)}
      height={height}
      summary={summary}
      table={{ caption: label, columns: ["Category", "Value", "Share"], rows: slices.map((s) => [s.name, formatValue(s.value, valueFormat), formatValue(pct(s.value), "percent")]) }}
      legend={legendPosition === "bottom" ? legend : null}
      legendPosition="bottom"
      count={slices.length}
      active={active}
      onActiveChange={setActiveIndex}
      indexAt={(px, py, { width }) => {
        const { r, r0, cx, cy, arcs } = geometry(width)
        const dx = px - cx
        const dy = py - cy
        const dist = Math.hypot(dx, dy)
        if (dist > r + 8 || dist < r0 - 2) return null
        let ang = Math.atan2(dx, -dy)
        if (ang < 0) ang += Math.PI * 2
        const i = arcs.findIndex((a) => ang >= a.a0 && ang < a.a1)
        return i < 0 ? null : i
      }}
      describe={(i) => \`\${slices[i]!.name}: \${formatValue(slices[i]!.value, valueFormat)}, \${formatValue(pct(slices[i]!.value), "percent")}\`}
      overlay={({ width }) => {
        const { r, r0, cx, cy, arcs } = geometry(width)
        return (
          <>
            {!isPie ? (
              <div
                aria-hidden
                className="pointer-events-none absolute flex flex-col items-center justify-center text-center"
                style={{ left: cx - r0, top: cy - r0, width: r0 * 2, height: r0 * 2 }}
              >
                <span className="max-w-[80%] truncate text-xs text-muted-foreground">{shown ? shown.name : (centerLabel ?? "Total")}</span>
                <span className={cn("font-semibold tracking-tight tabular-nums text-foreground", r0 > 60 ? "text-2xl" : "text-lg")}>
                  {shown ? formatValue(shown.value, valueFormat) : (centerValue ?? formatValue(total, valueFormat))}
                </span>
                {shown ? <span className="text-[11px] tabular-nums text-muted-foreground">{formatValue(pct(shown.value), "percent")}</span> : null}
              </div>
            ) : null}
            {tooltip && active != null && shown ? (
              (() => {
                const mid = (arcs[active]!.a0 + arcs[active]!.a1) / 2
                const rr = isPie ? r * 0.62 : (r + r0) / 2
                return (
                  <ChartTooltip
                    x={cx + rr * Math.sin(mid)}
                    y={cy - rr * Math.cos(mid)}
                    containerWidth={width}
                    containerHeight={height}
                    items={[{ label: shown.name, value: \`\${formatValue(shown.value, valueFormat)} · \${formatValue(pct(shown.value), "percent")}\`, color: shown.color }]}
                  />
                )
              })()
            ) : null}
          </>
        )
      }}
    >
      {({ width }) => {
        const { r, r0, cx, cy, arcs } = geometry(width)
        return (
          <>
            {!isPie ? <circle cx={cx} cy={cy} r={(r + r0) / 2} fill="none" className="stroke-muted" strokeWidth={r - r0} /> : null}
            {slices.map((s, i) => {
              const { a0, a1, pad } = arcs[i]!
              const on = active === i
              const grow = on ? (isPie ? 0 : 5) : 0
              const mid = (a0 + a1) / 2
              const push = isPie && on ? 6 : 0
              const span = a1 - a0
              const p = span > pad * 2 ? pad / 2 : 0
              return (
                <path
                  key={s.key}
                  d={arcPath(cx, cy, r0 > 0 ? r0 - (on ? 1 : 0) : 0, r + grow, a0 + p, a1 - p)}
                  fill={s.color}
                  style={{ transform: \`translate(\${push * Math.sin(mid)}px, \${-push * Math.cos(mid)}px)\` }}
                  className={cn(
                    "stroke-card transition-[opacity,transform,d] duration-300 ease-out-expo",
                    active != null && !on && "opacity-45",
                  )}
                  strokeWidth={isPie && slices.length > 1 ? 2 : 0}
                  strokeLinejoin="round"
                />
              )
            })}
            {showLabels && sweep === 1
              ? slices.map((s, i) => {
                  const { a0, a1 } = arcs[i]!
                  if (a1 - a0 < 0.12) return null
                  const mid = (a0 + a1) / 2
                  const sx = cx + (r + 3) * Math.sin(mid)
                  const sy = cy - (r + 3) * Math.cos(mid)
                  const ex = cx + (r + 16) * Math.sin(mid)
                  const ey = cy - (r + 16) * Math.cos(mid)
                  const right = Math.sin(mid) >= 0
                  const tx = ex + (right ? 10 : -10)
                  return (
                    <g key={s.key} aria-hidden className={cn("transition-opacity", active != null && active !== i && "opacity-40")}>
                      <path d={\`M\${sx},\${sy}L\${ex},\${ey}H\${tx}\`} fill="none" className="stroke-muted-foreground/50" strokeWidth={1} />
                      <text x={tx + (right ? 4 : -4)} y={ey} dy="-0.15em" textAnchor={right ? "start" : "end"} className="fill-foreground text-xs font-medium">
                        {s.name}
                      </text>
                      <text x={tx + (right ? 4 : -4)} y={ey} dy="1.05em" textAnchor={right ? "start" : "end"} className="fill-muted-foreground text-[11px] tabular-nums">
                        {formatValue(pct(s.value), "percent")}
                      </text>
                    </g>
                  )
                })
              : null}
          </>
        )
      }}
    </ChartShell>
  )

  if (legendPosition === "bottom") return shell
  return (
    <div {...props} className={cn("@container w-full", className)}>
      {/* Legend moves beside the chart only when the chart itself is wide enough, not the window. */}
      <div className="flex w-full flex-col items-center gap-6 @sm:flex-row @sm:gap-8">
        {shell}
        {legend}
      </div>
    </div>
  )
}
`;export{e as default};