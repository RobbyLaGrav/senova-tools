var e=`// SPDX-License-Identifier: MIT
// Copyright (c) 2026 Senova Systems LLC and contributors
"use client"
import * as React from "react"
import { RadioButton, RadioField, RadioGroup } from "react-aria-components"
import { CalendarCheck, Clock, Globe, Moon, Sun } from "@/components/ui/icons"
import { cn } from "@/lib/utils"

export interface Slot {
  /** 24-hour start time, "09:30". */
  time: string
  /** False shows the slot struck through and disabled. Default true. */
  available?: boolean
}

export interface SlotDay {
  /** ISO date, "2026-12-03". */
  date: string
  slots: Slot[]
}

export interface SlotSelection {
  date: string
  time: string
}

export interface SlotPickerProps extends Omit<React.ComponentProps<"div">, "onChange" | "defaultValue"> {
  days: SlotDay[]
  /** Length of the booking, used for end times and the summary. Default 30. */
  durationMinutes?: number
  /** IANA time zone the slot times are in, shown in the note. */
  timeZone?: string
  value?: SlotSelection | null
  defaultValue?: SlotSelection | null
  onChange?: (value: SlotSelection | null) => void
  /** 12-hour times (9:30 am). Default true. */
  hour12?: boolean
  /** Rendered under the summary when a slot is chosen, e.g. a Confirm button. */
  action?: React.ReactNode
}

const parseDay = (iso: string) => new Date(\`\${iso}T12:00:00Z\`)
const fmt = (iso: string, o: Intl.DateTimeFormatOptions) => new Intl.DateTimeFormat("en", { ...o, timeZone: "UTC" }).format(parseDay(iso))
const addMinutes = (t: string, m: number) => {
  const [h, mm] = t.split(":").map(Number) as [number, number]
  const total = h * 60 + mm + m
  return \`\${String(Math.floor(total / 60) % 24).padStart(2, "0")}:\${String(total % 60).padStart(2, "0")}\`
}
/** "09:30" as "9:30 am" or "9:30". */
export function formatSlotTime(t: string, hour12 = true) {
  const [h, m] = t.split(":").map(Number) as [number, number]
  if (!hour12) return \`\${h}:\${String(m).padStart(2, "0")}\`
  return \`\${h % 12 || 12}:\${String(m).padStart(2, "0")} \${h < 12 ? "am" : "pm"}\`
}

function zoneLabel(tz: string) {
  try {
    const part = new Intl.DateTimeFormat("en", { timeZone: tz, timeZoneName: "short" }).formatToParts(new Date()).find((p) => p.type === "timeZoneName")
    return \`\${tz.replace(/_/g, " ")}\${part ? \` (\${part.value})\` : ""}\`
  } catch {
    return tz
  }
}

const chip = cn(
  "relative flex cursor-default select-none items-center justify-center rounded-lg border bg-background text-sm font-medium tabular-nums outline-none",
  "transition-[background-color,border-color,color,box-shadow,transform] duration-150",
  "data-[hovered]:border-primary/50 data-[hovered]:bg-primary/5 data-[pressed]:scale-[0.97]",
  "data-[selected]:border-primary data-[selected]:bg-primary data-[selected]:text-primary-foreground data-[selected]:shadow-sm data-[selected]:shadow-primary/25",
  "data-[focus-visible]:ring-[3px] data-[focus-visible]:ring-ring/50",
  "data-[disabled]:cursor-not-allowed data-[disabled]:border-dashed data-[disabled]:bg-muted/40 data-[disabled]:text-muted-foreground/60",
)

/**
 * A booking picker: choose a day from a strip (days with no free slots are disabled), then a time grouped into morning,
 * afternoon and evening. Unavailable times are shown struck through so people see the shape of the day. Both rows are
 * radio groups (arrow keys move). Shows the time zone and a summary of the choice with an optional \`action\`.
 */
export function SlotPicker({ days, durationMinutes = 30, timeZone, value, defaultValue = null, onChange, hour12 = true, action, className, ...props }: SlotPickerProps) {
  const [inner, setInner] = React.useState<SlotSelection | null>(defaultValue)
  const sel = value === undefined ? inner : value
  const firstOpen = days.find((d) => d.slots.some((s) => s.available !== false))?.date ?? days[0]?.date ?? ""
  const [day, setDay] = React.useState(sel?.date ?? firstOpen)
  const current = days.find((d) => d.date === day)
  const commit = (v: SlotSelection | null) => {
    if (value === undefined) setInner(v)
    onChange?.(v)
  }
  const groups = [
    { label: "Morning", icon: Sun, test: (h: number) => h < 12 },
    { label: "Afternoon", icon: Sun, test: (h: number) => h >= 12 && h < 17 },
    { label: "Evening", icon: Moon, test: (h: number) => h >= 17 },
  ]
  const free = (d: SlotDay) => d.slots.filter((s) => s.available !== false).length

  return (
    <div className={cn("flex w-full flex-col gap-4", className)} {...props}>
      <RadioGroup aria-label="Day" orientation="horizontal" value={day} onChange={setDay} className="flex gap-2 overflow-x-auto p-0.5 pb-1">
        {days.map((d) => {
          const n = free(d)
          return (
            <RadioField key={d.date} value={d.date} isDisabled={n === 0} className="flex-1">
              <RadioButton className={cn(chip, "min-w-[4.5rem] flex-col gap-0.5 px-2 py-2.5")}>
                {({ isSelected }) => (
                  <>
                    <span className={cn("text-[11px] font-medium uppercase tracking-wide", isSelected ? "text-primary-foreground/80" : "text-muted-foreground")}>{fmt(d.date, { weekday: "short" })}</span>
                    <span className="text-lg font-semibold leading-none tracking-tight">{fmt(d.date, { day: "numeric" })}</span>
                    <span className={cn("text-[10.5px] font-normal no-underline", isSelected ? "text-primary-foreground/80" : n ? "text-success" : "")}>{n ? \`\${n} open\` : "Full"}</span>
                  </>
                )}
              </RadioButton>
            </RadioField>
          )
        })}
      </RadioGroup>

      <div className="flex items-baseline justify-between gap-3">
        <p className="text-sm font-semibold tracking-tight">{day ? fmt(day, { weekday: "long", month: "long", day: "numeric" }) : ""}</p>
        {timeZone ? (
          <p className="flex items-center gap-1 text-xs text-muted-foreground"><Globe className="size-3.5" /> Times in {zoneLabel(timeZone)}</p>
        ) : null}
      </div>

      <RadioGroup
        key={day}
        aria-label={\`Times on \${day ? fmt(day, { weekday: "long", month: "long", day: "numeric" }) : ""}\`}
        value={sel?.date === day ? sel.time : null}
        onChange={(t) => commit({ date: day, time: t })}
        className="flex flex-col gap-3 animate-fade-in"
      >
        {groups.map((g) => {
          const slots = current?.slots.filter((s) => g.test(Number(s.time.slice(0, 2)))) ?? []
          if (!slots.length) return null
          return (
            <div key={g.label} className="grid grid-cols-[5.5rem_1fr] items-start gap-3">
              <p className="flex items-center gap-1.5 pt-2 text-xs font-medium text-muted-foreground"><g.icon className="size-3.5" />{g.label}</p>
              <div className="grid grid-cols-[repeat(auto-fill,minmax(5.5rem,1fr))] gap-2">
                {slots.map((s) => (
                  <RadioField key={s.time} value={s.time} isDisabled={s.available === false}>
                    <RadioButton className={cn(chip, "h-9 w-full px-2 data-[disabled]:line-through")}>
                      {formatSlotTime(s.time, hour12)}
                      {s.available === false ? <span className="sr-only">, unavailable</span> : null}
                    </RadioButton>
                  </RadioField>
                ))}
              </div>
            </div>
          )
        })}
      </RadioGroup>

      <div
        role="status"
        className={cn(
          "flex flex-wrap items-center gap-3 rounded-xl border p-3 transition-colors",
          sel ? "border-primary/30 bg-primary/5" : "border-dashed bg-muted/30",
        )}
      >
        <span className={cn("flex size-9 shrink-0 items-center justify-center rounded-lg", sel ? "bg-primary text-primary-foreground" : "bg-muted text-muted-foreground")}>
          {sel ? <CalendarCheck className="size-4" /> : <Clock className="size-4" />}
        </span>
        <div className="min-w-0 flex-1 leading-tight">
          {sel ? (
            <>
              <p className="text-sm font-semibold">{fmt(sel.date, { weekday: "long", month: "long", day: "numeric" })}</p>
              <p className="text-xs text-muted-foreground tabular-nums">
                {formatSlotTime(sel.time, hour12)} – {formatSlotTime(addMinutes(sel.time, durationMinutes), hour12)} · {durationMinutes} min
              </p>
            </>
          ) : (
            <p className="text-sm text-muted-foreground">Pick a day and a time</p>
          )}
        </div>
        {sel ? action : null}
      </div>
    </div>
  )
}
`;export{e as default};