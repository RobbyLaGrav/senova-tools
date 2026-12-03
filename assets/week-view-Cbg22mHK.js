var e=`// SPDX-License-Identifier: MIT
// Copyright (c) 2026 Senova Systems LLC and contributors
import * as React from "react"
import { useLocale } from "react-aria"
import { getLocalTimeZone, startOfWeek, today } from "@internationalized/date"
import { WeekView, type CalendarEvent } from "@/components/ui/week-view"
import type { Meta } from "@/lib/meta"

export const meta = {
  title: "Week View",
  description: "Weekly schedule with hour rows, positioned event blocks that share space when they overlap, an all-day row and a live current-time line.",
  category: "Data Display",
  tags: ["week", "schedule", "calendar", "timetable", "agenda", "time grid", "booking"],
  agent: "Use for schedules and booking UIs. \`events\` [{id, title, start, end, tone, location, allDay}], \`startHour\`/\`endHour\`, \`hourHeight\`, \`hideWeekends\`, \`onEventPress\`; controlled with \`week\`/\`onWeekChange\`. For a month overview use CalendarView.",
} satisfies Meta

// [dayOffsetFromMonday, startHour, durationHours, title, tone, location]
type Seed = [number, number, number, string, CalendarEvent["tone"], string?]
const SEEDS: Seed[] = [
  [0, 9, 0.5, "Standup", "neutral"],
  [0, 10, 1.5, "Northwind QBR", "info", "Zoom"],
  [0, 14, 1, "Demo: Kestrel Bank", "violet", "Room Lisbon"],
  [1, 9, 0.5, "Standup", "neutral"],
  [1, 11, 2, "Security review", "warning", "Room Porto"],
  [1, 11.5, 1, "Hiring panel", "success"],
  [2, 9, 0.5, "Standup", "neutral"],
  [2, 13, 1, "Lunch & learn", "success", "Kitchen"],
  [2, 15, 1.5, "Pricing workshop", "primary", "Room Lisbon"],
  [3, 9, 0.5, "Standup", "neutral"],
  [3, 10, 1, "1:1 Jonah", "neutral"],
  [3, 16, 1, "Renewal call", "info"],
  [4, 9, 0.5, "Standup", "neutral"],
  [4, 12, 1.5, "Board prep", "destructive"],
  [4, 15, 1, "Team retro", "violet"],
]

export default function Example() {
  const { locale } = useLocale()
  const [events] = React.useState<CalendarEvent[]>(() => {
    // Seed the Monday of the week the view opens on (which follows the locale's week start), so events always show.
    const ws = startOfWeek(today(getLocalTimeZone()), locale)
    const first = new Date(ws.year, ws.month - 1, ws.day)
    const monday = new Date(first.getFullYear(), first.getMonth(), first.getDate() + ((8 - first.getDay()) % 7))
    const at = (day: number, h: number) => new Date(monday.getFullYear(), monday.getMonth(), monday.getDate() + day, Math.floor(h), Math.round((h % 1) * 60))
    return [
      ...SEEDS.map(([d, h, dur, title, tone, location], i) => ({ id: i, title, tone, location, start: at(d, h), end: at(d, h + dur) })),
      { id: "ad", title: "Q4 close week", allDay: true, tone: "warning" as const, start: at(3, 0) },
    ]
  })
  const [msg, setMsg] = React.useState("")
  return (
    <div className="flex w-[880px] max-w-full flex-col gap-2">
      <WeekView events={events} startHour={8} endHour={18} maxHeight={380} onEventPress={(e) => setMsg(\`Opened “\${e.title}”\`)} />
      <p className="h-4 text-xs text-muted-foreground">{msg}</p>
    </div>
  )
}
`;export{e as default};