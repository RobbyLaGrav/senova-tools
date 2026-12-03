var e=`// SPDX-License-Identifier: MIT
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
  // Two months side by side where the preview has room for them, one when it is narrow (measured, not the viewport).
  const box = React.useRef<HTMLDivElement>(null)
  const [twoUp, setTwoUp] = React.useState(false)
  React.useLayoutEffect(() => {
    const el = box.current
    if (!el) return
    const ro = new ResizeObserver(() => setTwoUp(el.clientWidth >= 600))
    ro.observe(el)
    return () => ro.disconnect()
  }, [])
  const [value, setValue] = React.useState<DateValue>(now.add({ days: 4 }))
  const booked = [1, 5, 6, 9, 13, 20].map((days) => now.add({ days }))
  const isUnavailable = (d: DateValue) => booked.some((b) => b.compare(d) === 0)
  const label = value.toDate(getLocalTimeZone()).toLocaleDateString(locale, { weekday: "long", month: "long", day: "numeric" })

  return (
    <div ref={box} className="flex w-full min-w-0 flex-col items-center gap-4">
      <div className="rounded-2xl border bg-card p-4 shadow-sm">
        <Calendar aria-label="Appointment date" visibleMonths={twoUp ? 2 : 1} defaultFocusedValue={value} value={value} onChange={setValue} minValue={now} isDateUnavailable={isUnavailable} />
      </div>
      <div className="flex flex-wrap items-center justify-center gap-x-5 gap-y-2 text-sm text-muted-foreground">
        <span aria-live="polite">Selected: <span className="font-medium text-foreground">{label}</span></span>
        <span className="flex items-center gap-1.5"><span className="size-1.5 rounded-full bg-primary" /> Today</span>
        <span className="flex items-center gap-1.5"><span className="line-through">12</span> Fully booked</span>
      </div>
    </div>
  )
}
`;export{e as default};