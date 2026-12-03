var e=`// SPDX-License-Identifier: MIT
// Copyright (c) 2026 Senova Systems LLC and contributors
import * as React from "react"
import { ArrowDownRight, ArrowUpRight, Minus } from "@/components/ui/icons"
import { cn } from "@/lib/utils"

export type NumberFormatPreset = "decimal" | "compact" | "currency" | "percent" | "unit" | "bytes"

export interface FormatNumberOptions extends Intl.NumberFormatOptions {
  format?: NumberFormatPreset
  locale?: string
}

const BYTE_UNITS = ["byte", "kilobyte", "megabyte", "gigabyte", "terabyte", "petabyte"] as const

/** Format a number with a preset ("compact", "currency", "percent", "unit", "bytes") on top of Intl.NumberFormat. */
export function formatNumber(value: number, { format = "decimal", locale, ...opts }: FormatNumberOptions = {}) {
  if (!Number.isFinite(value)) return "—"
  switch (format) {
    case "compact":
      return new Intl.NumberFormat(locale, { notation: "compact", maximumFractionDigits: 1, ...opts }).format(value)
    case "currency":
      return new Intl.NumberFormat(locale, { style: "currency", currency: "USD", ...opts }).format(value)
    case "percent":
      return new Intl.NumberFormat(locale, { style: "percent", maximumFractionDigits: 1, ...opts }).format(value)
    case "unit":
      return new Intl.NumberFormat(locale, { style: "unit", unit: "kilometer", maximumFractionDigits: 1, ...opts }).format(value)
    case "bytes": {
      let i = 0
      let v = Math.abs(value)
      while (v >= 1000 && i < BYTE_UNITS.length - 1) { v /= 1000; i++ }
      return new Intl.NumberFormat(locale, { style: "unit", unit: BYTE_UNITS[i], unitDisplay: "short", maximumFractionDigits: v < 10 && i > 0 ? 1 : 0, ...opts }).format(Math.sign(value) * v)
    }
    default:
      return new Intl.NumberFormat(locale, { maximumFractionDigits: 2, ...opts }).format(value)
  }
}

export interface FormattedNumberProps extends Omit<React.ComponentProps<"data">, "value" | "children">, Omit<FormatNumberOptions, "style"> {
  value: number
  /**
   * Colour by sign and show a trend arrow (a "delta"). Implies \`signDisplay: "exceptZero"\`.
   * Use \`invert\` when lower is better (latency, churn).
   */
  delta?: boolean
  invert?: boolean
  /** Hide the trend arrow in delta mode. */
  hideIcon?: boolean
  /** Intl \`style\` override (named \`numberStyle\` to avoid clashing with the CSS prop). */
  numberStyle?: Intl.NumberFormatOptions["style"]
}

/**
 * Locale-aware number with presets for compact (12.4K), currency, percent, units and bytes, plus signed delta colouring.
 * Renders a \`<data>\` element with the raw value and tabular figures so columns align.
 */
export function FormattedNumber({
  value, format, locale, delta, invert, hideIcon, numberStyle, className,
  currency, currencyDisplay, unit, unitDisplay, notation, compactDisplay, signDisplay, minimumFractionDigits, maximumFractionDigits,
  minimumIntegerDigits, useGrouping, roundingMode,
  ...props
}: FormattedNumberProps) {
  const opts: FormatNumberOptions = {
    format, locale, currency, currencyDisplay, unit, unitDisplay, notation, compactDisplay, minimumFractionDigits, maximumFractionDigits, minimumIntegerDigits, useGrouping, roundingMode,
    signDisplay: signDisplay ?? (delta ? "exceptZero" : undefined),
  }
  if (numberStyle) opts.style = numberStyle
  for (const k of Object.keys(opts) as (keyof FormatNumberOptions)[]) if (opts[k] === undefined) delete opts[k]
  const text = formatNumber(value, opts)
  if (!delta) {
    return <data data-slot="number" value={value} className={cn("tabular-nums", className)} {...props}>{text}</data>
  }
  const good = invert ? value < 0 : value > 0
  const Icon = value === 0 ? Minus : value > 0 ? ArrowUpRight : ArrowDownRight
  return (
    <data
      data-slot="number"
      data-trend={value === 0 ? "flat" : good ? "positive" : "negative"}
      value={value}
      className={cn(
        "inline-flex items-center gap-0.5 font-medium tabular-nums",
        value === 0 ? "text-muted-foreground" : good ? "text-success" : "text-destructive",
        className,
      )}
      {...props}
    >
      {hideIcon ? null : <Icon aria-hidden className="size-[1.05em] shrink-0" strokeWidth={2.25} />}
      {text}
    </data>
  )
}
`;export{e as default};