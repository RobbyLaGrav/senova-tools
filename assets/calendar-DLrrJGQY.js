var e=`// SPDX-License-Identifier: MIT
// Copyright (c) 2026 Senova Systems LLC and contributors
"use client"
import * as React from "react"
import {
  Button as AriaButton,
  Calendar as AriaCalendar,
  CalendarCell,
  CalendarGrid,
  CalendarGridBody,
  CalendarGridHeader,
  CalendarHeaderCell,
  CalendarStateContext,
  RangeCalendarStateContext,
  Text,
  composeRenderProps,
  useLocale,
  type CalendarProps as AriaCalendarProps,
  type DateValue,
} from "react-aria-components"
import { ChevronLeft, ChevronRight } from "@/components/ui/icons"
import { cn } from "@/lib/utils"

const navButton = cn(
  "inline-flex size-8 cursor-default items-center justify-center rounded-lg text-muted-foreground outline-none transition-colors",
  "data-[hovered]:bg-accent data-[hovered]:text-foreground data-[pressed]:scale-95",
  "data-[focus-visible]:ring-2 data-[focus-visible]:ring-ring data-[disabled]:opacity-30",
  "[&_svg]:size-4",
)

/** Header with previous/next buttons and one month title per visible month. Works in Calendar and RangeCalendar. */
export function CalendarHeader({ months = 1, className }: { months?: number; className?: string }) {
  const single = React.useContext(CalendarStateContext)
  const range = React.useContext(RangeCalendarStateContext)
  const state = single ?? range
  const { locale } = useLocale()
  const fmt = React.useMemo(() => new Intl.DateTimeFormat(locale, { month: "long", year: "numeric", timeZone: state?.timeZone }), [locale, state?.timeZone])
  const titles = state
    ? Array.from({ length: months }, (_, i) => fmt.format(state.visibleRange.start.add({ months: i }).toDate(state.timeZone)))
    : []
  return (
    <header className={cn("flex items-center gap-2 pb-3", className)}>
      <AriaButton slot="previous" className={navButton}>
        <ChevronLeft />
      </AriaButton>
      <div className="flex flex-1">
        {titles.map((t) => (
          <h2 key={t} aria-hidden className="flex-1 text-center text-sm font-semibold tracking-tight">
            {t}
          </h2>
        ))}
      </div>
      <AriaButton slot="next" className={navButton}>
        <ChevronRight />
      </AriaButton>
    </header>
  )
}

/** Cell styles for a single-date calendar. Today gets a dot under the number; unavailable dates are struck through. */
export const calendarCellStyles = cn(
  "relative mx-auto flex size-9 cursor-default items-center justify-center rounded-lg text-sm tabular-nums outline-none transition-[background-color,color,box-shadow]",
  "data-[hovered]:bg-accent data-[hovered]:text-accent-foreground data-[pressed]:scale-95",
  "data-[selected]:bg-primary data-[selected]:font-medium data-[selected]:text-primary-foreground data-[selected]:shadow-sm data-[selected]:shadow-primary/25",
  "data-[focus-visible]:ring-2 data-[focus-visible]:ring-ring data-[focus-visible]:ring-offset-2 data-[focus-visible]:ring-offset-popover",
  "data-[outside-month]:text-muted-foreground/40",
  "data-[unavailable]:text-muted-foreground/50 data-[unavailable]:line-through data-[unavailable]:decoration-muted-foreground/50",
  "data-[disabled]:text-muted-foreground/35 data-[disabled]:data-[hovered]:bg-transparent",
  "data-[invalid]:data-[selected]:bg-destructive data-[invalid]:data-[selected]:text-destructive-foreground",
  "data-[today]:font-semibold data-[today]:text-primary data-[today]:data-[selected]:text-primary-foreground",
  "after:pointer-events-none after:absolute after:bottom-1 after:left-1/2 after:size-1 after:-translate-x-1/2 after:rounded-full after:bg-current after:opacity-0 data-[today]:after:opacity-100",
  // Today repeated as a spill-over day in the next month's grid stays faded, so it reads as today only once.
  "data-[outside-month]:data-[today]:font-normal data-[outside-month]:data-[today]:text-muted-foreground/40 data-[outside-month]:data-[today]:after:opacity-0",
)

/** The weekday header row and day cells for one month, offset by \`offset\` months from the first visible month. */
export function CalendarMonthGrid({ offset = 0, cellClassName, range = false }: { offset?: number; cellClassName?: string; range?: boolean }) {
  return (
    <CalendarGrid offset={offset ? { months: offset } : undefined} weekdayStyle="short" className="w-full border-collapse [&_td]:p-0">
      <CalendarGridHeader>
        {(day) => (
          <CalendarHeaderCell className="pb-1.5 text-[11px] font-medium uppercase tracking-wide text-muted-foreground">
            {day.slice(0, 2)}
          </CalendarHeaderCell>
        )}
      </CalendarGridHeader>
      <CalendarGridBody className="[&_tr]:h-9">
        {(date) =>
          range ? (
            <CalendarCell date={date} className={cn(rangeCellStyles, cellClassName)}>
              {({ formattedDate }) => <span className={rangeDayStyles}>{formattedDate}</span>}
            </CalendarCell>
          ) : (
            <CalendarCell date={date} className={cn(calendarCellStyles, cellClassName)} />
          )
        }
      </CalendarGridBody>
    </CalendarGrid>
  )
}

/** Range cells: a soft band between start and end, solid circles at the ends. */
const rangeCellStyles = cn(
  "group/cell relative h-9 w-full cursor-default text-sm tabular-nums outline-none",
  "data-[outside-month]:invisible",
  "data-[selected]:bg-primary/10 data-[selection-start]:rounded-s-lg data-[selection-end]:rounded-e-lg",
  "[td:first-child_&]:rounded-s-lg [td:last-child_&]:rounded-e-lg",
)

const rangeDayStyles = cn(
  "relative mx-auto flex size-9 items-center justify-center rounded-lg transition-[background-color,color]",
  "group-data-[hovered]/cell:bg-accent group-data-[hovered]/cell:text-accent-foreground",
  "group-data-[selected]/cell:bg-transparent group-data-[selected]/cell:text-foreground",
  "group-data-[selection-start]/cell:!bg-primary group-data-[selection-start]/cell:!text-primary-foreground group-data-[selection-start]/cell:font-medium group-data-[selection-start]/cell:shadow-sm",
  "group-data-[selection-end]/cell:!bg-primary group-data-[selection-end]/cell:!text-primary-foreground group-data-[selection-end]/cell:font-medium group-data-[selection-end]/cell:shadow-sm",
  "group-data-[focus-visible]/cell:ring-2 group-data-[focus-visible]/cell:ring-ring",
  "group-data-[unavailable]/cell:text-muted-foreground/50 group-data-[unavailable]/cell:line-through",
  "group-data-[disabled]/cell:text-muted-foreground/35",
  "group-data-[today]/cell:font-semibold group-data-[today]/cell:text-primary",
  "after:pointer-events-none after:absolute after:bottom-1 after:left-1/2 after:size-1 after:-translate-x-1/2 after:rounded-full after:bg-current after:opacity-0 group-data-[today]/cell:after:opacity-100",
)

export interface CalendarProps<T extends DateValue> extends AriaCalendarProps<T> {
  /** Show this many months side by side (1-3). */
  visibleMonths?: number
  /** Text under the grid, e.g. an error message. */
  errorMessage?: string
}

/**
 * A month grid for picking one date. Arrow keys move by day, Page Up/Down by month.
 * Use \`isDateUnavailable\` to strike out booked days and \`minValue\`/\`maxValue\` to bound the range.
 */
export function Calendar<T extends DateValue>({ className, visibleMonths = 1, errorMessage, ...props }: CalendarProps<T>) {
  return (
    <AriaCalendar
      visibleDuration={{ months: visibleMonths }}
      {...props}
      // React Aria renders a clip-hidden <h2> with the label for screen readers; opacity-0 tells layout checks it is not visible text.
      className={composeRenderProps(className, (c) => cn("w-fit [&>div:first-child>h2]:opacity-0", c))}
    >
      <CalendarHeader months={visibleMonths} />
      <div className="flex gap-6">
        {Array.from({ length: visibleMonths }, (_, i) => (
          <div key={i} className="w-[17.5rem]">
            <CalendarMonthGrid offset={i} />
          </div>
        ))}
      </div>
      {errorMessage ? <Text slot="errorMessage" className="mt-2 block text-xs font-medium text-destructive">{errorMessage}</Text> : null}
    </AriaCalendar>
  )
}
`;export{e as default};