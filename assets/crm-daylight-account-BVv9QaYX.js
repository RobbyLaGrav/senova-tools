var e=`// SPDX-License-Identifier: MIT
// Copyright (c) 2026 Senova Systems LLC and contributors
"use client"
import * as React from "react"
import { flushSync } from "react-dom"
import {
  ArrowLeft, Building2, CalendarDays, CheckCircle2, ChevronDown, ChevronRight, Clock, CornerDownLeft, Download, FileSpreadsheet, FileText,
  Image as ImageIcon, Mail, MapPin, MessageSquare, MoreHorizontal, Paperclip, Pencil, Phone, Plus, Star, Upload, Users, X,
} from "@/components/ui/icons"
import { Button } from "@/components/ui/button"
import { Badge } from "@/components/ui/badge"
import { Avatar } from "@/components/ui/avatar"
import { Tabs, TabList, Tab, TabPanel } from "@/components/ui/tabs"
import { Checkbox } from "@/components/ui/checkbox"
import { TextField } from "@/components/ui/text-field"
import { Menu, MenuItem, MenuPopover, MenuTrigger } from "@/components/ui/menu"
import { Toaster, toast } from "@/components/ui/toast"
import { daylightPhoto } from "@/components/blocks/template-daylight-crm"
import { cn, formatCurrency } from "@/lib/utils"
import type { Meta } from "@/lib/meta"

export const meta = {
  title: "CRM: Daylight account record",
  description: "A photo-led company record in the Daylight theme: a wide header with the place, tabs for Overview, Deals, People, Files and Activity, an assistant suggestion that shows its evidence (contract clause, call log, email quote) before creating a renewal task and a drafted email, working tasks, an activity timeline that marks person vs assistant, and a right column with owner, service plan and buildings.",
  category: "CRM",
  tags: ["crm", "account", "company", "record", "detail", "daylight", "assistant", "renewal", "photography", "tabs"],
  agent: "Use as the company/account detail page of a CRM. Keep data-theme=\\"daylight\\" on the root. Photos load from /photos/daylight/<name>.jpg through daylightPhoto (copy public/photos/daylight with its CREDITS.md). Replace ACCOUNT, PLAN, BUILDINGS, CONTACTS, TASKS, EVENTS, DEALS and FILES with your data. The assistant card is one concrete proposal with evidence and exact changes: Accept (Enter) adds the task to the list and an activity entry, then a toast with Undo; Not now (Esc) hides it. Wire onAccept to your task API and email drafts.",
  height: 1180,
} satisfies Meta

/* ---------------------------------------------------------------- data */

const ACCOUNT = {
  name: "Oakridge Apartments",
  kind: "Apartments · 220 units",
  address: "1420 Riverside Dr, Austin, TX 78741",
  photo: "oakridge",
  facts: [["Customer since", "Jan 2023"], ["Renews", "Dec 29, 2026"], ["Service", "Weekly, 2 buildings"], ["Source", "Referral"]] as const,
  lastSeen: "Nov 18",
}

const PLAN = {
  name: "Residential Plus",
  monthly: 5250,
  items: ["Common areas, twice weekly", "Windows and lobby glass, monthly", "Unit turnovers on request (48h)"],
  start: "Dec 30, 2025",
  end: "Dec 29, 2026",
  elapsed: 0.92,
}

type Building = { id: string; name: string; photo: string; position: string; zoom?: string; floors: number; units: number; crew: string; next: string; note: string }
const BUILDINGS: Building[] = [
  { id: "north", name: "North Tower", photo: "oakridge", position: "50% 30%", floors: 14, units: 152, crew: "Crew B · Tue & Fri", next: "Tue, Dec 2 · 06:30", note: "Gym deep clean added in October." },
  { id: "garden", name: "Garden Court", photo: "oakridge", position: "0% 50%", zoom: "scale-[1.6] origin-[20%_75%]", floors: 4, units: 68, crew: "Crew B · Wed", next: "Wed, Dec 3 · 07:00", note: "Lobby floor scores dipped in the October survey." },
]

type Contact = { name: string; role: string; email: string; phone: string; last: string; tag?: string; note: string }
const CONTACTS: Contact[] = [
  { name: "Jamie Lee", role: "Property manager", email: "jamie.lee@oakridgeapts.com", phone: "(512) 555-0147", last: "Emailed Nov 26", tag: "Decision maker", note: "Prefers calls before 10:00. Runs the resident survey each quarter." },
  { name: "Rosa Delgado", role: "Regional director, Riverside Living", email: "rdelgado@riversideliving.com", phone: "(512) 555-0190", last: "Met Jun 12", tag: "Signs contract", note: "Owner side. Approves anything above $60k a year." },
  { name: "Tom Becker", role: "Maintenance lead", email: "tom.becker@oakridgeapts.com", phone: "(512) 555-0122", last: "On site Nov 21", note: "Holds the keys for the gym and pool house." },
  { name: "Aisha Grant", role: "Accounts payable", email: "ap@riversideliving.com", phone: "(512) 555-0168", last: "Invoice paid Nov 3", note: "Net 30. Invoices go to the shared AP inbox." },
]

type Task = { id: string; title: string; owner: string; due: string; late?: boolean; done?: boolean; fromAssistant?: boolean }
const TASKS: Task[] = [
  { id: "t1", title: "Send Garden Court lobby quote follow-up", owner: "Maya Chen", due: "Nov 27", late: true },
  { id: "t2", title: "Book December window clean for North Tower", owner: "Jonah Okafor", due: "Dec 3" },
  { id: "t3", title: "Share October survey results with Crew B", owner: "Dana Ortiz", due: "Dec 5" },
]
const RENEWAL_TASK: Task = { id: "renewal", title: "Call Jamie Lee about the 2027 renewal", owner: "Jonah Okafor", due: "Mon, Dec 1", fromAssistant: true }

type Kind = "mail" | "phone" | "note" | "file" | "check" | "task"
type Event = { id: string; at: string; who: string; assistant?: boolean; kind: Kind; text: string; source?: string; quote?: string }
const EVENTS: Event[] = [
  { id: "a1", at: "Today 08:12", who: "Assistant", assistant: true, kind: "note", text: "Noticed the renewal is 30 days out with no call logged since Nov 8.", source: "from the contract and call log" },
  { id: "a2", at: "Nov 26", who: "Jamie Lee", kind: "mail", text: "Replied to the October invoice thread.", quote: "Before we renew I'd like to talk about the Garden Court lobby. Residents have noticed.", source: "email, synced" },
  { id: "a3", at: "Nov 21", who: "Dana Ortiz", kind: "note", text: "Walked both buildings with Tom. North Tower looks great; Garden Court lobby floor needs a strip and reseal.", source: "site visit" },
  { id: "a4", at: "Nov 19", who: "Assistant", assistant: true, kind: "file", text: "Attached October resident survey: 8.6 / 10 overall, lobby down 0.9.", source: "from Jamie's email" },
  { id: "a5", at: "Nov 8", who: "Jonah Okafor", kind: "phone", text: "Call with Jamie, 24 min. Happy with weekly service, asked about holiday coverage.", source: "logged call" },
  { id: "a6", at: "Oct 30", who: "Maya Chen", kind: "mail", text: "Sent the Garden Court lobby refresh quote, $8,400.", source: "email" },
  { id: "a7", at: "Oct 14", who: "Assistant", assistant: true, kind: "check", text: "Marked invoice INV-2291 paid after the bank match.", source: "from accounting sync" },
]

type Deal = { id: string; name: string; amount: number; stage: "Talking" | "Proposal" | "Negotiating" | "Won" | "Lost"; owner: string; close: string; next: string }
const STAGES = ["Talking", "Proposal", "Negotiating", "Won"] as const
const DEALS: Deal[] = [
  { id: "d1", name: "2027 renewal, Residential Plus", amount: 63000, stage: "Talking", owner: "Jonah Okafor", close: "Dec 29", next: "Call Jamie about lobby and pricing" },
  { id: "d2", name: "Garden Court lobby refresh", amount: 8400, stage: "Proposal", owner: "Maya Chen", close: "Dec 12", next: "Follow up on the Oct 30 quote" },
  { id: "d3", name: "North Tower gym deep clean", amount: 3200, stage: "Won", owner: "Jonah Okafor", close: "Oct 2", next: "Delivered Oct 9" },
  { id: "d4", name: "2026 renewal, Residential Plus", amount: 58800, stage: "Won", owner: "Dana Ortiz", close: "Dec 18, 2025", next: "Renewed with 4% increase" },
  { id: "d5", name: "Pool house weekend cleans", amount: 4600, stage: "Lost", owner: "Maya Chen", close: "Jul 20", next: "Went with their own staff" },
]

type FileRow = { id: string; name: string; kind: "Contracts" | "Photos" | "Quotes" | "Reports"; size: string; by: string; assistant?: boolean; at: string; photo?: string; zoom?: boolean }
const FILES: FileRow[] = [
  { id: "f1", name: "Oakridge_Service_Agreement_2026.pdf", kind: "Contracts", size: "11 pages · 412 KB", by: "Dana Ortiz", at: "Dec 18, 2025" },
  { id: "f2", name: "Garden Court lobby refresh quote.pdf", kind: "Quotes", size: "2 pages · 96 KB", by: "Maya Chen", at: "Oct 30" },
  { id: "f3", name: "Resident survey, October.xlsx", kind: "Reports", size: "184 rows · 38 KB", by: "Assistant", assistant: true, at: "Nov 19" },
  { id: "f4", name: "North Tower exterior.jpg", kind: "Photos", size: "1280 × 867", by: "Dana Ortiz", at: "Nov 21", photo: "oakridge" },
  { id: "f5", name: "Garden Court from the courtyard.jpg", kind: "Photos", size: "1280 × 867", by: "Dana Ortiz", at: "Nov 21", photo: "oakridge", zoom: true },
  { id: "f6", name: "Model unit after turnover.jpg", kind: "Photos", size: "1280 × 853", by: "Tom Becker", at: "Nov 12", photo: "halcyon" },
]

/* ---------------------------------------------------------------- parts */

function Photo({ name, className, alt = "", style }: { name: string; className?: string; alt?: string; style?: React.CSSProperties }) {
  const [ok, setOk] = React.useState(true)
  if (!ok) return <span aria-hidden className={cn("block bg-muted", className)} />
  return <img src={daylightPhoto(name)} alt={alt} loading="lazy" draggable={false} style={style} onError={() => setOk(false)} className={cn("bg-muted object-cover", className)} />
}

/** The assistant's mark: a filled info-coloured disc, so it never reads as a person. */
function AssistantMark({ size = 18 }: { size?: number }) {
  return (
    <span aria-label="Assistant" role="img" style={{ width: size, height: size }} className="grid shrink-0 place-items-center rounded-full bg-info text-info-foreground">
      <svg viewBox="0 0 16 16" width={size * 0.55} height={size * 0.55} aria-hidden><path d="M8 1.5 9.6 6.4 14.5 8 9.6 9.6 8 14.5 6.4 9.6 1.5 8 6.4 6.4Z" fill="currentColor" /></svg>
    </span>
  )
}
function Who({ name, assistant }: { name: string; assistant?: boolean }) {
  return assistant ? <AssistantMark size={24} /> : <Avatar name={name} size="xs" />
}

/** Animate a state change with the View Transitions API where supported. */
function transition(update: () => void) {
  type VT = { ready: Promise<void>; finished: Promise<void>; updateCallbackDone: Promise<void> }
  const doc = document as Document & { startViewTransition?: (cb: () => void) => VT }
  if (!doc.startViewTransition || matchMedia("(prefers-reduced-motion: reduce)").matches) return update()
  const t = doc.startViewTransition(() => flushSync(update))
  for (const p of [t.ready, t.finished, t.updateCallbackDone]) p.catch(() => {})
}

const EVENT_ICON = { mail: Mail, phone: Phone, note: MessageSquare, file: FileText, check: CheckCircle2, task: CheckCircle2 }
const FILE_ICON = { Contracts: FileText, Quotes: FileText, Reports: FileSpreadsheet, Photos: ImageIcon }
const chip = "inline-flex h-7 items-center gap-1.5 rounded-md px-2.5 text-[12.5px] font-medium outline-none focus-visible:ring-[3px] focus-visible:ring-ring"

function Card({ title, action, children, className }: { title: string; action?: React.ReactNode; children: React.ReactNode; className?: string }) {
  return (
    <section aria-label={title} className={cn("rounded-2xl border bg-card", className)}>
      <div className="flex min-h-11 items-center gap-2 border-b px-4 py-2 sm:px-5"><h3 className="text-[13.5px] font-semibold">{title}</h3><div className="ml-auto flex items-center">{action}</div></div>
      {children}
    </section>
  )
}

function Filter<T extends string>({ label, value, options, onChange }: { label: string; value: T; options: readonly T[]; onChange: (v: T) => void }) {
  return (
    <div role="group" aria-label={label} className="inline-flex max-w-full flex-wrap rounded-lg border bg-card p-0.5">
      {options.map((o) => (
        <button key={o} type="button" aria-pressed={value === o} onClick={() => onChange(o)}
          className={cn(chip, value === o ? "bg-muted text-foreground" : "text-muted-foreground hover:text-foreground")}>{o}</button>
      ))}
    </div>
  )
}

function Timeline({ events }: { events: Event[] }) {
  if (!events.length) return <p className="px-5 py-8 text-center text-[13px] text-muted-foreground">Nothing here yet.</p>
  return (
    <ol className="relative space-y-4 px-4 py-4 before:absolute before:bottom-6 before:left-[27px] before:top-6 before:w-px before:bg-border sm:px-5 sm:before:left-[31px]">
      {events.map((e) => {
        const I = EVENT_ICON[e.kind]
        return (
          <li key={e.id} className="relative flex gap-3" style={{ viewTransitionName: \`dla-\${e.id}\` }}>
            <span className="relative z-[1] mt-0.5 rounded-full ring-4 ring-card"><Who name={e.who} assistant={e.assistant} /></span>
            <div className="min-w-0 flex-1">
              <div className="flex flex-wrap items-center gap-x-1.5 text-xs text-muted-foreground">
                <span className={cn("font-medium", e.assistant ? "text-info" : "text-foreground/80")}>{e.who}</span>
                <I className="size-3" aria-hidden />
                <span className="tabular-nums">{e.at}</span>
                {e.source ? <span>· {e.source}</span> : null}
              </div>
              <p className="mt-0.5 text-[13.5px] leading-relaxed">{e.text}</p>
              {e.quote ? <blockquote className="mt-1.5 border-l-2 pl-3 text-[13px] leading-relaxed text-foreground/70">“{e.quote}”</blockquote> : null}
            </div>
          </li>
        )
      })}
    </ol>
  )
}

/* ---------------------------------------------------------------- block */

export default function CrmDaylightAccount() {
  const [tab, setTab] = React.useState<string>("overview")
  const [proposal, setProposal] = React.useState<"open" | "done">("open")
  const [showDraft, setShowDraft] = React.useState(false)
  const [tasks, setTasks] = React.useState(TASKS)
  const [events, setEvents] = React.useState(EVENTS)
  const [fresh, setFresh] = React.useState<string | null>(null)
  const [selBuilding, setSelBuilding] = React.useState<string | null>("north")
  const [dealFilter, setDealFilter] = React.useState<"Open" | "Closed" | "All">("Open")
  const [openDeal, setOpenDeal] = React.useState<string | null>("d1")
  const [peopleQuery, setPeopleQuery] = React.useState("")
  const [starred, setStarred] = React.useState<string[]>(["Jamie Lee"])
  const [fileFilter, setFileFilter] = React.useState<"All" | FileRow["kind"]>("All")
  const [files, setFiles] = React.useState(FILES)
  const [actFilter, setActFilter] = React.useState<"All" | "People" | "Assistant">("All")
  const [note, setNote] = React.useState("")
  const [following, setFollowing] = React.useState(true)

  const openTasks = tasks.filter((t) => !t.done).length
  const openDeals = DEALS.filter((d) => d.stage !== "Won" && d.stage !== "Lost")

  const accept = () => transition(() => {
    setTasks((t) => [RENEWAL_TASK, ...t.filter((x) => x.id !== RENEWAL_TASK.id)])
    setEvents((e) => [{ id: "acc", at: "Just now", who: "Assistant", assistant: true, kind: "task", text: "Created “Call Jamie Lee about the 2027 renewal” for Jonah and saved a draft to Jamie in his outbox.", source: "accepted by Dana Ortiz" }, ...e])
    setProposal("done")
    setFresh(RENEWAL_TASK.id)
    toast.success("Renewal task created for Jonah", {
      description: "Draft to Jamie Lee saved in Jonah's outbox.",
      action: { label: "Undo", onAction: () => transition(() => { setTasks((t) => t.filter((x) => x.id !== RENEWAL_TASK.id)); setEvents((e) => e.filter((x) => x.id !== "acc")); setProposal("open"); setFresh(null) }) },
    })
  })
  const dismiss = () => transition(() => {
    setProposal("done")
    toast("Suggestion hidden", { description: "It comes back if nothing changes by Monday.", action: { label: "Undo", onAction: () => transition(() => setProposal("open")) } })
  })
  const toggleTask = (id: string, done: boolean) => {
    setTasks((t) => t.map((x) => (x.id === id ? { ...x, done } : x)))
    if (done) toast.success("Task completed", { action: { label: "Undo", onAction: () => setTasks((t) => t.map((x) => (x.id === id ? { ...x, done: false } : x))) } })
  }
  const addNote = () => {
    const text = note.trim()
    if (!text) return
    transition(() => { setEvents((e) => [{ id: \`n\${Date.now()}\`, at: "Just now", who: "Dana Ortiz", kind: "note", text, source: "note" }, ...e]); setNote("") })
    toast.success("Note added to the timeline")
  }

  const shownDeals = DEALS.filter((d) => dealFilter === "All" || (dealFilter === "Open" ? d.stage !== "Won" && d.stage !== "Lost" : d.stage === "Won" || d.stage === "Lost"))
  const q = peopleQuery.trim().toLowerCase()
  const shownPeople = CONTACTS.filter((c) => !q || \`\${c.name} \${c.role} \${c.email}\`.toLowerCase().includes(q))
  const shownFiles = files.filter((f) => fileFilter === "All" || f.kind === fileFilter)
  const shownEvents = events.filter((e) => actFilter === "All" || (actFilter === "Assistant" ? e.assistant : !e.assistant))

  return (
    <div data-theme="daylight" className="min-h-svh bg-background text-foreground">
      {/* Top bar */}
      <header className="flex h-14 items-center gap-2 border-b px-4 sm:px-6">
        <Button variant="ghost" size="icon-sm" aria-label="Back to companies" onPress={() => toast("Back to Companies", { description: "142 accounts · sorted by renewal date" })}><ArrowLeft /></Button>
        <nav aria-label="Breadcrumb" className="flex min-w-0 items-center gap-1.5 text-[13px]">
          <span className="hidden text-muted-foreground sm:inline">Companies</span>
          <ChevronRight className="hidden size-3.5 text-muted-foreground sm:block" />
          <span className="truncate font-medium">{ACCOUNT.name}</span>
        </nav>
        <div className="ml-auto flex items-center gap-1.5">
          <Button variant="ghost" size="sm" className="hidden sm:inline-flex" aria-pressed={following} onPress={() => { setFollowing((f) => !f); toast(following ? "Stopped following Oakridge" : "Following Oakridge", { description: following ? "You won't get updates for this account." : "Changes show in your Today briefing." }) }}>
            <Star className={cn("size-3.5", following && "fill-current text-warning")} /> {following ? "Following" : "Follow"}
          </Button>
          <Button variant="outline" size="sm" onPress={() => toast("Email to Jamie Lee", { description: "jamie.lee@oakridgeapts.com" })}><Mail className="size-3.5" /> <span className="hidden sm:inline">Email</span></Button>
          <MenuTrigger>
            <Button variant="outline" size="icon-sm" aria-label="More actions"><MoreHorizontal /></Button>
            <MenuPopover placement="bottom end">
              <Menu aria-label="Account actions" onAction={(k) => {
                if (k === "log") { setTab("activity"); toast("Write a note in Activity") }
                else if (k === "deal") { setTab("deals"); toast("New deal for Oakridge", { description: "Name it and set a value." }) }
                else if (k === "edit") toast("Editing account details")
              }}>
                <MenuItem id="log" icon={<MessageSquare />}>Log activity</MenuItem>
                <MenuItem id="deal" icon={<Plus />}>New deal</MenuItem>
                <MenuItem id="edit" icon={<Pencil />}>Edit details</MenuItem>
              </Menu>
            </MenuPopover>
          </MenuTrigger>
        </div>
      </header>

      <div className="mx-auto max-w-[1200px] px-4 pb-16 pt-4 sm:px-6 sm:pt-6">
        {/* Photo header */}
        <section aria-label="Account" className="relative h-[260px] overflow-hidden rounded-[18px] sm:h-[300px]">
          <Photo name={ACCOUNT.photo} alt={\`\${ACCOUNT.name}, North Tower\`} className="absolute inset-0 size-full" style={{ objectPosition: "50% 38%" }} />
          <div className="absolute inset-0 bg-gradient-to-t from-black/80 via-black/35 to-black/5" />
          <div className="absolute inset-x-4 bottom-4 text-white sm:inset-x-7 sm:bottom-6">
            <div className="flex flex-wrap items-center gap-x-3 gap-y-1 text-[13px] opacity-90">
              <span>{ACCOUNT.kind}</span>
              <span className="inline-flex min-w-0 items-center gap-1"><MapPin className="size-3.5 shrink-0" /><span className="truncate">{ACCOUNT.address}</span></span>
            </div>
            <h1 className="mt-1 font-display text-[32px] leading-[1.05] tracking-tight sm:text-[46px]">{ACCOUNT.name}</h1>
            <dl className="mt-3 flex flex-wrap gap-x-6 gap-y-1.5 text-[12.5px]">
              {ACCOUNT.facts.map(([k, v]) => (
                <div key={k} className={cn("flex gap-1.5", k === "Source" && "hidden sm:flex")}><dt className="opacity-75">{k}</dt><dd className="font-medium tabular-nums">{v}</dd></div>
              ))}
            </dl>
          </div>
        </section>

        <div className="mt-5 grid gap-6 lg:grid-cols-[minmax(0,1fr)_320px]">
          <Tabs selectedKey={tab} onSelectionChange={(k) => setTab(String(k))} className="min-w-0 gap-5">
            <TabList aria-label="Account sections">
              <Tab className="px-2.5 sm:px-3" id="overview">Overview</Tab>
              <Tab className="px-2.5 sm:px-3" id="deals" count={openDeals.length}>Deals</Tab>
              <Tab className="px-2.5 sm:px-3" id="people" count={CONTACTS.length}>People</Tab>
              <Tab className="px-2.5 sm:px-3" id="files" count={files.length}>Files</Tab>
              <Tab className="px-2.5 sm:px-3" id="activity">Activity</Tab>
            </TabList>

            {/* Overview */}
            <TabPanel id="overview" className="space-y-5">
              {proposal === "open" ? (
                <section aria-label="What changed since your last visit" tabIndex={0} style={{ viewTransitionName: "dla-proposal" }}
                  onKeyDown={(e) => { if (e.target !== e.currentTarget) return; if (e.key === "Enter") accept(); if (e.key === "Escape") dismiss() }}
                  className="animate-fade-in overflow-hidden rounded-2xl border bg-card shadow-[0_1px_1px_rgb(0_0_0/0.03),0_12px_32px_-12px_hsl(var(--shadow-color)/0.25)] outline-none focus-visible:ring-[3px] focus-visible:ring-ring">
                  <div className="p-4 sm:p-5">
                    <div className="flex items-center gap-2 text-xs text-muted-foreground">
                      <AssistantMark size={16} /><span className="font-medium text-info">Assistant</span><span className="truncate">· What changed since your last visit ({ACCOUNT.lastSeen})</span>
                      <Button variant="ghost" size="icon-xs" aria-label="Dismiss suggestion" className="-my-1 ml-auto" onPress={dismiss}><X /></Button>
                    </div>
                    <h2 className="mt-1.5 text-base font-semibold tracking-[-0.01em]">The contract renews in 30 days and Jamie hasn't had a call in 21</h2>
                    <p className="mt-1 max-w-[620px] text-sm leading-relaxed text-foreground/70">Jamie raised the Garden Court lobby before renewing, and price changes need 30 days' written notice. A call from Jonah this week keeps the renewal on track.</p>

                    <ul aria-label="Evidence" className="mt-4 space-y-2 text-[13px]">
                      <li>
                        <button type="button" onClick={() => { setTab("files"); setFileFilter("Contracts") }}
                          className="flex w-full items-start gap-2.5 rounded-lg border bg-background px-3 py-2 text-left outline-none hover:border-input focus-visible:ring-[3px] focus-visible:ring-ring">
                          <Paperclip className="mt-0.5 size-3.5 shrink-0 text-muted-foreground" />
                          <span className="min-w-0"><span className="block truncate font-medium">Oakridge_Service_Agreement_2026.pdf · §9.2</span><span className="text-foreground/70">Renews automatically on Dec 29, 2026. Price changes need 30 days' written notice.</span></span>
                        </button>
                      </li>
                      <li className="flex items-start gap-2.5 rounded-lg border bg-background px-3 py-2">
                        <Phone className="mt-0.5 size-3.5 shrink-0 text-muted-foreground" />
                        <span className="min-w-0"><span className="font-medium">Last call: Nov 8</span> <span className="text-foreground/70">· Jonah Okafor, 24 min. No calls or meetings since: </span><span className="font-medium tabular-nums text-warning">21 days</span></span>
                      </li>
                      <li className="flex items-start gap-2.5 rounded-lg border bg-background px-3 py-2">
                        <Mail className="mt-0.5 size-3.5 shrink-0 text-muted-foreground" />
                        <span className="min-w-0"><span className="font-medium">Jamie Lee, Nov 26</span> <span className="text-foreground/70">“Before we renew I'd like to talk about the Garden Court lobby. Residents have noticed.”</span></span>
                      </li>
                    </ul>
                  </div>

                  <div className="border-t bg-background/60 px-4 py-3 sm:px-5">
                    <div className="text-xs font-medium text-muted-foreground">Will do</div>
                    <ul className="mt-1.5 space-y-1.5 text-[13px]">
                      <li className="flex flex-wrap items-center gap-x-2 gap-y-0.5"><Plus className="size-3.5 text-success" /><span className="font-medium">Task</span><span>{RENEWAL_TASK.title}</span><span className="text-muted-foreground">· {RENEWAL_TASK.owner} · due {RENEWAL_TASK.due}</span></li>
                      <li className="flex flex-wrap items-center gap-x-2 gap-y-0.5">
                        <Plus className="size-3.5 text-success" /><span className="font-medium">Draft email</span><span>to Jamie Lee: “Your 2027 renewal and the Garden Court lobby”</span>
                        <button type="button" aria-expanded={showDraft} onClick={() => setShowDraft((s) => !s)} className="inline-flex items-center gap-0.5 rounded text-[12.5px] font-medium text-info outline-none hover:underline focus-visible:ring-[3px] focus-visible:ring-ring">
                          {showDraft ? "Hide draft" : "Read draft"}<ChevronDown className={cn("size-3.5 transition-transform", showDraft && "rotate-180")} />
                        </button>
                      </li>
                    </ul>
                    {showDraft ? (
                      <div className="mt-3 animate-fade-in rounded-xl border bg-card p-3.5 text-[13px] leading-relaxed sm:p-4">
                        <div className="text-xs text-muted-foreground">From Jonah Okafor · to jamie.lee@oakridgeapts.com</div>
                        <p className="mt-2">Hi Jamie,</p>
                        <p className="mt-2">Your Residential Plus plan renews on December 29. Before then I'd like to walk through the Garden Court lobby with you: Dana saw on the 21st that the floor needs a strip and reseal, and we can fold that into the renewal instead of quoting it separately.</p>
                        <p className="mt-2">Would Monday or Tuesday morning work for a 20-minute call?</p>
                        <p className="mt-2">Thanks,<br />Jonah</p>
                      </div>
                    ) : null}
                    <div className="mt-3 flex flex-wrap items-center gap-2">
                      <span className="text-xs text-muted-foreground">Nothing is sent until Jonah reviews the draft.</span>
                      <div className="ml-auto flex gap-2">
                        <Button variant="ghost" size="sm" onPress={dismiss}>Not now</Button>
                        <Button size="sm" onPress={accept}>Create task & draft <CornerDownLeft className="size-3.5 opacity-60" /></Button>
                      </div>
                    </div>
                  </div>
                </section>
              ) : null}

              {/* Summary */}
              <section aria-label="Summary" className="grid grid-cols-2 rounded-2xl border bg-card xl:grid-cols-4">
                {([
                  ["Lifetime value", formatCurrency(148600), "Since Jan 2023", false],
                  ["Open deals", \`\${openDeals.length} · \${formatCurrency(openDeals.reduce((s, d) => s + d.amount, 0))}\`, "Renewal + lobby refresh", false],
                  ["Last site visit", "Nov 21", "8 days ago · Dana Ortiz", false],
                  ["Satisfaction", "8.6 / 10", "Down 0.4 since July", true],
                ] as const).map(([l, v, sub, warn], i) => (
                  <div key={l} className={cn("min-w-0 px-4 py-4 sm:px-5", i % 2 === 1 && "border-l", i === 2 && "xl:border-l", i > 1 && "border-t xl:border-t-0")}>
                    <div className="truncate text-[12.5px] text-muted-foreground">{l}</div>
                    <div className="mt-1 truncate text-[19px] font-semibold tracking-[-0.02em] tabular-nums sm:text-[21px]">{v}</div>
                    <div className={cn("truncate text-xs tabular-nums", warn ? "text-warning" : "text-muted-foreground")}>{sub}</div>
                  </div>
                ))}
              </section>

              <div className="grid gap-5 xl:grid-cols-2">
                <Card title="Contacts" action={<Button variant="ghost" size="xs" onPress={() => setTab("people")}>All {CONTACTS.length}</Button>}>
                  <ul className="divide-y">
                    {CONTACTS.map((c) => (
                      <li key={c.name} className="flex items-center gap-3 px-4 py-2.5 sm:px-5">
                        <Avatar name={c.name} size="sm" />
                        <div className="min-w-0 flex-1 leading-tight">
                          <div className="flex items-center gap-1.5"><span className="truncate text-[13.5px] font-semibold">{c.name}</span>{c.tag ? <Badge size="sm" variant="secondary" className="shrink-0">{c.tag}</Badge> : null}</div>
                          <div className="truncate text-xs text-muted-foreground">{c.role}</div>
                        </div>
                        <Button variant="ghost" size="icon-xs" aria-label={\`Call \${c.name}\`} onPress={() => toast(\`Calling \${c.name}…\`, { description: c.phone })}><Phone /></Button>
                      </li>
                    ))}
                  </ul>
                </Card>

                <Card title={\`Open tasks · \${openTasks}\`} action={<Button variant="ghost" size="xs" onPress={() => { setTasks((t) => [...t, { id: \`t\${Date.now()}\`, title: "Confirm holiday coverage with Jamie", owner: "Dana Ortiz", due: "Dec 8" }]); toast.success("Task added", { description: "Confirm holiday coverage with Jamie · Dec 8" }) }}><Plus /> Add</Button>}>
                  <ul className="divide-y">
                    {tasks.map((t) => (
                      <li key={t.id} style={{ viewTransitionName: \`dla-task-\${t.id}\` }} className={cn("flex items-start gap-3 px-4 py-2.5 transition-colors sm:px-5", fresh === t.id && !t.done && "bg-info/[0.06]")}>
                        <Checkbox aria-label={t.title} isSelected={!!t.done} onChange={(v) => toggleTask(t.id, v)} className="mt-0.5" />
                        <div className="min-w-0 flex-1 leading-tight">
                          <div className={cn("text-[13.5px]", t.done ? "text-muted-foreground line-through" : "font-medium")}>{t.title}</div>
                          <div className="mt-1 flex flex-wrap items-center gap-x-2 gap-y-0.5 text-xs text-muted-foreground">
                            <span>{t.owner}</span>
                            <span className={cn("inline-flex items-center gap-1 tabular-nums", t.done ? "text-success" : t.late ? "text-warning" : "")}>
                              {t.done ? <><CheckCircle2 className="size-3" />Done</> : <><Clock className="size-3" />{t.late ? \`Late · \${t.due}\` : t.due}</>}
                            </span>
                            {t.fromAssistant ? <span className="inline-flex items-center gap-1 text-info"><AssistantMark size={12} />Suggested</span> : null}
                          </div>
                        </div>
                      </li>
                    ))}
                  </ul>
                </Card>
              </div>

              <Card title="Recent activity" action={<Button variant="ghost" size="xs" onPress={() => setTab("activity")}>See all</Button>}>
                <Timeline events={events.slice(0, 4)} />
              </Card>
            </TabPanel>

            {/* Deals */}
            <TabPanel id="deals" className="space-y-4">
              <div className="flex flex-wrap items-center gap-3">
                <Filter label="Deal status" value={dealFilter} options={["Open", "Closed", "All"] as const} onChange={setDealFilter} />
                <span className="text-[13px] tabular-nums text-muted-foreground">{shownDeals.length} {shownDeals.length === 1 ? "deal" : "deals"} · {formatCurrency(shownDeals.reduce((s, d) => s + d.amount, 0))}</span>
                <Button size="sm" className="ml-auto" onPress={() => toast("New deal for Oakridge", { description: "Name it and set a value." })}><Plus className="size-4" /> New deal</Button>
              </div>
              <ul className="overflow-hidden rounded-2xl border bg-card">
                {shownDeals.map((d) => {
                  const isOpen = openDeal === d.id
                  const idx = STAGES.indexOf(d.stage as (typeof STAGES)[number])
                  return (
                    <li key={d.id} className="border-b last:border-0">
                      <button type="button" aria-expanded={isOpen} onClick={() => setOpenDeal(isOpen ? null : d.id)}
                        className="flex w-full items-center gap-3 px-4 py-3 text-left outline-none hover:bg-accent/60 focus-visible:ring-[3px] focus-visible:ring-inset focus-visible:ring-ring sm:px-5">
                        <div className="min-w-0 flex-1">
                          <div className="truncate text-[13.5px] font-semibold">{d.name}</div>
                          <div className="mt-0.5 flex items-center gap-1.5 text-xs text-muted-foreground">{d.owner} · close {d.close}</div>
                        </div>
                        <Badge size="sm" variant={d.stage === "Won" ? "success" : d.stage === "Lost" ? "outline" : "secondary"}>{d.stage}</Badge>
                        <span className="w-[72px] text-right text-[14px] font-semibold tabular-nums">{formatCurrency(d.amount)}</span>
                        <ChevronDown className={cn("size-4 shrink-0 text-muted-foreground transition-transform", isOpen && "rotate-180")} />
                      </button>
                      {isOpen ? (
                        <div className="animate-fade-in px-4 pb-4 sm:px-5">
                          {d.stage !== "Lost" ? (
                            <ol aria-label="Stage" className="grid grid-cols-4 gap-1.5">
                              {STAGES.map((s, i) => (
                                <li key={s} className="min-w-0">
                                  <div className={cn("h-1.5 rounded-full", i <= idx ? (d.stage === "Won" ? "bg-success" : "bg-foreground") : "bg-muted")} />
                                  <div className={cn("mt-1 truncate text-[11.5px]", i === idx ? "font-medium text-foreground" : "text-muted-foreground")}>{s}</div>
                                </li>
                              ))}
                            </ol>
                          ) : null}
                          <div className="mt-3 flex flex-wrap items-center gap-2 text-[13px]"><span className="text-muted-foreground">{d.stage === "Won" || d.stage === "Lost" ? "Outcome" : "Next step"}</span><span>{d.next}</span></div>
                        </div>
                      ) : null}
                    </li>
                  )
                })}
              </ul>
            </TabPanel>

            {/* People */}
            <TabPanel id="people" className="space-y-4">
              <div className="flex flex-wrap items-center gap-3">
                <TextField aria-label="Search people" placeholder="Search name, role or email" value={peopleQuery} onChange={setPeopleQuery} className="w-full sm:w-72" />
                <Button variant="outline" size="sm" className="sm:ml-auto" onPress={() => toast("Add a person to Oakridge", { description: "Name, role and how to reach them." })}><Users className="size-3.5" /> Add person</Button>
              </div>
              {shownPeople.length ? (
                <ul className="grid gap-3 md:grid-cols-2">
                  {shownPeople.map((c) => {
                    const on = starred.includes(c.name)
                    return (
                      <li key={c.name} className="flex flex-col rounded-2xl border bg-card p-4">
                        <div className="flex items-start gap-3">
                          <Avatar name={c.name} size="md" />
                          <div className="min-w-0 flex-1 leading-tight">
                            <div className="text-[14px] font-semibold">{c.name}</div>
                            <div className="mt-0.5 text-[12.5px] text-muted-foreground">{c.role}</div>
                            {c.tag ? <Badge size="sm" variant="secondary" className="mt-1.5">{c.tag}</Badge> : null}
                          </div>
                          <Button variant="ghost" size="icon-xs" aria-pressed={on} aria-label={on ? \`Unmark \${c.name} as key contact\` : \`Mark \${c.name} as key contact\`}
                            onPress={() => setStarred((s) => (on ? s.filter((n) => n !== c.name) : [...s, c.name]))}><Star className={cn(on && "fill-current text-warning")} /></Button>
                        </div>
                        <p className="mt-3 text-[13px] leading-relaxed text-foreground/70">{c.note}</p>
                        <dl className="mb-3 mt-3 space-y-1 text-[12.5px]">
                          <div className="flex min-w-0 gap-2"><dt className="sr-only">Email</dt><Mail className="mt-0.5 size-3.5 shrink-0 text-muted-foreground" /><dd className="truncate">{c.email}</dd></div>
                          <div className="flex gap-2"><dt className="sr-only">Phone</dt><Phone className="mt-0.5 size-3.5 shrink-0 text-muted-foreground" /><dd className="tabular-nums">{c.phone}</dd></div>
                          <div className="flex gap-2"><dt className="sr-only">Last contact</dt><CalendarDays className="mt-0.5 size-3.5 shrink-0 text-muted-foreground" /><dd className="text-muted-foreground">{c.last}</dd></div>
                        </dl>
                        <div className="mt-auto flex gap-2 border-t pt-3">
                          <Button variant="outline" size="xs" onPress={() => toast(\`Email to \${c.name}\`, { description: c.email })}><Mail /> Email</Button>
                          <Button variant="outline" size="xs" onPress={() => toast(\`Calling \${c.name}…\`, { description: c.phone })}><Phone /> Call</Button>
                        </div>
                      </li>
                    )
                  })}
                </ul>
              ) : (
                <div className="rounded-2xl border border-dashed px-5 py-10 text-center text-[13px] text-muted-foreground">No one matches “{peopleQuery}”.</div>
              )}
            </TabPanel>

            {/* Files */}
            <TabPanel id="files" className="space-y-4">
              <div className="flex flex-wrap items-center gap-3">
                <Filter label="File type" value={fileFilter} options={["All", "Contracts", "Quotes", "Photos", "Reports"] as const} onChange={setFileFilter} />
                <Button variant="outline" size="sm" className="ml-auto" onPress={() => {
                  setFiles((f) => [{ id: \`u\${Date.now()}\`, name: "Garden Court lobby walkthrough.pdf", kind: "Reports", size: "3 pages · 1.2 MB", by: "Dana Ortiz", at: "Just now" }, ...f])
                  setFileFilter("All")
                  toast.success("Uploaded Garden Court lobby walkthrough.pdf")
                }}><Upload className="size-3.5" /> Upload</Button>
              </div>
              {shownFiles.some((f) => f.photo) ? (
                <div className="grid grid-cols-3 gap-2 sm:gap-3">
                  {shownFiles.filter((f) => f.photo).map((f) => (
                    <button key={f.id} type="button" onClick={() => toast(f.name, { description: \`\${f.size} · \${f.by}, \${f.at}\` })}
                      className="group overflow-hidden rounded-xl border bg-card text-left outline-none focus-visible:ring-[3px] focus-visible:ring-ring">
                      <span className="block aspect-[4/3] w-full overflow-hidden"><Photo name={f.photo!} alt={f.name} className={cn("block size-full", f.zoom && "scale-[1.6] origin-[20%_75%]")} style={{ objectPosition: f.zoom ? "0% 50%" : undefined }} /></span>
                      <div className="truncate px-2.5 py-2 text-[12px] font-medium">{f.name}</div>
                    </button>
                  ))}
                </div>
              ) : null}
              <ul className="overflow-hidden rounded-2xl border bg-card">
                {shownFiles.filter((f) => !f.photo).map((f) => {
                  const I = FILE_ICON[f.kind]
                  return (
                    <li key={f.id} className="flex items-center gap-3 border-b px-4 py-3 last:border-0 sm:px-5">
                      <span className="grid size-9 shrink-0 place-items-center rounded-lg bg-muted text-muted-foreground"><I className="size-4" /></span>
                      <div className="min-w-0 flex-1 leading-tight">
                        <div className="truncate text-[13.5px] font-medium">{f.name}</div>
                        <div className="mt-0.5 flex flex-wrap items-center gap-x-1.5 text-xs text-muted-foreground">
                          <span>{f.size}</span><span>·</span>
                          {f.assistant ? <span className="inline-flex items-center gap-1 text-info"><AssistantMark size={12} />Attached by assistant</span> : <span>{f.by}</span>}
                          <span>· {f.at}</span>
                        </div>
                      </div>
                      <Button variant="ghost" size="icon-xs" aria-label={\`Download \${f.name}\`} onPress={() => toast(\`Downloading \${f.name}\`)}><Download /></Button>
                    </li>
                  )
                })}
                {!shownFiles.some((f) => !f.photo) ? <li className="px-5 py-6 text-center text-[13px] text-muted-foreground">Only photos in this view.</li> : null}
              </ul>
            </TabPanel>

            {/* Activity */}
            <TabPanel id="activity" className="space-y-4">
              <form onSubmit={(e) => { e.preventDefault(); addNote() }} className="flex flex-col gap-2 rounded-2xl border bg-card p-3 sm:flex-row sm:items-start">
                <TextField aria-label="Write a note" placeholder="Write a note about Oakridge…" value={note} onChange={setNote} className="min-w-0 flex-1" />
                <Button type="submit" size="sm" className="sm:mt-0.5" isDisabled={!note.trim()}>Add note</Button>
              </form>
              <Filter label="Show activity from" value={actFilter} options={["All", "People", "Assistant"] as const} onChange={setActFilter} />
              <Card title={\`\${shownEvents.length} entries\`}>
                <Timeline events={shownEvents} />
              </Card>
            </TabPanel>
          </Tabs>

          {/* Right column */}
          <aside aria-label="Account details" className="space-y-5 lg:pt-[60px]">
            <Card title="Account owner">
              <div className="px-4 py-4 sm:px-5">
                <div className="flex items-center gap-3">
                  <Avatar name="Jonah Okafor" size="md" />
                  <div className="min-w-0 flex-1 leading-tight">
                    <div className="text-[14px] font-semibold">Jonah Okafor</div>
                    <div className="mt-0.5 text-[12.5px] text-muted-foreground">Account manager since Mar 2024</div>
                  </div>
                </div>
                <dl className="mt-3 grid grid-cols-[96px_1fr] gap-y-1.5 text-[12.5px]">
                  <dt className="text-muted-foreground">Last call</dt><dd className="tabular-nums">Nov 8 · <span className="font-medium text-warning">21 days ago</span></dd>
                  <dt className="text-muted-foreground">Sales lead</dt><dd>Dana Ortiz</dd>
                </dl>
                <div className="mt-3 flex gap-2">
                  <Button variant="outline" size="xs" onPress={() => toast("Message to Jonah Okafor", { description: "About: Oakridge renewal" })}><MessageSquare /> Message</Button>
                  <Button variant="outline" size="xs" onPress={() => toast("Calling Jonah Okafor…", { description: "(512) 555-0103" })}><Phone /> Call</Button>
                </div>
              </div>
            </Card>

            <Card title="Service plan" action={<Badge size="sm" variant="success">Active</Badge>}>
              <div className="px-4 py-4 sm:px-5">
                <div className="flex items-baseline justify-between gap-2">
                  <span className="text-[14px] font-semibold">{PLAN.name}</span>
                  <span className="text-[14px] font-semibold tabular-nums">{formatCurrency(PLAN.monthly)}<span className="text-xs font-normal text-muted-foreground">/mo</span></span>
                </div>
                <ul className="mt-2 space-y-1 text-[12.5px] text-foreground/75">
                  {PLAN.items.map((it) => <li key={it} className="flex gap-2"><CheckCircle2 className="mt-0.5 size-3.5 shrink-0 text-success" />{it}</li>)}
                </ul>
                <div className="mt-4">
                  <div role="progressbar" aria-label="Contract term elapsed" aria-valuenow={Math.round(PLAN.elapsed * 100)} aria-valuemin={0} aria-valuemax={100} className="h-1.5 overflow-hidden rounded-full bg-muted">
                    <div className="h-full rounded-full bg-warning" style={{ width: \`\${PLAN.elapsed * 100}%\` }} />
                  </div>
                  <div className="mt-1.5 flex justify-between text-[11.5px] tabular-nums text-muted-foreground"><span>{PLAN.start}</span><span className="font-medium text-warning">Renews in 30 days</span></div>
                </div>
              </div>
            </Card>

            <Card title={\`Sites & buildings · \${BUILDINGS.length}\`}>
              <div className="px-4 pb-1 pt-3 text-[12.5px] text-muted-foreground sm:px-5"><span className="inline-flex items-start gap-1"><Building2 className="mt-0.5 size-3.5 shrink-0" />{ACCOUNT.address}</span></div>
              <ul className="space-y-2 p-3">
                {BUILDINGS.map((b) => {
                  const on = selBuilding === b.id
                  return (
                    <li key={b.id}>
                      <button type="button" aria-expanded={on} onClick={() => setSelBuilding(on ? null : b.id)}
                        className={cn("w-full rounded-xl border p-2 text-left outline-none transition-colors hover:border-input focus-visible:ring-[3px] focus-visible:ring-ring", on ? "border-foreground/40 bg-background" : "bg-card")}>
                        <div className="flex items-center gap-3">
                          <span className="size-14 shrink-0 overflow-hidden rounded-lg"><Photo name={b.photo} alt={b.name} className={cn("block size-full", b.zoom)} style={{ objectPosition: b.position }} /></span>
                          <div className="min-w-0 flex-1 leading-tight">
                            <div className="text-[13.5px] font-semibold">{b.name}</div>
                            <div className="mt-0.5 text-xs tabular-nums text-muted-foreground">{b.floors} floors · {b.units} units</div>
                            <div className="mt-0.5 truncate text-xs text-muted-foreground">{b.crew}</div>
                          </div>
                          <ChevronDown className={cn("size-4 shrink-0 text-muted-foreground transition-transform", on && "rotate-180")} />
                        </div>
                        {on ? (
                          <div className="mt-2 animate-fade-in space-y-1 border-t px-1 pt-2 text-[12.5px]">
                            <div className="flex gap-2"><CalendarDays className="mt-0.5 size-3.5 shrink-0 text-muted-foreground" /><span>Next clean <span className="tabular-nums">{b.next}</span></span></div>
                            <div className="flex gap-2 text-foreground/70"><MessageSquare className="mt-0.5 size-3.5 shrink-0 text-muted-foreground" />{b.note}</div>
                          </div>
                        ) : null}
                      </button>
                    </li>
                  )
                })}
              </ul>
            </Card>
          </aside>
        </div>
      </div>
      <Toaster />
    </div>
  )
}
`;export{e as default};