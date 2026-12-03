var e=`// SPDX-License-Identifier: MIT
// Copyright (c) 2026 Senova Systems LLC and contributors
import { getLocalTimeZone, isWeekend, today, type DateValue } from "@internationalized/date"
import { useLocale } from "react-aria-components"
import { DatePicker } from "@/components/ui/date-picker"
import type { Meta } from "@/lib/meta"

export const meta = {
  title: "Date Picker",
  description: "Type a date in segments or browse a calendar popover, with min/max bounds, unavailable days and validation.",
  category: "Pickers",
  tags: ["date", "calendar", "datepicker", "input", "form"],
  agent: "Default choice for a single date in a form. Value is CalendarDate from @internationalized/date. Props: label, minValue/maxValue, isDateUnavailable, isRequired, granularity (for time use DateTimePicker). For ranges use DateRangePicker.",
} satisfies Meta

export default function Example() {
  const now = today(getLocalTimeZone())
  const { locale } = useLocale()
  return (
    <div className="grid w-full max-w-xl gap-6 @md:grid-cols-2">
      <DatePicker label="Due date" defaultValue={now.add({ days: 7 })} description="We'll remind the assignee a day before." />
      <DatePicker
        label="Delivery day"
        minValue={now.add({ days: 1 })}
        isDateUnavailable={(d: DateValue) => isWeekend(d, locale)}
        description="Weekdays only, from tomorrow."
      />
      <DatePicker label="Contract start" isRequired defaultValue={now.subtract({ days: 3 })} minValue={now} errorMessage="Start date can't be in the past." validationBehavior="aria" />
      <DatePicker label="Archived on" defaultValue={now.subtract({ months: 4 })} isDisabled />
    </div>
  )
}
`;export{e as default};