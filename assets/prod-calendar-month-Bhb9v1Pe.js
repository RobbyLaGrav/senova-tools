var e=`// SPDX-License-Identifier: MIT
// Copyright (c) 2026 Senova Systems LLC and contributors
"use client"
import * as React from "react"
import { Form } from "react-aria-components"
import { CalendarPlus, Clock, MapPin, Plus, Users, Video } from "@/components/ui/icons"
import { CalendarView, eventToneClasses, type CalendarEvent, type EventTone } from "@/components/ui/calendar-view"
import { Button } from "@/components/ui/button"
import { Dialog, DialogContent, DialogHeader, DialogTitle, DialogFooter } from "@/components/ui/dialog"
import { TextField } from "@/components/ui/text-field"
import { Select, SelectItem } from "@/components/ui/select"
import { Checkbox } from "@/components/ui/checkbox"
import { cn } from "@/lib/utils"
import type { Meta } from "@/lib/meta"

export const meta = {
  title: "Calendar: month view with agenda and create dialog",
  description: "A month calendar app: event chips by calendar color, a sidebar with calendar toggles and the selected day's agenda, and a New event dialog that adds events to the grid.",
  category: "Productivity",
  tags: ["calendar", "month view", "events", "schedule", "agenda", "google calendar"],
  agent: "Use as a calendar screen. Replace EVENTS and CALENDARS with your data; the create dialog appends to local state, send it to your API instead.",
  height: 820,
} satisfies Meta

const d = (day: number, h = 9, m = 0) => new Date(2026, 10, day, h, m)
const CALENDARS: { id: EventTone; name: string }[] = [
  { id: "primary", name: "Work" }, { id: "info", name: "Product launches" }, { id: "success", name: "Personal" }, { id: "violet", name: "Hiring" },
]
const SEED: (CalendarEvent & { tone: EventTone })[] = [
  { id: 1, title: "Sprint planning", start: d(2, 10), end: d(2, 11), tone: "primary", location: "Zoom" },
  { id: 2, title: "Design crit", start: d(4, 14), end: d(4, 15), tone: "primary" },
  { id: 3, title: "Dentist", start: d(6, 8, 30), end: d(6, 9, 30), tone: "success", location: "Union Sq" },
  { id: 4, title: "v4.12 release", start: d(10), allDay: true, tone: "info" },
  { id: 5, title: "Onsite: senior PM", start: d(11, 13), end: d(11, 16), tone: "violet" },
  { id: 6, title: "1:1 with Maya", start: d(12, 11), end: d(12, 11, 30), tone: "primary" },
  { id: 7, title: "Board meeting", start: d(17, 9), end: d(17, 12), tone: "primary", location: "HQ · Room Atlas" },
  { id: 8, title: "Climbing", start: d(17, 18), end: d(17, 20), tone: "success" },
  { id: 9, title: "Phone screen: Aiko", start: d(17, 15), end: d(17, 15, 45), tone: "violet" },
  { id: 10, title: "Customer webinar", start: d(19, 16), end: d(19, 17), tone: "info" },
  { id: 11, title: "Thanksgiving", start: d(26), allDay: true, tone: "success" },
  { id: 12, title: "Q1 roadmap review", start: d(30, 10), end: d(30, 12), tone: "primary", location: "Zoom" },
  { id: 13, title: "Offer call", start: d(30, 15), end: d(30, 15, 30), tone: "violet" },
  { id: 14, title: "Retro", start: d(24, 16), end: d(24, 17), tone: "primary" },
]
const fmt = (x: Date) => x.toLocaleTimeString("en-US", { hour: "numeric", minute: "2-digit" })

export default function ProdCalendarMonth() {
  const [events, setEvents] = React.useState(SEED)
  const [on, setOn] = React.useState<Set<EventTone>>(new Set(CALENDARS.map((c) => c.id)))
  const [day, setDay] = React.useState(d(17))
  const [open, setOpen] = React.useState(false)
  const shown = events.filter((e) => on.has(e.tone))
  const agenda = shown.filter((e) => e.start.toDateString() === day.toDateString()).sort((a, b) => a.start.getTime() - b.start.getTime())

  return (
    <div className="flex min-h-[820px] flex-col bg-background lg:flex-row">
      <aside className="flex flex-col gap-6 border-b p-5 lg:w-72 lg:shrink-0 lg:border-b-0 lg:border-r">
        <div className="flex items-center gap-2 font-semibold tracking-tight"><span className="flex size-7 items-center justify-center rounded-lg bg-primary text-xs font-bold text-primary-foreground">28</span>Cadence Calendar</div>
        <Button className="w-full" onPress={() => setOpen(true)}><Plus /> New event</Button>
        <section aria-label="Calendars" className="hidden lg:block">
          <p className="mb-2 text-xs font-medium uppercase tracking-wider text-muted-foreground">My calendars</p>
          <div className="grid gap-2.5">
            {CALENDARS.map((c) => (
              <Checkbox key={c.id} isSelected={on.has(c.id)} onChange={(v) => setOn((s) => { const n = new Set(s); if (v) n.add(c.id); else n.delete(c.id); return n })}>
                <span className="flex items-center gap-2"><span className={cn("size-2.5 rounded-sm", eventToneClasses[c.id].dot)} />{c.name}</span>
              </Checkbox>
            ))}
          </div>
        </section>
        <section aria-label="Agenda" className="min-h-0 flex-1">
          <p className="text-xs font-medium uppercase tracking-wider text-muted-foreground">{day.toLocaleDateString("en-US", { weekday: "long" })}</p>
          <p className="text-2xl font-semibold tracking-tight">{day.toLocaleDateString("en-US", { month: "long", day: "numeric" })}</p>
          <ul className="mt-4 grid gap-2">
            {agenda.map((e) => (
              <li key={e.id} className={cn("rounded-xl border-l-[3px] bg-muted/50 p-3", eventToneClasses[e.tone].border)}>
                <p className="text-sm font-medium">{e.title}</p>
                <p className="mt-1 flex items-center gap-1.5 text-xs text-muted-foreground"><Clock className="size-3" />{e.allDay ? "All day" : \`\${fmt(e.start)} – \${e.end ? fmt(e.end) : ""}\`}</p>
                {e.location ? <p className="mt-0.5 flex items-center gap-1.5 text-xs text-muted-foreground">{e.location === "Zoom" ? <Video className="size-3" /> : <MapPin className="size-3" />}{e.location}</p> : null}
              </li>
            ))}
            {agenda.length === 0 ? <li className="rounded-xl border border-dashed p-4 text-center text-sm text-muted-foreground">Nothing scheduled. <button type="button" className="font-medium text-primary hover:underline" onClick={() => setOpen(true)}>Add an event</button></li> : null}
          </ul>
        </section>
      </aside>

      <main className="min-w-0 flex-1 p-3 sm:p-6">
        <CalendarView
          events={shown}
          defaultMonth={d(1)}
          onDayPress={setDay}
          onEventPress={(e) => setDay(e.start)}
          actions={<Button size="sm" variant="outline" className="hidden sm:inline-flex" onPress={() => setOpen(true)}><CalendarPlus /> Add</Button>}
        />
      </main>

      <Dialog isOpen={open} onOpenChange={setOpen}>
        <DialogContent>
          {({ close }) => (
            <Form
              className="grid gap-4"
              onSubmit={(e) => {
                e.preventDefault()
                const f = new FormData(e.currentTarget)
                const [h, m] = String(f.get("time") || "10:00").split(":").map(Number)
                const start = new Date(day); start.setHours(h ?? 10, m ?? 0)
                setEvents((all) => [...all, { id: Date.now(), title: String(f.get("title")), start, end: new Date(start.getTime() + 3600000), tone: (f.get("cal") as EventTone) || "primary", location: String(f.get("where") || "") || undefined }])
                close()
              }}
            >
              <DialogHeader><DialogTitle>New event</DialogTitle><p className="text-sm text-muted-foreground">{day.toLocaleDateString("en-US", { weekday: "long", month: "long", day: "numeric" })}</p></DialogHeader>
              <TextField label="Title" name="title" placeholder="Coffee with Priya" isRequired autoFocus />
              <div className="grid grid-cols-2 gap-3">
                <TextField label="Start time" name="time" type="time" defaultValue="10:00" />
                <Select label="Calendar" name="cal" defaultSelectedKey="primary">{CALENDARS.map((c) => <SelectItem key={c.id} id={c.id}>{c.name}</SelectItem>)}</Select>
              </div>
              <TextField label="Location" name="where" placeholder="Zoom, or an address" />
              <p className="flex items-center gap-2 text-xs text-muted-foreground"><Users className="size-3.5" />Guests can be added after creating.</p>
              <DialogFooter><Button variant="ghost" onPress={close}>Cancel</Button><Button type="submit">Create event</Button></DialogFooter>
            </Form>
          )}
        </DialogContent>
      </Dialog>
    </div>
  )
}
`;export{e as default};