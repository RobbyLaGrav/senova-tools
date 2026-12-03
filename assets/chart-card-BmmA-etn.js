var e=`// SPDX-License-Identifier: MIT
// Copyright (c) 2026 Senova Systems LLC and contributors
"use client"
import * as React from "react"
import { Select as AriaSelect, SelectValue, Button as AriaButton, type Key } from "react-aria-components"
import { ArrowDownRight, ArrowRight, ArrowUpRight, ChevronDown } from "@/components/ui/icons"
import { cn } from "@/lib/utils"
import { PopoverSurface } from "@/components/ui/popover"
import { ListBox, ListBoxItem } from "@/components/ui/list-box"

export interface ChartCardPeriod {
  id: string
  label: string
}

export interface ChartCardProps extends Omit<React.ComponentProps<"section">, "title"> {
  title: React.ReactNode
  description?: React.ReactNode
  /** Headline value, already formatted ("$48,210"). */
  value?: React.ReactNode
  /** Change vs the previous period: a number is shown as a signed percent; a string is shown as is. */
  delta?: number | string
  /** Direction for colouring. "auto" uses the sign of a numeric delta. */
  deltaType?: "auto" | "increase" | "decrease" | "neutral"
  /** Set when down is good (latency, churn, cost). */
  invertDelta?: boolean
  /** Text after the delta, e.g. "vs last month". */
  deltaLabel?: React.ReactNode
  /** Options for the period picker in the header. Omit to hide it. */
  periods?: ChartCardPeriod[]
  period?: string
  defaultPeriod?: string
  onPeriodChange?: (period: string) => void
  /** Extra header controls (menu, link). */
  action?: React.ReactNode
  footer?: React.ReactNode
  /** The chart. */
  children?: React.ReactNode
  contentClassName?: string
}

/** Signed, coloured change indicator ("+12.4%") used by ChartCard and KPI tiles. */
export function DeltaBadge({ delta, deltaType = "auto", invert, className }: { delta: number | string; deltaType?: ChartCardProps["deltaType"]; invert?: boolean; className?: string }) {
  const dir = deltaType === "auto" ? (typeof delta === "number" ? (delta > 0 ? "increase" : delta < 0 ? "decrease" : "neutral") : "neutral") : deltaType
  const good = dir === "neutral" ? null : (dir === "increase") !== Boolean(invert)
  const Icon = dir === "increase" ? ArrowUpRight : dir === "decrease" ? ArrowDownRight : ArrowRight
  const text = typeof delta === "number" ? \`\${delta > 0 ? "+" : delta < 0 ? "−" : ""}\${Math.abs(delta).toFixed(1)}%\` : delta
  return (
    <span
      className={cn(
        "inline-flex items-center gap-0.5 rounded-md px-1.5 py-0.5 text-xs font-medium tabular-nums",
        good == null ? "bg-muted text-muted-foreground" : good ? "bg-success/12 text-success" : "bg-destructive/10 text-destructive",
        className,
      )}
    >
      <Icon aria-hidden className="size-3.5" />
      <span>
        <span className="sr-only">{dir === "increase" ? "Up " : dir === "decrease" ? "Down " : "Unchanged "}</span>
        {text}
      </span>
    </span>
  )
}

function PeriodSelect({ periods, value, defaultValue, onChange }: { periods: ChartCardPeriod[]; value?: string; defaultValue?: string; onChange?: (k: string) => void }) {
  const props: { selectedKey?: Key; defaultSelectedKey?: Key } = value !== undefined ? { selectedKey: value } : { defaultSelectedKey: defaultValue ?? periods[0]?.id }
  return (
    <AriaSelect aria-label="Period" {...props} onSelectionChange={(k) => k != null && onChange?.(String(k))} className="group">
      <AriaButton
        className={cn(
          "inline-flex h-8 items-center gap-1.5 rounded-lg border border-input bg-background px-2.5 text-xs font-medium text-foreground shadow-xs outline-none transition-[border-color,box-shadow]",
          "data-[hovered]:border-foreground/25 data-[focus-visible]:border-ring data-[focus-visible]:ring-[3px] data-[focus-visible]:ring-ring/40",
        )}
      >
        <SelectValue className="truncate" />
        <ChevronDown aria-hidden className="size-3.5 text-muted-foreground transition-transform group-data-[open]:rotate-180" />
      </AriaButton>
      <PopoverSurface placement="bottom end" className="min-w-36">
        <ListBox items={periods}>{(p) => <ListBoxItem id={p.id}>{p.label}</ListBoxItem>}</ListBox>
      </PopoverSurface>
    </AriaSelect>
  )
}

/**
 * The standard dashboard tile: title, headline value, delta vs previous period, an optional period picker and a chart slot.
 * Put any chart (AreaChart, BarChart, Sparkline...) in children; keep the chart's own legend off when the title says it all.
 */
export function ChartCard({
  title,
  description,
  value,
  delta,
  deltaType = "auto",
  invertDelta,
  deltaLabel,
  periods,
  period,
  defaultPeriod,
  onPeriodChange,
  action,
  footer,
  children,
  className,
  contentClassName,
  ...props
}: ChartCardProps) {
  const headingId = React.useId()
  return (
    <section
      aria-labelledby={headingId}
      {...props}
      className={cn("flex min-w-0 flex-col rounded-xl border bg-card text-card-foreground shadow-xs", className)}
    >
      <div className="flex items-start justify-between gap-4 px-5 pt-5">
        <div className="min-w-0">
          <h3 id={headingId} className="truncate text-sm font-medium text-muted-foreground">
            {title}
          </h3>
          {value != null ? <div className="mt-1.5 text-2xl font-semibold tracking-tight tabular-nums text-foreground">{value}</div> : null}
          {delta != null || deltaLabel ? (
            <div className="mt-1.5 flex flex-wrap items-center gap-1.5 text-xs text-muted-foreground">
              {delta != null ? <DeltaBadge delta={delta} deltaType={deltaType} invert={invertDelta} /> : null}
              {deltaLabel ? <span>{deltaLabel}</span> : null}
            </div>
          ) : null}
          {description ? <p className="mt-1 text-sm text-muted-foreground">{description}</p> : null}
        </div>
        {periods?.length || action ? (
          <div className="flex shrink-0 items-center gap-2">
            {periods?.length ? <PeriodSelect periods={periods} value={period} defaultValue={defaultPeriod} onChange={onPeriodChange} /> : null}
            {action}
          </div>
        ) : null}
      </div>
      <div className={cn("flex-1 px-5 pb-5 pt-4", contentClassName)}>{children}</div>
      {footer ? <div className="flex items-center gap-2 border-t px-5 py-3 text-xs text-muted-foreground">{footer}</div> : null}
    </section>
  )
}
`;export{e as default};