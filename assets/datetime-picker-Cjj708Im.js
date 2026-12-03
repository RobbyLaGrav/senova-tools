var e=`// SPDX-License-Identifier: MIT
// Copyright (c) 2026 Senova Systems LLC and contributors
"use client"
import * as React from "react"
import {
  Button as AriaButton,
  DatePicker as AriaDatePicker,
  DatePickerStateContext,
  Group,
  composeRenderProps,
  useLocale,
  type DatePickerProps as AriaDatePickerProps,
  type DateValue,
  type ValidationResult,
} from "react-aria-components"
import { Time } from "@internationalized/date"
import { CalendarClock } from "@/components/ui/icons"
import { cn } from "@/lib/utils"
import { FieldDescription, FieldError, Label } from "@/components/ui/field"
import { DateInput } from "@/components/ui/date-field"
import { Calendar } from "@/components/ui/calendar"
import { TimeField } from "@/components/ui/time-field"
import { Button } from "@/components/ui/button"
import { PickerPopover, pickerButtonStyles, pickerGroupStyles } from "@/components/ui/date-picker"

function TimePanel({ slots }: { slots: Time[] }) {
  const state = React.useContext(DatePickerStateContext)
  const { locale } = useLocale()
  const fmt = React.useMemo(() => new Intl.DateTimeFormat(locale, { hour: "numeric", minute: "2-digit", timeZone: "UTC" }), [locale])
  const listRef = React.useRef<HTMLDivElement>(null)
  const current = state?.timeValue
  React.useEffect(() => {
    const list = listRef.current
    const el = list?.querySelector<HTMLElement>("[data-active]")
    if (list && el) list.scrollTop = el.offsetTop - list.clientHeight / 2 + el.offsetHeight / 2
  }, [])
  if (!state) return null
  return (
    <div className="flex w-full flex-col gap-3 border-t p-3 sm:w-40 sm:border-l sm:border-t-0">
      <TimeField aria-label="Time" value={current ?? null} onChange={(t) => t && state.setTimeValue(t)} granularity="minute" />
      <div ref={listRef} role="group" aria-label="Suggested times" className="relative -mx-1 flex max-h-[15.5rem] flex-col gap-1 overflow-y-auto px-1 pb-1">
        {slots.map((t) => {
          const active = !!current && current.hour === t.hour && current.minute === t.minute
          return (
            <AriaButton
              key={t.toString()}
              data-active={active || undefined}
              onPress={() => state.setTimeValue(t)}
              className={cn(
                "shrink-0 cursor-default rounded-md border px-3 py-1.5 text-center text-sm tabular-nums outline-none transition-colors",
                "data-[hovered]:border-foreground/20 data-[hovered]:bg-accent data-[focus-visible]:ring-2 data-[focus-visible]:ring-ring",
                active ? "border-primary bg-primary text-primary-foreground data-[hovered]:border-primary data-[hovered]:bg-primary/90" : "border-border",
              )}
            >
              {fmt.format(new Date(Date.UTC(2000, 0, 1, t.hour, t.minute)))}
            </AriaButton>
          )
        })}
      </div>
      <Button size="sm" onPress={() => state.close()} isDisabled={!state.dateValue || !state.timeValue}>
        Done
      </Button>
    </div>
  )
}

export interface DateTimePickerProps<T extends DateValue> extends Omit<AriaDatePickerProps<T>, "granularity"> {
  label?: React.ReactNode
  description?: React.ReactNode
  errorMessage?: string | ((v: ValidationResult) => string)
  granularity?: "hour" | "minute"
  /** Minutes between suggested time slots (default 30). */
  step?: number
  /** First and last suggested hours, 24h (default [8, 20]). */
  hours?: [number, number]
}

/**
 * Date and time in one field: segments for typing, and a popover with a calendar plus a time input and suggested slots.
 * Value is a CalendarDateTime (or ZonedDateTime for time zones). Popover stays open until both parts are chosen.
 */
export function DateTimePicker<T extends DateValue>({ label, description, errorMessage, granularity = "minute", step = 30, hours = [8, 20], className, ...props }: DateTimePickerProps<T>) {
  const slots = React.useMemo(() => {
    const out: Time[] = []
    for (let m = hours[0] * 60; m <= hours[1] * 60; m += step) out.push(new Time(Math.floor(m / 60), m % 60))
    return out
  }, [hours, step])
  return (
    <AriaDatePicker granularity={granularity} shouldCloseOnSelect={false} {...props} className={composeRenderProps(className, (c) => cn("group flex flex-col gap-1.5", c))}>
      {label ? <Label>{label}</Label> : null}
      <Group className={pickerGroupStyles}>
        <DateInput bare className="flex-1" />
        <AriaButton className={pickerButtonStyles}>
          <CalendarClock />
        </AriaButton>
      </Group>
      {description ? <FieldDescription>{description}</FieldDescription> : null}
      <FieldError>{errorMessage}</FieldError>
      <PickerPopover>
        <div className="flex flex-col sm:flex-row">
          <div className="p-3">
            <Calendar />
          </div>
          <TimePanel slots={slots} />
        </div>
      </PickerPopover>
    </AriaDatePicker>
  )
}
`;export{e as default};