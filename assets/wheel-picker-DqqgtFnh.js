var e=`// SPDX-License-Identifier: MIT
// Copyright (c) 2026 Senova Systems LLC and contributors
import * as React from "react"
import { Bath, Bed, CalendarCheck, Heart, MapPin } from "@/components/ui/icons"
import { TimeWheel, WheelPicker, type TimeWheelValue, type WheelOption } from "@/components/ui/wheel-picker"
import { DeviceFrame } from "@/components/ui/device-frame"
import { Avatar } from "@/components/ui/avatar"
import { Button } from "@/components/ui/button"
import { toast } from "@/components/ui/toast"
import type { Meta } from "@/lib/meta"

export const meta = {
  title: "Wheel Picker",
  description: "Scroll-snap wheel pickers for phones, with tilted, fading rows, momentum and snap, mouse wheel and drag, and keyboard spinbutton columns, plus a ready-made TimeWheel.",
  category: "Mobile",
  tags: ["mobile", "ios", "picker", "time picker", "date wheel", "spinner", "drum", "scroll snap", "rolodex"],
  agent: "Use on phone screens for picking from an ordered list (time, date, count). <WheelPicker options value onChange label/> for one column, or WheelColumn children (each needs aria-label) for several; <TimeWheel value={{hour, minute}} onChange hourCycle={12|24} minuteStep minTime maxTime/> for times. rowHeight and visibleRows size it. On desktop forms prefer Select, TimeField or DatePicker.",
} satisfies Meta

const DAY = 86_400_000

function useVisitDays() {
  return React.useMemo(() => {
    const start = new Date()
    start.setHours(0, 0, 0, 0)
    return Array.from({ length: 21 }, (_, i): WheelOption<string> & { date: Date } => {
      const d = new Date(start.getTime() + i * DAY)
      const label = i === 0 ? "Today" : i === 1 ? "Tomorrow" : d.toLocaleDateString(undefined, { weekday: "short", month: "short", day: "numeric" })
      // The leasing office is closed on Sundays.
      return { value: d.toISOString().slice(0, 10), label, date: d, isDisabled: d.getDay() === 0, textValue: d.toLocaleDateString(undefined, { weekday: "long", month: "long", day: "numeric" }) }
    })
  }, [])
}

const fmtTime = (t: TimeWheelValue) => \`\${t.hour % 12 === 0 ? 12 : t.hour % 12}:\${String(t.minute).padStart(2, "0")} \${t.hour >= 12 ? "PM" : "AM"}\`

const ROOMS: WheelOption<number>[] = Array.from({ length: 10 }, (_, i) => ({ value: i + 1, label: String(i + 1) }))

function VisitPhone() {
  const days = useVisitDays()
  const [day, setDay] = React.useState(() => days.find((d) => !d.isDisabled && d.label !== "Today")?.value ?? days[1]!.value)
  const [time, setTime] = React.useState<TimeWheelValue>({ hour: 10, minute: 30 })
  const [booked, setBooked] = React.useState<string | null>(null)
  const [saved, setSaved] = React.useState(false)
  const chosen = days.find((d) => d.value === day)!
  const summary = \`\${chosen.date.toLocaleDateString(undefined, { weekday: "long", month: "short", day: "numeric" })} at \${fmtTime(time)}\`

  return (
    <DeviceFrame width={300}>
      <div className="flex size-full flex-col bg-muted/60 text-foreground">
        {/* Listing header: a CSS photo stand-in. */}
        <div className="relative h-40 shrink-0 bg-gradient-to-br from-chart-2/70 via-info/50 to-chart-4/60">
          <div className="absolute inset-x-6 bottom-0 h-16 rounded-t-lg bg-background/25" />
          <div className="absolute bottom-0 left-10 h-24 w-14 rounded-t-md bg-background/35" />
          <div className="absolute bottom-0 right-12 h-20 w-20 rounded-t-md bg-background/30" />
          <div className="absolute inset-x-3 top-11 flex justify-between">
            <span className="flex h-6 items-center rounded-full bg-background/60 px-2 text-[11px] font-medium tabular-nums backdrop-blur">1 / 12</span>
            <Button size="icon-sm" variant="glass" aria-label="Save listing" aria-pressed={saved} onPress={() => setSaved((v) => !v)}>
              <Heart className={saved ? "fill-destructive text-destructive" : undefined} />
            </Button>
          </div>
        </div>
        <div className="px-4 pt-3">
          <div className="flex items-baseline justify-between gap-2">
            <h3 className="text-[17px] font-semibold tracking-tight">Harbor Loft</h3>
            <span className="text-[15px] font-semibold tabular-nums">$3,150<span className="text-xs font-normal text-muted-foreground">/mo</span></span>
          </div>
          <p className="mt-0.5 flex items-center gap-3 text-xs text-muted-foreground [&_svg]:size-3.5">
            <span className="flex items-center gap-1"><MapPin aria-hidden /> Ballard</span>
            <span className="flex items-center gap-1"><Bed aria-hidden /> 2 bd</span>
            <span className="flex items-center gap-1"><Bath aria-hidden /> 1 ba</span>
          </p>
          <p className="mt-2 text-xs leading-relaxed text-muted-foreground">Corner unit over the marina with in-unit laundry and a bike room. Available January 1.</p>
        </div>

        {/* Bottom sheet */}
        <section aria-labelledby="visit-h" className="mt-auto rounded-t-[1.75rem] border-t bg-card px-3 pb-5 pt-2 shadow-lg">
          <div aria-hidden className="mx-auto mb-2 h-1 w-9 rounded-full bg-muted-foreground/30" />
          <div className="flex items-center justify-between px-1">
            <h4 id="visit-h" className="text-[15px] font-semibold tracking-tight">Schedule a visit</h4>
            <span className="text-[11px] text-muted-foreground">Open 9 AM – 6 PM</span>
          </div>
          {booked ? (
            <div className="flex min-h-[268px] animate-fade-in flex-col items-center justify-center gap-2 px-2 text-center">
              <span className="flex size-11 items-center justify-center rounded-full bg-success/15 text-success"><CalendarCheck className="size-5" /></span>
              <p className="text-sm font-semibold">Visit requested</p>
              <p className="text-xs text-muted-foreground">{booked}. Mia confirms by text within the hour.</p>
              <Button size="sm" variant="ghost" autoFocus onPress={() => setBooked(null)}>Change time</Button>
            </div>
          ) : (
            <>
              <div className="mt-2 flex">
                <WheelPicker aria-label="Visit date" rowHeight={32} options={days} value={day} onChange={setDay} className="w-[47%] [&_[role=spinbutton]]:pr-0" />
                <TimeWheel aria-label="Visit time" rowHeight={32} value={time} onChange={setTime} minuteStep={15} minTime={{ hour: 9, minute: 0 }} maxTime={{ hour: 18, minute: 0 }} className="flex-1" />
              </div>
              <div className="mt-3 flex items-center gap-2.5 rounded-xl bg-muted/60 px-3 py-2">
                <Avatar name="Mia Chen" size="xs" />
                <p className="min-w-0 flex-1 text-xs leading-snug" aria-live="polite">
                  <span className="font-medium">{summary}</span>
                  <span className="block text-muted-foreground">with Mia Chen, 30 min</span>
                </p>
              </div>
              <Button
                className="mt-3 w-full"
                onPress={() => {
                  setBooked(summary)
                  toast.success("Visit requested", { description: summary })
                }}
              >
                Request visit
              </Button>
            </>
          )}
        </section>
      </div>
    </DeviceFrame>
  )
}

function RoomsPicker() {
  const [rooms, setRooms] = React.useState(3)
  const sleeps = rooms === 1 ? "1–2" : \`\${rooms}–\${rooms * 2}\`
  return (
    <div className="w-full max-w-64 rounded-2xl border bg-card p-4 shadow-xs">
      <WheelPicker label="Rooms" options={ROOMS} value={rooms} onChange={setRooms} visibleRows={5} rowHeight={34} />
      <p className="mt-3 text-sm" aria-live="polite">
        <span className="font-semibold tabular-nums">{rooms} {rooms === 1 ? "room" : "rooms"}</span>
        <span className="text-muted-foreground"> · sleeps {sleeps}</span>
      </p>
      <p className="mt-1 text-xs text-muted-foreground">Stand-alone, outside a phone. Scroll, drag, click a row, or focus it and use the arrow and Page keys.</p>
    </div>
  )
}

export default function Example() {
  return (
    <div className="@container w-full">
      <div className="mx-auto flex w-fit flex-col items-center gap-8 @[720px]:flex-row @[720px]:gap-12">
        <VisitPhone />
        <RoomsPicker />
      </div>
    </div>
  )
}
`;export{e as default};