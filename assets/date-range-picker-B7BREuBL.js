var e=`// SPDX-License-Identifier: MIT
// Copyright (c) 2026 Senova Systems LLC and contributors
"use client"
import * as React from "react"
import {
  Button as AriaButton,
  DateRangePicker as AriaDateRangePicker,
  DateRangePickerStateContext,
  Group,
  composeRenderProps,
  type DateRange,
  type DateRangePickerProps as AriaDateRangePickerProps,
  type DateValue,
  type ValidationResult,
} from "react-aria-components"
import { endOfMonth, endOfYear, getLocalTimeZone, startOfMonth, startOfYear, today, type CalendarDate } from "@internationalized/date"
import { CalendarDays } from "@/components/ui/icons"
import { cn } from "@/lib/utils"
import { FieldDescription, FieldError, Label } from "@/components/ui/field"
import { DateInput } from "@/components/ui/date-field"
import { RangeCalendar } from "@/components/ui/range-calendar"
import { PickerPopover, pickerButtonStyles, pickerGroupStyles } from "@/components/ui/date-picker"

export interface DateRangePreset {
  label: string
  /** Returns the range for this preset, relative to \`now\`. */
  range: (now: CalendarDate) => { start: CalendarDate; end: CalendarDate }
}

/** Common reporting ranges. Pass your own \`presets\` to replace them. */
export const defaultDateRangePresets: DateRangePreset[] = [
  { label: "Today", range: (n) => ({ start: n, end: n }) },
  { label: "Yesterday", range: (n) => ({ start: n.subtract({ days: 1 }), end: n.subtract({ days: 1 }) }) },
  { label: "Last 7 days", range: (n) => ({ start: n.subtract({ days: 6 }), end: n }) },
  { label: "Last 30 days", range: (n) => ({ start: n.subtract({ days: 29 }), end: n }) },
  { label: "This month", range: (n) => ({ start: startOfMonth(n), end: endOfMonth(n) }) },
  { label: "Last month", range: (n) => { const m = n.subtract({ months: 1 }); return { start: startOfMonth(m), end: endOfMonth(m) } } },
  { label: "This year", range: (n) => ({ start: startOfYear(n), end: endOfYear(n) }) },
]

function Presets({ presets }: { presets: DateRangePreset[] }) {
  const state = React.useContext(DateRangePickerStateContext)
  const now = today(getLocalTimeZone())
  const value = state?.value
  return (
    <div role="group" aria-label="Presets" className="flex gap-1 overflow-x-auto border-b p-2 sm:w-40 sm:flex-col sm:overflow-visible sm:border-b-0 sm:border-r">
      {presets.map((p) => {
        const r = p.range(now)
        const active = !!value?.start && !!value?.end && value.start.compare(r.start) === 0 && value.end.compare(r.end) === 0
        return (
          <AriaButton
            key={p.label}
            onPress={() => {
              state?.setValue(r)
              state?.close()
            }}
            className={cn(
              "shrink-0 cursor-default whitespace-nowrap rounded-md px-2.5 py-1.5 text-left text-sm outline-none transition-colors",
              "data-[hovered]:bg-accent data-[hovered]:text-accent-foreground data-[focus-visible]:ring-2 data-[focus-visible]:ring-ring",
              active ? "bg-primary/10 font-medium text-primary data-[hovered]:bg-primary/15 data-[hovered]:text-primary" : "text-foreground/80",
            )}
          >
            {p.label}
          </AriaButton>
        )
      })}
    </div>
  )
}

export interface DateRangePickerProps<T extends DateValue> extends AriaDateRangePickerProps<T> {
  label?: React.ReactNode
  description?: React.ReactNode
  errorMessage?: string | ((v: ValidationResult) => string)
  /** Quick ranges in a sidebar. Pass [] to hide the sidebar. */
  presets?: DateRangePreset[]
  /** Months shown in the popover (default 2). */
  visibleMonths?: number
}

/**
 * A start and end date input with a two-month range calendar and a preset sidebar (Today, Last 7 days, This month...).
 * Value is { start, end } of CalendarDate. Supports minValue, maxValue, isDateUnavailable and validation.
 */
export function DateRangePicker<T extends DateValue>({ label, description, errorMessage, presets = defaultDateRangePresets, visibleMonths = 2, className, ...props }: DateRangePickerProps<T>) {
  return (
    <AriaDateRangePicker {...props} className={composeRenderProps(className, (c) => cn("group flex flex-col gap-1.5", c))}>
      {label ? <Label>{label}</Label> : null}
      <Group className={pickerGroupStyles}>
        <DateInput bare slot="start" />
        <span aria-hidden className="px-1 text-muted-foreground">–</span>
        <DateInput bare slot="end" className="flex-1" />
        <AriaButton className={pickerButtonStyles}>
          <CalendarDays />
        </AriaButton>
      </Group>
      {description ? <FieldDescription>{description}</FieldDescription> : null}
      <FieldError>{errorMessage}</FieldError>
      <PickerPopover>
        <div className="flex flex-col sm:flex-row">
          {presets.length ? <Presets presets={presets} /> : null}
          <div className="p-3">
            <RangeCalendar visibleMonths={visibleMonths} />
          </div>
        </div>
      </PickerPopover>
    </AriaDateRangePicker>
  )
}

export type { DateRange }
`;export{e as default};