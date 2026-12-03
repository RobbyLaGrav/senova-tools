var e=`// SPDX-License-Identifier: MIT
// Copyright (c) 2026 Senova Systems LLC and contributors
import * as React from "react"
import { Plus } from "@/components/ui/icons"
import { CalendarView, type CalendarEvent } from "@/components/ui/calendar-view"
import { Button } from "@/components/ui/button"
import type { Meta } from "@/lib/meta"

export const meta = {
  title: "Calendar View",
  description: "Month event calendar with event chips, all-day bars, a '+N more' popover, today highlight and locale-aware navigation.",
  category: "Data Display",
  tags: ["calendar", "month view", "events", "schedule", "agenda", "planner"],
  agent: "Use for scheduling screens and content calendars. \`events\` [{id, title, start: Date, allDay, tone}], \`onEventPress\`, \`onDayPress\`, \`maxEventsPerDay\`, \`actions\` slot for buttons; controlled via \`month\`/\`onMonthChange\`. For hour-by-hour layout use WeekView; for picking a date use Calendar/DatePicker.",
} satisfies Meta

type Seed = [day: number, hour: number | null, title: string, tone: CalendarEvent["tone"]]
const SEEDS: Seed[] = [
  [-2, 10, "Pipeline review", "primary"],
  [0, 9, "Standup", "neutral"],
  [0, 11, "Northwind QBR", "info"],
  [0, 14, "Demo: Kestrel", "violet"],
  [0, 16, "1:1 with Jonah", "neutral"],
  [1, null, "Security review", "warning"],
  [2, 13, "Lunch & learn", "success"],
  [3, 15, "Renewal call", "info"],
  [5, null, "Lumen offsite", "success"],
  [6, null, "Lumen offsite", "success"],
  [8, 10, "Board prep", "destructive"],
  [9, 9, "Hiring sync", "neutral"],
  [-6, 11, "Contract signed", "success"],
  [-8, 15, "Webinar: AI in sales", "violet"],
  [12, 14, "Quarterly planning", "primary"],
  [-12, null, "Payroll", "neutral"],
  // Spread across a few weeks either side of today so the whole month has events, whatever the date.
  [-25, 10, "Tidal kickoff", "info"],
  [-23, 14, "Pricing review", "primary"],
  [-20, null, "Sales kickoff", "success"],
  [-18, 9, "Hiring sync", "neutral"],
  [-15, 11, "Orbit demo", "violet"],
  [-10, 16, "Forecast call", "primary"],
  [15, 11, "Advisory board", "info"],
  [17, null, "Payroll", "neutral"],
  [19, 15, "Renewal: Halcyon", "warning"],
  [22, 10, "Pipeline review", "primary"],
  [25, 13, "Team lunch", "success"],
]

export default function Example() {
  const [events, setEvents] = React.useState<CalendarEvent[]>(() => {
    const now = new Date()
    return SEEDS.map(([day, hour, title, tone], i) => {
      const d = new Date(now.getFullYear(), now.getMonth(), now.getDate() + day, hour ?? 0, hour ? (i % 2) * 30 : 0)
      return { id: i, title, start: d, allDay: hour == null, tone }
    })
  })
  const [picked, setPicked] = React.useState<string>("Click an event or a day")
  return (
    <div className="flex w-[880px] max-w-full flex-col gap-2">
      <CalendarView
        events={events}
        onEventPress={(e) => setPicked(\`Opened “\${e.title}”\`)}
        onDayPress={(d) => setPicked(\`Selected \${d.toDateString()}\`)}
        actions={
          <Button
            size="sm"
            onPress={() => {
              const now = new Date()
              const start = new Date(now.getFullYear(), now.getMonth(), now.getDate() + 1, 10, 0)
              setEvents((list) => [...list, { id: list.length, title: "New event", start, allDay: false, tone: "primary" }])
              setPicked(\`Created “New event” on \${start.toDateString()} at 10:00\`)
            }}
          >
            <Plus /> New event
          </Button>
        }
      />
      <p className="text-xs text-muted-foreground">{picked}</p>
    </div>
  )
}
`;export{e as default};