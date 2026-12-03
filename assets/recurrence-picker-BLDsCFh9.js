var e=`// SPDX-License-Identifier: MIT
// Copyright (c) 2026 Senova Systems LLC and contributors
"use client"
import * as React from "react"
import { CalendarDate, getDayOfWeek, getLocalTimeZone, today, endOfMonth } from "@internationalized/date"
import { ToggleButton, ToggleButtonGroup } from "react-aria-components"
import { Repeat } from "@/components/ui/icons"
import { cn } from "@/lib/utils"
import { DatePicker } from "@/components/ui/date-picker"
import { NumberField } from "@/components/ui/number-field"
import { Radio, RadioGroup } from "@/components/ui/radio-group"
import { Select, SelectItem } from "@/components/ui/select"

export type Weekday = "MO" | "TU" | "WE" | "TH" | "FR" | "SA" | "SU"
export type RecurrenceFrequency = "daily" | "weekly" | "monthly" | "yearly"

/** A repeating schedule. Maps one to one onto an iCalendar RRULE. */
export interface RecurrenceRule {
  freq: RecurrenceFrequency
  /** Every N units. */
  interval: number
  /** Weekly: the days it repeats on. Empty means the start date's weekday. */
  byDay: Weekday[]
  /** Monthly: "day" = on day \`monthDay\`; "weekday" = on the \`setPos\`-th \`setPosDay\` (e.g. the 2nd Tuesday). */
  monthlyMode: "day" | "weekday"
  monthDay: number
  /** 1–4, or -1 for the last. */
  setPos: 1 | 2 | 3 | 4 | -1
  setPosDay: Weekday
  ends: "never" | "on" | "after"
  until?: CalendarDate
  count: number
}

export const WEEKDAYS: Weekday[] = ["MO", "TU", "WE", "TH", "FR", "SA", "SU"]
const DAY_NAMES: Record<Weekday, string> = { MO: "Monday", TU: "Tuesday", WE: "Wednesday", TH: "Thursday", FR: "Friday", SA: "Saturday", SU: "Sunday" }
const UNIT: Record<RecurrenceFrequency, [string, string]> = { daily: ["day", "days"], weekly: ["week", "weeks"], monthly: ["month", "months"], yearly: ["year", "years"] }
const POS_NAMES: Record<string, string> = { "1": "first", "2": "second", "3": "third", "4": "fourth", "-1": "last" }

/** Weekday code for a date (Monday-first, independent of locale). */
export function weekdayOf(d: CalendarDate): Weekday {
  // getDayOfWeek with en-US: 0 = Sunday.
  return (["SU", "MO", "TU", "WE", "TH", "FR", "SA"] as Weekday[])[getDayOfWeek(d, "en-US")]!
}

function ordinal(n: number) {
  const s = ["th", "st", "nd", "rd"]
  const v = n % 100
  return n + (s[(v - 20) % 10] ?? s[v] ?? s[0])
}

function listJoin(items: string[]) {
  if (items.length <= 1) return items.join("")
  return \`\${items.slice(0, -1).join(", ")} and \${items[items.length - 1]}\`
}

const dateFmt = (d: CalendarDate, opts: Intl.DateTimeFormatOptions = { month: "long", day: "numeric", year: "numeric" }) =>
  new Intl.DateTimeFormat("en-US", { ...opts, timeZone: "UTC" }).format(new Date(Date.UTC(d.year, d.month - 1, d.day)))

/** Default rule: weekly on the start date's weekday, never ending. */
export function defaultRecurrence(start: CalendarDate): RecurrenceRule {
  const wd = weekdayOf(start)
  return { freq: "weekly", interval: 1, byDay: [wd], monthlyMode: "day", monthDay: start.day, setPos: (Math.min(4, Math.ceil(start.day / 7)) as 1 | 2 | 3 | 4), setPosDay: wd, ends: "never", count: 10 }
}

/** A plain-English summary, e.g. "Every 2 weeks on Monday and Thursday, until March 31, 2027". */
export function describeRecurrence(rule: RecurrenceRule, start: CalendarDate): string {
  const [one, many] = UNIT[rule.freq]
  let s = rule.interval === 1 ? \`Every \${one}\` : \`Every \${rule.interval} \${many}\`
  if (rule.freq === "daily" && rule.interval === 1) s = "Every day"
  if (rule.freq === "weekly") {
    const days = rule.byDay.length ? WEEKDAYS.filter((d) => rule.byDay.includes(d)) : [weekdayOf(start)]
    const isWeekdays = days.length === 5 && !days.includes("SA") && !days.includes("SU")
    if (isWeekdays && rule.interval === 1) s = "Every weekday"
    else if (days.length === 7) s += " on every day"
    else s += \` on \${isWeekdays ? "weekdays" : listJoin(days.map((d) => DAY_NAMES[d]))}\`
  } else if (rule.freq === "monthly") {
    s += rule.monthlyMode === "day" ? \` on the \${ordinal(rule.monthDay)}\` : \` on the \${POS_NAMES[String(rule.setPos)]} \${DAY_NAMES[rule.setPosDay]}\`
  } else if (rule.freq === "yearly") {
    s += \` on \${dateFmt(start, { month: "long", day: "numeric" })}\`
  }
  if (rule.ends === "on" && rule.until) s += \`, until \${dateFmt(rule.until)}\`
  if (rule.ends === "after") s += rule.count === 1 ? ", once" : \`, \${rule.count} times\`
  return s
}

/** iCalendar RRULE string, e.g. "FREQ=MONTHLY;INTERVAL=2;BYDAY=2TU;COUNT=6". */
export function recurrenceToRRule(rule: RecurrenceRule, start: CalendarDate): string {
  const parts = [\`FREQ=\${rule.freq.toUpperCase()}\`]
  if (rule.interval > 1) parts.push(\`INTERVAL=\${rule.interval}\`)
  if (rule.freq === "weekly") parts.push(\`BYDAY=\${(rule.byDay.length ? WEEKDAYS.filter((d) => rule.byDay.includes(d)) : [weekdayOf(start)]).join(",")}\`)
  if (rule.freq === "monthly") parts.push(rule.monthlyMode === "day" ? \`BYMONTHDAY=\${rule.monthDay}\` : \`BYDAY=\${rule.setPos}\${rule.setPosDay}\`)
  if (rule.ends === "on" && rule.until) parts.push(\`UNTIL=\${rule.until.year}\${String(rule.until.month).padStart(2, "0")}\${String(rule.until.day).padStart(2, "0")}\`)
  if (rule.ends === "after") parts.push(\`COUNT=\${rule.count}\`)
  return parts.join(";")
}

/** The first \`limit\` dates the rule produces, starting on \`start\` (searches up to ten years ahead). */
export function nextOccurrences(rule: RecurrenceRule, start: CalendarDate, limit = 5): CalendarDate[] {
  const out: CalendarDate[] = []
  const days = rule.byDay.length ? rule.byDay : [weekdayOf(start)]
  // Monday of the start week, for counting whole weeks.
  const startMonday = start.subtract({ days: WEEKDAYS.indexOf(weekdayOf(start)) })
  const maxCount = rule.ends === "after" ? rule.count : Infinity
  let produced = 0
  for (let d = start, i = 0; i < 3660 && out.length < limit && produced < maxCount; i++, d = d.add({ days: 1 })) {
    if (rule.ends === "on" && rule.until && d.compare(rule.until) > 0) break
    let hit = false
    const monthsDiff = (d.year - start.year) * 12 + d.month - start.month
    if (rule.freq === "daily") hit = i % rule.interval === 0
    else if (rule.freq === "weekly") {
      const weeks = Math.floor(d.compare(startMonday) / 7)
      hit = weeks % rule.interval === 0 && days.includes(weekdayOf(d))
    } else if (rule.freq === "monthly") {
      if (monthsDiff % rule.interval === 0) {
        if (rule.monthlyMode === "day") hit = d.day === rule.monthDay
        else if (weekdayOf(d) === rule.setPosDay) {
          const nth = Math.ceil(d.day / 7)
          const last = d.add({ days: 7 }).month !== d.month
          hit = rule.setPos === -1 ? last : nth === rule.setPos
        }
      }
    } else hit = (d.year - start.year) % rule.interval === 0 && d.month === start.month && d.day === start.day
    if (hit) {
      produced++
      out.push(d)
    }
  }
  return out
}

export interface RecurrencePickerProps {
  value?: RecurrenceRule
  defaultValue?: RecurrenceRule
  onChange?: (rule: RecurrenceRule) => void
  /** First occurrence. Defaults to today. */
  startDate?: CalendarDate
  /** Show the summary panel with the RRULE and next dates. Default true. */
  showSummary?: boolean
  /** How many upcoming dates to list. Default 4. */
  previewCount?: number
  className?: string
}

const chip = cn(
  "flex size-9 cursor-default items-center justify-center rounded-full border border-input bg-background text-xs font-medium text-muted-foreground outline-none transition-[background-color,color,border-color,transform] duration-150",
  "data-[hovered]:border-foreground/25 data-[hovered]:text-foreground data-[pressed]:scale-95",
  "data-[selected]:border-primary data-[selected]:bg-primary data-[selected]:text-primary-foreground",
  "data-[focus-visible]:ring-[3px] data-[focus-visible]:ring-ring/50",
)

/**
 * Schedule builder: every N days/weeks/months/years, weekday chips, "on day 15" or "the 2nd Tuesday", and an end
 * (never, on a date, after N). Shows a plain-English summary, an RRULE and the next dates. Control with \`value\` / \`onChange\`.
 */
export function RecurrencePicker({ value, defaultValue, onChange, startDate, showSummary = true, previewCount = 4, className }: RecurrencePickerProps) {
  const [start] = React.useState(() => startDate ?? today(getLocalTimeZone()))
  const s = startDate ?? start
  const [internal, setInternal] = React.useState<RecurrenceRule>(() => defaultValue ?? defaultRecurrence(s))
  const rule = value ?? internal
  const update = (patch: Partial<RecurrenceRule>) => {
    const next = { ...rule, ...patch }
    if (value === undefined) setInternal(next)
    onChange?.(next)
  }
  const upcoming = React.useMemo(() => nextOccurrences(rule, s, previewCount), [rule, s, previewCount])
  const lastDay = endOfMonth(s).day

  return (
    <div data-slot="recurrence-picker" className={cn("flex w-full flex-col gap-5", className)}>
      <div className="flex flex-col gap-2">
        <span className="text-sm font-medium">Repeat every</span>
        <div className="flex gap-2">
          <NumberField aria-label="Interval" className="w-28" value={rule.interval} minValue={1} maxValue={99} onChange={(v) => !Number.isNaN(v) && update({ interval: v })} />
          <Select aria-label="Unit" className="w-36" selectedKey={rule.freq} onSelectionChange={(k) => update({ freq: k as RecurrenceFrequency })}>
            {(Object.keys(UNIT) as RecurrenceFrequency[]).map((f) => (
              <SelectItem key={f} id={f}>{rule.interval === 1 ? UNIT[f][0] : UNIT[f][1]}</SelectItem>
            ))}
          </Select>
        </div>
      </div>

      {rule.freq === "weekly" ? (
        <div className="flex flex-col gap-2">
          <span className="text-sm font-medium">On</span>
          <ToggleButtonGroup
            aria-label="Days of the week"
            selectionMode="multiple"
            selectedKeys={new Set(rule.byDay)}
            onSelectionChange={(keys) => update({ byDay: WEEKDAYS.filter((d) => keys.has(d)) })}
            className="flex flex-wrap gap-1.5"
          >
            {WEEKDAYS.map((d) => (
              <ToggleButton key={d} id={d} aria-label={DAY_NAMES[d]} className={chip}>
                {DAY_NAMES[d].slice(0, 2)}
              </ToggleButton>
            ))}
          </ToggleButtonGroup>
        </div>
      ) : null}

      {rule.freq === "monthly" ? (
        <RadioGroup label="On" value={rule.monthlyMode} onChange={(v) => update({ monthlyMode: v as "day" | "weekday" })}>
          <div className="flex items-center gap-3">
            <Radio value="day" className="w-16">Day</Radio>
            <NumberField aria-label="Day of month" className="w-28" isDisabled={rule.monthlyMode !== "day"} value={rule.monthDay} minValue={1} maxValue={31} onChange={(v) => !Number.isNaN(v) && update({ monthDay: v })} />
          </div>
          <div className="flex items-center gap-3">
            <Radio value="weekday" className="w-16">The</Radio>
            <Select aria-label="Which week" className="w-28" isDisabled={rule.monthlyMode !== "weekday"} selectedKey={String(rule.setPos)} onSelectionChange={(k) => update({ setPos: Number(k) as RecurrenceRule["setPos"] })}>
              {["1", "2", "3", "4", "-1"].map((p) => (
                <SelectItem key={p} id={p}>{POS_NAMES[p]![0]!.toUpperCase() + POS_NAMES[p]!.slice(1)}</SelectItem>
              ))}
            </Select>
            <Select aria-label="Weekday" className="w-36" isDisabled={rule.monthlyMode !== "weekday"} selectedKey={rule.setPosDay} onSelectionChange={(k) => update({ setPosDay: k as Weekday })}>
              {WEEKDAYS.map((d) => (
                <SelectItem key={d} id={d}>{DAY_NAMES[d]}</SelectItem>
              ))}
            </Select>
          </div>
          {rule.monthlyMode === "day" && rule.monthDay > 28 ? (
            <p className="text-xs text-muted-foreground">Months without a {ordinal(rule.monthDay)} are skipped{rule.monthDay > lastDay ? \`, including \${dateFmt(s, { month: "long" })}\` : ""}.</p>
          ) : null}
        </RadioGroup>
      ) : null}

      <RadioGroup label="Ends" value={rule.ends} onChange={(v) => update({ ends: v as RecurrenceRule["ends"], until: v === "on" && !rule.until ? s.add({ months: 3 }) : rule.until })}>
        <Radio value="never">Never</Radio>
        <div className="flex items-center gap-3">
          <Radio value="on" className="w-16">On</Radio>
          <DatePicker aria-label="End date" className="w-44" isDisabled={rule.ends !== "on"} value={rule.until ?? s.add({ months: 3 })} minValue={s} onChange={(d) => d && update({ until: d as CalendarDate })} />
        </div>
        <div className="flex items-center gap-3">
          <Radio value="after" className="w-16">After</Radio>
          <NumberField aria-label="Occurrences" className="w-28" isDisabled={rule.ends !== "after"} value={rule.count} minValue={1} maxValue={999} onChange={(v) => !Number.isNaN(v) && update({ count: v })} />
          <span className={cn("text-sm text-muted-foreground", rule.ends !== "after" && "opacity-50")}>{rule.count === 1 ? "occurrence" : "occurrences"}</span>
        </div>
      </RadioGroup>

      {showSummary ? (
        <div className="flex flex-col gap-3 rounded-xl border bg-muted/40 p-4">
          <div className="flex items-start gap-2.5">
            <Repeat aria-hidden className="mt-0.5 size-4 shrink-0 text-primary" />
            <p className="text-sm font-medium leading-snug" aria-live="polite">{describeRecurrence(rule, s)}</p>
          </div>
          <code className="block overflow-x-auto whitespace-nowrap rounded-md bg-background px-2.5 py-1.5 font-mono text-[11px] text-muted-foreground ring-1 ring-border">
            RRULE:{recurrenceToRRule(rule, s)}
          </code>
          {upcoming.length ? (
            <div className="flex flex-wrap items-center gap-1.5 text-xs">
              <span className="text-muted-foreground">Next:</span>
              {upcoming.map((d) => (
                <span key={d.toString()} className="rounded-md bg-background px-2 py-0.5 font-medium tabular-nums ring-1 ring-border">
                  {dateFmt(d, { weekday: "short", month: "short", day: "numeric" })}
                </span>
              ))}
            </div>
          ) : (
            <p className="text-xs text-warning">This schedule produces no dates. Pick a later end date or another day.</p>
          )}
        </div>
      ) : null}
    </div>
  )
}
`;export{e as default};