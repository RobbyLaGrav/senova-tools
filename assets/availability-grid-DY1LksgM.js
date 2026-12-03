var e=`// SPDX-License-Identifier: MIT
// Copyright (c) 2026 Senova Systems LLC and contributors
"use client"
import * as React from "react"
import { AvailabilityGrid, summarizeAvailability } from "@/components/ui/availability-grid"
import { Avatar } from "@/components/ui/avatar"
import { Button } from "@/components/ui/button"
import { Toaster, toast } from "@/components/ui/toast"
import { CalendarClock, Eraser } from "@/components/ui/icons"
import type { Meta } from "@/lib/meta"

export const meta = {
  title: "Availability Grid",
  description: "A weekly availability painter: drag across days × hours to paint or erase time, with keyboard support and a readable summary.",
  category: "Collaboration",
  tags: ["availability", "schedule", "when2meet", "shifts", "time grid", "painter", "booking hours"],
  agent: "Use for recurring weekly availability (crew shifts, office hours, meeting polls). Value is an array of \\"day-slot\\" keys via \`value\`/\`onChange\`; set \`startHour\`, \`endHour\`, \`slotMinutes\` (60 or 30). Show \`summarizeAvailability(value, { startHour, slotMinutes })\` beside it. For picking one bookable time use SlotPicker.",
} satisfies Meta

const START = 7
const range = (days: number[], from: number, to: number) => days.flatMap((d) => Array.from({ length: to - from }, (_, i) => \`\${d}-\${from - START + i}\`))
const PRESETS = {
  weekdays: range([0, 1, 2, 3, 4], 9, 17),
  evenings: range([0, 1, 2, 3], 17, 20),
}

export default function Example() {
  const [value, setValue] = React.useState<string[]>([...range([0, 1, 2, 3, 4], 9, 17), ...range([5], 10, 14)])
  const summary = summarizeAvailability(value, { startHour: START })

  return (
    <div className="w-full min-w-0 max-w-3xl rounded-2xl border bg-card p-4 shadow-xs @md:p-5">
      <div className="flex flex-wrap items-start justify-between gap-3">
        <div className="flex min-w-0 items-center gap-3">
          <Avatar name="Theo Park" size="sm" />
          <div className="leading-tight">
            <p className="text-sm font-semibold tracking-tight">Theo Park · weekly availability</p>
            <p className="text-xs text-muted-foreground">Brightside Cleaning Co. · Eastside crew · America/Chicago</p>
          </div>
        </div>
        <div className="flex flex-wrap gap-1.5">
          <Button size="xs" variant="outline" onPress={() => setValue(PRESETS.weekdays)}>Weekdays 9–5</Button>
          <Button size="xs" variant="outline" onPress={() => setValue([...new Set([...value, ...PRESETS.evenings])])}>+ Evenings</Button>
          <Button size="xs" variant="ghost" onPress={() => setValue([])} isDisabled={!value.length}><Eraser /> Clear</Button>
        </div>
      </div>
      <AvailabilityGrid className="mt-4" startHour={START} endHour={21} value={value} onChange={setValue} aria-label="Theo's weekly availability" />
      <div className="mt-4 flex flex-wrap items-center justify-between gap-3 border-t pt-4">
        <p className="flex min-w-0 items-center gap-2 text-sm">
          <CalendarClock className="size-4 shrink-0 text-primary" />
          <span className="min-w-0 break-words">{summary || <span className="text-muted-foreground">No availability painted yet</span>}</span>
          <span className="shrink-0 rounded-full bg-muted px-2 py-0.5 text-xs tabular-nums text-muted-foreground">{value.length} h / week</span>
        </p>
        <Button size="sm" onPress={() => toast.success("Availability saved", { description: summary || "Marked unavailable all week." })}>Save availability</Button>
      </div>
      <Toaster />
    </div>
  )
}
`;export{e as default};