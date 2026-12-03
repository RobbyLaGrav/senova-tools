var e=`// SPDX-License-Identifier: MIT
// Copyright (c) 2026 Senova Systems LLC and contributors
import * as React from "react"
import { Time } from "@internationalized/date"
import { TimeField } from "@/components/ui/time-field"
import type { Meta } from "@/lib/meta"

export const meta = {
  title: "Time Field",
  description: "Segmented time input that follows the user's 12 or 24 hour locale, with optional seconds and bounds.",
  category: "Pickers",
  tags: ["time", "clock", "hour", "minute", "schedule"],
  agent: "Use for typing a time of day. Values are Time objects from @internationalized/date. Props: granularity ('hour' | 'minute' | 'second'), hourCycle (12 | 24), minValue/maxValue. For a date and time together use DateTimePicker.",
} satisfies Meta

export default function Example() {
  const [start, setStart] = React.useState<Time | null>(new Time(9, 0))
  const [end, setEnd] = React.useState<Time | null>(new Time(17, 30))
  const minutes = start && end ? end.compare(start) / 60000 : 0
  const hours = Math.max(0, minutes / 60)
  return (
    <div className="flex w-full max-w-xl flex-col gap-6">
      <div className="grid gap-4 @md:grid-cols-2">
        <TimeField label="Opens" value={start} onChange={setStart} />
        <TimeField label="Closes" value={end} onChange={setEnd} minValue={start ?? undefined} errorMessage="Must be after opening time." validationBehavior="aria" />
      </div>
      <div className="grid gap-4 @md:grid-cols-2">
        <TimeField label="24-hour, with seconds" hourCycle={24} granularity="second" defaultValue={new Time(23, 45, 10)} />
        <TimeField label="No icon" showIcon={false} defaultValue={new Time(7, 15)} isDisabled description="Disabled" />
      </div>
      <p className="text-sm text-muted-foreground">
        Open for <span className="font-medium tabular-nums text-foreground">{hours.toFixed(1)} hours</span> a day.
      </p>
    </div>
  )
}
`;export{e as default};