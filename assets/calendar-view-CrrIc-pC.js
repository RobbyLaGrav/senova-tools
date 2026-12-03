var e=`// SPDX-License-Identifier: MIT
// Copyright (c) 2026 Senova Systems LLC and contributors
"use client"
import * as React from "react"
import { Button as AriaButton, DialogTrigger, type Key } from "react-aria-components"
import { useLocale } from "react-aria"
import { CalendarDate, getLocalTimeZone, getWeeksInMonth, isSameDay, startOfMonth, startOfWeek, today } from "@internationalized/date"
import { ChevronLeft, ChevronRight } from "@/components/ui/icons"
import { cn } from "@/lib/utils"
import { Popover } from "@/components/ui/popover"

export type EventTone = "primary" | "info" | "success" | "warning" | "destructive" | "violet" | "neutral"

/** An event for CalendarView and WeekView. */
export interface CalendarEvent {
  id: Key
  title: string
  start: Date
  /** Required for WeekView blocks; optional for month chips. */
  end?: Date
  allDay?: boolean
  tone?: EventTone
  /** Secondary text (location, attendee). */
  location?: string
}

/** Soft surface + text classes per tone (chips, blocks). */
export const eventToneClasses: Record<EventTone, { soft: string; dot: string; border: string }> = {
  primary: { soft: "bg-primary/12 text-primary", dot: "bg-primary", border: "border-primary" },
  info: { soft: "bg-info/12 text-info", dot: "bg-info", border: "border-info" },
  success: { soft: "bg-success/12 text-success", dot: "bg-success", border: "border-success" },
  warning: { soft: "bg-warning/20 text-warning-foreground dark:text-warning", dot: "bg-warning", border: "border-warning" },
  destructive: { soft: "bg-destructive/10 text-destructive", dot: "bg-destructive", border: "border-destructive" },
  violet: { soft: "bg-chart-5/12 text-chart-5", dot: "bg-chart-5", border: "border-chart-5" },
  neutral: { soft: "bg-muted text-foreground", dot: "bg-muted-foreground", border: "border-muted-foreground" },
}

/** Convert a JS Date to a CalendarDate (local time). */
export const toCalendarDate = (d: Date) => new CalendarDate(d.getFullYear(), d.getMonth() + 1, d.getDate())
/** Convert a CalendarDate to a local JS Date at midnight. */
export const fromCalendarDate = (d: CalendarDate) => new Date(d.year, d.month - 1, d.day)

export interface CalendarViewProps extends Omit<React.ComponentProps<"div">, "onChange"> {
  events: CalendarEvent[]
  /** Controlled month (any date inside it). */
  month?: Date
  defaultMonth?: Date
  onMonthChange?: (month: Date) => void
  onEventPress?: (event: CalendarEvent) => void
  onDayPress?: (date: Date) => void
  /** Chips per day before "+N more". Default 3. */
  maxEventsPerDay?: number
  /** Extra controls on the right of the header (view switcher, New event). */
  actions?: React.ReactNode
}

/**
 * Month event calendar: day grid with event chips, "+N more" popover, today highlight and prev/next/today navigation.
 * Week start and names follow the user's locale. Pair with WeekView for a schedule.
 */
export function CalendarView({ events, month: monthProp, defaultMonth, onMonthChange, onEventPress, onDayPress, maxEventsPerDay = 3, actions, className, ...props }: CalendarViewProps) {
  const { locale } = useLocale()
  const [todayDate] = React.useState(() => today(getLocalTimeZone()))
  const [inner, setInner] = React.useState(() => startOfMonth(defaultMonth ? toCalendarDate(defaultMonth) : todayDate))
  const month = monthProp ? startOfMonth(toCalendarDate(monthProp)) : inner
  const go = (m: CalendarDate) => { setInner(m); onMonthChange?.(fromCalendarDate(m)) }

  const first = startOfWeek(month, locale)
  const weeks = getWeeksInMonth(month, locale)
  const days = Array.from({ length: weeks * 7 }, (_, i) => first.add({ days: i }))
  const weekday = new Intl.DateTimeFormat(locale, { weekday: "short" })
  const title = new Intl.DateTimeFormat(locale, { month: "long", year: "numeric" }).format(fromCalendarDate(month))
  const time = new Intl.DateTimeFormat(locale, { hour: "numeric", minute: "2-digit" })
  const full = new Intl.DateTimeFormat(locale, { weekday: "long", month: "long", day: "numeric" })

  const byDay = React.useMemo(() => {
    const map = new Map<string, CalendarEvent[]>()
    for (const e of [...events].sort((a, b) => Number(!!b.allDay) - Number(!!a.allDay) || a.start.getTime() - b.start.getTime())) {
      const k = toCalendarDate(e.start).toString()
      map.set(k, [...(map.get(k) ?? []), e])
    }
    return map
  }, [events])

  const chip = (e: CalendarEvent, full = false) => {
    // \`full\` chips (the "+ more" popover, outside the grid's container) always show time and title.
    const wide = full ? "inline" : "hidden @lg/cal:inline"
    const t = eventToneClasses[e.tone ?? "primary"]
    return (
      <AriaButton
        key={e.id}
        onPress={() => onEventPress?.(e)}
        aria-label={\`\${e.title}, \${e.allDay ? "all day" : time.format(e.start)}\`}
        className={cn(
          "flex w-full min-w-0 flex-wrap items-center gap-x-1.5 rounded-md px-1.5 py-0.5 text-left text-xs outline-none transition-colors data-[focus-visible]:ring-2 data-[focus-visible]:ring-ring",
          e.allDay ? cn(t.soft, "font-medium data-[hovered]:brightness-95") : "text-foreground data-[hovered]:bg-muted",
        )}
      >
        {!e.allDay ? <span aria-hidden className={cn("size-1.5 shrink-0 rounded-full", t.dot)} /> : null}
        {!e.allDay ? <span className={cn("shrink-0 tabular-nums text-muted-foreground", wide)}>{time.format(e.start).replace(/:00(?=\\s|$)/, "")}</span> : null}
        {/* Narrow grids show a dot (timed) or a colour bar (all day); the title and time are in the aria-label and the "+ more" popover. */}
        {e.allDay && !full ? <span aria-hidden className="h-2.5 @lg/cal:hidden" /> : null}
        <span className={cn("min-w-0 break-words", wide)}>{e.title}</span>
      </AriaButton>
    )
  }

  const navBtn = "flex size-8 items-center justify-center rounded-md text-muted-foreground outline-none transition-colors data-[hovered]:bg-accent data-[hovered]:text-foreground data-[focus-visible]:ring-2 data-[focus-visible]:ring-ring"

  return (
    <div data-slot="calendar-view" className={cn("@container/cal flex flex-col overflow-hidden rounded-xl border bg-card text-card-foreground shadow-xs", className)} {...props}>
      <div className="flex flex-wrap items-center justify-between gap-3 border-b px-4 py-3">
        <h2 className="text-base font-semibold tracking-tight" aria-live="polite">{title}</h2>
        <div className="flex flex-wrap items-center gap-2">
          {actions}
          <div className="flex items-center rounded-lg border p-0.5 shadow-xs">
            <AriaButton aria-label="Previous month" className={navBtn} onPress={() => go(month.subtract({ months: 1 }))}><ChevronLeft className="size-4" /></AriaButton>
            <AriaButton className="h-8 rounded-md px-2.5 text-sm font-medium outline-none data-[hovered]:bg-accent data-[focus-visible]:ring-2 data-[focus-visible]:ring-ring" onPress={() => go(startOfMonth(todayDate))}>Today</AriaButton>
            <AriaButton aria-label="Next month" className={navBtn} onPress={() => go(month.add({ months: 1 }))}><ChevronRight className="size-4" /></AriaButton>
          </div>
        </div>
      </div>
      <table className="w-full table-fixed border-collapse">
        <thead>
          <tr>
            {days.slice(0, 7).map((d) => (
              <th key={d.toString()} scope="col" className="border-b py-2 text-xs font-medium text-muted-foreground">
                {weekday.format(fromCalendarDate(d))}
              </th>
            ))}
          </tr>
        </thead>
        <tbody>
          {Array.from({ length: weeks }, (_, w) => (
            <tr key={w}>
              {days.slice(w * 7, w * 7 + 7).map((d, i) => {
                const list = byDay.get(d.toString()) ?? []
                const inMonth = d.month === month.month
                const isToday = isSameDay(d, todayDate)
                const shown = list.length > maxEventsPerDay ? list.slice(0, maxEventsPerDay - 1) : list
                const rest = list.length - shown.length
                return (
                  <td
                    key={d.toString()}
                    className={cn("h-20 border-b border-r p-1 align-top last:border-r-0 @lg/cal:h-28", !inMonth && "bg-muted/35", w === weeks - 1 && "border-b-0", i === 6 && "border-r-0")}
                  >
                    <div className="flex h-full flex-col gap-0.5">
                      <div className="flex justify-end px-0.5">
                        <AriaButton
                          aria-label={full.format(fromCalendarDate(d))}
                          onPress={() => onDayPress?.(fromCalendarDate(d))}
                          className={cn(
                            "flex size-6 items-center justify-center rounded-full text-xs tabular-nums outline-none transition-colors data-[focus-visible]:ring-2 data-[focus-visible]:ring-ring",
                            isToday ? "bg-primary font-semibold text-primary-foreground" : inMonth ? "text-foreground data-[hovered]:bg-accent" : "text-muted-foreground/60 data-[hovered]:bg-accent",
                          )}
                        >
                          {d.day}
                        </AriaButton>
                      </div>
                      {shown.map((e) => chip(e))}
                      {rest > 0 ? (
                        <DialogTrigger>
                          <AriaButton className="w-full rounded-md px-1.5 py-0.5 text-left text-xs font-medium text-muted-foreground outline-none data-[hovered]:bg-muted data-[hovered]:text-foreground data-[focus-visible]:ring-2 data-[focus-visible]:ring-ring">
                            +{rest}<span className="hidden @lg/cal:inline"> more</span>
                          </AriaButton>
                          <Popover aria-label={full.format(fromCalendarDate(d))} placement="bottom" className="w-60 p-2">
                            <p className="px-1.5 pb-1.5 pt-0.5 text-xs font-medium text-muted-foreground">{full.format(fromCalendarDate(d))}</p>
                            <div className="flex flex-col gap-0.5">{list.map((e) => chip(e, true))}</div>
                          </Popover>
                        </DialogTrigger>
                      ) : null}
                    </div>
                  </td>
                )
              })}
            </tr>
          ))}
        </tbody>
      </table>
    </div>
  )
}
`;export{e as default};