var e=`// SPDX-License-Identifier: MIT
// Copyright (c) 2026 Senova Systems LLC and contributors
"use client"
import * as React from "react"
import { flushSync } from "react-dom"
import { UNSAFE_PortalProvider } from "react-aria"
import { FileTrigger, Form } from "react-aria-components"
import {
  Calendar, CheckCircle2, Clock, CreditCard, Download, ImagePlus, Landmark, MessageSquare, Send, ThumbsDown, ThumbsUp, X,
} from "@/components/ui/icons"
import { Button } from "@/components/ui/button"
import { Badge } from "@/components/ui/badge"
import { Avatar } from "@/components/ui/avatar"
import { Select, SelectItem } from "@/components/ui/select"
import { TextField } from "@/components/ui/text-field"
import { RadioGroup, Radio } from "@/components/ui/radio-group"
import { DialogContent } from "@/components/ui/dialog"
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
  title: "CRM: Daylight client portal",
  description: "The client-facing side of a service business in the Daylight theme: a warm photo greeting, upcoming visits with photos and times, open invoices with a small payment dialog, the latest service report with before and after notes, a request form with an optional photo, and one assistant suggestion aimed at the client (move a visit off the building's fire drill) with evidence and undo.",
  category: "CRM",
  tags: ["crm", "client portal", "customer portal", "self service", "invoices", "payments", "service report", "requests", "assistant", "photography", "daylight"],
  agent: "Use as the page a service business's client signs in to. data-theme=\\"daylight\\" is set on the root; photos load from /photos/daylight/<name>.jpg (copy public/photos/daylight and keep CREDITS.md). Replace CLIENT, VISITS, INVOICES, REPORT and REQUESTS with the signed-in client's data; the header numbers and the open balance are derived from them. The assistant card speaks to the client: one concrete proposal (the building notice as evidence, the exact time change) with Accept (Enter) / Not now (Esc) and a toast with Undo. Wire Pay to your payment provider and the request form to your ticketing API.",
  height: 1320,
} satisfies Meta

/* ---------------------------------------------------------------- data */

const CLIENT = { first: "Sofia", name: "Sofia Marin", company: "Brightline Property", role: "Operations director", buildings: 14, since: "2022", manager: "Maya Chen", managerRole: "Your account manager" }

type Visit = { id: string; building: string; photo: string; day: string; date: string; start: string; end: string; crew: string; scope: string }
const VISITS: Visit[] = [
  { id: "v1", building: "Riverside Commons", photo: "brightline", day: "Tue", date: "Dec 2", start: "10:00 AM", end: "1:00 PM", crew: "Luis Romero", scope: "Lobby, gym, floors 2–4" },
  { id: "v2", building: "Lakeview Tower", photo: "oakridge", day: "Wed", date: "Dec 3", start: "6:00 PM", end: "9:30 PM", crew: "Ana Vega", scope: "Common areas, carpet extraction" },
  { id: "v3", building: "Mill Street Lofts", photo: "fieldwork", day: "Fri", date: "Dec 5", start: "7:00 AM", end: "9:00 AM", crew: "Luis Romero", scope: "Exterior windows, entry wash" },
]

type Invoice = { id: string; period: string; building: string; amount: number; due: string; paidOn?: string; method?: string }
const INVOICES: Invoice[] = [
  { id: "INV-2041", period: "November", building: "14 buildings", amount: 16343.34, due: "Dec 14" },
  { id: "INV-2046", period: "Gym deep clean", building: "Riverside Commons", amount: 519.6, due: "Dec 12" },
  { id: "INV-2033", period: "October", building: "14 buildings", amount: 13769.9, due: "Nov 13", paidOn: "Nov 6", method: "ACH" },
]

const REPORT = {
  building: "Riverside Commons", photo: "halcyon", date: "Tue, Nov 25", crew: "Luis Romero", time: "10:02 AM – 12:51 PM", tasks: 18,
  notes: [
    { area: "Lobby", before: "Entry mats soaked from Monday's rain, salt marks on both glass doors.", after: "Mats extracted and dried, doors and the mail wall polished." },
    { area: "Gym", before: "Sticky film on the rubber mats near the free weights.", after: "Mats degreased and rinsed. Still dull in places; the deep clean on Dec 1 covers it." },
    { area: "Floor 3", before: "Paper towel dispenser in the trash room is cracked.", after: "Taped for now. Replacement ordered, fitted on the next visit." },
  ],
}

type RequestType = "extra" | "reschedule" | "problem" | "supplies" | "invoice"
const REQUEST_TYPES: { id: RequestType; label: string }[] = [
  { id: "extra", label: "Extra cleaning" },
  { id: "reschedule", label: "Change a visit" },
  { id: "problem", label: "Report a problem" },
  { id: "supplies", label: "Supplies" },
  { id: "invoice", label: "Question about an invoice" },
]
type Req = { id: string; type: RequestType; note: string; when: string; status: "Received" | "Scheduled" | "Done"; photo?: string }
const REQUESTS: Req[] = [
  { id: "r2", type: "extra", note: "Extra lobby clean before the Lakeview holiday party on Dec 12.", when: "Nov 24", status: "Scheduled" },
  { id: "r1", type: "supplies", note: "Floor 3 trash room at Riverside is out of liners.", when: "Nov 17", status: "Done" },
]

/* ---------------------------------------------------------------- helpers */

const money = (n: number) => new Intl.NumberFormat("en-US", { style: "currency", currency: "USD", minimumFractionDigits: 2, maximumFractionDigits: 2 }).format(n)
const typeLabel = (t: RequestType) => REQUEST_TYPES.find((x) => x.id === t)!.label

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

function SectionTitle({ id, children, aside }: { id: string; children: React.ReactNode; aside?: React.ReactNode }) {
  return (
    <div className="mb-3 flex items-baseline gap-3">
      <h2 id={id} className="font-display text-[22px] leading-tight">{children}</h2>
      {aside ? <span className="ml-auto text-[13px] text-muted-foreground">{aside}</span> : null}
    </div>
  )
}

/* ---------------------------------------------------------------- block */

export default function CrmDaylightPortal() {
  const [visits, setVisits] = React.useState(VISITS)
  const [invoices, setInvoices] = React.useState(INVOICES)
  const [requests, setRequests] = React.useState(REQUESTS)
  const [paying, setPaying] = React.useState<Invoice | null>(null)
  const [moved, setMoved] = React.useState(false)
  const [flash, setFlash] = React.useState<string | null>(null)
  const [rating, setRating] = React.useState<"good" | "work" | null>(null)
  const [reqType, setReqType] = React.useState<RequestType>("extra")
  const formRef = React.useRef<HTMLDivElement>(null)
  const portal = React.useRef<HTMLDivElement>(null)

  const open = invoices.filter((i) => !i.paidOn)
  const balance = open.reduce((s, i) => s + i.amount, 0)
  const next = visits[0]!

  const highlight = (id: string) => { setFlash(id); window.setTimeout(() => setFlash((f) => (f === id ? null : f)), 1800) }

  const acceptMove = () => {
    const before = visits
    transition(() => { setVisits((list) => list.map((v) => (v.id === "v1" ? { ...v, start: "1:00 PM", end: "4:00 PM" } : v))); setMoved(true) })
    highlight("v1")
    return () => transition(() => { setVisits(before); setMoved(false) })
  }
  const moveChanges: FieldChange[] = [
    { field: "Riverside, Dec 2", from: "10:00 AM", to: "1:00 PM", tone: "positive" },
    { field: "Done by", from: "1:00 PM", to: "4:00 PM" },
    { field: "Luis's crew", to: "Told about the new time" },
  ]

  const pay = (inv: Invoice, method: string) => {
    const before = invoices
    transition(() => setInvoices((list) => list.map((i) => (i.id === inv.id ? { ...i, paidOn: "Today", method } : i))))
    setPaying(null)
    highlight(inv.id)
    toast.success(\`Paid \${money(method === "Card" ? inv.amount * 1.029 : inv.amount)}\`, { description: \`\${inv.id} by \${method === "Card" ? "Visa ending 1187" : "bank transfer"} · receipt sent to sofia@brightlineprop.com\`, action: { label: "Undo", onAction: () => transition(() => setInvoices(before)) } })
  }

  const requestChange = (v: Visit) => {
    setReqType("reschedule")
    formRef.current?.querySelector<HTMLElement>("textarea")?.focus({ preventScroll: false })
    toast(\`Tell us what to change for \${v.building}\`, { description: \`\${v.day}, \${v.date} · \${v.start}. Maya replies within a working day.\` })
  }

  const addRequest = (r: Omit<Req, "id" | "when" | "status">) => {
    const id = \`r\${Date.now()}\`
    transition(() => setRequests((list) => [{ ...r, id, when: "Just now", status: "Received" }, ...list]))
    highlight(id)
    toast.success("Request sent to Northwind", { description: \`\${typeLabel(r.type)} · \${CLIENT.manager} replies within a working day.\` })
  }

  return (
    <UNSAFE_PortalProvider getContainer={() => portal.current}>
      <div data-theme="daylight" className="relative min-h-svh bg-background text-foreground">
        {/* Top bar */}
        <header className="border-b">
          <div className="mx-auto flex h-14 max-w-[1120px] items-center gap-3 px-4 sm:px-6">
            <span className="grid size-7 place-items-center rounded-lg bg-primary text-[13px] font-semibold text-primary-foreground">N</span>
            <span className="text-[14px] font-semibold">Northwind</span>
            <span className="hidden text-[13px] text-muted-foreground sm:inline">· Client portal</span>
            <div className="ml-auto flex items-center gap-2.5">
              <span className="hidden text-right leading-tight sm:block"><span className="block text-[13px] font-semibold">{CLIENT.name}</span><span className="block text-xs text-muted-foreground">{CLIENT.company}</span></span>
              <Avatar name={CLIENT.name} size="sm" />
            </div>
          </div>
        </header>

        <div className="mx-auto max-w-[1120px] px-4 pb-20 pt-5 sm:px-6 sm:pt-7">
          {/* Warm photo greeting */}
          <section aria-label="Welcome" className="relative isolate overflow-hidden rounded-[20px] text-white">
            <Photo name="brightline" className="absolute inset-0 -z-10 size-full" alt="" />
            <div aria-hidden className="absolute inset-0 -z-10 bg-gradient-to-tr from-black/80 via-black/45 to-black/0" />
            <div className="flex min-h-[300px] flex-col justify-end gap-5 p-5 sm:p-8 md:flex-row md:items-end md:justify-between">
              <div className="min-w-0 max-w-[560px]">
                <p className="text-[13px] opacity-85">{CLIENT.company} · {CLIENT.buildings} buildings with Northwind since {CLIENT.since}</p>
                <h1 className="mt-1 font-display text-[34px] leading-[1.05] tracking-tight sm:text-[46px]">Good afternoon, {CLIENT.first}.</h1>
                <p className="mt-3 text-[15px] leading-relaxed opacity-90">
                  Next visit is <b className="font-semibold">{next.building}</b> on {next.day}, {next.date} at <b className="font-semibold tabular-nums">{next.start}</b>.{" "}
                  {open.length ? <>You have {open.length} open {open.length === 1 ? "invoice" : "invoices"} for <b className="font-semibold tabular-nums">{money(balance)}</b>.</> : <>Everything is paid. Thank you.</>}
                </p>
              </div>
              <div className="flex shrink-0 items-center gap-3 rounded-2xl border border-white/20 bg-white/12 p-3 pr-4 backdrop-blur-md">
                <Avatar name={CLIENT.manager} size="md" />
                <div className="min-w-0 leading-tight">
                  <p className="text-[13.5px] font-semibold">{CLIENT.manager}</p>
                  <p className="text-xs opacity-80">{CLIENT.managerRole}</p>
                </div>
                <Button size="sm" className="ml-2 bg-white text-black data-[hovered]:bg-white/90" onPress={() => toast(\`Message to \${CLIENT.manager}\`, { description: "She's online and usually replies within the hour." })}>
                  <MessageSquare className="size-3.5" /> Message
                </Button>
              </div>
            </div>
          </section>

          {/* The assistant, speaking to the client */}
          {!moved ? (
            <SuggestionCard className="mt-6" aria-label="Suggested change to your Dec 2 visit" onAccept={acceptMove}
              acceptedMessage="Dec 2 visit moved to 1:00 PM" acceptedDescription="Luis's crew has the new time. Nothing else changes.">
              <SuggestionContent media={<Photo name="brightline" className="size-[72px] rounded-[10px]" />}>
                <SuggestionHeader noticedAt="2:14 PM" />
                <SuggestionTitle>Your Dec 2 visit overlaps the building's fire drill at 10:00</SuggestionTitle>
                <SuggestionBody>The crew would be in the lobby while everyone is evacuated, and the elevators will be off. Move the visit to 1:00 the same day?</SuggestionBody>
                <SuggestionEvidence>
                  <SuggestionEvidenceItem kind="quote" cite="Riverside Commons front desk · building notice, Nov 26">
                    Fire drill on Tuesday, December 2, from 10:00 to 11:00 AM. Elevators will be out of service and all occupants and contractors must leave the building.
                  </SuggestionEvidenceItem>
                  <SuggestionEvidenceItem kind="note">Luis's crew is free from 1:00 PM on Dec 2. The visit takes about 3 hours, so it's done by 4:00.</SuggestionEvidenceItem>
                </SuggestionEvidence>
              </SuggestionContent>
              <SuggestionFooter>
                <SuggestionChanges changes={moveChanges} />
                <SuggestionActions acceptLabel="Move to 1:00" />
              </SuggestionFooter>
            </SuggestionCard>
          ) : null}

          <div className="mt-10 grid items-start gap-10 lg:grid-cols-[minmax(0,1fr)_360px] lg:gap-x-8">
              {/* Upcoming visits */}
              <section aria-labelledby="visits-h" className="min-w-0 lg:col-start-1 lg:row-start-1">
                <SectionTitle id="visits-h" aside={\`\${visits.length} this week\`}>Upcoming visits</SectionTitle>
                <ul className="grid gap-3 sm:grid-cols-2 xl:grid-cols-3">
                  {visits.map((v) => (
                    <li key={v.id} style={{ viewTransitionName: \`portal-\${v.id}\` }}
                      className={cn("flex flex-col overflow-hidden rounded-2xl border bg-card transition-[box-shadow,border-color] duration-700", flash === v.id && "border-success/50 shadow-[0_0_0_3px_var(--color-success)/0.15]")}>
                      <div className="relative h-[112px]">
                        <Photo name={v.photo} alt={v.building} className="absolute inset-0 size-full" />
                        <span className="absolute left-3 top-3 rounded-lg bg-card/95 px-2 py-1 text-center leading-none shadow-xs">
                          <span className="block text-[10.5px] font-medium uppercase text-muted-foreground">{v.day}</span>
                          <span className="mt-0.5 block text-[15px] font-semibold tabular-nums">{v.date.split(" ")[1]}</span>
                        </span>
                      </div>
                      <div className="flex flex-1 flex-col p-3.5">
                        <p className="text-[14px] font-semibold">{v.building}</p>
                        <p className={cn("mt-0.5 flex items-center gap-1.5 text-[13px] tabular-nums transition-colors duration-700", flash === v.id ? "text-success" : "text-foreground/75")}>
                          <Clock className="size-3.5 shrink-0" />{v.date}, {v.start} – {v.end}
                        </p>
                        <p className="mt-1 text-xs text-muted-foreground">{v.scope}</p>
                        <div className="mt-auto flex items-center gap-2 pt-3">
                          <Avatar name={v.crew} size="xs" />
                          <span className="min-w-0 flex-1 truncate text-xs text-foreground/70">{v.crew.split(" ")[0]}'s crew</span>
                          <Button variant="ghost" size="xs" className="-mr-1.5" onPress={() => requestChange(v)}>Change</Button>
                        </div>
                      </div>
                    </li>
                  ))}
                </ul>
              </section>

              {/* Service report */}
              <section aria-labelledby="report-h" className="min-w-0 lg:col-start-1 lg:row-start-2">
                <SectionTitle id="report-h" aside={REPORT.date}>Latest service report</SectionTitle>
                <article className="overflow-hidden rounded-2xl border bg-card">
                  <div className="flex flex-wrap items-center gap-3 border-b px-4 py-3.5 sm:px-5">
                    <Photo name={REPORT.photo} className="size-11 shrink-0 rounded-[10px]" />
                    <div className="min-w-0 flex-1 leading-tight">
                      <p className="text-[14px] font-semibold">{REPORT.building}</p>
                      <p className="mt-0.5 text-xs text-muted-foreground tabular-nums">{REPORT.crew}'s crew · {REPORT.time}</p>
                    </div>
                    <Badge variant="success" dot>{REPORT.tasks} of {REPORT.tasks} tasks done</Badge>
                  </div>
                  <ul className="divide-y">
                    {REPORT.notes.map((n) => (
                      <li key={n.area} className="grid gap-x-5 gap-y-2 px-4 py-3.5 sm:grid-cols-[88px_minmax(0,1fr)_minmax(0,1fr)] sm:px-5">
                        <p className="text-[13px] font-semibold">{n.area}</p>
                        <div className="text-[13px] leading-relaxed"><p className="text-xs font-medium text-warning">Before</p><p className="text-foreground/75">{n.before}</p></div>
                        <div className="text-[13px] leading-relaxed"><p className="text-xs font-medium text-success">After</p><p className="text-foreground/75">{n.after}</p></div>
                      </li>
                    ))}
                  </ul>
                  <div className="flex flex-wrap items-center gap-2 border-t bg-muted/40 px-4 py-3 sm:px-5">
                    {rating ? (
                      <p className="flex min-w-0 flex-1 items-center gap-1.5 text-[13px] text-foreground/75 animate-fade-in">
                        <CheckCircle2 className="size-4 shrink-0 text-success" />
                        {rating === "good" ? "Thanks! We'll pass that on to Luis's crew." : "Thanks for telling us. Maya will call you about it tomorrow."}
                      </p>
                    ) : (
                      <>
                        <span className="text-[13px] text-foreground/75">How did this visit go?</span>
                        <Button variant="outline" size="xs" onPress={() => setRating("good")}><ThumbsUp /> Good</Button>
                        <Button variant="outline" size="xs" onPress={() => setRating("work")}><ThumbsDown /> Needs work</Button>
                      </>
                    )}
                    <Button variant="ghost" size="xs" className="ml-auto" onPress={() => toast.success("Service report downloaded", { description: "Riverside_Commons_2026-11-25.pdf · 12 photos" })}><Download /> PDF</Button>
                  </div>
                </article>
              </section>

              {/* Invoices */}
              <section aria-labelledby="inv-h" className="min-w-0 lg:col-start-2 lg:row-start-1">
                <SectionTitle id="inv-h" aside={open.length ? <span className="tabular-nums">{money(balance)} open</span> : "All paid"}>Invoices</SectionTitle>
                <ul className="divide-y overflow-hidden rounded-2xl border bg-card">
                  {invoices.map((inv) => (
                    <li key={inv.id} className={cn("flex items-center gap-3 px-4 py-3 transition-colors duration-700", flash === inv.id && "bg-success/8")}>
                      <div className="min-w-0 flex-1 leading-tight">
                        <p className="truncate text-[13.5px] font-semibold">{inv.period}</p>
                        <p className="mt-0.5 truncate text-xs text-muted-foreground">{inv.id} · {inv.building}</p>
                        <p className={cn("mt-1 text-xs tabular-nums", inv.paidOn ? "text-success" : "text-foreground/70")}>{inv.paidOn ? \`Paid \${inv.paidOn} · \${inv.method}\` : \`Due \${inv.due}\`}</p>
                      </div>
                      <div className="flex shrink-0 flex-col items-end gap-1.5">
                        <span className="text-[14px] font-semibold tabular-nums">{money(inv.amount)}</span>
                        {inv.paidOn
                          ? <Button variant="ghost" size="xs" className="-mr-2" onPress={() => toast.success("Receipt downloaded", { description: \`\${inv.id}_receipt.pdf\` })}><Download /> Receipt</Button>
                          : <Button size="xs" onPress={() => setPaying(inv)}>Pay</Button>}
                      </div>
                    </li>
                  ))}
                </ul>
              </section>

              {/* Request something */}
              <section aria-labelledby="req-h" className="min-w-0 lg:col-start-2 lg:row-start-2">
                <SectionTitle id="req-h">Request something</SectionTitle>
                <div ref={formRef}><RequestForm type={reqType} onTypeChange={setReqType} onSubmit={addRequest} /></div>
                <h3 className="mt-6 text-[13px] font-semibold">Your requests</h3>
                <ul className="mt-2 space-y-2">
                  {requests.map((r) => (
                    <li key={r.id} style={{ viewTransitionName: \`req-\${r.id}\` }} className={cn("flex gap-3 rounded-xl border bg-card p-3 transition-colors duration-700", flash === r.id && "border-success/50 bg-success/5")}>
                      {r.photo ? <img src={r.photo} alt="Attached" className="size-11 shrink-0 rounded-lg object-cover" /> : null}
                      <div className="min-w-0 flex-1">
                        <div className="flex items-center gap-2">
                          <span className="min-w-0 flex-1 truncate text-[12.5px] font-medium">{typeLabel(r.type)}</span>
                          <Badge size="sm" dot variant={r.status === "Done" ? "success" : r.status === "Scheduled" ? "info" : "secondary"}>{r.status}</Badge>
                        </div>
                        <p className="mt-0.5 text-[13px] leading-snug text-foreground/75">{r.note}</p>
                        <p className="mt-1 text-[11.5px] text-muted-foreground">{r.when}</p>
                      </div>
                    </li>
                  ))}
                </ul>
              </section>
          </div>
        </div>

        <PayDialog invoice={paying} onClose={() => setPaying(null)} onPay={pay} />
        <Toaster />
        <div ref={portal} />
      </div>
    </UNSAFE_PortalProvider>
  )
}

/* ---------------------------------------------------------------- request form */

function RequestForm({ type, onTypeChange, onSubmit }: { type: RequestType; onTypeChange: (t: RequestType) => void; onSubmit: (r: { type: RequestType; note: string; photo?: string }) => void }) {
  const [note, setNote] = React.useState("")
  const [photo, setPhoto] = React.useState<{ url: string; name: string } | null>(null)
  const urls = React.useRef<string[]>([])
  React.useEffect(() => () => { for (const u of urls.current) URL.revokeObjectURL(u) }, [])

  const pick = (files: FileList | null) => {
    const f = files?.[0]
    if (!f) return
    const url = URL.createObjectURL(f)
    urls.current.push(url)
    setPhoto({ url, name: f.name })
  }
  const placeholder = {
    extra: "What needs doing, where, and by when?",
    reschedule: "Which visit, and what time works better?",
    problem: "What did you notice, and where?",
    supplies: "Which building, and what's running low?",
    invoice: "Which invoice, and what's the question?",
  }[type]

  return (
    <Form
      className="space-y-3 rounded-2xl border bg-card p-4"
      onSubmit={(e) => {
        e.preventDefault()
        if (!note.trim()) return
        onSubmit({ type, note: note.trim(), photo: photo?.url })
        setNote("")
        setPhoto(null)
      }}
    >
      <Select label="What do you need?" selectedKey={type} onSelectionChange={(k) => k && onTypeChange(k as RequestType)}>
        {REQUEST_TYPES.map((t) => <SelectItem key={t.id} id={t.id}>{t.label}</SelectItem>)}
      </Select>
      <TextField label="Note" multiline rows={3} value={note} onChange={setNote} placeholder={placeholder} isRequired />
      <div className="flex flex-wrap items-center gap-2">
        {photo ? (
          <span className="inline-flex h-9 max-w-full items-center gap-2 rounded-lg border bg-background py-1 pl-1 pr-1 text-[12.5px]">
            <img src={photo.url} alt="" className="size-7 rounded-md object-cover" />
            <span className="max-w-[140px] truncate">{photo.name}</span>
            <Button variant="ghost" size="icon-xs" aria-label="Remove photo" onPress={() => setPhoto(null)}><X /></Button>
          </span>
        ) : (
          <FileTrigger acceptedFileTypes={["image/*"]} onSelect={pick}>
            <Button variant="outline" size="sm"><ImagePlus className="size-4" /> Add a photo</Button>
          </FileTrigger>
        )}
        <Button type="submit" size="sm" className="ml-auto" isDisabled={!note.trim()}><Send className="size-3.5" /> Send request</Button>
      </div>
    </Form>
  )
}

/* ---------------------------------------------------------------- payment dialog */

function PayDialog({ invoice, onClose, onPay }: { invoice: Invoice | null; onClose: () => void; onPay: (inv: Invoice, method: string) => void }) {
  const [method, setMethod] = React.useState("ach")
  const [pending, setPending] = React.useState(false)
  const last = React.useRef<Invoice | null>(null)
  if (invoice) last.current = invoice
  const inv = invoice ?? last.current
  const submit = () => {
    if (!inv) return
    setPending(true)
    window.setTimeout(() => { setPending(false); onPay(inv, method === "ach" ? "ACH" : "Card") }, 700)
  }
  return (
    <DialogContent isOpen={!!invoice} onOpenChange={(o) => { if (!o && !pending) onClose() }} aria-label="Pay invoice" size="sm" hideClose>
      {inv ? (
        <div className="text-foreground">
          <div className="flex items-start gap-2">
            <div className="min-w-0">
              <p className="text-xs text-muted-foreground">{inv.id} · {inv.period}</p>
              <h2 className="mt-0.5 font-display text-[28px] leading-tight tabular-nums">{money(inv.amount)}</h2>
              <p className="text-xs text-muted-foreground">Due {inv.due} · {inv.building}</p>
            </div>
            <Button variant="ghost" size="icon-xs" aria-label="Close" className="ml-auto" onPress={onClose} isDisabled={pending}><X /></Button>
          </div>
          <RadioGroup label="Pay with" value={method} onChange={setMethod} className="mt-5">
            <Radio value="ach" description="No fee · arrives in 1–2 business days"><span className="inline-flex items-center gap-1.5"><Landmark className="size-3.5" /> Bank account ending 4021</span></Radio>
            <Radio value="card" description="2.9% card fee applies"><span className="inline-flex items-center gap-1.5"><CreditCard className="size-3.5" /> Visa ending 1187</span></Radio>
          </RadioGroup>
          <div className="mt-6 flex items-center gap-2">
            <span className="mr-auto flex items-center gap-1.5 text-xs text-muted-foreground"><Calendar className="size-3.5" /> Receipt by email</span>
            <Button variant="ghost" size="sm" onPress={onClose} isDisabled={pending}>Cancel</Button>
            <Button size="sm" onPress={submit} isPending={pending}>Pay {money(method === "card" ? inv.amount * 1.029 : inv.amount)}</Button>
          </div>
        </div>
      ) : null}
    </DialogContent>
  )
}
`;export{e as default};