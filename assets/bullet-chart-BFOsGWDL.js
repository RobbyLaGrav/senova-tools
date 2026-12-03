var e=`// SPDX-License-Identifier: MIT
// Copyright (c) 2026 Senova Systems LLC and contributors
"use client"
import * as React from "react"
import { Label, Meter as AriaMeter } from "react-aria-components"
import { cva, type VariantProps } from "class-variance-authority"
import { cn } from "@/lib/utils"
import { Badge } from "@/components/ui/badge"
import { formatValue, prefersReducedMotion, type ValueFormat } from "@/components/ui/chart"

export type BulletRating = "poor" | "ok" | "good"

/** Default rating words, used in the visible chip and the accessible description. */
export const BULLET_RATING_LABELS: Record<BulletRating, string> = { poor: "poor", ok: "OK", good: "good" }

/** Band tints (strongest for poor) as CSS variables, stronger on dark cards where low mixes disappear. */
const TINT_VARS = "[--bullet-poor:34%] [--bullet-ok:20%] [--bullet-good:9%] dark:[--bullet-poor:50%] dark:[--bullet-ok:32%] dark:[--bullet-good:17%]"

const bandTint = (color: string, rating: BulletRating) => \`color-mix(in oklab, \${color} var(--bullet-\${rating}), var(--color-card))\`

export const bulletChartVariants = cva(cn("min-w-0", TINT_VARS), {
  variants: {
    orientation: {
      horizontal: "grid",
      vertical: "flex w-20 flex-col items-center text-center",
    },
    size: {
      sm: "gap-1.5",
      md: "gap-2",
    },
  },
  defaultVariants: { orientation: "horizontal", size: "md" },
})

export interface BulletChartProps extends Omit<React.ComponentProps<"div">, "children">, Omit<VariantProps<typeof bulletChartVariants>, "orientation"> {
  /** What is measured, e.g. "Revenue booked". */
  label: string
  /** Optional quiet line under the label (owner, period). */
  description?: string
  value: number
  target: number
  /** Ends of the poor and ok bands, then the end of the scale: [poorEnd, okEnd, max]. Ascending. */
  ranges: [number, number, number]
  /** Lower is better (cost, churn, cycle time): bands read good, ok, poor from the start of the scale. */
  invert?: boolean
  valueFormat?: ValueFormat
  /** "horizontal" (default) or "vertical" (a column with the value on top and the label below). */
  orientation?: "horizontal" | "vertical"
  /** Hue for the bands and the value bar. Default chart-1. */
  color?: string
  /** Show the rating chip next to the value. Default true. */
  showRating?: boolean
  /** Column height in px for the vertical variant. Default 160. */
  length?: number
  /** Rename the rating words ("behind", "on track", "ahead"). */
  ratingLabels?: Partial<Record<BulletRating, string>>
}

/** Which band a value lands in. */
export function bulletRating(value: number, ranges: [number, number, number], invert = false): BulletRating {
  const [a, b] = ranges
  if (invert) return value <= a ? "good" : value <= b ? "ok" : "poor"
  return value <= a ? "poor" : value <= b ? "ok" : "good"
}

/** The sentence screen readers hear: "$84k of $100k target, good". */
export function bulletDescription(value: number, target: number, rating: string, format: ValueFormat = "number") {
  return \`\${formatValue(value, format)} of \${formatValue(target, format)} target, \${rating}\`
}

const ratingTone = { poor: "destructive", ok: "warning", good: "success" } as const

function useGrowIn() {
  // Start at zero once on mount, then let the CSS transition carry later value changes.
  const [ready, setReady] = React.useState(false)
  React.useEffect(() => {
    if (prefersReducedMotion()) return setReady(true)
    const id = requestAnimationFrame(() => setReady(true))
    return () => cancelAnimationFrame(id)
  }, [])
  return ready
}

/**
 * Compact KPI bar: qualitative bands (poor, ok, good) in tints of one hue, the actual value as a bar and the target as a tick.
 * Exposed as a meter whose value text reads "$84k of $100k target, good". Stack several for a scorecard; set \`invert\` when lower is better.
 */
export function BulletChart({
  label,
  description,
  value,
  target,
  ranges,
  invert = false,
  valueFormat = "number",
  orientation = "horizontal",
  color = "var(--color-chart-1)",
  showRating = true,
  length = 160,
  ratingLabels,
  size,
  className,
  ...props
}: BulletChartProps) {
  const max = Math.max(ranges[2], value, target) || 1
  const pct = (v: number) => Math.max(0, Math.min(100, (v / max) * 100))
  const rating = bulletRating(value, ranges, invert)
  const words = { ...BULLET_RATING_LABELS, ...ratingLabels }
  const text = bulletDescription(value, target, words[rating], valueFormat)
  const ready = useGrowIn()
  const vertical = orientation === "vertical"
  const sm = size === "sm"
  const order: BulletRating[] = invert ? ["good", "ok", "poor"] : ["poor", "ok", "good"]
  const stops = [0, ranges[0], ranges[1], max]
  const along = vertical ? "bottom" : "left"
  const extent = vertical ? "height" : "width"

  const track = (
    <div
      aria-hidden
      className={cn(
        "relative isolate overflow-visible",
        vertical ? "mx-auto w-7" : cn("w-full", sm ? "h-3" : "h-4"),
      )}
      style={vertical ? { height: length } : undefined}
    >
      <div className="absolute inset-0 overflow-hidden rounded-[3px]">
        {order.map((r, i) => (
          <div
            key={r}
            className="absolute transition-[left,width,bottom,height] duration-500 ease-out-expo"
            style={{
              background: bandTint(color, r),
              [along]: \`\${pct(stops[i]!)}%\`,
              [extent]: \`\${pct(stops[i + 1]!) - pct(stops[i]!)}%\`,
              ...(vertical ? { left: 0, right: 0 } : { top: 0, bottom: 0 }),
            }}
          />
        ))}
      </div>
      <div
        className={cn(
          "absolute rounded-[2px] transition-[width,height] duration-700 ease-out-expo",
          vertical ? "inset-x-[30%] bottom-0" : "inset-y-[28%] left-0",
        )}
        style={{ background: color, [extent]: \`\${ready ? pct(value) : 0}%\` }}
      />
      <div
        className={cn(
          "absolute rounded-full bg-foreground transition-[left,bottom] duration-500 ease-out-expo",
          vertical ? "-inset-x-1 h-[3px]" : "-inset-y-1 w-[3px] -translate-x-1/2",
        )}
        style={{ [along]: \`\${pct(target)}%\`, ...(vertical ? { transform: "translateY(50%)" } : null) }}
      />
    </div>
  )

  const chip = showRating ? (
    <Badge size="sm" variant={ratingTone[rating]} className="capitalize">
      {words[rating]}
    </Badge>
  ) : null

  return (
    <AriaMeter
      {...(props as object)}
      value={Math.min(value, max)}
      minValue={0}
      maxValue={max}
      valueLabel={text}
      className={cn(bulletChartVariants({ orientation, size }), className)}
    >
      {vertical ? (
        <>
          <div className="flex flex-col items-center gap-1">
            <span className="text-sm font-semibold tabular-nums text-foreground">{formatValue(value, valueFormat)}</span>
            {chip}
          </div>
          {track}
          <div className="min-w-0">
            <Label className="block truncate text-xs font-medium text-foreground">{label}</Label>
            <span className="block text-[11px] tabular-nums text-muted-foreground">of {formatValue(target, valueFormat)}</span>
          </div>
        </>
      ) : (
        <>
          <div className="flex min-w-0 items-baseline justify-between gap-3">
            <div className="min-w-0">
              <Label className={cn("block truncate font-medium text-foreground", sm ? "text-xs" : "text-sm")}>{label}</Label>
              {description ? <span className="block truncate text-xs text-muted-foreground">{description}</span> : null}
            </div>
            <div className="flex shrink-0 items-center gap-2">
              {chip}
              <span className={cn("font-semibold tabular-nums text-foreground", sm ? "text-xs" : "text-sm")}>
                {formatValue(value, valueFormat)}
                <span className="font-normal text-muted-foreground"> / {formatValue(target, valueFormat)}</span>
              </span>
            </div>
          </div>
          {track}
        </>
      )}
    </AriaMeter>
  )
}

export interface BulletLegendProps extends React.ComponentProps<"div"> {
  color?: string
  ratingLabels?: Partial<Record<BulletRating, string>>
}

/** Key for a stack of bullet charts: the three band tints, the value bar and the target tick. */
export function BulletLegend({ color = "var(--color-chart-1)", ratingLabels, className, ...props }: BulletLegendProps) {
  const words = { ...BULLET_RATING_LABELS, ...ratingLabels }
  return (
    <div {...props} aria-hidden className={cn("flex flex-wrap items-center gap-x-4 gap-y-1.5 text-xs text-muted-foreground", TINT_VARS, className)}>
      {(["poor", "ok", "good"] as const).map((r) => (
        <span key={r} className="inline-flex items-center gap-1.5 capitalize">
          <span className="h-2.5 w-4 rounded-[2px]" style={{ background: bandTint(color, r) }} />
          {words[r]}
        </span>
      ))}
      <span className="inline-flex items-center gap-1.5">
        <span className="h-1.5 w-4 rounded-[2px]" style={{ background: color }} />
        Actual
      </span>
      <span className="inline-flex items-center gap-1.5">
        <span className="h-3 w-[3px] rounded-full bg-foreground" />
        Target
      </span>
    </div>
  )
}
`;export{e as default};