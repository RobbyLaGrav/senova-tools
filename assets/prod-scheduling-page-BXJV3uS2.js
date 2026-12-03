var e=`// SPDX-License-Identifier: MIT
// Copyright (c) 2026 Senova Systems LLC and contributors
"use client"
import * as React from "react"
import { Form } from "react-aria-components"
import { CalendarDate, getDayOfWeek, isWeekend } from "@internationalized/date"
import { ArrowLeft, CalendarCheck, Clock, Globe, Video } from "@/components/ui/icons"
import { Calendar } from "@/components/ui/calendar"
import { Button } from "@/components/ui/button"
import { Avatar } from "@/components/ui/avatar"
import { TextField } from "@/components/ui/text-field"
import { SegmentedControl, SegmentedControlItem } from "@/components/ui/segmented-control"
import { cn } from "@/lib/utils"
import type { Meta } from "@/lib/meta"

export const meta = {
  title: "Scheduling: public booking page",
  description: "A Cal.com-style booking page: host profile and meeting details, a month calendar with unavailable days, time slots in 12h or 24h, a details form and a booking confirmation.",
  category: "Productivity",
  tags: ["scheduling", "booking", "calendly", "cal.com", "appointments", "time slots", "calendar"],
  agent: "Use as a public /book page. Replace HOST and slotsFor() with real availability from your calendar API; submit the form to create the booking.",
  height: 760,
} satisfies Meta

const HOST = { name: "Ravi Menon", role: "Solutions Engineer at Lattice", event: "Product demo", duration: 30, desc: "A tailored walkthrough of Lattice for your team, plus time for your questions." }
const TODAY = new CalendarDate(2026, 11, 28)

function slotsFor(d: CalendarDate) {
  const seed = (d.day * 7 + getDayOfWeek(d, "en-US")) % 5
  const all = ["09:00", "09:30", "10:00", "10:30", "11:00", "13:00", "13:30", "14:00", "15:00", "15:30", "16:00", "16:30"]
  return all.filter((_, i) => (i + seed) % 3 !== 0)
}
const to12 = (t: string) => { const [h, m] = t.split(":").map(Number); return \`\${((h! + 11) % 12) + 1}:\${String(m).padStart(2, "0")}\${h! < 12 ? "am" : "pm"}\` }

export default function ProdSchedulingPage() {
  const [date, setDate] = React.useState<CalendarDate>(new CalendarDate(2026, 12, 2))
  const [slot, setSlot] = React.useState<string | null>(null)
  const [fmt, setFmt] = React.useState("12h")
  const [step, setStep] = React.useState<"pick" | "form" | "done">("pick")
  const [name, setName] = React.useState("")
  const slots = slotsFor(date)
  const label = (t: string) => (fmt === "12h" ? to12(t) : t)
  const dateText = new Date(date.year, date.month - 1, date.day).toLocaleDateString("en-US", { weekday: "long", month: "long", day: "numeric" })

  return (
    <div className="flex min-h-[760px] items-center justify-center bg-muted/40 px-3 py-8 sm:px-6">
      <div className="w-full max-w-5xl overflow-hidden rounded-2xl border bg-card shadow-xl">
        {step === "done" ? (
          <div className="flex animate-rise flex-col items-center px-6 py-16 text-center">
            <span className="flex size-14 items-center justify-center rounded-full bg-success/12 text-success"><CalendarCheck className="size-7" /></span>
            <h1 className="mt-5 text-2xl font-semibold tracking-tight">You're booked{name ? \`, \${name.split(" ")[0]}\` : ""}</h1>
            <p className="mt-2 text-muted-foreground">A calendar invite is on its way to your inbox.</p>
            <dl className="mt-8 grid w-full max-w-sm gap-3 rounded-xl border p-5 text-left text-sm">
              <div className="flex justify-between gap-4"><dt className="text-muted-foreground">What</dt><dd className="font-medium">{HOST.event} with {HOST.name}</dd></div>
              <div className="flex justify-between gap-4"><dt className="text-muted-foreground">When</dt><dd className="text-right font-medium">{dateText}<br />{slot ? label(slot) : ""} · {HOST.duration} min</dd></div>
              <div className="flex justify-between gap-4"><dt className="text-muted-foreground">Where</dt><dd className="font-medium">Google Meet</dd></div>
            </dl>
            <Button variant="outline" className="mt-6" onPress={() => { setStep("pick"); setSlot(null) }}>Book another time</Button>
          </div>
        ) : (
          <div className="grid md:grid-cols-[280px_1fr] lg:grid-cols-[300px_1fr_240px]">
            <div className="border-b p-6 md:border-b-0 md:border-r">
              <Avatar name={HOST.name} size="lg" />
              <p className="mt-4 text-sm text-muted-foreground">{HOST.name}</p>
              <h1 className="text-2xl font-semibold tracking-tight">{HOST.event}</h1>
              <ul className="mt-5 grid gap-3 text-sm text-muted-foreground">
                <li className="flex items-center gap-2.5"><Clock className="size-4" />{HOST.duration} min</li>
                <li className="flex items-center gap-2.5"><Video className="size-4" />Google Meet</li>
                <li className="flex items-center gap-2.5"><Globe className="size-4" />America/Los Angeles</li>
                {slot ? <li className="flex items-start gap-2.5 font-medium text-foreground"><CalendarCheck className="mt-0.5 size-4" />{dateText}, {label(slot)}</li> : null}
              </ul>
              <p className="mt-5 text-sm leading-relaxed text-muted-foreground">{HOST.desc}</p>
            </div>

            {step === "pick" ? (
              <>
                <div className="flex justify-center border-b [&_h2]:text-nowrap p-4 sm:p-6 lg:border-b-0 lg:border-r">
                  <Calendar
                    aria-label="Pick a date"
                    value={date}
                    onChange={(v) => { setDate(v as CalendarDate); setSlot(null) }}
                    minValue={TODAY}
                    isDateUnavailable={(d) => isWeekend(d, "en-US") || d.day === 8 || d.day === 24}
                  />
                </div>
                <div className="p-4 sm:p-6 md:col-span-2 lg:col-span-1">
                  <div className="flex items-center justify-between gap-2">
                    <p className="text-sm font-semibold">{new Date(date.year, date.month - 1, date.day).toLocaleDateString("en-US", { weekday: "short", day: "numeric" })}</p>
                    <SegmentedControl aria-label="Time format" size="sm" value={fmt} onChange={setFmt}><SegmentedControlItem value="12h">12h</SegmentedControlItem><SegmentedControlItem value="24h">24h</SegmentedControlItem></SegmentedControl>
                  </div>
                  <div className="mt-4 grid max-h-[440px] grid-cols-3 gap-2 overflow-y-auto pr-1 lg:grid-cols-1">
                    {slots.map((t) => (
                      <div key={t} className="flex gap-1.5">
                        <Button variant="outline" onPress={() => setSlot(t)} className={cn("flex-1 tabular-nums", slot === t && "bg-foreground text-background data-[hovered]:bg-foreground/90 data-[hovered]:text-background")}>{label(t)}</Button>
                        {slot === t ? <Button className="animate-fade-in" onPress={() => setStep("form")}>Next</Button> : null}
                      </div>
                    ))}
                  </div>
                </div>
              </>
            ) : (
              <Form className="grid animate-fade-in content-start gap-4 p-6 lg:col-span-2" onSubmit={(e) => { e.preventDefault(); setStep("done") }}>
                <Button variant="ghost" size="sm" className="-ml-2 w-fit text-muted-foreground" onPress={() => setStep("pick")}><ArrowLeft /> Back</Button>
                <TextField label="Your name" name="name" value={name} onChange={setName} isRequired autoFocus />
                <TextField label="Email" name="email" type="email" isRequired />
                <TextField label="Company" name="company" />
                <TextField label="What would you like to cover?" name="notes" multiline rows={3} placeholder="Our team of 40 is evaluating…" />
                <p className="text-xs text-muted-foreground">By booking you agree to Lattice's terms and privacy policy.</p>
                <Button type="submit" size="lg" className="w-fit">Confirm booking</Button>
              </Form>
            )}
          </div>
        )}
      </div>
    </div>
  )
}
`;export{e as default};