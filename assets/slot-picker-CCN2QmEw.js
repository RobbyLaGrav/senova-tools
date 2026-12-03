var e=`// SPDX-License-Identifier: MIT
// Copyright (c) 2026 Senova Systems LLC and contributors
"use client"
import * as React from "react"
import { SlotPicker, formatSlotTime, type SlotDay, type SlotSelection } from "@/components/ui/slot-picker"
import { Button } from "@/components/ui/button"
import { Toaster, toast } from "@/components/ui/toast"
import { SparkleClean } from "@/components/ui/icons"
import type { Meta } from "@/lib/meta"

export const meta = {
  title: "Slot Picker",
  description: "Booking picker: choose a day from a strip, then a time slot grouped by part of day, with unavailable slots, time zone note and a summary.",
  category: "Collaboration",
  tags: ["booking", "appointment", "calendly", "time slot", "schedule", "reservation", "availability"],
  agent: "Use on booking and scheduling pages. Pass \`days\` ({ date: ISO, slots: [{ time: \\"09:30\\", available }] }), \`durationMinutes\`, \`timeZone\`; read the choice from \`value\`/\`onChange\`; put the confirm Button in \`action\`. For painting recurring availability use AvailabilityGrid; for any date use DatePicker.",
} satisfies Meta

const TIMES = ["08:00", "08:30", "09:00", "10:00", "10:30", "11:30", "13:00", "14:00", "14:30", "15:30", "17:00", "17:30"]
const DAYS: SlotDay[] = ["2026-12-01", "2026-12-02", "2026-12-03", "2026-12-04", "2026-12-05", "2026-12-06", "2026-12-07"].map((date, d) => ({
  date,
  slots: d === 5 ? [] : TIMES.filter((_, i) => !(d === 4 && i > 7)).map((time, i) => ({ time, available: (i * 7 + d * 3) % 5 !== 0 && !(d === 2 && i < 4) })),
}))

export default function Example() {
  const [value, setValue] = React.useState<SlotSelection | null>(null)
  const [booked, setBooked] = React.useState<SlotSelection | null>(null)
  return (
    <div className="w-full max-w-2xl rounded-2xl border bg-card p-5 shadow-xs">
      <div className="mb-4 flex items-center gap-3">
        <span className="flex size-10 items-center justify-center rounded-xl bg-gradient-to-br from-brand-from to-brand-to text-white"><SparkleClean className="size-5" /></span>
        <div className="leading-tight">
          <p className="text-base font-semibold tracking-tight">Free in-home estimate</p>
          <p className="text-xs text-muted-foreground">Brightside Cleaning Co. · 30 min walkthrough with a crew lead</p>
        </div>
      </div>
      <SlotPicker
        days={DAYS.map((d) => booked && d.date === booked.date ? { ...d, slots: d.slots.map((s) => s.time === booked.time ? { ...s, available: false } : s) } : d)}
        timeZone="America/Chicago"
        value={value}
        onChange={setValue}
        action={
          <Button
            size="sm"
            onPress={() => {
              if (!value) return
              setBooked(value)
              setValue(null)
              toast.success("Estimate booked", { description: \`Theo will arrive at \${formatSlotTime(value.time)}. A confirmation is on its way.\` })
            }}
          >
            Confirm booking
          </Button>
        }
      />
      <Toaster />
    </div>
  )
}
`;export{e as default};