var e=`// SPDX-License-Identifier: MIT
// Copyright (c) 2026 Senova Systems LLC and contributors
"use client"
import * as React from "react"
import { cn } from "@/lib/utils"
import { chartColor, prefersReducedMotion } from "@/components/ui/chart"

export interface ActivityRing {
  key: string
  label: string
  value: number
  goal: number
  /** Unit shown in the legend, e.g. "kcal", "min", "hr". */
  unit?: string
  /** Any CSS colour or token var. Defaults to the chart palette. */
  color?: string
}

export interface ActivityRingsProps extends Omit<React.ComponentProps<"div">, "children"> {
  rings: ActivityRing[]
  /** Outer diameter in px. Default 180. */
  size?: number
  /** Ring thickness in px. Default size / 9. */
  thickness?: number
  /** Gap between rings in px. Default thickness / 6. */
  gap?: number
  /** Show the legend with values. "right" (default), "bottom" or false. */
  legend?: "right" | "bottom" | false
  /** Content in the centre (e.g. a day label). */
  children?: React.ReactNode
  /** Animate the fill when mounted and when values change. Default true. */
  animate?: boolean
  /** Delay before the fill starts, in ms (useful for staggering a week of rings). */
  delay?: number
}

/**
 * Concentric progress rings, like a fitness tracker: one ring per goal, filling clockwise and lapping past 100 %.
 * Pass \`rings\` (label, value, goal, unit, color). Use \`legend={false}\` and a small \`size\` for a compact week row.
 */
export function ActivityRings({ rings, size = 180, thickness, gap, legend = "right", children, animate = true, delay = 0, className, ...props }: ActivityRingsProps) {
  const t = thickness ?? Math.max(4, Math.round(size / 9))
  const g = gap ?? Math.max(1.5, t / 6)
  const [shown, setShown] = React.useState(!animate)
  React.useEffect(() => {
    if (!animate || prefersReducedMotion()) {
      setShown(true)
      return
    }
    const id = window.setTimeout(() => setShown(true), 60 + delay)
    return () => window.clearTimeout(id)
  }, [animate, delay])

  const summary = rings.map((r) => \`\${r.label} \${fmt(r.value)} of \${fmt(r.goal)}\${r.unit ? " " + r.unit : ""} (\${Math.round((r.value / r.goal) * 100)}%)\`).join(", ")
  const c = size / 2

  return (
    <div {...props} data-slot="activity-rings" className={cn("inline-flex flex-wrap items-center gap-6", legend === "bottom" && "flex-col gap-4", className)}>
      <div className="relative shrink-0" style={{ width: size, height: size }}>
        <svg width={size} height={size} viewBox={\`0 0 \${size} \${size}\`} role="img" aria-label={summary} className="block -rotate-90">
          {rings.map((ring, i) => {
            const color = ring.color ?? chartColor(i)
            const r = c - t / 2 - i * (t + g)
            if (r <= t / 2) return null
            const circ = 2 * Math.PI * r
            const p = ring.goal > 0 ? Math.max(0, ring.value / ring.goal) : 0
            const first = Math.min(1, p)
            const lap = p > 1 ? Math.min(1, p - 1) : 0
            const dur = animate ? 1100 + i * 120 : 0
            const style = (frac: number, extraDelay: number): React.CSSProperties => ({
              strokeDasharray: circ,
              strokeDashoffset: shown ? circ * (1 - frac) : circ,
              transition: animate ? \`stroke-dashoffset \${dur}ms cubic-bezier(0.16, 1, 0.3, 1) \${i * 90 + extraDelay}ms\` : undefined,
            })
            return (
              <g key={ring.key}>
                <circle cx={c} cy={c} r={r} fill="none" stroke={color} strokeOpacity={0.16} strokeWidth={t} />
                {first > 0 ? <circle cx={c} cy={c} r={r} fill="none" stroke={color} strokeWidth={t} strokeLinecap="round" style={style(first, 0)} /> : null}
                {lap > 0 ? (
                  <circle
                    cx={c}
                    cy={c}
                    r={r}
                    fill="none"
                    stroke={\`color-mix(in oklch, \${color} 78%, var(--color-foreground))\`}
                    strokeWidth={t}
                    strokeLinecap="round"
                    style={{ ...style(lap, dur * 0.6), filter: "drop-shadow(0 0 2px rgb(0 0 0 / 0.35))" }}
                  />
                ) : null}
              </g>
            )
          })}
        </svg>
        {children ? <div className="absolute inset-0 flex flex-col items-center justify-center text-center">{children}</div> : null}
      </div>
      {legend ? (
        <ul className={cn("grid gap-3", legend === "bottom" && "grid-flow-col gap-5")}>
          {rings.map((ring, i) => {
            const color = ring.color ?? chartColor(i)
            const pct = ring.goal > 0 ? Math.round((ring.value / ring.goal) * 100) : 0
            return (
              <li key={ring.key} className="flex items-start gap-2.5">
                <span aria-hidden className="mt-1 size-2.5 shrink-0 rounded-full" style={{ background: color }} />
                <div className="min-w-0">
                  <div className="text-xs font-medium text-muted-foreground">{ring.label}</div>
                  <div className="flex items-baseline gap-1 tabular-nums">
                    <span className="text-lg font-semibold leading-tight tracking-tight" style={{ color }}>{fmt(ring.value)}</span>
                    <span className="whitespace-nowrap text-sm text-muted-foreground">/ {fmt(ring.goal)}{ring.unit ? \` \${ring.unit}\` : ""}</span>
                  </div>
                  <div className={cn("text-[11px] tabular-nums", pct >= 100 ? "font-medium text-success" : "text-muted-foreground")}>{pct >= 100 ? \`Goal met · \${pct}%\` : \`\${pct}%\`}</div>
                </div>
              </li>
            )
          })}
        </ul>
      ) : null}
    </div>
  )
}

function fmt(n: number) {
  return new Intl.NumberFormat("en", { maximumFractionDigits: 1 }).format(n)
}
`;export{e as default};