// SPDX-License-Identifier: MIT
// Copyright (c) 2026 Senova Systems LLC and contributors
import * as React from "react"
import { getLocalTimeZone, today, type DateValue } from "@internationalized/date"
import { useLocale } from "react-aria-components"
import { Calendar } from "@/components/ui/calendar"
import type { Meta } from "@/lib/meta"

export const meta = {
  title: "Calendar",
  description: "Accessible month grid with a today marker, unavailable and disabled dates, and multi-month layouts.",
  category: "Pickers",
  tags: ["date", "month", "day", "schedule", "booking"],
  agent: "Use inline when the date is the main task (booking, scheduling). Inside a form field use DatePicker. Key props: value/onChange (CalendarDate from @internationalized/date), minValue/maxValue, isDateUnavailable, visibleMonths.",
} satisfies Meta

export default function Example() {
  const now = today(getLocalTimeZone())
  const { locale } = useLocale()
  const [value, setValue] = React.useState<DateValue>(now.add({ days: 2 }))
  const booked = [1, 5, 6, 9, 13, 20].map((days) => now.add({ days }))
  const isUnavailable = (d: DateValue) => booked.some((b) => b.compare(d) === 0)
  const label = value.toDate(getLocalTimeZone()).toLocaleDateString(locale, { weekday: "long", month: "long", day: "numeric" })

  return (
    <div className="flex flex-col items-center gap-6 sm:flex-row sm:items-start">
      <div className="rounded-2xl border bg-card p-4 shadow-sm">
        <Calendar aria-label="Appointment date" value={value} onChange={setValue} minValue={now} isDateUnavailable={isUnavailable} />
      </div>
      <div className="flex w-56 flex-col gap-3 pt-2">
        <p className="text-xs font-medium uppercase tracking-wide text-muted-foreground">Selected</p>
        <p className="font-display text-2xl leading-tight tracking-tight">{label}</p>
        <ul className="mt-2 flex flex-col gap-2 text-sm text-muted-foreground">
          <li className="flex items-center gap-2"><span className="size-2 rounded-full bg-primary" /> Today has a dot</li>
          <li className="flex items-center gap-2"><span className="h-px w-3 bg-muted-foreground" /> Fully booked days are struck out</li>
          <li className="flex items-center gap-2"><span className="size-2 rounded-full bg-muted-foreground/30" /> Past dates are disabled</li>
        </ul>
      </div>
    </div>
  )
}
