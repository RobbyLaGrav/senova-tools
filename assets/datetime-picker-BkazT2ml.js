var e=`// SPDX-License-Identifier: MIT
// Copyright (c) 2026 Senova Systems LLC and contributors
import * as React from "react"
import { CalendarDateTime, getLocalTimeZone, now as nowZoned, today } from "@internationalized/date"
import type { DateValue } from "react-aria-components"
import { useLocale } from "react-aria-components"
import { DateTimePicker } from "@/components/ui/datetime-picker"
import type { Meta } from "@/lib/meta"

export const meta = {
  title: "Date Time Picker",
  description: "One field for date and time: typed segments, plus a popover with a calendar, a time input and suggested slots.",
  category: "Pickers",
  tags: ["datetime", "schedule", "appointment", "time slot", "publish at"],
  agent: "Use for scheduling (publish at, meeting time). Value is CalendarDateTime or ZonedDateTime. Props: step (slot minutes), hours ([from, to]), minValue, granularity. Date only: DatePicker; time only: TimeField.",
} satisfies Meta

export default function Example() {
  const d = today(getLocalTimeZone()).add({ days: 2 })
  const { locale } = useLocale()
  const [value, setValue] = React.useState<DateValue | null>(new CalendarDateTime(d.year, d.month, d.day, 10, 30))
  return (
    <div className="flex w-full max-w-sm flex-col gap-6">
      <DateTimePicker
        label="Publish at"
        value={value}
        onChange={setValue}
        minValue={new CalendarDateTime(d.year, d.month, d.day).subtract({ days: 2 })}
        description={value ? \`Goes live \${value.toDate(getLocalTimeZone()).toLocaleString(locale, { weekday: "long", hour: "numeric", minute: "2-digit" })}\` : "Pick a date and time"}
      />
      <DateTimePicker label="Webinar (with time zone)" defaultValue={nowZoned(getLocalTimeZone()).set({ minute: 0, second: 0, millisecond: 0 }).add({ days: 7 })} step={60} hours={[9, 18]} />
    </div>
  )
}
`;export{e as default};