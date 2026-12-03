var e=`// SPDX-License-Identifier: MIT
// Copyright (c) 2026 Senova Systems LLC and contributors
"use client"
import * as React from "react"
import { Button as AriaButton } from "react-aria-components"
import { useLocale } from "react-aria"
import { getLocalTimeZone, isSameDay, startOfWeek, today, type CalendarDate } from "@internationalized/date"
import { ChevronLeft, ChevronRight, MapPin } from "@/components/ui/icons"
import { cn } from "@/lib/utils"
import { eventToneClasses, toCalendarDate, fromCalendarDate, type CalendarEvent } from "@/components/ui/calendar-view"

export type { CalendarEvent } from "@/components/ui/calendar-view"

export interface WeekViewProps extends Omit<React.ComponentProps<"div">, "onChange"> {
  /** Timed events need \`end\`; \`allDay\` events go in the top row. */
  events: CalendarEvent[]
  /** Controlled week (any date in it). */
  week?: Date
  defaultWeek?: Date
  onWeekChange?: (weekStart: Date) => void
  onEventPress?: (event: CalendarEvent) => void
  /** First and last hour shown. Default 8–18. */
  startHour?: number
  endHour?: number
  /** Pixel height of one hour. Default 52. */
  hourHeight?: number
  /** Hide Saturday and Sunday. */
  hideWeekends?: boolean
  actions?: React.ReactNode
  /** Max height of the scrolling body. */
  maxHeight?: number | string
}

interface Placed {
  e: CalendarEvent
  lane: number
  lanes: number
}

/** Lay out overlapping events side by side within one day. */
function place(dayEvents: CalendarEvent[]): Placed[] {
  const sorted = [...dayEvents].sort((a, b) => a.start.getTime() - b.start.getTime() || (b.end?.getTime() ?? 0) - (a.end?.getTime() ?? 0))
  const out: Placed[] = []
  let cluster: Placed[] = []
  let clusterEnd = 0
  const laneEnds: number[] = []
  const flush = () => { const n = Math.max(1, ...cluster.map((p) => p.lane + 1)); cluster.forEach((p) => (p.lanes = n)); cluster = []; laneEnds.length = 0 }
  for (const e of sorted) {
    const s = e.start.getTime()
    const en = (e.end ?? new Date(s + 30 * 60000)).getTime()
    if (cluster.length && s >= clusterEnd) flush()
    let lane = laneEnds.findIndex((end) => end <= s)
    if (lane === -1) { lane = laneEnds.length; laneEnds.push(en) } else laneEnds[lane] = en
    const p = { e, lane, lanes: 1 }
    cluster.push(p)
    out.push(p)
    clusterEnd = Math.max(clusterEnd, en)
  }
  flush()
  return out
}

/**
 * Weekly schedule: hour rows, positioned event blocks (overlaps side by side), all-day row and a live current-time line.
 * Navigation follows the user's locale week start. Use CalendarView for a month overview.
 */
export function WeekView({ events, week, defaultWeek, onWeekChange, onEventPress, startHour = 8, endHour = 18, hourHeight = 52, hideWeekends, actions, maxHeight = 460, className, ...props }: WeekViewProps) {
  const { locale } = useLocale()
  const [todayDate] = React.useState(() => today(getLocalTimeZone()))
  const [inner, setInner] = React.useState<CalendarDate>(() => startOfWeek(defaultWeek ? toCalendarDate(defaultWeek) : todayDate, locale))
  const start = week ? startOfWeek(toCalendarDate(week), locale) : inner
  const go = (d: CalendarDate) => { setInner(d); onWeekChange?.(fromCalendarDate(d)) }
  const [now, setNow] = React.useState<Date | null>(null)
  React.useEffect(() => {
    setNow(new Date())
    const t = window.setInterval(() => setNow(new Date()), 60_000)
    return () => window.clearInterval(t)
  }, [])

  const allDays = Array.from({ length: 7 }, (_, i) => start.add({ days: i }))
  const days = hideWeekends ? allDays.filter((d) => { const wd = fromCalendarDate(d).getDay(); return wd !== 0 && wd !== 6 }) : allDays
  const hours = Array.from({ length: endHour - startHour }, (_, i) => startHour + i)
  const fmtDay = new Intl.DateTimeFormat(locale, { weekday: "short" })
  const fmtHour = new Intl.DateTimeFormat(locale, { hour: "numeric" })
  const fmtTime = new Intl.DateTimeFormat(locale, { hour: "numeric", minute: "2-digit" })
  const fmtRange = new Intl.DateTimeFormat(locale, { month: "short", day: "numeric" })
  const title = \`\${fmtRange.format(fromCalendarDate(allDays[0]))} – \${fmtRange.format(fromCalendarDate(allDays[6]))}, \${allDays[6].year}\`
  const total = (endHour - startHour) * hourHeight
  const minutesFromStart = (d: Date) => (d.getHours() - startHour) * 60 + d.getMinutes()
  const cols = \`3.5rem repeat(\${days.length}, minmax(0, 1fr))\`

  const scroller = React.useRef<HTMLDivElement>(null)
  const [sbw, setSbw] = React.useState(0)
  React.useEffect(() => {
    const el = scroller.current
    if (!el) return
    const measure = () => setSbw(el.offsetWidth - el.clientWidth)
    measure()
    const ro = new ResizeObserver(measure)
    ro.observe(el)
    return () => ro.disconnect()
  }, [])
  React.useEffect(() => {
    // Scroll so the current time (or the first event) is in view on mount.
    const el = scroller.current
    if (!el) return
    const n = new Date()
    const inRange = n.getHours() >= startHour && n.getHours() < endHour
    const y = inRange ? ((n.getHours() - startHour - 1.5) * 60 + n.getMinutes()) / 60 * hourHeight : 0
    el.scrollTop = Math.max(0, Math.min(y, total))
  }, [startHour, endHour, hourHeight, total])

  const navBtn = "flex size-8 items-center justify-center rounded-md text-muted-foreground outline-none transition-colors data-[hovered]:bg-accent data-[hovered]:text-foreground data-[focus-visible]:ring-2 data-[focus-visible]:ring-ring"
  const allDayEvents = events.filter((e) => e.allDay)

  return (
    <div data-slot="week-view" className={cn("flex flex-col overflow-hidden rounded-xl border bg-card text-card-foreground shadow-xs", className)} {...props}>
      <div className="flex items-center justify-between gap-3 border-b px-4 py-3">
        <h2 className="text-base font-semibold tracking-tight" aria-live="polite">{title}</h2>
        <div className="flex items-center gap-2">
          {actions}
          <div className="flex items-center rounded-lg border p-0.5 shadow-xs">
            <AriaButton aria-label="Previous week" className={navBtn} onPress={() => go(start.subtract({ weeks: 1 }))}><ChevronLeft className="size-4" /></AriaButton>
            <AriaButton className="h-8 rounded-md px-2.5 text-sm font-medium outline-none data-[hovered]:bg-accent data-[focus-visible]:ring-2 data-[focus-visible]:ring-ring" onPress={() => go(startOfWeek(todayDate, locale))}>Today</AriaButton>
            <AriaButton aria-label="Next week" className={navBtn} onPress={() => go(start.add({ weeks: 1 }))}><ChevronRight className="size-4" /></AriaButton>
          </div>
        </div>
      </div>

      <div className="grid border-b" style={{ gridTemplateColumns: cols, paddingRight: sbw }}>
        <div />
        {days.map((d) => {
          const isToday = isSameDay(d, todayDate)
          return (
            <div key={d.toString()} className="flex flex-col items-center gap-0.5 border-l py-2">
              <span className={cn("text-[11px] font-medium uppercase tracking-wider", isToday ? "text-primary" : "text-muted-foreground")}>{fmtDay.format(fromCalendarDate(d))}</span>
              <span className={cn("flex size-7 items-center justify-center rounded-full text-sm font-semibold tabular-nums", isToday && "bg-primary text-primary-foreground")}>{d.day}</span>
            </div>
          )
        })}
        {allDayEvents.length ? (
          <>
            <div className="flex items-center justify-end border-t pr-2 text-[10px] text-muted-foreground">all-day</div>
            {days.map((d) => (
              <div key={d.toString()} className="flex min-h-8 flex-col gap-0.5 border-l border-t p-0.5">
                {allDayEvents.filter((e) => isSameDay(toCalendarDate(e.start), d)).map((e) => (
                  <AriaButton key={e.id} onPress={() => onEventPress?.(e)} className={cn("truncate rounded px-1.5 py-0.5 text-left text-[11px] font-medium outline-none data-[focus-visible]:ring-2 data-[focus-visible]:ring-ring", eventToneClasses[e.tone ?? "primary"].soft)}>
                    {e.title}
                  </AriaButton>
                ))}
              </div>
            ))}
          </>
        ) : null}
      </div>

      <div ref={scroller} className="relative overflow-y-auto [scrollbar-width:thin]" style={{ maxHeight }}>
        <div className="relative grid" style={{ gridTemplateColumns: cols, height: total }}>
          <div className="relative">
            {hours.map((h, i) => (
              <span key={h} className="absolute right-2 -translate-y-1/2 text-[10px] tabular-nums text-muted-foreground" style={{ top: i * hourHeight }}>
                {i === 0 ? "" : fmtHour.format(new Date(2026, 0, 1, h))}
              </span>
            ))}
          </div>
          {days.map((d) => {
            const isToday = isSameDay(d, todayDate)
            const dayEvents = events.filter((e) => !e.allDay && isSameDay(toCalendarDate(e.start), d))
            return (
              <div key={d.toString()} className={cn("relative border-l", isToday && "bg-primary/[0.025]")} aria-label={fmtRange.format(fromCalendarDate(d))} role="group">
                {hours.map((h, i) => (
                  <div key={h} aria-hidden className="absolute inset-x-0 border-t border-border/70" style={{ top: i * hourHeight }}>
                    <div className="border-t border-dashed border-border/40" style={{ marginTop: hourHeight / 2 }} />
                  </div>
                ))}
                {place(dayEvents).map(({ e, lane, lanes }) => {
                  const top = Math.max(0, (minutesFromStart(e.start) / 60) * hourHeight)
                  const endD = e.end ?? new Date(e.start.getTime() + 30 * 60000)
                  const height = Math.max(20, ((endD.getTime() - e.start.getTime()) / 3600000) * hourHeight - 2)
                  const t = eventToneClasses[e.tone ?? "primary"]
                  const short = height < 40
                  return (
                    <AriaButton
                      key={e.id}
                      onPress={() => onEventPress?.(e)}
                      aria-label={\`\${e.title}, \${fmtTime.format(e.start)} to \${fmtTime.format(endD)}\${e.location ? \`, \${e.location}\` : ""}\`}
                      className={cn(
                        "absolute flex flex-col overflow-hidden rounded-md border-l-[3px] px-1.5 py-1 text-left text-[11px] leading-tight shadow-xs outline-none transition-[filter,box-shadow]",
                        "data-[hovered]:shadow-md data-[hovered]:brightness-[0.97] data-[focus-visible]:z-10 data-[focus-visible]:ring-2 data-[focus-visible]:ring-ring",
                        t.soft,
                        t.border,
                      )}
                      style={{ top: top + 1, height, left: \`calc(\${(lane / lanes) * 100}% + 2px)\`, width: \`calc(\${100 / lanes}% - 4px)\` }}
                    >
                      <span className={cn("truncate font-semibold", short && "inline")}>{e.title}{short ? <span className="font-normal opacity-80"> · {fmtTime.format(e.start)}</span> : null}</span>
                      {!short ? <span className="truncate tabular-nums opacity-80">{fmtTime.format(e.start)} – {fmtTime.format(endD)}</span> : null}
                      {!short && height > 64 && e.location ? <span className="mt-0.5 flex items-center gap-1 truncate opacity-70"><MapPin className="size-2.5 shrink-0" />{e.location}</span> : null}
                    </AriaButton>
                  )
                })}
                {isToday && now && now.getHours() >= startHour && now.getHours() < endHour ? (
                  <div aria-hidden className="pointer-events-none absolute inset-x-0 z-[5] h-0 border-t-2 border-destructive" style={{ top: (minutesFromStart(now) / 60) * hourHeight }}>
                    <span className="absolute -left-1 -top-[5px] size-2 rounded-full bg-destructive" />
                  </div>
                ) : null}
              </div>
            )
          })}
        </div>
      </div>
    </div>
  )
}
`;export{e as default};