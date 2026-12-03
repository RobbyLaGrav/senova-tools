var e=`// SPDX-License-Identifier: MIT
// Copyright (c) 2026 Senova Systems LLC and contributors
"use client"
import * as React from "react"
import { AlertCircle, Building2, ChevronLeft, ChevronRight, Clock, Home, Hammer, MapPin, Plus, Truck, Users } from "@/components/ui/icons"
import { Button as AriaButton } from "react-aria-components"
import { Avatar, AvatarGroup } from "@/components/ui/avatar"
import { Badge } from "@/components/ui/badge"
import { Button } from "@/components/ui/button"
import { SegmentedControl, SegmentedControlItem } from "@/components/ui/segmented-control"
import { Toaster, toast } from "@/components/ui/toast"
import { Dialog, DialogContent, DialogHeader, DialogTitle, DialogDescription, DialogFooter } from "@/components/ui/dialog"
import { TextField } from "@/components/ui/text-field"
import { NumberField } from "@/components/ui/number-field"
import { Select, SelectItem } from "@/components/ui/select"
import { Form } from "@/components/ui/form"
import { cn } from "@/lib/utils"
import type { Meta } from "@/lib/meta"

export const meta = {
  title: "Dispatch board: week schedule by crew",
  description: "A field-service dispatch board: crews as rows and days as columns with job blocks, capacity per crew-day, and an unassigned queue you place by selecting a job then a slot.",
  category: "CRM",
  tags: ["crm", "dispatch", "scheduling", "field service", "crews", "calendar", "jobs", "cleaning"],
  agent: "Use as /schedule for operations. Replace CREWS, DAYS and JOBS (day index + crew id, or null crew when unassigned). Placing a job updates local state; persist and notify the crew there.",
  height: 820,
} satisfies Meta

type JobKind = "residential" | "commercial" | "moveout" | "construction"

interface Job {
  id: string
  title: string
  client: string
  area: string
  kind: JobKind
  hours: number
  start?: string
  crew: string | null
  day: number
  urgent?: boolean
  /** Weeks from the current one (0 = this week). */
  week?: number
}

const DAYS = ["Mon 30", "Tue 1", "Wed 2", "Thu 3", "Fri 4", "Sat 5"]
const CAPACITY = 8
const WEEK_START = new Date(2026, 10, 30)
const weekDays = (offset: number) =>
  DAYS.map((_, i) => {
    const d = new Date(WEEK_START)
    d.setDate(d.getDate() + offset * 7 + i)
    return \`\${d.toLocaleDateString("en-US", { weekday: "short" })} \${d.getDate()}\`
  })
const weekLabel = (offset: number) => {
  const a = new Date(WEEK_START)
  a.setDate(a.getDate() + offset * 7)
  const b = new Date(a)
  b.setDate(b.getDate() + 5)
  const f = (d: Date) => d.toLocaleDateString("en-US", { month: "short", day: "numeric" })
  return \`\${f(a)} – \${f(b)}\`
}

const CREWS = [
  { id: "a", name: "Crew A", members: ["Lucía Ortega", "Ken Adeyemi"], van: "Van 2" },
  { id: "b", name: "Crew B", members: ["Marisol Vega", "Jamal Carter", "Ivy Tran"], van: "Van 1" },
  { id: "c", name: "Crew C", members: ["Oscar Ruiz", "Hana Sato"], van: "Van 3" },
  { id: "d", name: "Night crew", members: ["Diego Alvarez", "Sam Patel", "Rosa Kim"], van: "Van 4" },
]

const KIND: Record<JobKind, { label: string; icon: React.ReactNode; cls: string }> = {
  residential: { label: "Residential", icon: <Home />, cls: "border-l-success bg-success/[0.08]" },
  commercial: { label: "Commercial", icon: <Building2 />, cls: "border-l-info bg-info/[0.08]" },
  moveout: { label: "Move-out", icon: <Truck />, cls: "border-l-chart-5 bg-chart-5/[0.08]" },
  construction: { label: "Post-construction", icon: <Hammer />, cls: "border-l-warning bg-warning/[0.12]" },
}

const JOBS: Job[] = [
  { id: "j1", title: "Bi-weekly clean", client: "S. Marchetti", area: "Hyde Park", kind: "residential", hours: 2.5, start: "9:00", crew: "a", day: 0 },
  { id: "j2", title: "Weekly clean", client: "N. Fischer", area: "Travis Hts", kind: "residential", hours: 3, start: "12:30", crew: "a", day: 0 },
  { id: "j3", title: "Move-out 2C", client: "Oakridge Apts", area: "Zilker", kind: "moveout", hours: 4, start: "8:00", crew: "b", day: 0 },
  { id: "j4", title: "Deep clean", client: "R. Kim", area: "Westlake", kind: "residential", hours: 4, start: "9:00", crew: "a", day: 1 },
  { id: "j5", title: "Nightly — 410 Congress", client: "Brightline", area: "Downtown", kind: "commercial", hours: 5, start: "19:00", crew: "d", day: 0 },
  { id: "j6", title: "Nightly — 410 Congress", client: "Brightline", area: "Downtown", kind: "commercial", hours: 5, start: "19:00", crew: "d", day: 1 },
  { id: "j7", title: "Nightly — 410 Congress", client: "Brightline", area: "Downtown", kind: "commercial", hours: 5, start: "19:00", crew: "d", day: 2 },
  { id: "j8", title: "Spec home rough", client: "Cedar & Stone", area: "Dripping Spr.", kind: "construction", hours: 6, start: "8:00", crew: "c", day: 2 },
  { id: "j9", title: "Studio weekly", client: "Fieldnote Yoga", area: "East 6th", kind: "commercial", hours: 2, start: "6:00", crew: "b", day: 2 },
  { id: "j10", title: "Weekly clean", client: "L. Moreau", area: "Mueller", kind: "residential", hours: 2.5, start: "10:00", crew: "c", day: 3 },
  { id: "j11", title: "Dental office", client: "Tidewater", area: "Crestview", kind: "commercial", hours: 3, start: "18:00", crew: "d", day: 3 },
  { id: "j12", title: "Bi-weekly clean", client: "S. Marchetti", area: "Hyde Park", kind: "residential", hours: 2.5, start: "9:00", crew: "a", day: 4 },
  { id: "j13", title: "Move-out 4B + carpet", client: "Oakridge Apts", area: "Zilker", kind: "moveout", hours: 5, start: "8:30", crew: "b", day: 4 },
  { id: "j14", title: "Gym deep clean", client: "Orbit Fitness", area: "Domain", kind: "commercial", hours: 6, start: "7:00", crew: "c", day: 5 },
  // unassigned
  { id: "u1", title: "Office trial clean", client: "Bell & Rowe Law", area: "Downtown", kind: "commercial", hours: 3, crew: null, day: 1, urgent: true },
  { id: "u2", title: "Move-out deep clean", client: "A. Souza", area: "E. Riverside", kind: "moveout", hours: 4, crew: null, day: 3 },
  { id: "u3", title: "Spec home final", client: "Cedar & Stone", area: "Dripping Spr.", kind: "construction", hours: 5, crew: null, day: 4 },
  { id: "u4", title: "One-time clean", client: "B. Carver", area: "San Marcos", kind: "residential", hours: 2, crew: null, day: 5 },
]

function JobBlock({ job, compact }: { job: Job; compact?: boolean }) {
  const k = KIND[job.kind]
  return (
    <div className={cn("rounded-md border border-l-[3px] px-2 py-1.5 text-left", k.cls)}>
      <div className="flex items-center gap-1 text-[11px] text-muted-foreground [&_svg]:size-3">
        {k.icon}
        <span className="tabular-nums">{job.start ?? "Any time"}</span>
        <span>· {job.hours}h</span>
      </div>
      <div className="truncate text-xs font-medium leading-snug">{job.title}</div>
      {!compact ? <div className="truncate text-[11px] text-muted-foreground">{job.client}</div> : null}
    </div>
  )
}

export default function CrmJobScheduling() {
  const [jobs, setJobs] = React.useState(JOBS)
  const [picked, setPicked] = React.useState<string | null>(null)
  const [density, setDensity] = React.useState("comfortable")
  const [week, setWeek] = React.useState(0)
  const [flashToday, setFlashToday] = React.useState(false)
  const [newKind, setNewKind] = React.useState<JobKind>("residential")
  const [newDay, setNewDay] = React.useState(0)
  const [newHours, setNewHours] = React.useState(3)
  const days = weekDays(week)
  const todayIdx = week === 0 ? 2 : -1
  const unassigned = jobs.filter((j) => !j.crew)
  const scheduled = jobs.filter((j) => j.crew && (j.week ?? 0) === week)
  const goThisWeek = () => {
    setWeek(0)
    setFlashToday(true)
    window.setTimeout(() => setFlashToday(false), 1200)
  }
  const pickedJob = jobs.find((j) => j.id === picked)

  const place = (crew: string, day: number) => {
    if (!pickedJob) return
    setJobs((js) => js.map((j) => (j.id === pickedJob.id ? { ...j, crew, day, week, start: j.start ?? "8:00" } : j)))
    setPicked(null)
    toast.success(\`\${pickedJob.title} assigned\`, { description: \`\${CREWS.find((c) => c.id === crew)!.name} · \${days[day]} · crew notified by SMS\` })
  }

  return (
    <div className="flex min-h-[820px] flex-col bg-background text-foreground">
      <header className="flex flex-wrap items-center gap-3 border-b px-4 py-3 sm:px-6">
        <div className="mr-auto">
          <h1 className="text-lg font-semibold tracking-tight">Dispatch</h1>
          <p className="text-xs text-muted-foreground">Week of {weekLabel(week)} · 4 crews · {scheduled.length} jobs scheduled</p>
        </div>
        <div className="flex items-center gap-1">
          <Button variant="outline" size="icon-sm" aria-label="Previous week" onPress={() => setWeek((w) => w - 1)}><ChevronLeft /></Button>
          <Button variant="outline" size="sm" onPress={goThisWeek}>This week</Button>
          <Button variant="outline" size="icon-sm" aria-label="Next week" onPress={() => setWeek((w) => w + 1)}><ChevronRight /></Button>
        </div>
        <SegmentedControl aria-label="Density" size="sm" value={density} onChange={setDensity}>
          <SegmentedControlItem value="comfortable">Detailed</SegmentedControlItem>
          <SegmentedControlItem value="compact">Compact</SegmentedControlItem>
        </SegmentedControl>
        <Dialog onOpenChange={(o) => { if (o) { setNewKind("residential"); setNewDay(0); setNewHours(3) } }}>
          <Button size="sm"><Plus /> New job</Button>
          <DialogContent size="sm">
            {({ close }) => (
              <Form
                className="gap-4"
                onSubmit={(e) => {
                  e.preventDefault()
                  const f = new FormData(e.currentTarget)
                  const job: Job = { id: \`n\${Date.now()}\`, title: String(f.get("title")).trim(), client: String(f.get("client")).trim() || "New client", area: String(f.get("area")).trim() || "Austin", kind: newKind, hours: newHours, crew: null, day: newDay, week }
                  setJobs((js) => [...js, job])
                  setPicked(job.id)
                  toast.success(\`\${job.title} added to Unassigned\`, { description: "Now pick a crew and day on the board." })
                  close()
                }}
              >
                <DialogHeader>
                  <DialogTitle>New job</DialogTitle>
                  <DialogDescription>It lands in Unassigned for the week of {weekLabel(week)}.</DialogDescription>
                </DialogHeader>
                <TextField name="title" label="Job" placeholder="Deep clean" isRequired autoFocus />
                <div className="grid grid-cols-2 gap-3">
                  <TextField name="client" label="Client" placeholder="M. Okafor" />
                  <TextField name="area" label="Area" placeholder="Hyde Park" />
                </div>
                <Select label="Type" selectedKey={newKind} onSelectionChange={(k) => setNewKind(k as JobKind)}>
                  {(Object.keys(KIND) as JobKind[]).map((k) => <SelectItem key={k} id={k}>{KIND[k].label}</SelectItem>)}
                </Select>
                <div className="grid grid-cols-2 gap-3">
                  <Select label="Preferred day" selectedKey={newDay} onSelectionChange={(k) => setNewDay(Number(k))}>
                    {days.map((d, i) => <SelectItem key={d} id={i}>{d}</SelectItem>)}
                  </Select>
                  <NumberField label="Hours" value={newHours} onChange={setNewHours} minValue={0.5} maxValue={12} step={0.5} />
                </div>
                <DialogFooter>
                  <Button variant="outline" onPress={close}>Cancel</Button>
                  <Button type="submit">Add job</Button>
                </DialogFooter>
              </Form>
            )}
          </DialogContent>
        </Dialog>
      </header>

      <div className="grid min-h-0 flex-1 lg:grid-cols-[280px_minmax(0,1fr)]">
        <aside className="border-b p-4 lg:border-b-0 lg:border-r">
          <div className="flex items-center justify-between">
            <h2 className="text-sm font-semibold">Unassigned</h2>
            <Badge variant={unassigned.length ? "warning" : "success"} size="sm">{unassigned.length}</Badge>
          </div>
          <p className="mt-1 text-xs text-muted-foreground">{pickedJob && !pickedJob.crew ? "Now pick a crew and day on the board." : "Select a job, then a slot on the board."}</p>
          <ul className="mt-3 grid gap-2 sm:grid-cols-2 lg:grid-cols-1">
            {unassigned.map((j) => (
              <li key={j.id}>
                <AriaButton
                  onPress={() => setPicked(picked === j.id ? null : j.id)}
                  aria-pressed={picked === j.id}
                  className={cn(
                    "w-full rounded-lg border bg-card p-3 text-left outline-none transition-[border-color,box-shadow]",
                    "data-[hovered]:border-foreground/20 data-[focus-visible]:ring-2 data-[focus-visible]:ring-ring",
                    picked === j.id && "border-primary shadow-[0_0_0_1px_var(--color-primary)]",
                  )}
                >
                  <div className="flex items-start gap-2">
                    <div className="min-w-0 flex-1">
                      <div className="flex items-center gap-1.5 text-sm font-medium">
                        <span className="truncate">{j.title}</span>
                        {j.urgent ? <AlertCircle aria-label="Urgent" className="size-3.5 shrink-0 text-destructive" /> : null}
                      </div>
                      <div className="truncate text-xs text-muted-foreground">{j.client}</div>
                    </div>
                    <Badge size="sm" variant="outline">{days[j.day]!.split(" ")[0]}</Badge>
                  </div>
                  <div className="mt-2 flex items-center gap-3 text-[11px] text-muted-foreground [&_svg]:size-3">
                    <span className="inline-flex items-center gap-1"><MapPin />{j.area}</span>
                    <span className="inline-flex items-center gap-1"><Clock />{j.hours}h</span>
                    <span className="inline-flex items-center gap-1">{KIND[j.kind].icon}{KIND[j.kind].label}</span>
                  </div>
                </AriaButton>
              </li>
            ))}
            {!unassigned.length ? <li className="rounded-lg border border-dashed p-6 text-center text-sm text-muted-foreground sm:col-span-2 lg:col-span-1">Everything is scheduled.</li> : null}
          </ul>
          <div className="mt-4 flex flex-wrap gap-x-3 gap-y-1.5 text-[11px] text-muted-foreground">
            {(Object.keys(KIND) as JobKind[]).map((k) => (
              <span key={k} className="inline-flex items-center gap-1 [&_svg]:size-3">{KIND[k].icon}{KIND[k].label}</span>
            ))}
          </div>
        </aside>

        <div className="min-w-0 overflow-x-auto">
          <div className="min-w-[860px]">
            <div className="sticky top-0 z-10 grid grid-cols-[150px_repeat(6,minmax(0,1fr))] border-b bg-background/95 text-xs font-medium text-muted-foreground backdrop-blur">
              <div className="px-3 py-2.5">Crew</div>
              {days.map((d, i) => (
                <div key={d} className={cn("border-l px-3 py-2.5 transition-colors", i === todayIdx && "text-primary", i === todayIdx && flashToday && "bg-primary/10")}>{d}{i === todayIdx ? " · Today" : ""}</div>
              ))}
            </div>
            {CREWS.map((crew) => (
              <div key={crew.id} className="grid grid-cols-[150px_repeat(6,minmax(0,1fr))] border-b">
                <div className="flex flex-col gap-1.5 px-3 py-3">
                  <span className="flex items-center gap-1.5 text-sm font-medium"><Users className="size-3.5 text-muted-foreground" />{crew.name}</span>
                  <AvatarGroup people={crew.members.map((m) => ({ name: m }))} size="xs" />
                  <span className="text-[11px] text-muted-foreground">{crew.van}</span>
                </div>
                {days.map((d, day) => {
                  const cell = scheduled.filter((j) => j.crew === crew.id && j.day === day)
                  const hours = cell.reduce((s, j) => s + j.hours, 0)
                  const over = hours > CAPACITY
                  const canPlace = !!pickedJob && !pickedJob.crew
                  return (
                    <div key={d} className={cn("flex min-h-28 flex-col gap-1.5 border-l p-1.5 transition-colors", day === todayIdx && (flashToday ? "bg-primary/10" : "bg-primary/[0.03]"))}>
                      {cell.map((j) => <JobBlock key={j.id} job={j} compact={density === "compact"} />)}
                      {canPlace ? (
                        <AriaButton
                          onPress={() => place(crew.id, day)}
                          aria-label={\`Assign \${pickedJob!.title} to \${crew.name} on \${d}\`}
                          className="flex h-8 items-center justify-center rounded-md border border-dashed border-primary/35 text-[11px] font-medium text-primary/80 outline-none transition-colors data-[hovered]:border-primary data-[hovered]:bg-primary/10 data-[hovered]:text-primary data-[focus-visible]:ring-2 data-[focus-visible]:ring-ring"
                        >
                          <Plus className="mr-1 size-3.5" /> Place here
                        </AriaButton>
                      ) : null}
                      <div className="mt-auto flex items-center gap-1.5 px-0.5 pt-1">
                        <div className="h-1 flex-1 overflow-hidden rounded-full bg-muted">
                          <div className={cn("h-full rounded-full", over ? "bg-destructive" : hours > 6 ? "bg-warning" : "bg-success")} style={{ width: \`\${Math.min(100, (hours / CAPACITY) * 100)}%\` }} />
                        </div>
                        <span className={cn("text-[10px] tabular-nums text-muted-foreground", over && "font-medium text-destructive")}>{hours}/{CAPACITY}h</span>
                      </div>
                    </div>
                  )
                })}
              </div>
            ))}
          </div>
        </div>
      </div>
      <footer className="flex items-center gap-2 border-t px-4 py-2 text-xs text-muted-foreground sm:px-6">
        <Avatar name="Tom Becker" size="xs" /> Tom Becker is dispatching · changes notify crews by SMS
      </footer>
      <Toaster />
    </div>
  )
}
`;export{e as default};