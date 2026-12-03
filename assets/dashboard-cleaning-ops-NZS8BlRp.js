var e=`// SPDX-License-Identifier: MIT
// Copyright (c) 2026 Senova Systems LLC and contributors
"use client"
import * as React from "react"
import { Button as AriaButton } from "react-aria-components"
import { Car, CircleCheck, Clock, Coffee, KeyRound, MapPin, Navigation, Phone, Plus, Send, Sparkles, Star, AlertTriangle as TriangleAlert } from "@/components/ui/icons"
import { ProgressCircle } from "@/components/ui/progress-circle"
import { BarChart } from "@/components/ui/bar-chart"
import { Avatar, AvatarGroup } from "@/components/ui/avatar"
import { Badge } from "@/components/ui/badge"
import { Button } from "@/components/ui/button"
import { Dialog, DialogContent, DialogHeader, DialogTitle, DialogDescription, DialogFooter } from "@/components/ui/dialog"
import { TextField } from "@/components/ui/text-field"
import { Select, SelectItem } from "@/components/ui/select"
import { Toaster, toast } from "@/components/ui/toast"
import { StatusDot } from "@/components/ui/status-dot"
import { cn } from "@/lib/utils"
import type { Meta } from "@/lib/meta"

export const meta = {
  title: "Dashboard: cleaning company field ops",
  description: "Field-service dispatch board for a residential and commercial cleaning company: today's jobs on a crew timeline with a live now-line, crew status, the selected crew's route, completion rate and revenue.",
  category: "Dashboard",
  tags: ["field service", "cleaning", "dispatch", "crews", "route", "schedule", "operations", "home services"],
  agent: "Use as the owner/dispatcher home for a cleaning, landscaping or any crew-based service business. Replace CREWS (each with jobs: start hour, duration, address, service, status) and WEEK revenue. Clicking a crew row or card shows its route.",
  height: 960,
} satisfies Meta

type JobStatus = "done" | "active" | "upcoming" | "late"
type CrewStatus = "On site" | "Driving" | "Break" | "Off"

interface Job {
  id: string
  client: string
  address: string
  service: "Standard" | "Deep clean" | "Move-out" | "Office" | "Post-construction"
  start: number
  hours: number
  price: number
  status: JobStatus
  note?: string
}

interface Crew {
  id: string
  name: string
  members: string[]
  status: CrewStatus
  van: string
  color: string
  jobs: Job[]
}

const CREWS: Crew[] = [
  {
    id: "a", name: "Crew A", members: ["Rosa Delgado", "Mei Tan"], status: "On site", van: "Van 2", color: "bg-chart-1",
    jobs: [
      { id: "J-1041", client: "Harper residence", address: "1824 SE Ankeny St", service: "Standard", start: 8, hours: 2, price: 165, status: "done" },
      { id: "J-1042", client: "Lumen Dental", address: "410 NW 10th Ave, Ste 2", service: "Office", start: 10.5, hours: 2.5, price: 290, status: "done" },
      { id: "J-1043", client: "Okafor family", address: "3317 NE Couch St", service: "Deep clean", start: 13.5, hours: 3, price: 380, status: "active", note: "Gate code 4471 · dog friendly" },
      { id: "J-1044", client: "Patel condo", address: "1500 SW 5th Ave #1207", service: "Standard", start: 17, hours: 1.5, price: 140, status: "upcoming" },
    ],
  },
  {
    id: "b", name: "Crew B", members: ["Andre Ruiz", "Kayla Brooks", "Sam Ito"], status: "Driving", van: "Van 1", color: "bg-chart-2",
    jobs: [
      { id: "J-1051", client: "Quarry & Co offices", address: "222 SW Columbia St", service: "Office", start: 7, hours: 3, price: 420, status: "done" },
      { id: "J-1052", client: "Unit 4B move-out", address: "2040 N Williams Ave", service: "Move-out", start: 11, hours: 3.5, price: 510, status: "done" },
      { id: "J-1053", client: "Nguyen townhouse", address: "5921 SE Division St", service: "Deep clean", start: 15, hours: 3, price: 360, status: "upcoming", note: "Bring HEPA vac, new baby" },
    ],
  },
  {
    id: "c", name: "Crew C", members: ["Lucia Ortiz", "Ben Adler"], status: "On site", van: "Van 3", color: "bg-chart-4",
    jobs: [
      { id: "J-1061", client: "Fieldnote studio", address: "905 SE Grand Ave", service: "Office", start: 8.5, hours: 2, price: 220, status: "done" },
      { id: "J-1062", client: "Moyo residence", address: "4410 NE 22nd Ave", service: "Standard", start: 11, hours: 2, price: 165, status: "done" },
      { id: "J-1063", client: "New build, Lot 7", address: "7718 N Fenwick Ave", service: "Post-construction", start: 13, hours: 4, price: 640, status: "late", note: "Running 40 min over · client notified" },
    ],
  },
  {
    id: "d", name: "Crew D", members: ["Tom Fischer", "Aisha Bello"], status: "Break", van: "Van 4", color: "bg-chart-5",
    jobs: [
      { id: "J-1071", client: "Berg apartment", address: "1130 NW Glisan St #504", service: "Standard", start: 9, hours: 1.5, price: 125, status: "done" },
      { id: "J-1072", client: "Copperline café", address: "3556 SE Hawthorne Blvd", service: "Deep clean", start: 11, hours: 2.5, price: 340, status: "done" },
      { id: "J-1073", client: "Adler duplex", address: "6203 NE Glisan St", service: "Standard", start: 14.5, hours: 2, price: 175, status: "upcoming" },
      { id: "J-1074", client: "Halcyon Labs", address: "1 SW Bancroft St", service: "Office", start: 17, hours: 1.5, price: 210, status: "upcoming" },
    ],
  },
]

const WEEK = [
  { day: "Mon", revenue: 3120 },
  { day: "Tue", revenue: 2860 },
  { day: "Wed", revenue: 3480 },
  { day: "Thu", revenue: 3210 },
  { day: "Fri", revenue: 4980 },
  { day: "Sat", revenue: 0 },
]

const NOW = 14.33
const START = 7
const END = 19
const HOURS = Array.from({ length: END - START + 1 }, (_, i) => START + i)

const JOB_STYLE: Record<JobStatus, string> = {
  done: "bg-muted text-muted-foreground border-border",
  active: "bg-primary text-primary-foreground border-primary shadow-sm shadow-primary/25",
  upcoming: "bg-card text-foreground border-dashed border-foreground/25",
  late: "bg-destructive/10 text-destructive border-destructive/40",
}
const STATUS_LABEL: Record<JobStatus, string> = { done: "Done", active: "In progress", upcoming: "Scheduled", late: "Running late" }
const CREW_ICON: Record<CrewStatus, React.ReactNode> = { "On site": <Sparkles className="size-3.5" />, Driving: <Car className="size-3.5" />, Break: <Coffee className="size-3.5" />, Off: null }

const time = (h: number) => {
  const hh = Math.floor(h)
  const mm = Math.round((h - hh) * 60)
  const ampm = hh >= 12 ? "pm" : "am"
  return \`\${hh > 12 ? hh - 12 : hh}\${mm ? \`:\${String(mm).padStart(2, "0")}\` : ""}\${ampm}\`
}
const pct = (h: number) => ((h - START) / (END - START)) * 100

export default function DashboardCleaningOps() {
  const [crews, setCrews] = React.useState(CREWS)
  const [crewId, setCrewId] = React.useState("a")
  const [jobId, setJobId] = React.useState<string | null>(null)
  const [routeView, setRouteView] = React.useState(0)
  const [draft, setDraft] = React.useState({ client: "", address: "", crew: "a", start: "15", service: "Standard" as Job["service"] })
  const showCrew = (id: string) => {
    setCrewId(id)
    setJobId(null)
    setRouteView((n) => n + 1)
  }
  const showJob = (crew: string, job: string) => {
    setCrewId(crew)
    setJobId(job)
  }
  const crew = crews.find((c) => c.id === crewId)!
  const all = crews.flatMap((c) => c.jobs)
  const done = all.filter((j) => j.status === "done").length
  const revenue = all.filter((j) => j.status === "done" || j.status === "active").reduce((s, j) => s + j.price, 0)
  const booked = all.reduce((s, j) => s + j.price, 0)

  return (
    <div className="min-h-svh bg-muted/30">
      <div className="mx-auto flex max-w-7xl flex-col gap-5 p-4 sm:p-6 lg:p-8">
        <header className="flex flex-col gap-4 md:flex-row md:items-end md:justify-between">
          <div>
            <p className="flex items-center gap-2 text-sm text-muted-foreground">
              <span className="flex size-6 items-center justify-center rounded-md bg-gradient-to-br from-chart-2 to-chart-3 text-white"><Sparkles className="size-3.5" /></span>
              Brightside Cleaning Co. · Portland
            </p>
            <h1 className="mt-1.5 text-2xl font-semibold tracking-tight">Today's dispatch <span className="font-normal text-muted-foreground">· Fri, Nov 28</span></h1>
          </div>
          <div className="flex gap-2">
            <Button variant="outline" size="sm" onPress={() => {
              const n = all.filter((j) => j.status !== "done").length
              toast.success(\`ETAs texted to \${n} clients\`, { description: "Each client gets their crew's live arrival window." })
            }}><Send /> Text all clients ETAs</Button>
            <Dialog>
              <Button size="sm"><Plus /> Book job</Button>
              <DialogContent size="sm">
                {({ close }) => (
                  <form
                    className="flex flex-col gap-4"
                    onSubmit={(e) => {
                      e.preventDefault()
                      const prices = { Standard: 165, "Deep clean": 360, "Move-out": 480, Office: 260, "Post-construction": 620 }
                      const job: Job = { id: \`J-\${1080 + all.length}\`, client: draft.client.trim(), address: draft.address.trim() || "Address to confirm", service: draft.service, start: Number(draft.start), hours: 1.5, price: prices[draft.service], status: "upcoming" }
                      setCrews((cs) => cs.map((c) => (c.id === draft.crew ? { ...c, jobs: [...c.jobs, job].sort((a, b) => a.start - b.start) } : c)))
                      showJob(draft.crew, job.id)
                      toast.success(\`\${job.client} booked\`, { description: \`\${crews.find((c) => c.id === draft.crew)?.name} · \${time(job.start)} · $\${job.price}\` })
                      setDraft((d) => ({ ...d, client: "", address: "" }))
                      close()
                    }}
                  >
                    <DialogHeader>
                      <DialogTitle>Book a job</DialogTitle>
                      <DialogDescription>Adds the job to a crew's route for today.</DialogDescription>
                    </DialogHeader>
                    <TextField label="Client" value={draft.client} onChange={(client) => setDraft((d) => ({ ...d, client }))} placeholder="Rivera home" isRequired autoFocus />
                    <TextField label="Address" value={draft.address} onChange={(address) => setDraft((d) => ({ ...d, address }))} placeholder="812 SE Belmont St" />
                    <div className="grid grid-cols-2 gap-3">
                      <Select label="Crew" selectedKey={draft.crew} onSelectionChange={(k) => setDraft((d) => ({ ...d, crew: String(k) }))}>
                        {crews.map((c) => <SelectItem key={c.id} id={c.id}>{c.name}</SelectItem>)}
                      </Select>
                      <Select label="Start" selectedKey={draft.start} onSelectionChange={(k) => setDraft((d) => ({ ...d, start: String(k) }))}>
                        {["15", "16", "17", "17.5"].map((h) => <SelectItem key={h} id={h}>{time(Number(h))}</SelectItem>)}
                      </Select>
                    </div>
                    <Select label="Service" selectedKey={draft.service} onSelectionChange={(k) => setDraft((d) => ({ ...d, service: k as Job["service"] }))}>
                      {(["Standard", "Deep clean", "Move-out", "Office", "Post-construction"] as const).map((s) => <SelectItem key={s} id={s}>{s}</SelectItem>)}
                    </Select>
                    <DialogFooter>
                      <Button variant="outline" onPress={close}>Cancel</Button>
                      <Button type="submit" isDisabled={!draft.client.trim()}>Book job</Button>
                    </DialogFooter>
                  </form>
                )}
              </DialogContent>
            </Dialog>
          </div>
        </header>

        <div className="grid grid-cols-2 gap-3 lg:grid-cols-4">
          <div className="col-span-2 flex items-center gap-4 rounded-2xl border bg-card p-4 shadow-xs sm:col-span-1">
            <ProgressCircle aria-label="Jobs completed" value={(done / all.length) * 100} size="md" tone="success" />
            <div>
              <p className="text-xs text-muted-foreground">Completion</p>
              <p className="text-2xl font-semibold tabular-nums tracking-tight">{done}<span className="text-base font-normal text-muted-foreground">/{all.length} jobs</span></p>
              <p className="text-xs text-muted-foreground">1 late · 0 cancelled</p>
            </div>
          </div>
          <div className="rounded-2xl border bg-card p-4 shadow-xs">
            <p className="text-xs text-muted-foreground">Revenue today</p>
            <p className="mt-1 text-2xl font-semibold tabular-nums tracking-tight">\${revenue.toLocaleString()}</p>
            <p className="text-xs text-muted-foreground">of \${booked.toLocaleString()} booked</p>
            <div className="mt-2 h-1.5 overflow-hidden rounded-full bg-muted"><div className="h-full rounded-full bg-success" style={{ width: \`\${(revenue / booked) * 100}%\` }} /></div>
          </div>
          <div className="rounded-2xl border bg-card p-4 shadow-xs">
            <p className="text-xs text-muted-foreground">Crews on shift</p>
            <p className="mt-1 text-2xl font-semibold tabular-nums tracking-tight">4<span className="text-base font-normal text-muted-foreground">/5</span></p>
            <p className="flex items-center gap-1 text-xs text-muted-foreground"><StatusDot tone="success" size="sm" pulse /> 9 cleaners in the field</p>
          </div>
          <div className="col-span-2 rounded-2xl border bg-card p-4 shadow-xs sm:col-span-1">
            <p className="text-xs text-muted-foreground">Client rating, 30 days</p>
            <p className="mt-1 flex items-center gap-1.5 text-2xl font-semibold tabular-nums tracking-tight">4.9 <Star className="size-5 fill-warning text-warning" /></p>
            <p className="text-xs text-muted-foreground">212 reviews · 3 rebook requests today</p>
          </div>
        </div>

        <section className="min-w-0 rounded-2xl border bg-card shadow-xs">
          <div className="flex flex-wrap items-center justify-between gap-3 px-5 pt-5">
            <h2 className="text-base font-semibold tracking-tight">Schedule</h2>
            <div className="flex flex-wrap items-center gap-3 text-xs text-muted-foreground">
              {(Object.keys(STATUS_LABEL) as JobStatus[]).map((s) => (
                <span key={s} className="flex items-center gap-1.5"><span className={cn("size-2.5 rounded-sm border", JOB_STYLE[s])} />{STATUS_LABEL[s]}</span>
              ))}
            </div>
          </div>
          <div className="mt-4 overflow-x-auto px-5 pb-5 [scrollbar-width:thin]">
            <div className="relative min-w-[760px]">
              <div className="ml-28 grid border-b pb-1.5 text-[11px] text-muted-foreground" style={{ gridTemplateColumns: \`repeat(\${HOURS.length - 1}, minmax(0,1fr))\` }}>
                {HOURS.slice(0, -1).map((h) => <span key={h}>{time(h)}</span>)}
              </div>
              <div className="relative">
                <div aria-hidden className="pointer-events-none absolute inset-y-0 left-28 right-0">
                  {HOURS.slice(1, -1).map((h) => <span key={h} className="absolute inset-y-0 w-px bg-border/70" style={{ left: \`\${pct(h)}%\` }} />)}
                  <span className="absolute inset-y-0 z-10 w-0.5 bg-destructive" style={{ left: \`\${pct(NOW)}%\` }}>
                    <span className="absolute -left-[17px] -top-0.5 rounded bg-destructive px-1 text-[10px] font-semibold text-white">{time(NOW)}</span>
                  </span>
                </div>
                {crews.map((c) => (
                  <div key={c.id} className={cn("relative flex h-16 items-center border-b last:border-b-0", c.id === crewId && "bg-primary/[0.04]")}>
                    <AriaButton onPress={() => showCrew(c.id)} aria-pressed={c.id === crewId} className="flex w-28 shrink-0 items-center gap-2 pr-2 text-left outline-none data-[focus-visible]:ring-2 data-[focus-visible]:ring-ring">
                      <span className={cn("h-8 w-1 rounded-full", c.color)} />
                      <span className="min-w-0">
                        <span className="block text-sm font-medium">{c.name}</span>
                        <span className="block truncate text-[11px] text-muted-foreground">{c.van} · {c.members.length}</span>
                      </span>
                    </AriaButton>
                    <div className="relative h-11 flex-1">
                      {c.jobs.map((j) => (
                        <AriaButton
                          key={j.id}
                          onPress={() => showJob(c.id, j.id)}
                          aria-pressed={j.id === jobId}
                          aria-label={\`\${j.client}, \${time(j.start)} to \${time(j.start + j.hours)}, \${STATUS_LABEL[j.status]}\`}
                          className={cn("absolute inset-y-0 flex min-w-0 flex-col justify-center overflow-hidden rounded-lg border px-2 text-left outline-none transition-transform data-[hovered]:-translate-y-px data-[focus-visible]:ring-2 data-[focus-visible]:ring-ring", JOB_STYLE[j.status], j.id === jobId && "ring-2 ring-ring ring-offset-1 ring-offset-card")}
                          style={{ left: \`calc(\${pct(j.start)}% + 2px)\`, width: \`calc(\${(j.hours / (END - START)) * 100}% - 4px)\` }}
                        >
                          <span className="truncate text-xs font-medium">{j.client}</span>
                          <span className="truncate text-[10px] opacity-80">{j.service} · {time(j.start)}</span>
                        </AriaButton>
                      ))}
                    </div>
                  </div>
                ))}
              </div>
            </div>
          </div>
        </section>

        <div className="grid gap-5 lg:grid-cols-[minmax(0,1fr)_minmax(0,1.3fr)_minmax(0,1fr)]">
          <section className="min-w-0 rounded-2xl border bg-card shadow-xs">
            <h2 className="px-5 pt-5 text-base font-semibold tracking-tight">Crews</h2>
            <ul className="mt-3 space-y-2 px-3 pb-3">
              {crews.map((c) => {
                const d = c.jobs.filter((j) => j.status === "done").length
                const cur = c.jobs.find((j) => j.status === "active" || j.status === "late") ?? c.jobs.find((j) => j.status === "upcoming")
                return (
                  <li key={c.id}>
                    <AriaButton
                      onPress={() => showCrew(c.id)}
                      aria-pressed={c.id === crewId}
                      className={cn("flex w-full items-center gap-3 rounded-xl border p-3 text-left outline-none transition-colors data-[hovered]:bg-muted/50 data-[focus-visible]:ring-2 data-[focus-visible]:ring-ring", c.id === crewId ? "border-primary/40 bg-primary/[0.05]" : "border-transparent")}
                    >
                      <AvatarGroup people={c.members.map((name) => ({ name }))} max={2} size="xs" />
                      <span className="min-w-0 flex-1">
                        <span className="flex items-center gap-2 text-sm font-medium">{c.name}
                          <Badge variant={c.status === "On site" ? "success" : c.status === "Driving" ? "info" : "secondary"} size="sm">{CREW_ICON[c.status]}{c.status}</Badge>
                        </span>
                        <span className="block truncate text-xs text-muted-foreground">{cur ? \`\${cur.status === "upcoming" ? "Next" : "Now"}: \${cur.client}\` : "Route complete"}</span>
                      </span>
                      <span className="text-xs tabular-nums text-muted-foreground">{d}/{c.jobs.length}</span>
                    </AriaButton>
                  </li>
                )
              })}
            </ul>
          </section>

          <section className="min-w-0 rounded-2xl border bg-card shadow-xs">
            <div className="flex items-center justify-between gap-3 px-5 pt-5">
              <div className="min-w-0">
                <h2 className="text-base font-semibold tracking-tight">{crew.name} route</h2>
                <p className="truncate text-xs text-muted-foreground">{crew.members.join(", ")} · {crew.van}</p>
              </div>
              <div className="flex gap-1">
                <Button variant="outline" size="icon-sm" aria-label={\`Call \${crew.name}\`} onPress={() => toast.info(\`Calling \${crew.name}\`, { description: \`\${crew.members[0]} · \${crew.van}\` })}><Phone /></Button>
                <Button variant="outline" size="icon-sm" aria-label="Open in maps" onPress={() => toast.info(\`\${crew.name} route opened in Maps\`, { description: \`\${crew.jobs.length} stops · starting at \${crew.jobs[0]?.address}\` })}><Navigation /></Button>
              </div>
            </div>
            <ol key={\`\${crew.id}-\${routeView}\`} className="mt-4 animate-fade-in px-5 pb-5">
              {crew.jobs.map((j, i) => (
                <li key={j.id} aria-current={j.id === jobId ? "true" : undefined} className={cn("relative flex gap-3 pb-5 transition-colors last:pb-0", j.id === jobId && "[&_p:first-child]:text-primary")}>
                  {i < crew.jobs.length - 1 ? <span aria-hidden className="absolute bottom-0 left-[13px] top-7 w-px bg-border" /> : null}
                  <span className={cn("relative z-[1] flex size-7 shrink-0 items-center justify-center rounded-full border text-xs font-semibold", j.status === "done" ? "border-success/30 bg-success/12 text-success" : j.status === "active" ? "border-primary bg-primary text-primary-foreground" : j.status === "late" ? "border-destructive/40 bg-destructive/10 text-destructive" : "bg-card text-muted-foreground")}>
                    {j.status === "done" ? <CircleCheck className="size-3.5" /> : j.status === "late" ? <TriangleAlert className="size-3.5" /> : i + 1}
                  </span>
                  <div className="min-w-0 flex-1">
                    <div className="flex items-start justify-between gap-2">
                      <p className="truncate text-sm font-medium">{j.client}</p>
                      <span className="shrink-0 text-sm font-medium tabular-nums">\${j.price}</span>
                    </div>
                    <p className="flex items-center gap-1 truncate text-xs text-muted-foreground"><MapPin className="size-3 shrink-0" />{j.address}</p>
                    <p className="mt-1 flex flex-wrap items-center gap-2 text-xs text-muted-foreground">
                      <span className="flex items-center gap-1"><Clock className="size-3" />{time(j.start)}–{time(j.start + j.hours)}</span>
                      <Badge variant="outline" size="sm">{j.service}</Badge>
                    </p>
                    {j.note ? <p className={cn("mt-1.5 flex items-center gap-1.5 rounded-md px-2 py-1 text-xs", j.status === "late" ? "bg-destructive/10 text-destructive" : "bg-muted text-muted-foreground")}><KeyRound className="size-3 shrink-0" />{j.note}</p> : null}
                  </div>
                </li>
              ))}
            </ol>
          </section>

          <section className="relative min-w-0 overflow-hidden rounded-2xl border bg-card p-5 shadow-xs">
            <h2 className="text-base font-semibold tracking-tight">This week</h2>
            <p className="mt-1 text-2xl font-semibold tabular-nums tracking-tight">$17,650 <span className="text-sm font-normal text-success">+12%</span></p>
            <p className="text-xs text-muted-foreground">68 jobs · avg ticket $260</p>
            <BarChart className="mt-4" data={WEEK} index="day" series={[{ key: "revenue", label: "Revenue", color: "var(--color-chart-2)" }]} valueFormat="currency" height={150} showYAxis={false} showGrid={false} barSize={22} />
            <ul className="mt-4 space-y-2 border-t pt-4 text-sm">
              {[["Standard", 42, "bg-chart-2"], ["Deep clean", 26, "bg-chart-3"], ["Office", 22, "bg-chart-4"], ["Move-out & post-build", 10, "bg-chart-5"]].map(([n, v, c]) => (
                <li key={n as string} className="flex items-center gap-2">
                  <span className={cn("size-2 rounded-full", c as string)} />
                  <span className="flex-1 text-muted-foreground">{n}</span>
                  <span className="tabular-nums">{v}%</span>
                </li>
              ))}
            </ul>
          </section>
        </div>
      </div>
      <Toaster />
    </div>
  )
}
`;export{e as default};