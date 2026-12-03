var e=`// SPDX-License-Identifier: MIT
// Copyright (c) 2026 Senova Systems LLC and contributors
import * as React from "react"
import { getLocalTimeZone, today } from "@internationalized/date"
import { DateRangePicker, type DateRange } from "@/components/ui/date-range-picker"
import type { Meta } from "@/lib/meta"

export const meta = {
  title: "Date Range Picker",
  description: "Start and end date fields with a two-month range calendar and a preset sidebar for common reporting periods.",
  category: "Pickers",
  tags: ["date range", "period", "analytics", "filter", "from to", "presets"],
  agent: "Use for report filters and bookings. Value is { start, end } (CalendarDate). Props: presets (array of { label, range(now) }, [] to hide), visibleMonths, minValue/maxValue. Inline calendar without a field: RangeCalendar.",
} satisfies Meta

export default function Example() {
  const now = today(getLocalTimeZone())
  const [range, setRange] = React.useState<DateRange | null>({ start: now.subtract({ days: 6 }), end: now })
  const days = range ? range.end.compare(range.start) + 1 : 0
  return (
    <div className="flex w-full max-w-md flex-col gap-6">
      <DateRangePicker label="Reporting period" value={range} onChange={setRange} maxValue={now} description={range ? \`\${days} days of data\` : "Pick a period"} />
      <DateRangePicker label="Trip dates" presets={[]} minValue={now} visibleMonths={2} />
    </div>
  )
}
`;export{e as default};