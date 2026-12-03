var e=`// SPDX-License-Identifier: MIT
// Copyright (c) 2026 Senova Systems LLC and contributors
import { CalendarDate, CalendarDateTime, getLocalTimeZone, today } from "@internationalized/date"
import { DateField } from "@/components/ui/date-field"
import type { Meta } from "@/lib/meta"

export const meta = {
  title: "Date Field",
  description: "Keyboard-first date input with locale-aware segments, placeholders, date-time granularity and validation.",
  category: "Pickers",
  tags: ["date input", "birthday", "segments", "typed date"],
  agent: "Use when people know the date (birthday, expiry) and a calendar would slow them down. Use DatePicker when browsing helps. Values are CalendarDate/CalendarDateTime; use granularity, minValue/maxValue, isRequired.",
} satisfies Meta

export default function Example() {
  const now = today(getLocalTimeZone())
  return (
    <div className="grid w-full max-w-xl gap-6 @md:grid-cols-2">
      <DateField label="Date of birth" defaultValue={new CalendarDate(1992, 3, 14)} description="Used to verify your identity." />
      <DateField label="Start date" placeholderValue={now} isRequired description="Type or use the arrow keys." />
      <DateField label="Meeting" granularity="minute" defaultValue={new CalendarDateTime(now.year, now.month, now.day, 14, 30)} />
      <DateField label="Card expiry" defaultValue={now.subtract({ months: 2 })} minValue={now} errorMessage="This card has expired." validationBehavior="aria" />
    </div>
  )
}
`;export{e as default};