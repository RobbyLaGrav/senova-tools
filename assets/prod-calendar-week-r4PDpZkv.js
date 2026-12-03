var e=`// SPDX-License-Identifier: MIT
// Copyright (c) 2026 Senova Systems LLC and contributors
"use client"
import * as React from "react"
import { CalendarDate } from "@internationalized/date"
import { Clock, MapPin, Plus, Users, Video, X } from "@/components/ui/icons"
import { WeekView, type CalendarEvent } from "@/components/ui/week-view"
import { Calendar } from "@/components/ui/calendar"
import { Button } from "@/components/ui/button"
import { Badge } from "@/components/ui/badge"
import { AvatarGroup } from "@/components/ui/avatar"
import { Switch } from "@/components/ui/switch"
import { Toaster, toast } from "@/components/ui/toast"
import type { Meta } from "@/lib/meta"

export const meta = {
  title: "Calendar: week schedule with mini month",
  description: "A weekly schedule: hour grid with overlapping events laid out side by side and a now line, a mini month to jump weeks, upcoming list and an event detail panel.",
  category: "Productivity",
  tags: ["calendar", "week view", "schedule", "events", "time grid", "meetings"],
  agent: "Use as a week calendar. Replace EVENTS (start/end Dates with tone); picking a day in the mini month moves the week. Event press opens the detail card.",
  height: 840,
} satisfies Meta

const at = (day: number, h: number, m = 0) => new Date(2026, 10, day, h, m)
type Ev = CalendarEvent & { people?: string[] }
const EVENTS: Ev[] = [
  { id: 1, title: "Standup", start: at(23, 9, 30), end: at(23, 9, 45), tone: "neutral" },
  { id: 2, title: "Roadmap sync", start: at(23, 11), end: at(23, 12), tone: "primary", location: "Zoom", people: ["Maya Chen", "Jonas Weber", "Ana Lima"] },
  { id: 3, title: "Lunch with Priya", start: at(23, 12, 30), end: at(23, 13, 30), tone: "success", location: "Tartine" },
  { id: 4, title: "Standup", start: at(24, 9, 30), end: at(24, 9, 45), tone: "neutral" },
  { id: 5, title: "Design review", start: at(24, 14), end: at(24, 15, 30), tone: "violet", location: "Room Atlas", people: ["Lily Chen", "Omar Haddad"] },
  { id: 6, title: "Interview: Aiko", start: at(24, 14, 30), end: at(24, 15, 15), tone: "warning", location: "Zoom", people: ["Aiko Tanaka"] },
  { id: 7, title: "Focus time", start: at(25, 9), end: at(25, 12), tone: "info" },
  { id: 8, title: "Customer call: Kestrel", start: at(25, 15), end: at(25, 16), tone: "primary", location: "Google Meet", people: ["Sofia Lindqvist"] },
  { id: 9, title: "Thanksgiving", start: at(26, 0), allDay: true, tone: "success" },
  { id: 10, title: "Ship v4.12", start: at(27, 10), end: at(27, 11), tone: "destructive", people: ["Kai Brennan", "Mo Farah"] },
  { id: 11, title: "Retro", start: at(27, 16), end: at(27, 17), tone: "primary", location: "Zoom" },
]
const fmt = (x: Date) => x.toLocaleTimeString("en-US", { hour: "numeric", minute: "2-digit" })

export default function ProdCalendarWeek() {
  const [week, setWeek] = React.useState(at(23, 0))
  const [picked, setPicked] = React.useState<Ev | null>(EVENTS[4]!)
  const [weekends, setWeekends] = React.useState(false)
  const [events, setEvents] = React.useState(EVENTS)
  const create = () => {
    const monday = new Date(week); monday.setDate(week.getDate() - ((week.getDay() + 6) % 7))
    const start = new Date(monday.getFullYear(), monday.getMonth(), monday.getDate() + 4, 13)
    const ev: Ev = { id: Date.now(), title: "New event", start, end: new Date(start.getTime() + 60 * 60 * 1000), tone: "primary" }
    setEvents((all) => [...all, ev])
    setPicked(ev)
    toast.success("Event created", { description: \`\${start.toLocaleDateString("en-US", { weekday: "long", month: "short", day: "numeric" })} at 1:00 PM\` })
  }
  const upcoming = events.filter((e) => !e.allDay).slice(0, 4)

  return (
    <div className="flex min-h-[840px] flex-col bg-background lg:flex-row">
      <aside className="hidden flex-col gap-6 border-r p-5 [&_h2]:text-nowrap lg:flex lg:w-80 lg:shrink-0">
        <div className="flex items-center gap-2 font-semibold tracking-tight"><span className="grid size-7 grid-cols-2 gap-0.5 rounded-lg bg-foreground p-1.5">{[0, 1, 2, 3].map((i) => <span key={i} className="rounded-[2px] bg-background" />)}</span>Halcyon Time</div>
        <Button className="w-full" onPress={create}><Plus /> Create</Button>
        <Calendar aria-label="Jump to date" value={new CalendarDate(week.getFullYear(), week.getMonth() + 1, week.getDate())} onChange={(v) => setWeek(new Date(v.year, v.month - 1, v.day))} />
        <Switch isSelected={weekends} onChange={setWeekends} labelPosition="start" size="sm">Show weekends</Switch>
        <div>
          <p className="mb-2 text-xs font-medium uppercase tracking-wider text-muted-foreground">Up next</p>
          <ul className="grid gap-1">
            {upcoming.map((e) => (
              <li key={e.id}><button type="button" onClick={() => setPicked(e)} className="flex w-full items-center gap-3 rounded-lg px-2 py-1.5 text-left text-sm outline-none hover:bg-accent focus-visible:ring-2 focus-visible:ring-ring"><span className="w-16 shrink-0 text-xs tabular-nums text-muted-foreground">{fmt(e.start)}</span><span className="truncate">{e.title}</span></button></li>
            ))}
          </ul>
        </div>
      </aside>

      <main className="relative min-w-0 flex-1 p-3 sm:p-6">
        <WeekView
          events={events}
          week={week}
          onWeekChange={setWeek}
          onEventPress={(e) => setPicked(e as Ev)}
          hideWeekends={!weekends}
          startHour={8}
          endHour={18}
          hourHeight={60}
          maxHeight={680}
          actions={<Badge variant="outline" className="hidden sm:inline-flex">PST</Badge>}
        />
        {picked ? (
          <div className="absolute inset-x-4 bottom-4 z-20 animate-rise rounded-2xl border bg-popover p-5 shadow-xl sm:left-auto sm:right-8 sm:w-80">
            <div className="flex items-start gap-3">
              <span className="mt-1 size-3 shrink-0 rounded-sm bg-primary" />
              <div className="min-w-0 flex-1">
                <p className="font-semibold tracking-tight">{picked.title}</p>
                <p className="mt-0.5 text-sm text-muted-foreground">{picked.start.toLocaleDateString("en-US", { weekday: "long", month: "short", day: "numeric" })}</p>
              </div>
              <Button variant="ghost" size="icon-xs" aria-label="Close" onPress={() => setPicked(null)}><X /></Button>
            </div>
            <div className="mt-4 grid gap-2 text-sm">
              <p className="flex items-center gap-2 text-muted-foreground"><Clock className="size-4" />{picked.allDay ? "All day" : \`\${fmt(picked.start)} – \${picked.end ? fmt(picked.end) : ""}\`}</p>
              {picked.location ? <p className="flex items-center gap-2 text-muted-foreground">{/Zoom|Meet/.test(picked.location) ? <Video className="size-4" /> : <MapPin className="size-4" />}{picked.location}</p> : null}
              {picked.people ? <div className="flex items-center gap-2 text-muted-foreground"><Users className="size-4" /><AvatarGroup people={picked.people.map((name) => ({ name }))} size="xs" />{picked.people.length} guests</div> : null}
            </div>
            {picked.location && /Zoom|Meet/.test(picked.location) ? <Button size="sm" className="mt-4 w-full" onPress={() => toast(\`Joining \${picked.title}\`, { description: \`Opening \${picked.location}…\` })}><Video /> Join meeting</Button> : null}
          </div>
        ) : null}
      </main>
      <Toaster />
    </div>
  )
}
`;export{e as default};