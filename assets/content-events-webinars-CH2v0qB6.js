var e=`// SPDX-License-Identifier: MIT
// Copyright (c) 2026 Senova Systems LLC and contributors
"use client"
import * as React from "react"
import { Button as AriaButton } from "react-aria-components"
import { CalendarPlus, Check, Clock, MapPin, Pause, Play, Video } from "@/components/ui/icons"
import { AvatarGroup } from "@/components/ui/avatar"
import { Button } from "@/components/ui/button"
import { Countdown } from "@/components/ui/countdown"
import { cn } from "@/lib/utils"
import { Toaster, toast } from "@/components/ui/toast"
import type { Meta } from "@/lib/meta"

export const meta = {
  title: "Events: upcoming webinars and meetups",
  description: "Events hub with a featured webinar and live countdown, a filterable agenda of upcoming webinars, workshops and in-person meetups with date tiles, speakers and one-click registration, plus on-demand recordings.",
  category: "Content",
  tags: ["events", "webinars", "meetups", "workshops", "register", "agenda", "on demand", "conference"],
  agent: "Use for an /events page. Replace FEATURED, EVENTS (date, type, title, time, place, speakers, seats) and RECORDINGS. Type filter and register buttons are local state; wire to your event platform.",
  height: 1320,
} satisfies Meta

type Kind = "Webinar" | "Workshop" | "In person"
const FEATURED = { title: "State of Product Analytics 2027", date: new Date(Date.UTC(2026, 11, 10, 17, 0)), when: "Thu, Dec 10 · 9:00 AM PT", speakers: ["Maya Chen", "Diego Ferreira", "Aisha Bello"], registered: 2148 }

const EVENTS: { id: string; day: string; month: string; weekday: string; kind: Kind; title: string; time: string; place: string; speakers: string[]; seats?: number }[] = [
  { id: "e1", day: "03", month: "Dec", weekday: "Thu", kind: "Webinar", title: "Funnels that explain themselves: AI insights in Lumen", time: "10:00 – 10:45 AM PT", place: "Online", speakers: ["Priya Patel", "Owen Bennett"] },
  { id: "e2", day: "08", month: "Dec", weekday: "Tue", kind: "Workshop", title: "Hands-on: building a retention dashboard from scratch", time: "8:00 – 10:00 AM PT", place: "Online · limited seats", speakers: ["Kenji Sato"], seats: 14 },
  { id: "e3", day: "12", month: "Dec", weekday: "Sat", kind: "In person", title: "Lumen Meetup Berlin: metrics that matter", time: "6:30 – 9:00 PM CET", place: "Factory Görlitzer Park, Berlin", speakers: ["Lena Fischer", "Tomás Reyes", "Hana Abara"], seats: 32 },
  { id: "e4", day: "15", month: "Jan", weekday: "Thu", kind: "Webinar", title: "Warehouse-native analytics with zero pipelines", time: "9:00 – 9:45 AM PT", place: "Online", speakers: ["Noor Haddad"] },
  { id: "e5", day: "22", month: "Jan", weekday: "Thu", kind: "In person", title: "Product Leaders Breakfast, New York", time: "8:00 – 10:00 AM ET", place: "The Smile, Bowery, NYC", speakers: ["Maya Chen"], seats: 9 },
]

const RECORDINGS = [
  { title: "Event tracking plans that survive contact with engineers", len: "42 min", hue: 250 },
  { title: "Pricing page experiments: what we learned from 400 tests", len: "38 min", hue: 30 },
  { title: "From vanity metrics to North Star in one quarter", len: "51 min", hue: 160 },
]

const kindStyle: Record<Kind, string> = { Webinar: "bg-info/12 text-info", Workshop: "bg-chart-5/12 text-chart-5", "In person": "bg-success/12 text-success" }

export default function ContentEventsWebinars() {
  const [kind, setKind] = React.useState<Kind | "All">("All")
  const [refresh, setRefresh] = React.useState(0)
  const [reg, setReg] = React.useState<Set<string>>(new Set())
  const [playing, setPlaying] = React.useState<string | null>(null)
  const toggle = (id: string) => setReg((s) => { const n = new Set(s); if (n.has(id)) n.delete(id); else n.add(id); return n })
  const events = EVENTS.filter((e) => kind === "All" || e.kind === kind)

  return (
    <section className="bg-background px-4 py-20 sm:px-6 lg:py-24">
      <div className="mx-auto max-w-6xl">
        <h2 className="text-4xl font-semibold tracking-tight sm:text-5xl">Events &amp; webinars</h2>
        <p className="mt-3 max-w-xl text-lg text-muted-foreground">Learn from the Lumen team and the people building the best products on it.</p>

        <div className="relative isolate mt-10 overflow-hidden rounded-3xl bg-foreground p-6 text-background sm:p-10">
          <div aria-hidden className="absolute -bottom-24 -right-24 -z-10 size-96 rounded-full bg-gradient-to-br from-brand-from to-brand-to opacity-50 blur-3xl" />
          <div className="grid gap-8 lg:grid-cols-[1fr_auto] lg:items-end">
            <div>
              <span className="inline-flex items-center gap-2 rounded-full bg-background/10 px-3 py-1 text-xs font-medium"><Video className="size-3.5" />Featured live webinar</span>
              <h3 className="mt-5 max-w-xl text-balance text-3xl font-semibold tracking-tight sm:text-4xl">{FEATURED.title}</h3>
              <p className="mt-3 flex items-center gap-2 text-background/70"><Clock className="size-4" />{FEATURED.when}</p>
              <div className="mt-6 flex items-center gap-3 text-sm text-background/70">
                <AvatarGroup people={FEATURED.speakers.map((name) => ({ name }))} size="sm" className="[&_span]:ring-foreground" />
                {FEATURED.registered.toLocaleString("en-US")} registered
              </div>
            </div>
            <div className="flex flex-col gap-4 lg:items-end">
              <Countdown target={FEATURED.date} variant="minimal" size="sm" className="[&_*]:text-background" />
              <Button size="lg" variant={reg.has("featured") ? "secondary" : "default"} onPress={() => toggle("featured")} className="w-full lg:w-auto">
                {reg.has("featured") ? <><Check />You're registered</> : "Save my seat"}
              </Button>
            </div>
          </div>
        </div>

        <div className="mt-14 flex flex-col gap-4 sm:flex-row sm:items-center sm:justify-between">
          <h3 className="text-xl font-semibold tracking-tight">Upcoming</h3>
          <div role="group" aria-label="Event type" className="flex gap-1 rounded-lg bg-muted p-0.5">
            {(["All", "Webinar", "Workshop", "In person"] as const).map((k) => (
              <AriaButton key={k} onPress={() => { setKind(k); setRefresh((n) => n + 1) }} aria-pressed={kind === k} className={cn("rounded-md px-3 py-1 text-sm font-medium outline-none transition-all data-[focus-visible]:ring-2 data-[focus-visible]:ring-ring", kind === k ? "bg-background shadow-sm" : "text-muted-foreground data-[hovered]:text-foreground")}>{k}</AriaButton>
            ))}
          </div>
        </div>
        <ul key={refresh} className={cn("mt-5 divide-y rounded-2xl border", refresh > 0 && "animate-fade-in")}>
          {events.map((e) => {
            const on = reg.has(e.id)
            return (
              <li key={e.id} className="flex animate-fade-in flex-col gap-4 p-5 sm:flex-row sm:items-center sm:gap-6">
                <div className="flex w-16 shrink-0 flex-col items-center overflow-hidden rounded-xl border text-center">
                  <span className="w-full bg-primary py-0.5 text-[11px] font-semibold uppercase text-primary-foreground">{e.month}</span>
                  <span className="pt-1 text-2xl font-semibold leading-none tabular-nums">{e.day}</span>
                  <span className="pb-1.5 text-[11px] text-muted-foreground">{e.weekday}</span>
                </div>
                <div className="min-w-0 flex-1">
                  <span className={cn("rounded-full px-2 py-0.5 text-[11px] font-medium", kindStyle[e.kind])}>{e.kind}</span>
                  <p className="mt-2 font-semibold leading-snug">{e.title}</p>
                  <p className="mt-1 flex flex-wrap items-center gap-x-4 gap-y-1 text-sm text-muted-foreground">
                    <span className="flex items-center gap-1.5"><Clock className="size-3.5" />{e.time}</span>
                    <span className="flex items-center gap-1.5"><MapPin className="size-3.5" />{e.place}</span>
                  </p>
                </div>
                <div className="flex items-center gap-4 sm:flex-col sm:items-end sm:gap-2">
                  <AvatarGroup people={e.speakers.map((name) => ({ name }))} size="xs" />
                  {e.seats ? <span className="text-xs text-warning-foreground dark:text-warning">{on ? e.seats - 1 : e.seats} seats left</span> : null}
                </div>
                <div className="flex gap-2">
                  <Button variant="ghost" size="icon-sm" aria-label="Add to calendar"><CalendarPlus /></Button>
                  <Button size="sm" variant={on ? "secondary" : "outline"} onPress={() => toggle(e.id)} className="min-w-28">{on ? <><Check className="text-success" />Registered</> : "Register"}</Button>
                </div>
              </li>
            )
          })}
        </ul>

        <h3 className="mt-16 text-xl font-semibold tracking-tight">On demand</h3>
        <ul className="mt-5 grid gap-5 md:grid-cols-3">
          {RECORDINGS.map((r) => (
            <li key={r.title}>
              <AriaButton aria-pressed={playing === r.title} onPress={() => setPlaying((p) => (p === r.title ? null : r.title))} className="group w-full text-left outline-none">
                <div className="relative grid aspect-video place-items-center overflow-hidden rounded-2xl ring-offset-2 ring-offset-background group-data-[focus-visible]:ring-2 group-data-[focus-visible]:ring-ring" style={{ background: \`linear-gradient(135deg, oklch(0.7 0.13 \${r.hue}), oklch(0.35 0.12 \${(r.hue + 40) % 360}))\` }}>
                  <span className="grid size-12 place-items-center rounded-full bg-white/90 text-black shadow-lg transition-transform group-data-[hovered]:scale-110">{playing === r.title ? <Pause className="size-5 fill-current" /> : <Play className="ml-0.5 size-5 fill-current" />}</span>
                  {playing === r.title ? <span className="absolute inset-x-0 bottom-0 h-1 bg-white/25"><span className="block h-full w-1/3 animate-pulse bg-white" /></span> : null}
                  <span className="absolute bottom-3 right-3 rounded-md bg-black/50 px-1.5 py-0.5 text-xs font-medium text-white backdrop-blur">{r.len}</span>
                </div>
                <p className="mt-3 font-medium leading-snug group-data-[hovered]:underline">{r.title}</p>
              </AriaButton>
            </li>
          ))}
        </ul>
      </div>
      <Toaster />
    </section>
  )
}
`;export{e as default};