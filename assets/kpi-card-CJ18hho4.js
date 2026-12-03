var e=`// SPDX-License-Identifier: MIT
// Copyright (c) 2026 Senova Systems LLC and contributors
"use client"
import * as React from "react"
import { Button as AriaButton } from "react-aria-components"
import { cva, type VariantProps } from "class-variance-authority"
import { ArrowDownRight, ArrowUpRight, Info, Minus } from "@/components/ui/icons"
import { Skeleton } from "@/components/ui/skeleton"
import { Sparkline } from "@/components/ui/sparkline"
import { Tooltip, TooltipTrigger } from "@/components/ui/tooltip"
import { cn } from "@/lib/utils"

export const kpiCardVariants = cva("relative flex min-w-0 flex-col rounded-xl border bg-card text-card-foreground shadow-xs", {
  variants: {
    size: {
      sm: "gap-2 p-3.5",
      md: "gap-3 p-4",
      lg: "gap-4 p-5",
    },
  },
  defaultVariants: { size: "md" },
})

const valueSize = { sm: "text-xl", md: "text-[1.75rem] leading-9", lg: "text-4xl" }
const sparkHeight = { sm: 24, md: 36, lg: 56 }

export type KpiFormat = "number" | "currency" | "percent" | "compact" | "duration"

/** Formats a KPI value with Intl. \`percent\` expects a fraction (0.042 → 4.2%); \`duration\` expects seconds (184 → 3m 4s). */
export function formatKpi(value: number, format: KpiFormat = "number", { currency = "USD", locale, maximumFractionDigits }: { currency?: string; locale?: string; maximumFractionDigits?: number } = {}) {
  switch (format) {
    case "currency":
      return new Intl.NumberFormat(locale, { style: "currency", currency, maximumFractionDigits: maximumFractionDigits ?? (Math.abs(value) >= 1000 ? 0 : 2) }).format(value)
    case "percent":
      return new Intl.NumberFormat(locale, { style: "percent", maximumFractionDigits: maximumFractionDigits ?? 1 }).format(value)
    case "compact":
      return new Intl.NumberFormat(locale, { notation: "compact", maximumFractionDigits: maximumFractionDigits ?? 1 }).format(value)
    case "duration": {
      const m = Math.floor(value / 60)
      const s = Math.round(value % 60)
      return m ? \`\${m}m \${s}s\` : \`\${s}s\`
    }
    default:
      return new Intl.NumberFormat(locale, { maximumFractionDigits: maximumFractionDigits ?? 0 }).format(value)
  }
}

export interface KpiCardProps extends Omit<React.ComponentProps<"div">, "children">, VariantProps<typeof kpiCardVariants> {
  label: React.ReactNode
  /** The current value as a number; it is formatted with Intl according to \`format\`. */
  value: number
  /** Value for the previous period. The delta is worked out from it. */
  previous?: number
  format?: KpiFormat
  currency?: string
  locale?: string
  /** "relative" shows the % change (default); "absolute" shows the difference in the value's own format (good for rates: +0.4 pts). */
  deltaMode?: "relative" | "absolute"
  /** Which direction is good. "down" for churn, cost or latency; "neutral" colours nothing. Default "up". */
  goodDirection?: "up" | "down" | "neutral"
  /** Text after the delta, e.g. "vs previous 7 days". */
  comparisonLabel?: React.ReactNode
  /** A goal for the period: shows a mini progress bar and "% of target". */
  target?: number
  /** Recent values for the inline sparkline (oldest first). */
  trend?: number[]
  /** Short definition shown in a tooltip from the info button. */
  info?: React.ReactNode
  /** Small leading icon beside the label. */
  icon?: React.ReactNode
  /** Show the skeleton placeholder instead of numbers. */
  loading?: boolean
}

/** Info button whose tooltip opens on hover, focus and on press (so it works on touch). */
function InfoTip({ label, children }: { label: string; children: React.ReactNode }) {
  const [open, setOpen] = React.useState(false)
  return (
    <TooltipTrigger delay={200} isOpen={open} onOpenChange={setOpen}>
      <AriaButton
        aria-label={\`About \${label}\`}
        onPress={() => setOpen(true)}
        className="-m-1 ml-auto flex size-6 shrink-0 items-center justify-center rounded-md text-muted-foreground/70 outline-none transition-colors data-[hovered]:bg-accent data-[hovered]:text-foreground data-[focus-visible]:ring-2 data-[focus-visible]:ring-ring"
      >
        <Info aria-hidden className="size-3.5" />
      </AriaButton>
      <Tooltip className="max-w-56 font-normal">{children}</Tooltip>
    </TooltipTrigger>
  )
}

/**
 * A KPI tile: label, a big Intl-formatted value, a delta against \`previous\` coloured by \`goodDirection\`, optional target bar,
 * sparkline and info tooltip, with a loading skeleton. Pass raw numbers, never preformatted strings.
 */
export function KpiCard({
  label,
  value,
  previous,
  format = "number",
  currency,
  locale,
  deltaMode = "relative",
  goodDirection = "up",
  comparisonLabel,
  target,
  trend,
  info,
  icon,
  loading,
  size,
  className,
  ...props
}: KpiCardProps) {
  const s = size ?? "md"
  const fmt = (v: number) => formatKpi(v, format, { currency, locale })

  const diff = previous != null ? value - previous : null
  const rel = previous ? (value - previous) / Math.abs(previous) : null
  const dir = diff == null ? null : Math.abs(diff) < 1e-9 ? "flat" : diff > 0 ? "up" : "down"
  const good = dir === null || dir === "flat" || goodDirection === "neutral" ? null : dir === goodDirection
  const DeltaIcon = dir === "up" ? ArrowUpRight : dir === "down" ? ArrowDownRight : Minus
  const sign = dir === "up" ? "+" : dir === "down" ? "−" : ""
  const deltaText =
    diff == null
      ? null
      : deltaMode === "absolute"
        ? \`\${sign}\${format === "percent" ? \`\${new Intl.NumberFormat(locale, { maximumFractionDigits: 1 }).format(Math.abs(diff) * 100)} pts\` : formatKpi(Math.abs(diff), format, { currency, locale })}\`
        : rel == null
          ? "new"
          : \`\${sign}\${new Intl.NumberFormat(locale, { style: "percent", maximumFractionDigits: 1 }).format(Math.abs(rel))}\`
  const pct = target ? Math.max(0, Math.min(1, value / target)) : null

  if (loading) {
    return (
      <div data-slot="kpi-card" role="status" aria-busy aria-label={\`Loading \${typeof label === "string" ? label : "metric"}\`} className={cn(kpiCardVariants({ size }), className)} {...props}>
        <Skeleton shape="text" className="w-24" />
        <Skeleton className={cn("w-32", s === "sm" ? "h-6" : s === "md" ? "h-8" : "h-10")} />
        <div className="flex items-center justify-between gap-3">
          <Skeleton shape="pill" className="h-5 w-16" />
          {trend && s === "sm" ? <Skeleton className="w-[72px]" style={{ height: sparkHeight[s] }} /> : null}
        </div>
        {trend && s !== "sm" ? <Skeleton className="w-full" style={{ height: sparkHeight[s] }} /> : null}
        {target != null ? <Skeleton className="h-1.5 w-full rounded-full" /> : null}
      </div>
    )
  }

  return (
    <div data-slot="kpi-card" className={cn(kpiCardVariants({ size }), className)} {...props}>
      <div className="flex min-h-5 items-center gap-1.5">
        {icon ? <span className="flex text-muted-foreground [&_svg]:size-3.5">{icon}</span> : null}
        <span className={cn("truncate font-medium text-muted-foreground", s === "sm" ? "text-xs" : "text-[13px]")}>{label}</span>
        {info ? <InfoTip label={typeof label === "string" ? label : "this metric"}>{info}</InfoTip> : null}
      </div>

      <div className={cn("flex justify-between gap-3", s === "sm" ? "items-end" : "flex-col")}>
        <div className="min-w-0">
          <div className={cn("truncate font-semibold tabular-nums tracking-tight", valueSize[s])}>{fmt(value)}</div>
          {deltaText ? (
            <div className={cn("mt-1 flex flex-wrap items-center gap-x-1.5 gap-y-0.5", s === "sm" ? "text-[11px]" : "text-xs")}>
              <span
                className={cn(
                  "inline-flex items-center gap-0.5 rounded-full px-1.5 py-0.5 font-medium tabular-nums",
                  good === null ? "bg-muted text-muted-foreground" : good ? "bg-success/12 text-success" : "bg-destructive/10 text-destructive",
                )}
              >
                <DeltaIcon aria-hidden className="size-3" />
                <span className="sr-only">{dir === "up" ? "Up" : dir === "down" ? "Down" : "No change"}</span>
                {deltaText}
              </span>
              {comparisonLabel ? <span className="truncate text-muted-foreground">{comparisonLabel}</span> : null}
              {previous != null ? <span className="sr-only">, previous {fmt(previous)}</span> : null}
            </div>
          ) : null}
        </div>
        {trend && trend.length > 1 ? (
          <Sparkline
            data={trend}
            type="area"
            width={s === "sm" ? 72 : "100%"}
            height={sparkHeight[s]}
            color={good === false ? "var(--color-destructive)" : good ? "var(--color-success)" : "var(--color-chart-2)"}
            label={typeof label === "string" ? label : "Trend"}
            className={s === "sm" ? "mb-1" : "block"}
          />
        ) : null}
      </div>

      {pct != null && target != null ? (
        <div className="flex flex-col gap-1.5">
          <div
            role="progressbar"
            aria-label={\`\${typeof label === "string" ? label : "Value"} against target\`}
            aria-valuemin={0}
            aria-valuemax={100}
            aria-valuenow={Math.round(pct * 100)}
            className="h-1.5 w-full overflow-hidden rounded-full bg-muted"
          >
            <div className={cn("h-full rounded-full transition-[width] duration-500 ease-out-expo", pct >= 1 ? "bg-success" : "bg-chart-2")} style={{ width: \`\${pct * 100}%\` }} />
          </div>
          <div className="flex justify-between gap-2 text-[11px] tabular-nums text-muted-foreground">
            <span>{Math.round((value / target) * 100)}% of target</span>
            <span>{fmt(target)}</span>
          </div>
        </div>
      ) : null}
    </div>
  )
}
`;export{e as default};