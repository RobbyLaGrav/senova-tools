var e=`// SPDX-License-Identifier: MIT
// Copyright (c) 2026 Senova Systems LLC and contributors
"use client"
import * as React from "react"
import { cva, type VariantProps } from "class-variance-authority"
import { ArrowDownRight, ArrowUpRight, Minus } from "@/components/ui/icons"
import { cn } from "@/lib/utils"

export const statVariants = cva("relative flex flex-col overflow-hidden", {
  variants: {
    variant: {
      card: "rounded-xl border bg-card p-5 text-card-foreground shadow-xs",
      plain: "",
      muted: "rounded-xl bg-muted/50 p-5",
      accent: "rounded-xl border border-primary/20 bg-gradient-to-br from-primary/[0.07] to-transparent p-5",
      gradient: "rounded-xl bg-gradient-to-br from-brand-from to-brand-to p-5 text-white shadow-md shadow-brand-to/20",
    },
  },
  defaultVariants: { variant: "card" },
})

export type StatTrend = "up" | "down" | "neutral"

export interface StatProps extends Omit<React.ComponentProps<"div">, "children">, VariantProps<typeof statVariants> {
  label: React.ReactNode
  value: React.ReactNode
  /** Change, e.g. 12.4 (shown as +12.4%) or a preformatted string like "+$1.2k". */
  delta?: number | string
  /** Direction. Inferred from a numeric delta when omitted. */
  trend?: StatTrend
  /** Set when "down" is good (churn, latency, cost): flips the colours. */
  invertTrend?: boolean
  /** Text after the delta, e.g. "vs last month". */
  deltaLabel?: React.ReactNode
  /** Small icon shown top-right. */
  icon?: React.ReactNode
  /** A chart for the bottom area, e.g. <Sparkline data={...} />. */
  sparkline?: React.ReactNode
  /** Muted note at the bottom. */
  footnote?: React.ReactNode
}

/**
 * A KPI tile: label, big value, coloured delta, optional icon, sparkline slot and footnote.
 * Numeric \`delta\` infers trend; use \`invertTrend\` for metrics where lower is better.
 */
export function Stat({ label, value, delta, trend, invertTrend, deltaLabel, icon, sparkline, footnote, variant, className, ...props }: StatProps) {
  const dir: StatTrend = trend ?? (typeof delta === "number" ? (delta > 0 ? "up" : delta < 0 ? "down" : "neutral") : "neutral")
  const good = dir === "neutral" ? null : (dir === "up") !== !!invertTrend
  const onGradient = variant === "gradient"
  const deltaText = typeof delta === "number" ? \`\${delta > 0 ? "+" : delta < 0 ? "−" : ""}\${Math.abs(delta).toLocaleString(undefined, { maximumFractionDigits: 1 })}%\` : delta
  const Icon = dir === "up" ? ArrowUpRight : dir === "down" ? ArrowDownRight : Minus
  return (
    <div data-slot="stat" className={cn(statVariants({ variant }), className)} {...props}>
      <div className="flex items-start justify-between gap-3">
        <div className={cn("text-sm font-medium", onGradient ? "text-white/80" : "text-muted-foreground")}>{label}</div>
        {icon ? (
          <span className={cn("flex size-8 items-center justify-center rounded-lg [&_svg]:size-4", onGradient ? "bg-white/15 text-white" : "bg-muted text-muted-foreground")}>{icon}</span>
        ) : null}
      </div>
      <div className={cn("flex flex-wrap items-baseline gap-x-2.5 gap-y-1", icon ? "mt-1" : "mt-2")}>
        <div className="text-3xl font-semibold tabular-nums tracking-tight">{value}</div>
        {delta != null ? (
          <div className="flex items-center gap-1.5 text-xs">
            <span
              className={cn(
                "inline-flex items-center gap-0.5 rounded-full px-1.5 py-0.5 font-medium tabular-nums",
                onGradient ? "bg-white/15 text-white" : good === null ? "bg-muted text-muted-foreground" : good ? "bg-success/12 text-success" : "bg-destructive/10 text-destructive",
              )}
            >
              <Icon aria-hidden className="size-3" />
              <span className="sr-only">{dir === "up" ? "Up" : dir === "down" ? "Down" : "No change"}</span>
              {deltaText}
            </span>
            {deltaLabel ? <span className={onGradient ? "text-white/70" : "text-muted-foreground"}>{deltaLabel}</span> : null}
          </div>
        ) : null}
      </div>
      {sparkline ? <div className="-mx-1 mt-4">{sparkline}</div> : null}
      {footnote ? <div className={cn("mt-3 text-xs", onGradient ? "text-white/70" : "text-muted-foreground")}>{footnote}</div> : null}
    </div>
  )
}

export interface SparklineProps extends Omit<React.SVGProps<SVGSVGElement>, "values"> {
  data: number[]
  height?: number
  /** Colour token class applied as \`text-*\`, e.g. "text-success". Default primary. */
  tone?: string
  /** Fill the area under the line. Default true. */
  area?: boolean
}

/** A tiny trend line for Stat's sparkline slot. Scales to its container width; decorative (aria-hidden). */
export function Sparkline({ data, height = 40, tone = "text-primary", area = true, className, ...props }: SparklineProps) {
  const id = React.useId().replace(/:/g, "")
  if (data.length < 2) return null
  const w = 100
  const min = Math.min(...data)
  const max = Math.max(...data)
  const span = max - min || 1
  const pts = data.map((d, i) => [(i / (data.length - 1)) * w, height - 3 - ((d - min) / span) * (height - 6)] as const)
  const line = pts.map(([x, y], i) => \`\${i ? "L" : "M"}\${x.toFixed(2)},\${y.toFixed(2)}\`).join(" ")
  return (
    <svg aria-hidden viewBox={\`0 0 \${w} \${height}\`} preserveAspectRatio="none" className={cn("block w-full overflow-visible", tone, className)} style={{ height }} {...props}>
      <defs>
        <linearGradient id={\`sg-\${id}\`} x1="0" x2="0" y1="0" y2="1">
          <stop offset="0%" stopColor="currentColor" stopOpacity="0.22" />
          <stop offset="100%" stopColor="currentColor" stopOpacity="0" />
        </linearGradient>
      </defs>
      {area ? <path d={\`\${line} L\${w},\${height} L0,\${height} Z\`} fill={\`url(#sg-\${id})\`} /> : null}
      <path d={line} fill="none" stroke="currentColor" strokeWidth={1.75} vectorEffect="non-scaling-stroke" strokeLinejoin="round" strokeLinecap="round" />
    </svg>
  )
}

/** A row of stats sharing one bordered surface with dividers. Children should be \`<Stat variant="plain" />\`. */
export function StatGroup({ className, ...props }: React.ComponentProps<"div">) {
  return (
    <div
      data-slot="stat-group"
      className={cn("grid divide-y rounded-xl border bg-card shadow-xs sm:grid-flow-col sm:auto-cols-fr sm:divide-x sm:divide-y-0 [&>[data-slot=stat]]:p-5", className)}
      {...props}
    />
  )
}
`;export{e as default};