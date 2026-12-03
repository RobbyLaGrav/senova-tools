var e=`// SPDX-License-Identifier: MIT
// Copyright (c) 2026 Senova Systems LLC and contributors
"use client"
import * as React from "react"
import { cn } from "@/lib/utils"

const UNITS: [Intl.RelativeTimeFormatUnit, number][] = [
  ["year", 31536000], ["month", 2592000], ["week", 604800], ["day", 86400], ["hour", 3600], ["minute", 60], ["second", 1],
]

export interface FormatRelativeOptions {
  locale?: string
  /** "auto" gives "yesterday" / "now"; "always" gives "1 day ago". Default "auto". */
  numeric?: Intl.RelativeTimeFormatNumeric
  style?: Intl.RelativeTimeFormatStyle
  /** Reference time. Default: now. */
  now?: number
}

/** Format a date relative to now with Intl.RelativeTimeFormat ("3 minutes ago", "in 2 days"). */
export function formatRelativeTime(date: Date | number | string, { locale, numeric = "auto", style = "long", now = Date.now() }: FormatRelativeOptions = {}) {
  const t = new Date(date).getTime()
  const diff = Math.round((t - now) / 1000)
  const abs = Math.abs(diff)
  const rtf = new Intl.RelativeTimeFormat(locale, { numeric, style })
  if (abs < 10) return rtf.format(0, "second")
  for (const [unit, secs] of UNITS) {
    if (abs >= secs || unit === "second") return rtf.format(Math.round(diff / secs), unit)
  }
  return rtf.format(diff, "second")
}

/** How long until the label could change, so updates are frequent for fresh times and rare for old ones. */
function nextTick(date: number, now: number) {
  const abs = Math.abs(now - date) / 1000
  if (abs < 60) return 1000
  if (abs < 3600) return 15000
  if (abs < 86400) return 5 * 60000
  return 60 * 60000
}

export interface RelativeTimeProps extends Omit<React.ComponentProps<"time">, "dateTime" | "children"> {
  locale?: string
  /** "auto" gives "yesterday" / "now"; "always" gives "1 day ago". Default "auto". */
  numeric?: Intl.RelativeTimeFormatNumeric
  /** Unit length: "long" (3 minutes ago), "short" (3 min. ago), "narrow" (3m ago). */
  format?: Intl.RelativeTimeFormatStyle
  date: Date | number | string
  /** Keep updating as time passes. Default true. */
  live?: boolean
  /** Options for the full date in the tooltip. */
  titleFormat?: Intl.DateTimeFormatOptions
}

/**
 * A live "3 minutes ago" timestamp in a semantic \`<time>\` element. The full date is in the title tooltip, and the
 * refresh rate adapts (every second for fresh times, hourly for old ones). Pass any Date, ISO string or epoch ms.
 */
export function RelativeTime({ date, locale, numeric, format = "long", live = true, titleFormat, className, ...props }: RelativeTimeProps) {
  const t = new Date(date).getTime()
  const [now, setNow] = React.useState(() => Date.now())

  React.useEffect(() => {
    if (!live) return
    let id: ReturnType<typeof setTimeout>
    const schedule = () => {
      id = setTimeout(() => { const n = Date.now(); setNow(n); schedule() }, nextTick(t, Date.now()))
    }
    setNow(Date.now())
    schedule()
    return () => clearTimeout(id)
  }, [t, live])

  if (Number.isNaN(t)) return null
  const label = formatRelativeTime(t, { locale, numeric, style: format, now })
  const full = new Intl.DateTimeFormat(locale, titleFormat ?? { dateStyle: "full", timeStyle: "short" }).format(t)
  return (
    <time data-slot="relative-time" dateTime={new Date(t).toISOString()} title={full} suppressHydrationWarning className={cn("tabular-nums", className)} {...props}>
      {label}
    </time>
  )
}
`;export{e as default};