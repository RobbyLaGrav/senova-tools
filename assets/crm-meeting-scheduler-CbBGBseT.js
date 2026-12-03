var e=`// SPDX-License-Identifier: MIT
// Copyright (c) 2026 Senova Systems LLC and contributors
"use client"
import * as React from "react"
import { CalendarCheck, Check, Clock, Globe, MapPin, Plus, Video, X } from "@/components/ui/icons"
import { CalendarDate, isWeekend, getDayOfWeek } from "@internationalized/date"
import { Calendar } from "@/components/ui/calendar"
import { Avatar } from "@/components/ui/avatar"
import { Badge } from "@/components/ui/badge"
import { Button } from "@/components/ui/button"
import { ComboBox, ComboBoxItem } from "@/components/ui/combobox"
import { SegmentedControl, SegmentedControlItem } from "@/components/ui/segmented-control"
import { RadioCards, RadioCard } from "@/components/ui/radio-cards"
import { TextField } from "@/components/ui/text-field"
import { cn } from "@/lib/utils"
import type { Meta } from "@/lib/meta"

export const meta = {
  title: "Meeting scheduler: calendar and time slots",
  description: "Book a meeting from a CRM record: pick a date on the calendar, choose a free slot, set duration and location, add attendees and confirm.",
  category: "CRM",
  tags: ["crm", "meeting", "scheduler", "calendar", "booking", "time slots", "attendees"],
  agent: "Use as a book-meeting panel or page. Replace TEAM, SUGGESTED and the busy-slot logic with free/busy from your calendar API; onConfirm is local only.",
  height: 620,
} satisfies Meta

const TEAM = [
  { id: "maya", name: "Maya Chen", role: "Account Manager" },
  { id: "diego", name: "Diego Alvarez", role: "Crew Lead" },
  { id: "priya", name: "Priya Raman", role: "Sales" },
  { id: "tom", name: "Tom Becker", role: "Operations" },
  { id: "ethan", name: "Ethan Brooks", role: "Halcyon Coworking · COO" },
  { id: "renee", name: "Renee Park", role: "Halcyon Coworking" },
]

const SLOTS = ["8:00", "8:30", "9:00", "9:30", "10:00", "10:30", "11:00", "13:00", "13:30", "14:00", "14:30", "15:00", "15:30", "16:00"]
const START = new CalendarDate(2026, 11, 30)

// Deterministic "busy" pattern so every date has a believable mix.
const isBusy = (d: CalendarDate, slot: string) => (d.day * 7 + SLOTS.indexOf(slot) * 3) % 5 === 0

export default function CrmMeetingScheduler() {
  const [date, setDate] = React.useState<CalendarDate>(new CalendarDate(2026, 12, 2))
  const [slot, setSlot] = React.useState<string | null>("10:00")
  const [duration, setDuration] = React.useState("30")
  const [where, setWhere] = React.useState("video")
  const [attendees, setAttendees] = React.useState(["maya", "ethan"])
  const [confirmed, setConfirmed] = React.useState(false)

  const dayLabel = date.toDate("UTC").toLocaleDateString("en", { weekday: "long", month: "long", day: "numeric", timeZone: "UTC" })
  const people = TEAM.filter((t) => attendees.includes(t.id))

  if (confirmed) {
    return (
      <div className="flex min-h-[620px] items-center justify-center bg-background px-4 text-foreground">
        <div className="w-full max-w-md animate-zoom-in rounded-2xl border bg-card p-8 text-center shadow-sm">
          <span className="mx-auto flex size-14 items-center justify-center rounded-full bg-success/12 text-success"><CalendarCheck className="size-7" /></span>
          <h1 className="mt-4 text-xl font-semibold tracking-tight">Meeting booked</h1>
          <p className="mt-1 text-sm text-muted-foreground">Invites sent to {people.length} attendees.</p>
          <div className="mt-6 rounded-xl border bg-muted/40 p-4 text-left text-sm">
            <div className="font-medium">Halcyon onboarding walkthrough</div>
            <div className="mt-1 text-muted-foreground">{dayLabel} · {slot} · {duration} min</div>
            <div className="mt-3 flex -space-x-2">{people.map((p) => <Avatar key={p.id} name={p.name} size="sm" className="rounded-full ring-2 ring-card" />)}</div>
          </div>
          <Button variant="outline" className="mt-6" onPress={() => setConfirmed(false)}>Book another</Button>
        </div>
      </div>
    )
  }

  return (
    <div className="min-h-[620px] bg-background px-4 py-8 text-foreground sm:px-6">
      <div className="mx-auto max-w-5xl overflow-hidden rounded-2xl border bg-card shadow-sm">
        <div className="grid lg:grid-cols-[260px_minmax(0,1fr)_240px]">
          <div className="border-b p-6 lg:border-b-0 lg:border-r">
            <Avatar name="Maya Chen" size="md" />
            <p className="mt-3 text-sm text-muted-foreground">Maya Chen · Brightside Cleaning</p>
            <h1 className="mt-1 text-xl font-semibold tracking-tight">Halcyon onboarding walkthrough</h1>
            <ul className="mt-4 flex flex-col gap-2 text-sm text-muted-foreground [&_svg]:size-4">
              <li className="flex items-center gap-2"><Clock />{duration} minutes</li>
              <li className="flex items-center gap-2">{where === "video" ? <Video /> : <MapPin />}{where === "video" ? "Google Meet" : "On site · 200 Lavaca St"}</li>
              <li className="flex items-center gap-2"><Globe />Central Time (CT)</li>
            </ul>
            <div className="mt-6 flex flex-col gap-2">
              <span className="text-xs font-medium uppercase tracking-wider text-muted-foreground">Duration</span>
              <SegmentedControl aria-label="Duration" value={duration} onChange={setDuration} fullWidth size="sm">
                <SegmentedControlItem value="15">15m</SegmentedControlItem>
                <SegmentedControlItem value="30">30m</SegmentedControlItem>
                <SegmentedControlItem value="60">60m</SegmentedControlItem>
              </SegmentedControl>
            </div>
            <RadioCards aria-label="Location" value={where} onChange={setWhere} columns={1} className="mt-5">
              <RadioCard value="video" title="Video call" icon={<Video />} className="[&>div]:p-3" />
              <RadioCard value="onsite" title="On site" icon={<MapPin />} className="[&>div]:p-3" />
            </RadioCards>
          </div>

          <div className="flex min-w-0 flex-col gap-4 border-b p-4 sm:flex-row sm:p-6 lg:border-b-0 lg:border-r">
            <div className="flex justify-center [&_h2]:text-nowrap">
              <Calendar
                aria-label="Meeting date"
                value={date}
                onChange={(d) => { setDate(d); setSlot(null) }}
                minValue={START}
                isDateUnavailable={(d) => isWeekend(d, "en-US")}
              />
            </div>
            <div className="min-w-0 flex-1">
              <div className="text-sm font-medium">{dayLabel}</div>
              <div className="mt-3 grid max-h-[340px] grid-cols-3 gap-2 overflow-y-auto pr-1 sm:grid-cols-2">
                {SLOTS.map((s) => {
                  const busy = isBusy(date, s) || (getDayOfWeek(date, "en-US") === 5 && SLOTS.indexOf(s) >= SLOTS.indexOf("15:00"))
                  const active = s === slot
                  return (
                    <Button
                      key={s}
                      variant={active ? "default" : "outline"}
                      size="sm"
                      isDisabled={busy}
                      onPress={() => setSlot(s)}
                      className={cn("tabular-nums", busy && "line-through")}
                    >
                      {s}
                    </Button>
                  )
                })}
              </div>
            </div>
          </div>

          <div className="flex flex-col gap-4 p-6">
            <div>
              <div className="text-xs font-medium uppercase tracking-wider text-muted-foreground">Attendees</div>
              <ul className="mt-3 flex flex-col gap-2.5">
                {people.map((p) => (
                  <li key={p.id} className="flex items-center gap-2.5">
                    <Avatar name={p.name} size="sm" status={isBusy(date, slot ?? "9:00") ? "busy" : "online"} />
                    <div className="min-w-0 flex-1">
                      <div className="truncate text-sm font-medium">{p.name}</div>
                      <div className="truncate text-xs text-muted-foreground">{p.role}</div>
                    </div>
                    <Button variant="ghost" size="icon-xs" aria-label={\`Remove \${p.name}\`} onPress={() => setAttendees((a) => a.filter((x) => x !== p.id))}><X /></Button>
                  </li>
                ))}
              </ul>
              <ComboBox
                aria-label="Add attendee"
                placeholder="Add people…"
                icon={<Plus className="size-4" />}
                className="mt-3"
                selectedKey={null}
                onSelectionChange={(k) => k && setAttendees((a) => (a.includes(String(k)) ? a : [...a, String(k)]))}
                items={TEAM.filter((t) => !attendees.includes(t.id))}
              >
                {(t) => <ComboBoxItem id={t.id} textValue={t.name} icon={<Avatar name={t.name} size="xs" />} description={t.role}>{t.name}</ComboBoxItem>}
              </ComboBox>
            </div>
            <TextField label="Agenda" multiline rows={3} defaultValue="Walk floors 2–4, confirm keys and alarm codes, agree on supply storage." />
            <div className="mt-auto rounded-xl bg-muted/50 p-3 text-sm">
              {slot ? (
                <><Badge variant="soft" className="mb-1.5">Selected</Badge><div className="font-medium">{dayLabel}</div><div className="text-muted-foreground">{slot} · {duration} min</div></>
              ) : (
                <span className="text-muted-foreground">Pick a time to continue.</span>
              )}
            </div>
            <Button isDisabled={!slot || people.length === 0} onPress={() => setConfirmed(true)}><Check /> Confirm meeting</Button>
          </div>
        </div>
      </div>
    </div>
  )
}
`;export{e as default};