var e=`// SPDX-License-Identifier: MIT
// Copyright (c) 2026 Senova Systems LLC and contributors
"use client"
import * as React from "react"
import { cn } from "@/lib/utils"
import { arcPath, formatValue, prefersReducedMotion, type ValueFormat } from "@/components/ui/chart"

export interface GaugeThreshold {
  /** Upper bound of this band. */
  value: number
  /** Token var, e.g. "var(--color-success)". */
  color: string
  label?: string
}

export interface GaugeProps extends Omit<React.ComponentProps<"div">, "children"> {
  value: number
  min?: number
  max?: number
  /** Coloured bands, ascending by \`value\`. The value arc takes the colour of the band it lands in. */
  thresholds?: GaugeThreshold[]
  /** "arc" fills the track (default); "needle" draws a pointer over banded track. */
  variant?: "arc" | "needle"
  /** Caption under the value. */
  label?: React.ReactNode
  /** Accessible name if \`label\` is not plain text. */
  "aria-label"?: string
  valueFormat?: ValueFormat
  /** Width in px; height follows. Default 220. */
  size?: number
  /** Show min/max at the ends. Default true. */
  showScale?: boolean
  animate?: boolean
}

function useTween(target: number, animate: boolean, from: number) {
  const [v, setV] = React.useState(animate ? from : target)
  const cur = React.useRef(v)
  React.useEffect(() => {
    if (!animate || prefersReducedMotion()) {
      cur.current = target
      setV(target)
      return
    }
    const start = performance.now()
    const a = cur.current
    let raf = 0
    const tick = (now: number) => {
      const p = Math.min(1, (now - start) / 1100)
      const e = 1 - Math.pow(1 - p, 4)
      cur.current = a + (target - a) * e
      setV(cur.current)
      if (p < 1) raf = requestAnimationFrame(tick)
    }
    raf = requestAnimationFrame(tick)
    return () => cancelAnimationFrame(raf)
  }, [target, animate])
  return v
}

/**
 * Semicircle gauge for a single value against a range, with threshold bands and an animated arc or needle.
 * Exposed as role="meter". Use for utilisation, scores and SLOs; use a ProgressBar for task progress.
 */
export function Gauge({
  value,
  min = 0,
  max = 100,
  thresholds,
  variant = "arc",
  label,
  valueFormat = "number",
  size = 220,
  showScale = true,
  animate = true,
  className,
  ...props
}: GaugeProps) {
  const clamped = Math.max(min, Math.min(max, value))
  const shown = useTween(clamped, animate, min)
  const t = (v: number) => (v - min) / (max - min || 1)
  const W = 200
  const cx = 100
  const cy = 100
  const r1 = 88
  const r0 = variant === "needle" ? 74 : 70
  const angle = (v: number) => -Math.PI / 2 + t(v) * Math.PI
  const band = thresholds?.find((th) => clamped <= th.value) ?? thresholds?.[thresholds.length - 1]
  const color = band?.color ?? "var(--color-primary)"
  const ariaLabel = props["aria-label"] ?? (typeof label === "string" ? label : "Gauge")
  const needleA = angle(shown)

  return (
    <div
      role="meter"
      aria-valuemin={min}
      aria-valuemax={max}
      aria-valuenow={clamped}
      aria-valuetext={\`\${formatValue(clamped, valueFormat)}\${band?.label ? \`, \${band.label}\` : ""}\`}
      {...props}
      aria-label={ariaLabel}
      className={cn("relative inline-flex flex-col items-center", className)}
      style={{ width: size, ...props.style }}
    >
      <svg viewBox={\`0 0 \${W} 112\`} className="block w-full overflow-visible" aria-hidden>
        {/* track */}
        {variant === "needle" && thresholds?.length ? (
          thresholds.map((th, i) => {
            const lo = i === 0 ? min : thresholds[i - 1]!.value
            return <path key={i} d={arcPath(cx, cy, r0, r1, angle(lo) + (i ? 0.012 : 0), angle(Math.min(th.value, max)) - (i < thresholds.length - 1 ? 0.012 : 0))} fill={th.color} opacity={0.85} />
          })
        ) : (
          <path d={arcPath(cx, cy, r0, r1, -Math.PI / 2, Math.PI / 2)} className="fill-muted" />
        )}
        {variant === "arc" ? (
          <>
            {thresholds?.slice(0, -1).map((th, i) => {
              const a = angle(th.value)
              return (
                <line
                  key={i}
                  x1={cx + (r1 + 3) * Math.sin(a)}
                  y1={cy - (r1 + 3) * Math.cos(a)}
                  x2={cx + (r1 + 8) * Math.sin(a)}
                  y2={cy - (r1 + 8) * Math.cos(a)}
                  className="stroke-muted-foreground/50"
                  strokeWidth={1.5}
                  strokeLinecap="round"
                />
              )
            })}
            {shown > min ? <path d={arcPath(cx, cy, r0, r1, -Math.PI / 2, angle(shown))} fill={color} className="transition-[fill] duration-300" /> : null}
          </>
        ) : (
          <g>
            <path
              d={\`M\${cx + 4.5 * Math.cos(needleA)},\${cy + 4.5 * Math.sin(needleA)}L\${cx + (r1 - 4) * Math.sin(needleA)},\${cy - (r1 - 4) * Math.cos(needleA)}L\${cx - 4.5 * Math.cos(needleA)},\${cy - 4.5 * Math.sin(needleA)}Z\`}
              className="fill-foreground"
            />
            <circle cx={cx} cy={cy} r={8} className="fill-foreground" />
            <circle cx={cx} cy={cy} r={3.5} className="fill-card" />
          </g>
        )}
        {showScale ? (
          <>
            <text x={cx - (r0 + r1) / 2} y={cy + 12} textAnchor="middle" className="fill-muted-foreground text-[9px] tabular-nums">
              {formatValue(min, valueFormat)}
            </text>
            <text x={cx + (r0 + r1) / 2} y={cy + 12} textAnchor="middle" className="fill-muted-foreground text-[9px] tabular-nums">
              {formatValue(max, valueFormat)}
            </text>
          </>
        ) : null}
      </svg>
      <div className={cn("pointer-events-none flex flex-col items-center text-center", variant === "arc" ? "absolute inset-x-0 bottom-[12%]" : "mt-1")}>
        <span className={cn("font-semibold tracking-tight tabular-nums text-foreground", size >= 200 ? "text-3xl" : "text-xl")}>{formatValue(Math.round(shown * 10) / 10, valueFormat)}</span>
        {label || band?.label ? (
          <span className="mt-0.5 flex items-center gap-1.5 text-xs text-muted-foreground">
            {band?.label ? <span className="size-1.5 rounded-full" style={{ background: color }} /> : null}
            {label}
            {label && band?.label ? " · " : null}
            {band?.label}
          </span>
        ) : null}
      </div>
    </div>
  )
}
`;export{e as default};