var e=`// SPDX-License-Identifier: MIT
// Copyright (c) 2026 Senova Systems LLC and contributors
"use client"
import * as React from "react"
import { flushSync } from "react-dom"
import { UNSAFE_PortalProvider } from "react-aria"
import { CheckCircle2, Clock, CornerDownLeft, KeyRound, MapPin, MessageSquareText, Navigation, Phone, Plus, X } from "@/components/ui/icons"
import { Button } from "@/components/ui/button"
import { Badge } from "@/components/ui/badge"
import { Avatar } from "@/components/ui/avatar"
import { Checkbox } from "@/components/ui/checkbox"
import { Select, SelectItem } from "@/components/ui/select"
import { DialogBody, DialogContent, DialogDescription, DialogFooter, DialogHeader, DialogTitle } from "@/components/ui/dialog"
import { Toaster, toast } from "@/components/ui/toast"
import { daylightPhoto } from "@/components/blocks/template-daylight-crm"
import { cn } from "@/lib/utils"
import type { Meta } from "@/lib/meta"

export const meta = {
  title: "Schedule: Daylight crew visits by place",
  description: "A photo-led week of site visits and cleaning jobs in the Daylight theme: a Mon–Sat strip with day totals, a timeline of visit cards with crews, job types and status, a detail panel with access notes and a working checklist, and an assistant suggestion that spots a crew double-booking, shows both bookings side by side and fixes it with Undo.",
  category: "CRM",
  tags: ["crm", "schedule", "dispatch", "field service", "crews", "timeline", "assistant", "photography", "daylight"],
  agent: "Field-service or facilities scheduling screen. Root carries data-theme=\\"daylight\\"; photos load from /photos/daylight/<name>.jpg (copy public/photos/daylight with its CREDITS.md, or set ACCOUNTS[].photo). Replace ACCOUNTS, CREWS, VISITS, CHECKLISTS and DRIVE with your data. Conflicts are computed from the data (same crew, previous end + drive time after the next start), so they appear for added visits too. The assistant card is one concrete fix: evidence (both bookings on a ruler), the exact changes and the client text, Accept (Enter) / Not now (Esc), then a toast with Undo.",
  height: 920,
} satisfies Meta

/* ---------------------------------------------------------------- data */

type AccountId = "oakridge" | "brightline" | "cedar" | "harbor" | "halcyon" | "lumen" | "fieldwork"
type Account = { name: string; photo: string; address: string; contact: string; phone: string; access: string }
const ACCOUNTS: Record<AccountId, Account> = {
  oakridge: { name: "Oakridge Apartments", photo: "oakridge", address: "4810 Oak Ridge Dr, Austin", contact: "Jamie Lee", phone: "(512) 555-0142", access: "Lobby code 4471, gym key at front desk. Park in visitor bays B1–B4." },
  brightline: { name: "Brightline Property", photo: "brightline", address: "300 W 6th St, Austin", contact: "Sofia Marin", phone: "(512) 555-0187", access: "Check in at the 6th St security desk, badges are on Sofia's list. Loading dock closes at 17:00." },
  cedar: { name: "Cedar & Stone", photo: "cedar", address: "1912 E Cesar Chavez St, Austin", contact: "Priya Raman", phone: "(512) 555-0119", access: "Showroom side door, Priya meets the crew. No wet mops on the display slabs." },
  harbor: { name: "Harbor Labs", photo: "harbor", address: "1600 Discovery Blvd, Cedar Park", contact: "Ken Ito", phone: "(512) 555-0163", access: "Lab wing needs an escort from Ken. Shoe covers at the airlock; stay out of the BSL-2 rooms." },
  halcyon: { name: "Halcyon Coworking", photo: "halcyon", address: "701 E 5th St, Austin", contact: "Marcus Bell", phone: "(512) 555-0128", access: "Fob in lockbox 2290 by the bike racks. Quiet hours on floor 3 until 10:00." },
  lumen: { name: "Lumen Clinics", photo: "lumen", address: "2400 Round Rock Ave, Round Rock", contact: "Dr. Alan Pierce", phone: "(512) 555-0174", access: "Staff entrance at the back. Exam rooms only after the last patient; sharps bins are not ours." },
  fieldwork: { name: "Fieldwork Studio", photo: "fieldwork", address: "1105 S Lamar Blvd, Austin", contact: "Noor Haddad", phone: "(512) 555-0151", access: "Gate code 1105#. Juniper the studio dog is friendly; keep the kiln room door shut." },
}

type CrewId = "A" | "B" | "C"
const CREWS: Record<CrewId, { lead: string; people: string[] }> = {
  A: { lead: "Luis Ortega", people: ["Luis Ortega", "Tasha Green"] },
  B: { lead: "Marco Diaz", people: ["Marco Diaz", "Aisha Khan", "Devon Price"] },
  C: { lead: "Rosa Lima", people: ["Rosa Lima", "Ben Walsh"] },
}

type Job = "deep" | "walkthrough" | "weekly"
const JOBS: Record<Job, string> = { deep: "Deep clean", walkthrough: "Walkthrough", weekly: "Weekly common areas" }
const CHECKLISTS: Record<Job, string[]> = {
  deep: ["Dust high surfaces and vents", "Degrease kitchen and break room", "Scrub restrooms floor to ceiling", "Machine-scrub hard floors", "Spot-clean carpets", "Photos of finished rooms to the client"],
  walkthrough: ["Meet the on-site contact", "Walk every floor, note problem areas", "Measure square footage", "Photograph entrances and restrooms", "Agree on a start date"],
  weekly: ["Empty bins and replace liners", "Vacuum corridors and lobby", "Wipe lift buttons and handrails", "Clean and restock restrooms", "Mop entrance and stairwells"],
}

const DAYS = [
  { id: "mon", short: "Mon", date: 30, long: "Monday, 30 November" },
  { id: "tue", short: "Tue", date: 1, long: "Tuesday, 1 December" },
  { id: "wed", short: "Wed", date: 2, long: "Wednesday, 2 December" },
  { id: "thu", short: "Thu", date: 3, long: "Thursday, 3 December" },
  { id: "fri", short: "Fri", date: 4, long: "Friday, 4 December" },
  { id: "sat", short: "Sat", date: 5, long: "Saturday, 5 December" },
] as const
type DayId = (typeof DAYS)[number]["id"]
const TODAY: DayId = "tue"
const NOW = 11 * 60 + 20

type Status = "scheduled" | "enroute" | "done"
type Visit = { id: string; day: DayId; account: AccountId; start: number; end: number; crew: CrewId; job: Job; status: Status; note?: string }
const t = (s: string) => { const [h, m] = s.split(":").map(Number); return h! * 60 + m! }
const v = (id: string, day: DayId, account: AccountId, from: string, to: string, crew: CrewId, job: Job, status: Status = "scheduled"): Visit => ({ id, day, account, start: t(from), end: t(to), crew, job, status })

const VISITS: Visit[] = [
  v("m1", "mon", "oakridge", "08:00", "11:00", "A", "weekly", "done"), v("m2", "mon", "lumen", "08:00", "09:00", "C", "walkthrough", "done"),
  v("m3", "mon", "brightline", "12:00", "16:00", "B", "deep", "done"), v("m4", "mon", "halcyon", "13:00", "15:00", "A", "weekly", "done"),
  v("t1", "tue", "oakridge", "07:00", "10:00", "A", "deep", "done"), v("t2", "tue", "halcyon", "08:00", "10:30", "B", "weekly", "done"),
  v("t3", "tue", "brightline", "11:00", "12:00", "C", "walkthrough", "enroute"), v("t4", "tue", "harbor", "13:00", "15:00", "B", "deep"),
  v("t5", "tue", "cedar", "14:30", "16:30", "B", "deep"), v("t6", "tue", "fieldwork", "16:00", "17:30", "A", "weekly"),
  v("w1", "wed", "brightline", "07:30", "10:30", "A", "weekly"), v("w2", "wed", "lumen", "09:00", "13:00", "B", "deep"),
  v("w3", "wed", "oakridge", "13:00", "16:00", "A", "weekly"), v("w4", "wed", "fieldwork", "14:00", "15:00", "C", "walkthrough"),
  v("h1", "thu", "halcyon", "08:00", "10:30", "B", "weekly"), v("h2", "thu", "harbor", "10:00", "11:00", "C", "walkthrough"),
  v("h3", "thu", "cedar", "13:00", "15:00", "A", "weekly"), v("h4", "thu", "brightline", "14:00", "17:00", "B", "weekly"),
  v("f1", "fri", "oakridge", "07:00", "10:00", "A", "weekly"), v("f2", "fri", "lumen", "08:00", "11:00", "C", "weekly"),
  v("f3", "fri", "halcyon", "12:00", "17:00", "B", "deep"), v("f4", "fri", "fieldwork", "13:00", "14:30", "C", "weekly"),
  v("s1", "sat", "brightline", "08:00", "14:00", "A", "deep"), v("s2", "sat", "harbor", "09:00", "12:00", "C", "weekly"),
]

/** Drive minutes between places; anything not listed is 20. */
const DRIVE: Partial<Record<\`\${AccountId}>\${AccountId}\`, number>> = { "harbor>cedar": 25, "lumen>oakridge": 30, "harbor>brightline": 30 }
const drive = (a: AccountId, b: AccountId) => DRIVE[\`\${a}>\${b}\`] ?? 20

/* ---------------------------------------------------------------- helpers */

const hhmm = (m: number) => \`\${String(Math.floor(m / 60)).padStart(2, "0")}:\${String(m % 60).padStart(2, "0")}\`
const span = (x: Visit) => \`\${hhmm(x.start)}–\${hhmm(x.end)}\`
const hours = (m: number) => \`\${Number.isInteger(m / 60) ? m / 60 : (m / 60).toFixed(1)} h\`

type Clash = { with: Visit; drive: number; late: number; role: "first" | "second" }
/** Same crew, same day: the next visit starts before the previous one ends plus the drive between them. */
function findClashes(list: Visit[]) {
  const out = new Map<string, Clash>()
  for (const day of DAYS) {
    for (const crew of ["A", "B", "C"] as CrewId[]) {
      const own = list.filter((x) => x.day === day.id && x.crew === crew).sort((a, b) => a.start - b.start)
      for (let i = 1; i < own.length; i++) {
        const a = own[i - 1]!, b = own[i]!
        const d = drive(a.account, b.account)
        if (a.end + d > b.start) {
          out.set(b.id, { with: a, drive: d, late: a.end + d - b.start, role: "second" })
          if (!out.has(a.id)) out.set(a.id, { with: b, drive: d, late: a.end + d - b.start, role: "first" })
        }
      }
    }
  }
  return out
}

function Photo({ name, className, alt = "" }: { name: string; className?: string; alt?: string }) {
  const [ok, setOk] = React.useState(true)
  if (!ok) return <span aria-hidden className={cn("block bg-muted", className)} />
  return <img src={daylightPhoto(name)} alt={alt} loading="lazy" draggable={false} onError={() => setOk(false)} className={cn("bg-muted object-cover", className)} />
}

/** The assistant's mark: a filled info-coloured disc, so it never reads as a person. */
function AssistantMark({ size = 18 }: { size?: number }) {
  return (
    <span aria-label="Assistant" role="img" style={{ width: size, height: size }} className="grid shrink-0 place-items-center rounded-full bg-info text-info-foreground">
      <svg viewBox="0 0 16 16" width={size * 0.55} height={size * 0.55} aria-hidden><path d="M8 1.5 9.6 6.4 14.5 8 9.6 9.6 8 14.5 6.4 9.6 1.5 8 6.4 6.4Z" fill="currentColor" /></svg>
    </span>
  )
}

function Crew({ id, size = "xs" }: { id: CrewId; size?: "xs" | "sm" }) {
  return (
    <span className="flex items-center gap-2">
      <span className="flex -space-x-0.5">{CREWS[id].people.map((p) => <Avatar key={p} name={p} size={size} className="rounded-full ring-2 ring-card" />)}</span>
      <span className="whitespace-nowrap text-xs text-foreground/70">Crew {id}</span>
    </span>
  )
}

function StatusPill({ s }: { s: Status }) {
  if (s === "done") return <span className="inline-flex items-center gap-1 whitespace-nowrap text-xs font-medium text-success"><CheckCircle2 className="size-3.5" />Done</span>
  if (s === "enroute") return <span className="inline-flex items-center gap-1.5 whitespace-nowrap text-xs font-medium text-foreground"><span className="size-1.5 animate-pulse-soft rounded-full bg-foreground" />En route</span>
  return <span className="inline-flex items-center gap-1.5 whitespace-nowrap text-xs text-muted-foreground"><span className="size-1.5 rounded-full border border-muted-foreground/60" />Scheduled</span>
}

/** Animate a state change with the View Transitions API where supported (cards glide to their new times). */
function transition(update: () => void) {
  type VT = { ready: Promise<void>; finished: Promise<void>; updateCallbackDone: Promise<void> }
  const doc = document as Document & { startViewTransition?: (cb: () => void) => VT }
  if (!doc.startViewTransition || matchMedia("(prefers-reduced-motion: reduce)").matches) return update()
  const tr = doc.startViewTransition(() => flushSync(update))
  for (const p of [tr.ready, tr.finished, tr.updateCallbackDone]) p.catch(() => {})
}

const SMS = "Hi Priya, it's Dana at Northwind. Crew B will now arrive at 15:45 on Tuesday (was 14:30) and finish around 17:45. Same crew, same checklist. Reply here if that doesn't suit."

/* ---------------------------------------------------------------- block */

export default function CrmDaylightSchedule() {
  const [visits, setVisits] = React.useState(VISITS)
  const [day, setDay] = React.useState<DayId>("tue")
  const [crew, setCrew] = React.useState<"all" | CrewId>("all")
  const [selected, setSelected] = React.useState("t5")
  const [proposal, setProposal] = React.useState<"open" | "dismissed">("open")
  const [checks, setChecks] = React.useState<Record<string, string[]>>(() =>
    Object.fromEntries(VISITS.map((x) => [x.id, x.status === "done" ? CHECKLISTS[x.job] : x.status === "enroute" ? CHECKLISTS[x.job].slice(0, 1) : []])))
  const [adding, setAdding] = React.useState(false)
  const portal = React.useRef<HTMLDivElement>(null)
  const before = React.useRef(VISITS)

  const clashes = findClashes(visits)
  const shown = (x: Visit) => crew === "all" || x.crew === crew
  const dayList = visits.filter((x) => x.day === day && shown(x)).sort((a, b) => a.start - b.start || a.crew.localeCompare(b.crew))
  const sel = visits.find((x) => x.id === selected) ?? dayList[0] ?? visits[0]!
  const dayMeta = DAYS.find((d) => d.id === day)!
  const cedar = visits.find((x) => x.id === "t5")!
  const harbor = visits.find((x) => x.id === "t4")!
  const showProposal = proposal === "open" && clashes.get("t5")?.with.id === "t4" && day === "tue" && (crew === "all" || crew === "B")
  const clashDays = DAYS.filter((d) => visits.some((x) => x.day === d.id && shown(x) && clashes.get(x.id)?.role === "second")).map((d) => d.long.split(",")[0]!)
  const places = new Set(visits.filter(shown).map((x) => x.account)).size
  const fixable = proposal === "open" && clashes.get("t5")?.with.id === "t4" && (crew === "all" || crew === "B")

  const accept = () => transition(() => {
    before.current = visits
    setVisits((all) => all.map((x) => (x.id === "t5" ? { ...x, start: t("15:45"), end: t("17:45"), note: "Moved from 14:30 · Priya texted at 11:21" } : x)))
    setSelected("t5")
    toast.success("Cedar & Stone moved to 15:45", {
      description: "Priya Raman was texted the new time. Crew B stays on it.",
      action: { label: "Undo", onAction: () => transition(() => { setVisits(before.current); setProposal("open") }) },
    })
  })
  const dismiss = () => transition(() => setProposal("dismissed"))

  const setStatus = (id: string, s: Status) => {
    setVisits((all) => all.map((x) => (x.id === id ? { ...x, status: s } : x)))
    const a = ACCOUNTS[visits.find((x) => x.id === id)!.account]
    toast(s === "enroute" ? \`Crew on the way to \${a.name}\` : s === "done" ? \`\${a.name} marked done\` : \`\${a.name} reopened\`, s === "enroute" ? { description: \`\${a.contact} gets an arrival text.\` } : undefined)
  }

  const add = (x: Omit<Visit, "id" | "status" | "day">) => {
    const id = \`n\${Date.now()}\`
    transition(() => {
      setVisits((all) => [...all, { ...x, id, day, status: "scheduled" }])
      setChecks((c) => ({ ...c, [id]: [] }))
      setSelected(id)
      if (crew !== "all" && crew !== x.crew) setCrew("all")
    })
    toast.success(\`\${ACCOUNTS[x.account].name} added\`, { description: \`\${dayMeta.long}, \${hhmm(x.start)}–\${hhmm(x.end)} · Crew \${x.crew}\` })
  }

  let nowPlaced = day !== TODAY

  return (
    <UNSAFE_PortalProvider getContainer={() => portal.current}>
      <div data-theme="daylight" className="relative flex min-h-svh flex-col bg-background text-foreground lg:h-svh lg:overflow-hidden">
        {/* Top bar */}
        <header className="flex h-14 shrink-0 items-center gap-3 border-b px-4 sm:px-6">
          <span className="grid size-7 place-items-center rounded-lg bg-primary text-[13px] font-semibold text-primary-foreground">N</span>
          <h1 className="text-sm font-semibold">Schedule</h1>
          <span className="hidden text-[13px] text-muted-foreground sm:inline">Northwind · Austin crews</span>
          <Button size="sm" className="ml-auto" onPress={() => setAdding(true)}><Plus className="size-4" /> Add visit</Button>
        </header>

        <div className="flex min-h-0 flex-1 flex-col lg:flex-row">
          {/* Week + timeline */}
          <main className="min-w-0 flex-1 lg:overflow-y-auto">
            <div className="mx-auto max-w-[860px] px-4 pb-12 pt-7 sm:px-6">
              <h2 className="font-display text-[30px] leading-[1.1] sm:text-[34px]">This week, 30 Nov – 5 Dec</h2>
              <p className="mt-2 max-w-[600px] text-[15px] leading-relaxed text-foreground/70">
                <b className="font-semibold tabular-nums text-foreground">{visits.filter(shown).length} visits</b> across {places} places for {crew === "all" ? "three crews" : \`Crew \${crew}\`}.{" "}
                {clashDays.length ? <>{clashDays.join(" and ")} {clashDays.length === 1 ? "has" : "have"} a crew <span className="text-warning">{clashDays.length === 1 ? "clash" : "clashes"}</span>{fixable ? "; the assistant has a fix." : "."}</> : "No clashes left this week."}
              </p>

              {/* Week strip */}
              <div role="tablist" aria-label="Day" className="mt-6 grid grid-cols-6 gap-1.5 sm:gap-2">
                {DAYS.map((d) => {
                  const list = visits.filter((x) => x.day === d.id && shown(x))
                  const mins = list.reduce((s, x) => s + x.end - x.start, 0)
                  const clash = list.some((x) => clashes.get(x.id)?.role === "second")
                  const active = d.id === day
                  return (
                    <button key={d.id} type="button" role="tab" aria-selected={active} onClick={() => { setDay(d.id); const first = visits.filter((x) => x.day === d.id && shown(x)).sort((a, b) => a.start - b.start)[0]; if (first) setSelected(first.id) }}
                      className={cn("relative min-w-0 rounded-xl border px-2 py-2.5 text-left outline-none transition-[border-color,box-shadow,background-color] focus-visible:ring-[3px] focus-visible:ring-ring sm:px-3",
                        active ? "border-foreground bg-card shadow-sm ring-1 ring-foreground" : "bg-card/60 hover:border-input hover:bg-card")}>
                      <div className="flex items-center gap-1 text-[11.5px] text-muted-foreground sm:text-xs">
                        {d.short}{d.id === TODAY ? <span className="hidden font-medium text-foreground sm:inline">· Today</span> : null}
                        {clash ? <span aria-label="Has a clash" className="ml-auto size-1.5 rounded-full bg-warning" /> : null}
                      </div>
                      <div className="mt-0.5 text-[19px] font-semibold tracking-[-0.02em] tabular-nums sm:text-[22px]">{d.date}</div>
                      <div className="mt-1 truncate text-[11.5px] tabular-nums text-foreground/70 sm:text-xs">
                        {list.length}<span className="hidden sm:inline"> {list.length === 1 ? "visit" : "visits"} · {hours(mins)}</span>
                      </div>
                    </button>
                  )
                })}
              </div>

              {/* Day header + crew filter */}
              <div className="mt-8 flex flex-wrap items-center gap-x-3 gap-y-2">
                <h3 className="text-[15px] font-semibold">{dayMeta.long}</h3>
                <span className="text-[13px] tabular-nums text-muted-foreground">{dayList.length} {dayList.length === 1 ? "visit" : "visits"} · {hours(dayList.reduce((s, x) => s + x.end - x.start, 0))}</span>
                <Select aria-label="Crew" value={crew} onChange={(k) => setCrew((k ?? "all") as "all" | CrewId)} className="ml-auto w-[150px]">
                  <SelectItem id="all">All crews</SelectItem>
                  {(["A", "B", "C"] as CrewId[]).map((c) => <SelectItem key={c} id={c} textValue={\`Crew \${c}\`}>Crew {c} · {CREWS[c].lead.split(" ")[0]}</SelectItem>)}
                </Select>
              </div>

              {/* The assistant's suggestion: the clash, its evidence, and exactly what will change. */}
              {showProposal ? (
                <section aria-label="Suggested change" tabIndex={0} style={{ viewTransitionName: "dls-proposal" }}
                  onKeyDown={(e) => { if (e.key === "Enter" && e.target === e.currentTarget) accept(); if (e.key === "Escape") dismiss() }}
                  className="mt-4 animate-fade-in overflow-hidden rounded-2xl border bg-card shadow-[0_1px_1px_rgb(0_0_0/0.03),0_12px_32px_-12px_hsl(var(--shadow-color)/0.25)] outline-none focus-visible:ring-[3px] focus-visible:ring-ring">
                  <div className="p-4 sm:p-5">
                    <div className="flex items-center gap-2 text-xs text-muted-foreground">
                      <AssistantMark size={16} /><span className="font-medium text-info">Assistant</span> · noticed at 11:18
                      <Button variant="ghost" size="icon-xs" aria-label="Dismiss" className="-my-1 ml-auto" onPress={dismiss}><X /></Button>
                    </div>
                    <div className="mt-1 text-base font-semibold tracking-[-0.01em]">Crew B can't reach Cedar & Stone by 14:30</div>
                    <p className="mt-1 text-sm leading-relaxed text-foreground/70">
                      Harbor Labs runs until 15:00 and the drive to East Cesar Chavez is 25 minutes, so the crew would arrive at 15:25 at the earliest. Priya is free after 15:30.
                    </p>
                    <Evidence first={harbor} second={cedar} />
                  </div>
                  <div className="border-t bg-background/60 px-4 py-3 sm:px-5">
                    <dl className="grid gap-x-4 gap-y-2 text-[12.5px] sm:grid-cols-[112px_1fr]">
                      <dt className="text-muted-foreground">Cedar & Stone</dt>
                      <dd className="tabular-nums"><s className="text-muted-foreground">14:30–16:30</s> → <b className="font-semibold text-success">15:45–17:45</b></dd>
                      <dt className="text-muted-foreground">Text Priya Raman</dt>
                      <dd><p className="max-w-[460px] rounded-xl rounded-tl-sm border bg-card px-3 py-2 text-[13px] leading-relaxed"><MessageSquareText className="mr-1.5 inline size-3.5 align-[-2px] text-muted-foreground" />{SMS}</p></dd>
                      <dt className="text-muted-foreground">Crew</dt>
                      <dd className="flex items-center gap-2"><Crew id="B" /><span className="text-muted-foreground">unchanged</span></dd>
                    </dl>
                    <div className="mt-3 flex justify-end gap-2">
                      <Button variant="ghost" size="sm" onPress={dismiss}>Not now</Button>
                      <Button size="sm" onPress={accept}>Move and text Priya <CornerDownLeft className="size-3.5 opacity-60" /></Button>
                    </div>
                  </div>
                </section>
              ) : null}

              {/* Timeline */}
              <ol aria-label={\`Visits on \${dayMeta.long}\`} className="relative mt-5 space-y-2.5 before:absolute before:bottom-3 before:left-[52px] before:top-3 before:w-px before:bg-border sm:before:left-[60px]">
                {dayList.length === 0 ? <li className="rounded-2xl border border-dashed px-5 py-8 text-center text-sm text-muted-foreground">No visits for {crew === "all" ? "any crew" : \`Crew \${crew}\`} on {dayMeta.short}.</li> : null}
                {dayList.map((x) => {
                  const a = ACCOUNTS[x.account]
                  const c = clashes.get(x.id)
                  const now = !nowPlaced && x.start > NOW ? ((nowPlaced = true), true) : false
                  return (
                    <React.Fragment key={x.id}>
                      {now ? <NowLine /> : null}
                      <li className="flex gap-3 sm:gap-4">
                        <div className="w-10 shrink-0 pt-3 text-right text-[12.5px] font-medium tabular-nums text-foreground/70 sm:w-12">{hhmm(x.start)}</div>
                        <span aria-hidden className={cn("relative z-[1] mt-[18px] size-[9px] shrink-0 rounded-full border-2 bg-background", x.status === "done" ? "border-success bg-success" : c ? "border-warning" : "border-foreground/40")} />
                        <button type="button" aria-pressed={selected === x.id} onClick={() => setSelected(x.id)} style={{ viewTransitionName: \`dls-\${x.id}\` }}
                          className={cn("flex min-w-0 flex-1 gap-3 rounded-xl border bg-card p-2.5 text-left outline-none transition-[border-color,box-shadow] hover:border-input hover:shadow-md focus-visible:ring-[3px] focus-visible:ring-ring",
                            selected === x.id && "border-foreground ring-1 ring-foreground", c && selected !== x.id && "border-warning/50", x.status === "done" && "bg-card/70")}>
                          <Photo name={a.photo} className="h-[60px] w-[60px] shrink-0 rounded-[10px] sm:h-[78px] sm:w-[104px]" />
                          <div className="min-w-0 flex-1">
                            <div className="flex items-start gap-2">
                              <span className="min-w-0 flex-1 truncate text-[13.5px] font-semibold leading-snug">{a.name}</span>
                              <StatusPill s={x.status} />
                            </div>
                            <div className="mt-0.5 flex min-w-0 items-center gap-1 text-xs text-muted-foreground"><MapPin className="size-3 shrink-0" /><span className="truncate">{a.address}</span></div>
                            <div className="mt-2 flex flex-wrap items-center gap-x-3 gap-y-1.5">
                              <span className="inline-flex items-center gap-1 text-[12.5px] font-medium tabular-nums"><Clock className="size-3.5 text-muted-foreground" />{span(x)}</span>
                              <Badge size="sm" variant="secondary" className="text-[11px]">{JOBS[x.job]}</Badge>
                              <span className="ml-auto hidden sm:block"><Crew id={x.crew} /></span>
                            </div>
                            <div className="mt-1.5 sm:hidden"><Crew id={x.crew} /></div>
                            {c ? (
                              <div className="mt-2 border-t pt-1.5 text-xs leading-snug text-warning">
                                {c.role === "second" ? \`Overlaps \${ACCOUNTS[c.with.account].name} (ends \${hhmm(c.with.end)}) plus \${c.drive} min drive\` : \`Runs into \${ACCOUNTS[c.with.account].name} at \${hhmm(c.with.start)}\`}
                              </div>
                            ) : x.note ? <div className="mt-2 border-t pt-1.5 text-xs text-info">{x.note}</div> : null}
                          </div>
                        </button>
                      </li>
                    </React.Fragment>
                  )
                })}
                {!nowPlaced && dayList.length ? <NowLine /> : null}
              </ol>
            </div>
          </main>

          {/* Selected visit */}
          <aside aria-label="Selected visit" className="shrink-0 border-t bg-card lg:w-[392px] lg:overflow-y-auto lg:border-l lg:border-t-0">
            <div key={sel.id} className="animate-fade-in">
              <Detail visit={sel} clash={clashes.get(sel.id)} done={checks[sel.id] ?? []}
                onCheck={(item, on) => setChecks((c) => ({ ...c, [sel.id]: on ? [...(c[sel.id] ?? []), item] : (c[sel.id] ?? []).filter((i) => i !== item) }))}
                onStatus={(s) => setStatus(sel.id, s)} />
            </div>
          </aside>
        </div>

        <AddVisit isOpen={adding} onOpenChange={setAdding} dayLabel={dayMeta.long} defaultCrew={crew === "all" ? "C" : crew} onAdd={add} />
        <Toaster />
        <div ref={portal} />
      </div>
    </UNSAFE_PortalProvider>
  )
}

function NowLine() {
  return (
    <li aria-label={\`Now, \${hhmm(NOW)}\`} className="flex items-center gap-3 sm:gap-4">
      <div className="w-10 shrink-0 text-right text-[11.5px] font-semibold tabular-nums sm:w-12">{hhmm(NOW)}</div>
      <span aria-hidden className="relative z-[1] size-[9px] shrink-0 rounded-full bg-foreground" />
      <span aria-hidden className="h-px flex-1 bg-foreground/60" />
      <span className="text-[11.5px] font-medium">Now</span>
    </li>
  )
}

/** Both bookings on one ruler, with the overlap and the drive marked. */
function Evidence({ first, second }: { first: Visit; second: Visit }) {
  const from = 12 * 60, to = 18 * 60, pct = (m: number) => \`\${((m - from) / (to - from)) * 100}%\`
  const d = drive(first.account, second.account)
  const rows = [first, second]
  return (
    <figure className="mt-4 rounded-xl border bg-background/70 p-3">
      <figcaption className="flex flex-wrap items-center gap-x-3 gap-y-1 text-[11.5px] text-muted-foreground">
        <span className="font-medium text-foreground/80">Crew B · Tuesday</span>
        <span className="inline-flex items-center gap-1"><span className="h-2 w-3 rounded-sm bg-warning/70" />Overlap {hhmm(second.start)}–{hhmm(first.end)}</span>
        <span className="inline-flex items-center gap-1"><span className="h-2 w-3 rounded-sm border border-dashed border-warning bg-warning/15" />Drive {d} min</span>
      </figcaption>
      <div className="mt-3 grid grid-cols-1 items-center gap-x-2 gap-y-1.5 sm:grid-cols-[112px_1fr] sm:gap-y-2">
        <span className="hidden sm:block" />
        <div className="relative h-3 text-[10.5px] tabular-nums text-muted-foreground">
          {[12, 13, 14, 15, 16, 17].map((h) => <span key={h} className="absolute -translate-x-1/2 first:translate-x-0" style={{ left: pct(h * 60) }}>{h}<span className="hidden sm:inline">:00</span></span>)}
        </div>
        {rows.map((x) => (
          <React.Fragment key={x.id}>
            <span className="mt-1 flex min-w-0 items-center gap-1.5 text-[12px] font-medium sm:mt-0"><Photo name={ACCOUNTS[x.account].photo} className="size-5 shrink-0 rounded" /><span className="truncate">{ACCOUNTS[x.account].name}</span></span>
            <div className="relative h-7 rounded-md bg-muted/70">
              {[13, 14, 15, 16, 17].map((h) => <span key={h} aria-hidden className="absolute inset-y-0 w-px bg-border" style={{ left: pct(h * 60) }} />)}
              <div className={cn("absolute inset-y-1 flex items-center overflow-hidden rounded-[5px] border border-foreground/15 bg-card px-1.5 text-[11px] font-medium tabular-nums shadow-xs", x === second && "justify-end")} style={{ left: pct(x.start), width: \`calc(\${pct(x.end)} - \${pct(x.start)})\` }}>
                <span className="truncate">{span(x)}</span>
              </div>
              {x === first ? <div aria-hidden className="absolute inset-y-1 rounded-[5px] border border-dashed border-warning bg-warning/15" style={{ left: pct(first.end), width: \`calc(\${pct(first.end + d)} - \${pct(first.end)})\` }} /> : null}
              <div aria-hidden className="absolute inset-y-0 rounded-sm bg-warning/35 mix-blend-multiply dark:mix-blend-screen" style={{ left: pct(second.start), width: \`calc(\${pct(first.end)} - \${pct(second.start)})\` }} />
            </div>
          </React.Fragment>
        ))}
      </div>
    </figure>
  )
}

function Detail({ visit, clash, done, onCheck, onStatus }: { visit: Visit; clash?: Clash; done: string[]; onCheck: (item: string, on: boolean) => void; onStatus: (s: Status) => void }) {
  const a = ACCOUNTS[visit.account]
  const list = CHECKLISTS[visit.job]
  const count = list.filter((i) => done.includes(i)).length
  const day = DAYS.find((d) => d.id === visit.day)!
  return (
    <div>
      <div className="relative h-[200px] sm:h-[220px]">
        <Photo name={a.photo} alt={a.name} className="absolute inset-0 size-full" />
        <div className="absolute inset-0 bg-gradient-to-t from-black/70 via-black/25 to-transparent" />
        <div className="absolute inset-x-5 bottom-4 text-white">
          <div className="text-xs opacity-85">{JOBS[visit.job]} · {day.short} {day.date} {visit.day === "mon" ? "Nov" : "Dec"}</div>
          <div className="font-display text-[26px] leading-tight">{a.name}</div>
          <div className="mt-0.5 flex items-center gap-1 text-xs opacity-85"><MapPin className="size-3" />{a.address}</div>
        </div>
      </div>
      <div className="flex flex-wrap items-center gap-x-2.5 gap-y-2 border-b px-5 py-3">
        <span className="text-[15px] font-semibold tabular-nums">{span(visit)}</span>
        <StatusPill s={visit.status} />
        <div className="ml-auto">
          {visit.status === "scheduled" ? <Button variant="outline" size="sm" onPress={() => onStatus("enroute")}><Navigation className="size-3.5" /> Mark en route</Button>
            : visit.status === "enroute" ? <Button variant="outline" size="sm" onPress={() => onStatus("done")}><CheckCircle2 className="size-3.5" /> Mark done</Button>
              : <Button variant="ghost" size="sm" onPress={() => onStatus("scheduled")}>Reopen</Button>}
        </div>
      </div>
      {clash ? (
        <div className="mx-5 mt-4 rounded-xl border border-warning/40 bg-warning/10 px-3 py-2 text-[12.5px] leading-relaxed text-warning">
          {clash.role === "second" ? \`Crew \${visit.crew} is at \${ACCOUNTS[clash.with.account].name} until \${hhmm(clash.with.end)}; with the \${clash.drive} min drive they arrive \${clash.late} min late.\` : \`This visit runs into \${ACCOUNTS[clash.with.account].name} at \${hhmm(clash.with.start)}.\`}
        </div>
      ) : null}
      <section className="px-5 pt-4">
        <h4 className="text-[13px] font-semibold">Access notes</h4>
        <p className="mt-2 flex gap-2.5 rounded-xl border bg-background/70 px-3 py-2.5 text-[13px] leading-relaxed"><KeyRound className="mt-0.5 size-4 shrink-0 text-muted-foreground" />{a.access}</p>
      </section>
      <section className="px-5 pt-5">
        <div className="flex items-baseline justify-between">
          <h4 className="text-[13px] font-semibold">Checklist</h4>
          <span className={cn("text-xs tabular-nums", count === list.length ? "text-success" : "text-muted-foreground")}>{count} of {list.length}</span>
        </div>
        <div className="mt-2 h-1 overflow-hidden rounded-full bg-muted"><div className="h-full rounded-full bg-success transition-[width] duration-300" style={{ width: \`\${(count / list.length) * 100}%\` }} /></div>
        <ul className="mt-3 space-y-2.5">
          {list.map((item) => (
            <li key={item}>
              <Checkbox isSelected={done.includes(item)} onChange={(on) => onCheck(item, on)} className={cn("[&_button]:font-normal [&_button]:text-[13px]", done.includes(item) && "[&_button]:text-muted-foreground [&_button]:line-through")}>{item}</Checkbox>
            </li>
          ))}
        </ul>
      </section>
      <section className="px-5 pb-6 pt-5">
        <h4 className="text-[13px] font-semibold">Crew {visit.crew}</h4>
        <ul className="mt-2 divide-y rounded-xl border">
          {CREWS[visit.crew].people.map((p, i) => (
            <li key={p} className="flex items-center gap-2.5 px-3 py-2">
              <Avatar name={p} size="xs" />
              <span className="min-w-0 flex-1 truncate text-[13px] font-medium">{p} <span className="font-normal text-muted-foreground">· {i === 0 ? "Crew lead" : "Cleaner"}</span></span>
              <Button variant="ghost" size="icon-xs" aria-label={\`Call \${p}\`} onPress={() => toast(\`Calling \${p}…\`)}><Phone /></Button>
            </li>
          ))}
        </ul>
        <div className="mt-3 flex items-center gap-2 text-[12.5px] text-muted-foreground">
          On site: <span className="font-medium text-foreground">{a.contact}</span>
          <button type="button" onClick={() => toast(\`Calling \${a.contact}…\`, { description: a.phone })} className="ml-auto rounded tabular-nums text-foreground/80 underline decoration-border underline-offset-2 outline-none hover:decoration-foreground focus-visible:ring-[3px] focus-visible:ring-ring">{a.phone}</button>
        </div>
      </section>
    </div>
  )
}

const STARTS = Array.from({ length: 21 }, (_, i) => 7 * 60 + i * 30)
function AddVisit({ isOpen, onOpenChange, dayLabel, defaultCrew, onAdd }: { isOpen: boolean; onOpenChange: (o: boolean) => void; dayLabel: string; defaultCrew: CrewId; onAdd: (x: Omit<Visit, "id" | "status" | "day">) => void }) {
  const [account, setAccount] = React.useState<AccountId>("lumen")
  const [job, setJob] = React.useState<Job>("walkthrough")
  const [crew, setCrew] = React.useState<CrewId>(defaultCrew)
  const [start, setStart] = React.useState(t("12:30"))
  const [len, setLen] = React.useState(60)
  React.useEffect(() => { if (isOpen) setCrew(defaultCrew) }, [isOpen, defaultCrew])
  return (
      <DialogContent size="sm" isOpen={isOpen} onOpenChange={onOpenChange} className="font-sans">
        {({ close }) => (
          <>
            <DialogHeader>
              <DialogTitle className="font-display text-[22px] font-normal">Add a visit</DialogTitle>
              <DialogDescription>{dayLabel}</DialogDescription>
            </DialogHeader>
            <DialogBody className="grid gap-3">
              <Select label="Place" value={account} onChange={(k) => k && setAccount(k as AccountId)}>
                {(Object.keys(ACCOUNTS) as AccountId[]).map((k) => <SelectItem key={k} id={k}>{ACCOUNTS[k].name}</SelectItem>)}
              </Select>
              <Select label="Job" value={job} onChange={(k) => k && setJob(k as Job)}>
                {(Object.keys(JOBS) as Job[]).map((k) => <SelectItem key={k} id={k}>{JOBS[k]}</SelectItem>)}
              </Select>
              <div className="grid grid-cols-2 gap-3">
                <Select label="Start" value={String(start)} onChange={(k) => k && setStart(Number(k))}>
                  {STARTS.map((m) => <SelectItem key={m} id={String(m)}>{hhmm(m)}</SelectItem>)}
                </Select>
                <Select label="Length" value={String(len)} onChange={(k) => k && setLen(Number(k))}>
                  {[60, 90, 120, 180, 240].map((m) => <SelectItem key={m} id={String(m)}>{hours(m)}</SelectItem>)}
                </Select>
              </div>
              <Select label="Crew" value={crew} onChange={(k) => k && setCrew(k as CrewId)}>
                {(["A", "B", "C"] as CrewId[]).map((c) => <SelectItem key={c} id={c} textValue={\`Crew \${c}\`}>Crew {c} · {CREWS[c].people.join(", ")}</SelectItem>)}
              </Select>
            </DialogBody>
            <DialogFooter>
              <Button variant="outline" onPress={close}>Cancel</Button>
              <Button onPress={() => { onAdd({ account, job, crew, start, end: start + len }); close() }}>Add visit</Button>
            </DialogFooter>
          </>
        )}
      </DialogContent>
  )
}
`;export{e as default};