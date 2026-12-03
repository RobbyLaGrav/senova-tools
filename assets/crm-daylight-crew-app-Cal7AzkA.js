var e=`// SPDX-License-Identifier: MIT
// Copyright (c) 2026 Senova Systems LLC and contributors
"use client"
import * as React from "react"
import { flushSync } from "react-dom"
import { UNSAFE_PortalProvider } from "react-aria"
import { Button as AriaButton, CheckboxButton, CheckboxField } from "react-aria-components"
import {
  AlertTriangle, Camera, CheckCircle2, ChevronLeft, ChevronRight, Clock, ImagePlus, Key, MapPin, MessageSquare, Phone, Send, X,
} from "@/components/ui/icons"
import { Button } from "@/components/ui/button"
import { Badge } from "@/components/ui/badge"
import { Avatar } from "@/components/ui/avatar"
import { CheckboxIndicator } from "@/components/ui/checkbox"
import { TextField } from "@/components/ui/text-field"
import { DeviceFrame } from "@/components/ui/device-frame"
import { AssistantMark } from "@/components/ui/provenance-tag"
import type { FieldChange } from "@/components/ui/change-preview"
import {
  SuggestionActions, SuggestionBody, SuggestionCard, SuggestionChanges, SuggestionContent, SuggestionEvidence, SuggestionEvidenceItem,
  SuggestionFooter, SuggestionHeader, SuggestionTitle,
} from "@/components/ui/suggestion-card"
import { Toaster, toast } from "@/components/ui/toast"
import { daylightPhoto } from "@/components/blocks/template-daylight-crm"
import { cn } from "@/lib/utils"
import type { Meta } from "@/lib/meta"

export const meta = {
  title: "CRM: Daylight crew app",
  description: "The phone app a cleaning crew lead uses on site, in the Daylight theme: today's stops with photos, a stop screen with access notes, a big-target checklist, add photo, report an issue and a Finish visit button that moves on to the next stop, plus an assistant suggestion from a building manager's text. Shown in a device frame beside a short explanation, and full-bleed on a real phone.",
  category: "CRM",
  tags: ["crm", "field service", "mobile app", "crew", "checklist", "route", "work order", "assistant", "photography", "daylight", "device frame"],
  agent: "Use to show (or as the start of) a field crew's mobile app. data-theme=\\"daylight\\" is set on the root; photos load from /photos/daylight/<name>.jpg (copy public/photos/daylight and keep CREDITS.md). Replace STOPS (time window, access note, contact, checklist) and the CREW lead; progress and the next stop are derived from each stop's status. Below 640px the device frame is dropped and the app fills the screen. The assistant card is one concrete proposal (the building manager's text as evidence, the exact change to the stop's access note) with Accept / Not now and a toast with Undo. Wire Add photo to the camera, Report an issue and Finish visit to your API.",
  height: 900,
} satisfies Meta

/* ---------------------------------------------------------------- data */

const CREW = { lead: "Luis Romero", crew: "Luis, Ana and Dev", van: "Van 3", day: "Tuesday, Dec 2" }

type Status = "done" | "active" | "upcoming"
type Task = { id: string; label: string; done: boolean }
type Issue = { id: string; kind: string; note: string; at: string }
type Stop = {
  id: string; building: string; account: string; photo: string; address: string; window: string
  access: string; accessNote?: string; contact: string; contactRole: string
  status: Status; tasks: Task[]; photos: string[]; issues: Issue[]
}

const tasks = (...labels: string[]): Task[] => labels.map((label, i) => ({ id: \`t\${i}\`, label, done: false }))

const STOPS: Stop[] = [
  {
    id: "halcyon", building: "Halcyon Coworking", account: "Halcyon Coworking", photo: "halcyon", address: "1100 E 5th St", window: "6:00 – 7:30 AM",
    access: "Fob in the lockbox by the loading door, code 2291.", contact: "Marcus Bell", contactRole: "General manager", status: "done",
    tasks: tasks("Kitchen and coffee bar", "Desks and phone booths", "Restrooms, 3 floors", "Trash and recycling out").map((t) => ({ ...t, done: true })),
    photos: ["7:12", "7:20"], issues: [],
  },
  {
    id: "harbor", building: "Harbor Labs", account: "Harbor Labs", photo: "harbor", address: "400 Discovery Blvd, Cedar Park", window: "8:00 – 10:30 AM",
    access: "Sign in with security. Lab B needs gowns from the rack by the airlock.", contact: "Ken Ito", contactRole: "Facilities lead", status: "active",
    tasks: [
      { id: "t0", label: "Offices and break room", done: true },
      { id: "t1", label: "Lab B floors, wet mop only", done: true },
      { id: "t2", label: "Restrooms and lockers", done: false },
      { id: "t3", label: "Biohazard bins swapped and logged", done: false },
      { id: "t4", label: "Trash out to the cage", done: false },
    ],
    photos: ["9:05"], issues: [],
  },
  {
    id: "riverside", building: "Riverside Commons", account: "Brightline Property", photo: "brightline", address: "2400 Riverside Dr", window: "1:00 – 4:00 PM",
    access: "Side door on Riverside St, code 4417. Elevator key at the front desk.", contact: "Derek Hall", contactRole: "Building manager", status: "upcoming",
    tasks: tasks("Lobby glass and mail wall", "Gym mats and mirrors", "Floors 2–4 corridors", "Trash rooms, floors 2–4", "Restock restroom supplies"),
    photos: [], issues: [],
  },
  {
    id: "mill", building: "Mill Street Lofts", account: "Brightline Property", photo: "fieldwork", address: "88 Mill St", window: "4:30 – 6:00 PM",
    access: "Front door, key 14 on the van ring.", contact: "Priya Raman", contactRole: "Site contact", status: "upcoming",
    tasks: tasks("Street-facing windows, floors 1–2", "Entry pressure wash", "Bike rack area"),
    photos: [], issues: [],
  },
]

const SUGGESTED_ACCESS = "Front entrance on Riverside Dr. Check in at the desk for the elevator key."
const SUGGESTED_NOTE = "Side door locked all day for fire panel work (Derek, 9:12 AM)."
const ISSUE_KINDS = ["Damage", "Supplies low", "Access", "Safety"] as const

/* ---------------------------------------------------------------- helpers */

/** Animate a state change with the View Transitions API where supported. */
function transition(update: () => void) {
  type VT = { ready: Promise<void>; finished: Promise<void>; updateCallbackDone: Promise<void> }
  const doc = document as Document & { startViewTransition?: (cb: () => void) => VT }
  // Toasts run their own view transitions; starting another while one is on screen would cut theirs short.
  const toastOnScreen = !!document.querySelector('[role="region"][aria-label*="notification"]')
  if (!doc.startViewTransition || toastOnScreen || matchMedia("(prefers-reduced-motion: reduce)").matches) return update()
  const t = doc.startViewTransition(() => flushSync(update))
  for (const p of [t.ready, t.finished, t.updateCallbackDone]) p.catch(() => {})
}

function Photo({ name, className, alt = "" }: { name: string; className?: string; alt?: string }) {
  const [ok, setOk] = React.useState(true)
  if (!ok) return <span aria-hidden className={cn("block bg-muted", className)} />
  return <img src={daylightPhoto(name)} alt={alt} loading="lazy" draggable={false} onError={() => setOk(false)} className={cn("bg-muted object-cover", className)} />
}

function useIsPhone() {
  const [phone, setPhone] = React.useState(false)
  React.useEffect(() => {
    const mq = matchMedia("(max-width: 639px)")
    const on = () => setPhone(mq.matches)
    on()
    mq.addEventListener("change", on)
    return () => mq.removeEventListener("change", on)
  }, [])
  return phone
}

/* ---------------------------------------------------------------- state */

function useCrewDay() {
  const [stops, setStops] = React.useState(STOPS)
  const [openId, setOpenId] = React.useState<string | null>(null)
  const [suggestion, setSuggestion] = React.useState<"open" | "done">("open")
  const [flash, setFlash] = React.useState<string | null>(null)
  const clock = React.useRef(42)
  const now = () => \`9:\${String(clock.current++ % 60).padStart(2, "0")}\`

  const highlight = (key: string) => { setFlash(key); window.setTimeout(() => setFlash((f) => (f === key ? null : f)), 1800) }
  const patch = (id: string, fn: (s: Stop) => Stop) => setStops((list) => list.map((s) => (s.id === id ? fn(s) : s)))

  const toggleTask = (stopId: string, taskId: string, done: boolean) => patch(stopId, (s) => ({ ...s, tasks: s.tasks.map((t) => (t.id === taskId ? { ...t, done } : t)) }))
  const addPhoto = (stopId: string) => {
    const at = now()
    patch(stopId, (s) => ({ ...s, photos: [...s.photos, at] }))
    highlight(\`photo-\${stopId}-\${at}\`)
    toast.success("Photo added", { description: \`Saved to the visit at \${at}. It uploads when you're back on Wi-Fi.\` })
  }
  const reportIssue = (stopId: string, kind: string, note: string) => {
    const issue = { id: \`i\${Date.now()}\`, kind, note, at: now() }
    patch(stopId, (s) => ({ ...s, issues: [issue, ...s.issues] }))
    highlight(issue.id)
    toast.success("Issue sent to the office", { description: \`\${kind} · Maya Chen will follow up with the client.\` })
  }
  const finish = (stopId: string) => {
    const before = stops
    const idx = stops.findIndex((s) => s.id === stopId)
    const next = stops.slice(idx + 1).find((s) => s.status !== "done")
    transition(() => {
      setStops((list) => list.map((s) => (s.id === stopId ? { ...s, status: "done", tasks: s.tasks.map((t) => ({ ...t, done: true })) } : next && s.id === next.id ? { ...s, status: "active" } : s)))
      setOpenId(next ? next.id : null)
    })
    const done = stops.find((s) => s.id === stopId)!
    toast.success(\`\${done.building} done\`, {
      description: next ? \`Next: \${next.building}, \${next.window}.\` : "That's every stop today. Nice work.",
      action: { label: "Undo", onAction: () => transition(() => { setStops(before); setOpenId(stopId) }) },
    })
  }
  const acceptSuggestion = () => {
    const before = stops
    transition(() => {
      patch("riverside", (s) => ({ ...s, access: SUGGESTED_ACCESS, accessNote: SUGGESTED_NOTE }))
      setSuggestion("done")
    })
    highlight("access-riverside")
    return () => transition(() => { setStops(before); setSuggestion("open") })
  }
  return { stops, openId, setOpenId, suggestion, setSuggestion, flash, toggleTask, addPhoto, reportIssue, finish, acceptSuggestion }
}
type CrewDay = ReturnType<typeof useCrewDay>

/* ---------------------------------------------------------------- block */

export default function CrmDaylightCrewApp() {
  const day = useCrewDay()
  const phone = useIsPhone()
  const portal = React.useRef<HTMLDivElement>(null)

  return (
    <UNSAFE_PortalProvider getContainer={() => portal.current}>
      <div data-theme="daylight" className="relative bg-background text-foreground">
        {phone ? (
          <div className="h-svh">
            <CrewApp day={day} />
          </div>
        ) : (
          <div className="flex min-h-svh items-center justify-center gap-16 px-6 py-10">
            <section aria-label="About the crew app" className="hidden max-w-[400px] lg:block">
              <p className="text-[13px] font-medium text-muted-foreground">Northwind crew app</p>
              <h1 className="mt-2 font-display text-[40px] leading-[1.06] tracking-tight">The crew lead's whole day, on one screen.</h1>
              <p className="mt-4 text-[15px] leading-relaxed text-foreground/70">
                Luis opens it in the van at six. Each stop shows the building, how to get in and what to do, and Finish visit sends the report to the client and moves him on.
              </p>
              <ul className="mt-6 space-y-3 text-[14px]">
                <li className="flex gap-3"><Key className="mt-0.5 size-4 shrink-0 text-muted-foreground" /><span><b className="font-semibold">Access first.</b> <span className="text-foreground/70">Door codes and keys sit at the top of every stop, not in a text thread.</span></span></li>
                <li className="flex gap-3"><CheckCircle2 className="mt-0.5 size-4 shrink-0 text-muted-foreground" /><span><b className="font-semibold">Made for gloves.</b> <span className="text-foreground/70">Checklist rows are 56px tall, and every control works with a keyboard too.</span></span></li>
                <li className="flex gap-3"><AssistantMark size={16} className="mt-0.5" /><span><b className="font-semibold">Changes come to the crew.</b> <span className="text-foreground/70">When a building manager texts the office, the assistant proposes the exact update to the stop.</span></span></li>
              </ul>
              <p className="mt-8 text-xs text-muted-foreground">Try it: tap a stop, or use Tab and Enter. Esc goes back.</p>
            </section>
            {/* A fixed-width box, so the frame's percentage padding resolves against the phone, not the page. */}
            <div className="w-[360px] shrink-0">
              <DeviceFrame width={360} className="shadow-2xl">
                <div className="flex size-full flex-col pt-[42px]">
                  <CrewApp day={day} />
                </div>
              </DeviceFrame>
            </div>
          </div>
        )}
        <Toaster placement={phone ? "top-center" : "bottom-right"} />
        <div ref={portal} />
      </div>
    </UNSAFE_PortalProvider>
  )
}

/* ---------------------------------------------------------------- app */

function CrewApp({ day }: { day: CrewDay }) {
  const scroller = React.useRef<HTMLDivElement>(null)
  const open = day.stops.find((s) => s.id === day.openId) ?? null
  React.useEffect(() => { if (scroller.current) scroller.current.scrollTop = 0 }, [day.openId])
  return (
    <div className="relative flex min-h-0 flex-1 flex-col bg-background">
      <div ref={scroller} className="min-h-0 flex-1 overflow-y-auto overscroll-contain">
        {open ? <StopScreen key={open.id} stop={open} day={day} /> : <TodayScreen day={day} />}
      </div>
    </div>
  )
}

function TodayScreen({ day }: { day: CrewDay }) {
  const done = day.stops.filter((s) => s.status === "done").length
  const total = day.stops.length
  const riverside = day.stops.find((s) => s.id === "riverside")!
  const changes: FieldChange[] = [
    { field: "Entrance", from: "Side door", to: "Front entrance", tone: "positive" },
    { field: "Stop note", to: "Side door locked all day" },
  ]
  const suggestion = day.suggestion === "open" && riverside.status !== "done" ? (
        <SuggestionCard className="mb-2 rounded-xl" aria-label="Suggested change to Riverside Commons" onAccept={day.acceptSuggestion} onDismiss={() => day.setSuggestion("done")}
          acceptedMessage="Riverside Commons updated" acceptedDescription="Use the front entrance. The note is on the stop.">
          <SuggestionContent className="p-3.5">
            <SuggestionHeader noticedAt="9:12" />
            <SuggestionTitle className="text-[15px]">Side door locked at Riverside</SuggestionTitle>
            <SuggestionBody className="text-[13px]">Use the front entrance at 1:00 and add a note to the stop?</SuggestionBody>
            <SuggestionEvidence>
              <SuggestionEvidenceItem kind="quote" cite="Derek Hall, building manager · text, 9:12 AM">
                Side door's locked all day for the fire panel work. Have them use the front and check in at the desk.
              </SuggestionEvidenceItem>
            </SuggestionEvidence>
          </SuggestionContent>
          <SuggestionFooter className="px-3.5">
            <SuggestionChanges changes={changes} />
            <SuggestionActions acceptLabel="Update stop" className="flex-nowrap" />
          </SuggestionFooter>
        </SuggestionCard>
  ) : null
  return (
    <div className="px-4 pb-8 pt-3">
      <div className="flex items-center gap-3">
        <div className="min-w-0 flex-1">
          <p className="text-xs text-muted-foreground">{CREW.day} · {CREW.van}</p>
          <h2 className="font-display text-[26px] leading-tight">Today</h2>
        </div>
        <Avatar name={CREW.lead} size="sm" />
      </div>
      <div className="mt-3 rounded-xl border bg-card p-3">
        <div className="flex items-baseline justify-between text-[13px]"><span className="font-medium">{done} of {total} stops done</span><span className="text-xs text-muted-foreground">{CREW.crew}</span></div>
        <div className="mt-2 flex gap-1" aria-hidden>
          {day.stops.map((s) => <span key={s.id} className={cn("h-1.5 flex-1 rounded-full transition-colors duration-500", s.status === "done" ? "bg-success" : s.status === "active" ? "bg-foreground" : "bg-muted")} />)}
        </div>
      </div>


      <h3 className="mb-2 mt-5 text-[13px] font-semibold">Stops</h3>
      <ol className="space-y-2">
        {day.stops.map((s, i) => {
          const left = s.tasks.filter((t) => !t.done).length
          return (
            <li key={s.id} style={{ viewTransitionName: \`crew-\${s.id}\` }}>
              {s.id === "riverside" ? suggestion : null}
              <AriaButton onPress={() => day.setOpenId(s.id)} aria-label={\`\${s.building}, \${s.window}, \${s.status === "done" ? "done" : s.status === "active" ? "in progress" : "upcoming"}\`}
                className={cn("flex min-h-[76px] w-full items-center gap-3 rounded-xl border bg-card p-2.5 pr-3 text-left outline-none transition-[border-color,box-shadow] data-[hovered]:border-input data-[pressed]:scale-[0.99] data-[focus-visible]:ring-[3px] data-[focus-visible]:ring-ring",
                  s.status === "active" && "border-foreground ring-1 ring-foreground")}>
                <span className="relative shrink-0">
                  <Photo name={s.photo} className={cn("size-14 rounded-lg", s.status === "done" && "opacity-60 grayscale-[40%]")} />
                  {s.status === "done" ? <span className="absolute -right-1 -top-1 grid size-5 place-items-center rounded-full bg-success text-success-foreground ring-2 ring-card"><CheckCircle2 className="size-3.5" /></span> : null}
                </span>
                <span className="min-w-0 flex-1">
                  <span className="flex items-center gap-1.5 text-[11.5px] tabular-nums text-muted-foreground"><span>{i + 1}</span>·<span>{s.window}</span></span>
                  <span className={cn("block truncate text-[14px] font-semibold", s.status === "done" && "text-foreground/60")}>{s.building}</span>
                  <span className="block truncate text-xs text-muted-foreground">
                    {s.status === "done" ? "Finished · report sent" : s.status === "active" ? <span className="text-foreground/80">In progress · {left} {left === 1 ? "task" : "tasks"} left</span> : s.accessNote ? <span className="text-info">Access changed</span> : s.address}
                  </span>
                </span>
                <ChevronRight className="size-4 shrink-0 text-muted-foreground" />
              </AriaButton>
            </li>
          )
        })}
      </ol>
    </div>
  )
}

function StopScreen({ stop, day }: { stop: Stop; day: CrewDay }) {
  const [reporting, setReporting] = React.useState(false)
  const left = stop.tasks.filter((t) => !t.done).length
  const back = () => day.setOpenId(null)
  const isDone = stop.status === "done"
  return (
    <div
      onKeyDown={(e) => { if (e.key === "Escape" && !e.defaultPrevented && !reporting) { e.preventDefault(); back() } }}
      className="pb-28"
    >
      <div className="relative h-40">
        <Photo name={stop.photo} alt={stop.building} className="absolute inset-0 size-full" />
        <div aria-hidden className="absolute inset-0 bg-gradient-to-t from-black/75 via-black/20 to-black/10" />
        <Button variant="ghost" size="sm" autoFocus onPress={back} className="absolute left-2 top-2 border border-white/30 bg-black/30 text-white backdrop-blur-md data-[hovered]:bg-black/45"><ChevronLeft className="size-4" /> Today</Button>
        <div className="absolute inset-x-4 bottom-3 text-white">
          <p className="text-xs opacity-85">{stop.account} · {stop.window}</p>
          <h2 className="font-display text-[26px] leading-tight">{stop.building}</h2>
        </div>
      </div>

      <div className="space-y-4 px-4 pt-4">
        <div className="flex items-center gap-2">
          {isDone ? <Badge variant="success" dot>Done</Badge> : stop.status === "active" ? <Badge dot>In progress</Badge> : <Badge variant="outline">Upcoming</Badge>}
          <span className="flex min-w-0 items-center gap-1 truncate text-xs text-muted-foreground"><MapPin className="size-3.5 shrink-0" />{stop.address}</span>
        </div>

        {/* Access */}
        <section aria-label="Access" className={cn("rounded-xl border bg-card p-3.5 transition-colors duration-700", day.flash === \`access-\${stop.id}\` && "border-success/50 bg-success/5")}>
          <p className="flex items-center gap-1.5 text-xs font-medium text-muted-foreground"><Key className="size-3.5" /> How to get in</p>
          <p className="mt-1 text-[14px] leading-snug">{stop.access}</p>
          {stop.accessNote ? (
            <p className="mt-2 flex items-start gap-1.5 rounded-lg bg-info/8 px-2.5 py-2 text-[12.5px] leading-snug text-info"><AssistantMark size={14} className="mt-px" /><span>{stop.accessNote}</span></p>
          ) : null}
          <div className="mt-3 flex items-center gap-2 border-t pt-3">
            <Avatar name={stop.contact} size="xs" />
            <span className="min-w-0 flex-1 truncate text-[13px]">{stop.contact} <span className="text-muted-foreground">· {stop.contactRole}</span></span>
            <Button variant="outline" size="icon-sm" aria-label={\`Text \${stop.contact}\`} onPress={() => toast(\`Text to \${stop.contact}\`, { description: "Opens Messages with the stop details filled in." })}><MessageSquare /></Button>
            <Button variant="outline" size="icon-sm" aria-label={\`Call \${stop.contact}\`} onPress={() => toast(\`Calling \${stop.contact}…\`, { description: "(512) 555-0186" })}><Phone /></Button>
          </div>
        </section>

        {/* Checklist */}
        <section aria-labelledby={\`cl-\${stop.id}\`}>
          <div className="mb-2 flex items-baseline justify-between">
            <h3 id={\`cl-\${stop.id}\`} className="text-[13px] font-semibold">Checklist</h3>
            <span className="text-xs tabular-nums text-muted-foreground">{stop.tasks.length - left} of {stop.tasks.length}</span>
          </div>
          <div className="divide-y overflow-hidden rounded-xl border bg-card">
            {stop.tasks.map((t) => (
              <CheckboxField key={t.id} isSelected={t.done} onChange={(v) => day.toggleTask(stop.id, t.id, v)} className="flex">
                <CheckboxButton className="group/checkbox flex min-h-14 w-full cursor-default items-center gap-3 px-3.5 text-left text-[14px] outline-none transition-colors data-[hovered]:bg-accent/60 data-[pressed]:bg-accent data-[focus-visible]:bg-accent data-[focus-visible]:ring-[3px] data-[focus-visible]:ring-inset data-[focus-visible]:ring-ring">
                  <CheckboxIndicator size="lg" className="size-6 rounded-full group-data-[selected]/checkbox:border-success group-data-[selected]/checkbox:bg-success [&_svg]:size-3.5" />
                  <span className={cn("min-w-0 flex-1 transition-colors", t.done && "text-muted-foreground line-through decoration-foreground/30")}>{t.label}</span>
                </CheckboxButton>
              </CheckboxField>
            ))}
          </div>
        </section>

        {/* Photos */}
        <section aria-labelledby={\`ph-\${stop.id}\`}>
          <div className="mb-2 flex items-baseline justify-between">
            <h3 id={\`ph-\${stop.id}\`} className="text-[13px] font-semibold">Photos</h3>
            <span className="text-xs tabular-nums text-muted-foreground">{stop.photos.length}</span>
          </div>
          <div className="flex flex-wrap gap-2">
            {stop.photos.map((at) => (
              <span key={at} className={cn("grid size-[68px] place-items-center rounded-lg border bg-muted text-muted-foreground transition-[box-shadow] duration-700 animate-zoom-in", day.flash === \`photo-\${stop.id}-\${at}\` && "ring-2 ring-success")}>
                <span className="flex flex-col items-center gap-0.5"><Camera className="size-4" /><span className="text-[10.5px] tabular-nums">{at}</span></span>
              </span>
            ))}
            <AriaButton onPress={() => day.addPhoto(stop.id)} className="grid size-[68px] place-items-center rounded-lg border border-dashed bg-card text-[11.5px] font-medium text-foreground/75 outline-none transition data-[hovered]:border-input data-[hovered]:bg-accent data-[pressed]:scale-95 data-[focus-visible]:ring-[3px] data-[focus-visible]:ring-ring">
              <span className="flex flex-col items-center gap-1"><ImagePlus className="size-5" />Add photo</span>
            </AriaButton>
          </div>
        </section>

        {/* Issues */}
        <section aria-label="Issues">
          {reporting ? (
            <IssueForm onCancel={() => setReporting(false)} onSend={(kind, note) => { day.reportIssue(stop.id, kind, note); setReporting(false) }} />
          ) : (
            <Button variant="outline" className="h-12 w-full justify-center text-[14px]" onPress={() => setReporting(true)}><AlertTriangle className="size-4 text-warning" /> Report an issue</Button>
          )}
          {stop.issues.length ? (
            <ul className="mt-3 space-y-2">
              {stop.issues.map((i) => (
                <li key={i.id} className={cn("rounded-xl border bg-card p-3 text-[13px] transition-colors duration-700", day.flash === i.id && "border-warning/50 bg-warning/8")}>
                  <p className="flex items-center gap-1.5 text-xs"><AlertTriangle className="size-3.5 text-warning" /><span className="font-medium">{i.kind}</span><span className="text-muted-foreground">· sent {i.at}</span></p>
                  <p className="mt-1 leading-snug text-foreground/80">{i.note}</p>
                </li>
              ))}
            </ul>
          ) : null}
        </section>
      </div>

      {/* Finish */}
      <div className="sticky bottom-0 z-10 mt-6 border-t bg-background/92 px-4 pb-4 pt-3 backdrop-blur-md">
        {isDone ? (
          <Button variant="outline" className="h-14 w-full justify-center rounded-xl text-[15px]" onPress={back}><CheckCircle2 className="size-5 text-success" /> Finished · back to today</Button>
        ) : (
          <Button className="h-14 w-full justify-center rounded-xl text-[16px]" onPress={() => day.finish(stop.id)}>
            <CheckCircle2 className="size-5" /> Finish visit
            {left ? <span className="font-normal opacity-70">· {left} left</span> : null}
          </Button>
        )}
        <p className="mt-1.5 flex items-center justify-center gap-1 text-[11.5px] text-muted-foreground"><Clock className="size-3" /> Sends the report to {stop.account}</p>
      </div>
    </div>
  )
}

function IssueForm({ onCancel, onSend }: { onCancel: () => void; onSend: (kind: string, note: string) => void }) {
  const [kind, setKind] = React.useState<string>("Damage")
  const [note, setNote] = React.useState("")
  return (
    <div
      onKeyDown={(e) => { if (e.key === "Escape") { e.preventDefault(); onCancel() } }}
      className="rounded-xl border bg-card p-3.5 animate-fade-in"
    >
      <div className="flex items-center">
        <p className="text-[13px] font-semibold">Report an issue</p>
        <Button variant="ghost" size="icon-xs" aria-label="Cancel report" className="ml-auto" onPress={onCancel}><X /></Button>
      </div>
      <div role="group" aria-label="Kind of issue" className="mt-2 grid grid-cols-2 gap-2">
        {ISSUE_KINDS.map((k) => (
          <AriaButton key={k} onPress={() => setKind(k)} aria-pressed={kind === k}
            className={cn("h-11 rounded-lg border text-[13px] font-medium outline-none transition data-[focus-visible]:ring-[3px] data-[focus-visible]:ring-ring", kind === k ? "border-foreground bg-foreground text-background" : "bg-background data-[hovered]:border-input")}>{k}</AriaButton>
        ))}
      </div>
      <TextField aria-label="What happened?" multiline rows={3} value={note} onChange={setNote} placeholder="What happened, and where?" className="mt-3" autoFocus />
      <Button className="mt-3 h-11 w-full justify-center" isDisabled={!note.trim()} onPress={() => onSend(kind, note.trim())}><Send className="size-4" /> Send to office</Button>
    </div>
  )
}
`;export{e as default};