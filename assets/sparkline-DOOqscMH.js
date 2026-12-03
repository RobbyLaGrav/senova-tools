var e=`// SPDX-License-Identifier: MIT
// Copyright (c) 2026 Senova Systems LLC and contributors
"use client"
import * as React from "react"
import { cn } from "@/lib/utils"
import { areaPath, curvePath, formatValue, toNumber, useSafeId, type ChartDatum, type Curve, type Point, type ValueFormat } from "@/components/ui/chart"

export interface SparklineProps extends Omit<React.ComponentProps<"span">, "children"> {
  /** Numbers, or rows with a \`dataKey\`. */
  data: number[] | ChartDatum[]
  dataKey?: string
  /** "line" (default), "area" or "bar". */
  type?: "line" | "area" | "bar"
  /** Width: px number or any CSS length ("100%" fills the parent). Default 120. */
  width?: number | string
  /** Height: px number or CSS length. Default 32. */
  height?: number | string
  /** Any CSS colour or token var. "trend" picks success/destructive by first vs last value. Default chart-1. */
  color?: string | "trend"
  curve?: Curve
  /** Dot on the last value. Default true for line/area. */
  showLast?: boolean
  /** Highlight the last bar (bar type). Default true. */
  highlightLast?: boolean
  /** Include zero in the domain (default for bars). */
  includeZero?: boolean
  valueFormat?: ValueFormat
  /** Accessible name, e.g. "Revenue, last 12 weeks". */
  label?: string
}

/**
 * Tiny inline trend (line, area or bar) for table cells and KPI cards. No axes; scales to any width without measuring.
 * Use \`color="trend"\` to colour by direction; use LineChart when people need to read values.
 */
export function Sparkline({
  data,
  dataKey = "value",
  type = "line",
  width = 120,
  height = 32,
  color = "var(--color-chart-1)",
  curve = "monotone",
  showLast,
  highlightLast = true,
  includeZero,
  valueFormat = "number",
  label = "Trend",
  className,
  style,
  ...props
}: SparklineProps) {
  const id = useSafeId("spark")
  const values = (data as unknown[]).map((d) => (typeof d === "number" ? d : toNumber((d as ChartDatum)[dataKey]) ?? 0))
  const n = values.length
  const first = values[0] ?? 0
  const last = values[n - 1] ?? 0
  const stroke = color === "trend" ? (last >= first ? "var(--color-success)" : "var(--color-destructive)") : color
  const zero = includeZero ?? type === "bar"
  const min = Math.min(...values, ...(zero ? [0] : []))
  const max = Math.max(...values, ...(zero ? [0] : []))
  const span = max - min || 1
  // viewBox in "units": x 0..100, y 0..100 with 4 units of padding for the stroke
  const pad = type === "bar" ? 0 : 8
  const y = (v: number) => pad + (1 - (v - min) / span) * (100 - pad * 2)
  const x = (i: number) => (n > 1 ? (i / (n - 1)) * 100 : 50)
  const pts: Point[] = values.map((v, i) => [x(i), y(v)])
  const dotOn = showLast ?? type !== "bar"
  const summary = n ? \`\${label}: \${n} values from \${formatValue(first, valueFormat)} to \${formatValue(last, valueFormat)}, low \${formatValue(Math.min(...values), valueFormat)}, high \${formatValue(Math.max(...values), valueFormat)}.\` : \`\${label}: no data.\`

  return (
    <span
      role="img"
      aria-label={summary}
      {...props}
      style={{ width, height, ...style }}
      className={cn("relative inline-block shrink-0 align-middle", className)}
    >
      {n ? (
        <svg viewBox="0 0 100 100" preserveAspectRatio="none" className="absolute inset-0 size-full overflow-visible" aria-hidden>
          {type === "bar" ? (
            values.map((v, i) => {
              const bw = 100 / n
              const top = y(Math.max(v, 0))
              const bottom = y(Math.min(v, 0))
              return (
                <rect
                  key={i}
                  x={i * bw + bw * 0.14}
                  width={bw * 0.72}
                  y={top}
                  height={Math.max(bottom - top, 1.5)}
                  fill={stroke}
                  opacity={highlightLast && i !== n - 1 ? 0.45 : 1}
                />
              )
            })
          ) : (
            <>
              {type === "area" ? (
                <>
                  <defs>
                    <linearGradient id={id} x1="0" x2="0" y1="0" y2="1">
                      <stop offset="0%" stopColor={stroke} stopOpacity={0.28} />
                      <stop offset="100%" stopColor={stroke} stopOpacity={0} />
                    </linearGradient>
                  </defs>
                  <path d={areaPath(pts, pts.map(([px]) => [px, 100] as Point), curve)} fill={\`url(#\${id})\`} />
                </>
              ) : null}
              <path d={curvePath(pts, curve)} fill="none" stroke={stroke} strokeWidth={1.5} vectorEffect="non-scaling-stroke" strokeLinejoin="round" strokeLinecap="round" />
            </>
          )}
        </svg>
      ) : null}
      {dotOn && n ? (
        <span
          aria-hidden
          className="absolute size-1.5 -translate-x-1/2 -translate-y-1/2 rounded-full ring-2 ring-card"
          style={{ left: \`\${x(n - 1)}%\`, top: \`\${y(last)}%\`, background: stroke }}
        />
      ) : null}
    </span>
  )
}
`;export{e as default};