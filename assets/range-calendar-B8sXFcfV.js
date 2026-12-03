var e=`// SPDX-License-Identifier: MIT
// Copyright (c) 2026 Senova Systems LLC and contributors
"use client"
import * as React from "react"
import { RangeCalendar as AriaRangeCalendar, Text, composeRenderProps, type DateValue, type RangeCalendarProps as AriaRangeCalendarProps } from "react-aria-components"
import { cn } from "@/lib/utils"
import { CalendarHeader, CalendarMonthGrid } from "@/components/ui/calendar"

export interface RangeCalendarProps<T extends DateValue> extends AriaRangeCalendarProps<T> {
  /** Months shown side by side. 2 is ideal for booking and reporting ranges. */
  visibleMonths?: number
  errorMessage?: string
}

/**
 * Pick a start and end date on one or more month grids. Click (or Enter) once for the start, again for the end.
 * \`visibleMonths={2}\` shows two months side by side; \`isDateUnavailable\` blocks days, \`allowsNonContiguousRanges\` lets a range span them.
 */
export function RangeCalendar<T extends DateValue>({ className, visibleMonths = 1, errorMessage, ...props }: RangeCalendarProps<T>) {
  return (
    <AriaRangeCalendar
      visibleDuration={{ months: visibleMonths }}
      {...props}
      className={composeRenderProps(className, (c) => cn("w-fit [&_h2]:text-nowrap", c))}
    >
      <CalendarHeader months={visibleMonths} />
      <div className="flex gap-6">
        {Array.from({ length: visibleMonths }, (_, i) => (
          <div key={i} className="w-[17.5rem]">
            <CalendarMonthGrid offset={i} range />
          </div>
        ))}
      </div>
      {errorMessage ? <Text slot="errorMessage" className="mt-2 block text-xs font-medium text-destructive">{errorMessage}</Text> : null}
    </AriaRangeCalendar>
  )
}
`;export{e as default};