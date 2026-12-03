var e=`// SPDX-License-Identifier: MIT
// Copyright (c) 2026 Senova Systems LLC and contributors
import * as React from "react"
import { CalendarDate, getLocalTimeZone, today } from "@internationalized/date"
import { MonthGrid, MonthPicker } from "@/components/ui/month-picker"
import type { Meta } from "@/lib/meta"

export const meta = {
  title: "Month Picker",
  description: "Pick a month and year from a 4×3 grid with year navigation, inline or in a popover field.",
  category: "Pickers",
  tags: ["month", "year", "billing period", "expiry", "report"],
  agent: "Use when the day does not matter (billing period, monthly report, card expiry). Value is a CalendarDate on day 1. MonthPicker is the field + popover; MonthGrid is the inline grid. Props: value/onChange, minValue/maxValue.",
} satisfies Meta

export default function Example() {
  const now = today(getLocalTimeZone())
  const [period, setPeriod] = React.useState<CalendarDate | null>(new CalendarDate(now.year, now.month, 1))
  return (
    <div className="flex flex-col items-center gap-8 @xl:flex-row @xl:items-start">
      <div className="rounded-2xl border bg-card p-4 shadow-sm">
        <MonthGrid aria-label="Report month" value={period} onChange={setPeriod} maxValue={now} />
      </div>
      <div className="flex w-64 flex-col gap-5">
        <MonthPicker label="Billing period" value={period} onChange={setPeriod} maxValue={now} />
        <MonthPicker label="Card expiry" minValue={now} placeholder="MM / YYYY" />
      </div>
    </div>
  )
}
`;export{e as default};