var e=`// SPDX-License-Identifier: MIT
// Copyright (c) 2026 Senova Systems LLC and contributors
"use client"
import * as React from "react"
import { flushSync } from "react-dom"
import {
  CalendarDays, Check, CheckCircle2, Copy, Download, FileText, GitMerge, Mail, MessageSquare, Phone, Plus, Repeat, Send, Upload, Users, X,
} from "@/components/ui/icons"
import { Button } from "@/components/ui/button"
import { Badge } from "@/components/ui/badge"
import { Avatar } from "@/components/ui/avatar"
import { Checkbox } from "@/components/ui/checkbox"
import { SearchField } from "@/components/ui/search-field"
import { Select, SelectItem } from "@/components/ui/select"
import { Switch } from "@/components/ui/switch"
import { TextField } from "@/components/ui/text-field"
import { DialogContent } from "@/components/ui/dialog"
import { SheetContent } from "@/components/ui/sheet"
import { Menu, MenuItem, MenuPopover, MenuTrigger } from "@/components/ui/menu"
import { Toaster, toast } from "@/components/ui/toast"
import { ProvenanceTag, type ProvenanceKind } from "@/components/ui/provenance-tag"
import type { FieldChange } from "@/components/ui/change-preview"
import {
  SuggestionActions, SuggestionBody, SuggestionCard, SuggestionChanges, SuggestionContent, SuggestionEvidence, SuggestionEvidenceItem,
  SuggestionFooter, SuggestionHeader, SuggestionTitle,
} from "@/components/ui/suggestion-card"
import { daylightPhoto } from "@/components/blocks/template-daylight-crm"
import { cn } from "@/lib/utils"
import type { Meta } from "@/lib/meta"

export const meta = {
  title: "CRM: Daylight people",
  description: "The People directory in the Daylight theme: a serif sentence that says who has gone quiet, search with account, role and needs-attention filters, a dense contact table (a card list on phones) with account photos and tags, bulk email, sequences and CSV export, a person panel with copyable details, a provenance timeline and notes, and an assistant suggestion that merges a duplicate contact with both records side by side and undo.",
  category: "CRM",
  tags: ["crm", "contacts", "people", "directory", "table", "bulk actions", "duplicates", "merge", "assistant", "photography", "daylight"],
  agent: "Use as the People / Contacts screen of a CRM or service business. data-theme=\\"daylight\\" is set on the root; photos load from /photos/daylight/<name>.jpg (copy public/photos/daylight and keep CREDITS.md). Replace ACCOUNTS, PEOPLE, ACTIVITY and NOTES with your data; lastContact is days before TODAY, and the header sentence, the needs-attention filter and the warning colour are derived from it (over 30 days). The duplicate suggestion is one concrete merge (both records as evidence, the exact changes) with Accept (Enter) / Not now (Esc) and a toast with Undo; wire Send, sequences and export to your API.",
  height: 940,
} satisfies Meta

/* ---------------------------------------------------------------- data */

const TODAY = "2026-11-29"
const STALE_DAYS = 30

type AccountKey = "oakridge" | "brightline" | "cedar" | "harbor" | "halcyon" | "lumen" | "fieldwork"
type Account = { name: string; photo: string; kind: string; city: string }
const ACCOUNTS: Record<AccountKey, Account> = {
  oakridge: { name: "Oakridge Apartments", photo: "oakridge", kind: "Apartments · 220 units", city: "Austin, TX" },
  brightline: { name: "Brightline Property", photo: "brightline", kind: "Property manager · 14 buildings", city: "Austin, TX" },
  cedar: { name: "Cedar & Stone", photo: "cedar", kind: "Landscape & masonry", city: "Austin, TX" },
  harbor: { name: "Harbor Labs", photo: "harbor", kind: "Biotech lab", city: "Cedar Park, TX" },
  halcyon: { name: "Halcyon Coworking", photo: "halcyon", kind: "Coworking · 3 floors", city: "Austin, TX" },
  lumen: { name: "Lumen Clinics", photo: "lumen", kind: "3 clinics", city: "Round Rock, TX" },
  fieldwork: { name: "Fieldwork Studio", photo: "fieldwork", kind: "Design studio", city: "Austin, TX" },
}

const TAGS = ["Decision maker", "Billing", "Site contact"] as const
type Tag = (typeof TAGS)[number]
type PhoneNumber = { label: string; number: string }
type Person = {
  id: string; name: string; title: string; account: AccountKey; email: string; phones: PhoneNumber[]
  /** Days since anyone at Northwind last talked to them. */
  lastContact: number; owner: string; tags: Tag[]; about: string; sequence?: string
}

const PEOPLE: Person[] = [
  { id: "jamie", name: "Jamie Lee", title: "Property manager", account: "oakridge", email: "jamie@oakridgeatx.com", phones: [{ label: "Office", number: "(512) 555-0142" }], lastContact: 1, owner: "Jonah Okafor", tags: ["Decision maker", "Site contact"], about: "the signed service agreement" },
  { id: "jlee", name: "J. Lee", title: "Property mgr.", account: "oakridge", email: "jlee@oakridgeatx.com", phones: [{ label: "Office", number: "(512) 555-0142" }, { label: "Mobile", number: "(512) 555-0199" }], lastContact: 12, owner: "Jonah Okafor", tags: [], about: "pool-deck pressure washing" },
  { id: "rosa", name: "Rosa Delgado", title: "Maintenance supervisor", account: "oakridge", email: "rosa.delgado@oakridgeatx.com", phones: [{ label: "Mobile", number: "(512) 555-0161" }], lastContact: 4, owner: "Jonah Okafor", tags: ["Site contact"], about: "gate codes for the Dec 2 start" },
  { id: "ethan", name: "Ethan Brooks", title: "Accounts payable", account: "oakridge", email: "ap@oakridgeatx.com", phones: [{ label: "Office", number: "(512) 555-0108" }], lastContact: 9, owner: "Maya Chen", tags: ["Billing"], about: "the vendor setup form" },
  { id: "sofia", name: "Sofia Marin", title: "Operations director", account: "brightline", email: "sofia@brightlineprop.com", phones: [{ label: "Office", number: "(512) 555-0120" }], lastContact: 0, owner: "Maya Chen", tags: ["Decision maker"], about: "renewal terms for 14 buildings" },
  { id: "greg", name: "Greg Holloway", title: "Facilities coordinator", account: "brightline", email: "greg.h@brightlineprop.com", phones: [{ label: "Mobile", number: "(512) 555-0174" }], lastContact: 6, owner: "Maya Chen", tags: ["Site contact"], about: "the Riverside lobby punch list" },
  { id: "anita", name: "Anita Shah", title: "AP specialist", account: "brightline", email: "payables@brightlineprop.com", phones: [{ label: "Office", number: "(512) 555-0131" }], lastContact: 15, owner: "Maya Chen", tags: ["Billing"], about: "consolidated monthly invoicing" },
  { id: "tomas", name: "Tomás Rivera", title: "Regional manager", account: "brightline", email: "tomas@brightlineprop.com", phones: [{ label: "Mobile", number: "(737) 555-0186" }], lastContact: 41, owner: "Dana Ortiz", tags: ["Decision maker"], about: "adding the two Pflugerville buildings" },
  { id: "priya", name: "Priya Raman", title: "Owner", account: "cedar", email: "priya@cedarandstone.co", phones: [{ label: "Mobile", number: "(512) 555-0115" }], lastContact: 2, owner: "Dana Ortiz", tags: ["Decision maker", "Billing"], about: "the Tuesday site walkthrough" },
  { id: "luis", name: "Luis Ortega", title: "Yard foreman", account: "cedar", email: "luis@cedarandstone.co", phones: [{ label: "Mobile", number: "(512) 555-0193" }], lastContact: 8, owner: "Dana Ortiz", tags: ["Site contact"], about: "showroom access before 7 am" },
  { id: "elena", name: "Elena Park", title: "Office manager", account: "cedar", email: "office@cedarandstone.co", phones: [{ label: "Office", number: "(512) 555-0102" }], lastContact: 19, owner: "Dana Ortiz", tags: ["Billing"], about: "a W-9 for their records" },
  { id: "ken", name: "Ken Ito", title: "Facilities lead", account: "harbor", email: "ken.ito@harborlabs.bio", phones: [{ label: "Office", number: "(512) 555-0147" }], lastContact: 3, owner: "Dana Ortiz", tags: ["Decision maker", "Site contact"], about: "the legal review of the contract" },
  { id: "mei", name: "Dr. Mei Tanaka", title: "Lab safety officer", account: "harbor", email: "mtanaka@harborlabs.bio", phones: [{ label: "Office", number: "(512) 555-0158" }], lastContact: 11, owner: "Dana Ortiz", tags: ["Site contact"], about: "BSL-2 room cleaning rules" },
  { id: "paul", name: "Paul Ferreira", title: "Procurement manager", account: "harbor", email: "procurement@harborlabs.bio", phones: [{ label: "Office", number: "(512) 555-0166" }], lastContact: 22, owner: "Dana Ortiz", tags: ["Billing"], about: "their supplier insurance minimums" },
  { id: "marcus", name: "Marcus Bell", title: "General manager", account: "halcyon", email: "marcus@halcyoncowork.com", phones: [{ label: "Mobile", number: "(512) 555-0139" }], lastContact: 1, owner: "Maya Chen", tags: ["Decision maker"], about: "Monday's kickoff call" },
  { id: "chloe", name: "Chloe Nguyen", title: "Community manager", account: "halcyon", email: "chloe@halcyoncowork.com", phones: [{ label: "Office", number: "(512) 555-0127" }], lastContact: 5, owner: "Maya Chen", tags: ["Site contact"], about: "after-hours access for the night crew" },
  { id: "ben", name: "Ben Adler", title: "Finance lead", account: "halcyon", email: "finance@halcyoncowork.com", phones: [{ label: "Office", number: "(512) 555-0111" }], lastContact: 52, owner: "Maya Chen", tags: ["Billing"], about: "switching to ACH payments" },
  { id: "alan", name: "Dr. Alan Pierce", title: "Practice manager", account: "lumen", email: "apierce@lumenclinics.com", phones: [{ label: "Office", number: "(512) 555-0150" }], lastContact: 2, owner: "Dana Ortiz", tags: ["Decision maker"], about: "Monday's intro call" },
  { id: "keisha", name: "Keisha Monroe", title: "Office manager, Round Rock", account: "lumen", email: "kmonroe@lumenclinics.com", phones: [{ label: "Office", number: "(512) 555-0135" }], lastContact: 7, owner: "Dana Ortiz", tags: ["Site contact"], about: "exam-room turnover times" },
  { id: "hannah", name: "Hannah Cole", title: "Office manager, Pflugerville", account: "lumen", email: "hcole@lumenclinics.com", phones: [{ label: "Office", number: "(512) 555-0182" }], lastContact: 14, owner: "Dana Ortiz", tags: ["Site contact"], about: "the waiting-room carpet" },
  { id: "victor", name: "Victor Hale", title: "Controller", account: "lumen", email: "vhale@lumenclinics.com", phones: [{ label: "Office", number: "(512) 555-0124" }], lastContact: 36, owner: "Dana Ortiz", tags: ["Billing"], about: "net-30 terms across three clinics" },
  { id: "noor", name: "Noor Haddad", title: "Founder", account: "fieldwork", email: "noor@fieldwork.studio", phones: [{ label: "Mobile", number: "(512) 555-0177" }], lastContact: 1, owner: "Dana Ortiz", tags: ["Decision maker", "Billing"], about: "net-45 payment terms" },
  { id: "sam", name: "Sam Whitaker", title: "Studio manager", account: "fieldwork", email: "sam@fieldwork.studio", phones: [{ label: "Office", number: "(512) 555-0105" }], lastContact: 10, owner: "Dana Ortiz", tags: ["Site contact"], about: "the photo studio's dust rules" },
  { id: "owen", name: "Owen Price", title: "Bookkeeper", account: "fieldwork", email: "books@fieldwork.studio", phones: [{ label: "Office", number: "(512) 555-0190" }], lastContact: 26, owner: "Dana Ortiz", tags: ["Billing"], about: "the October invoice" },
]

type Icon = "mail" | "phone" | "note" | "file" | "calendar" | "merge" | "check"
type Activity = { id: string; daysAgo: number; at: string; kind: ProvenanceKind; who: string; via?: string; icon: Icon; text: string; from?: string }

const ACTIVITY: Record<string, Activity[]> = {
  jamie: [
    { id: "j1", daysAgo: 1, at: "Nov 28", kind: "integration", who: "Gmail sync", icon: "mail", text: "Jamie replied with the countersigned service agreement." },
    { id: "j2", daysAgo: 5, at: "Nov 24", kind: "person", who: "Jonah Okafor", icon: "phone", text: "Call, 18 min. Wants the first clean on Dec 2." },
    { id: "j3", daysAgo: 8, at: "Nov 21", kind: "person", who: "Dana Ortiz", icon: "note", text: "Walked the property with Jamie. Lobby and gym need a deep clean first." },
    { id: "j4", daysAgo: 10, at: "Nov 19", kind: "person", who: "Jonah Okafor", icon: "mail", text: "Sent revised pricing: 220 units, weekly common areas." },
  ],
  jlee: [
    { id: "l1", daysAgo: 12, at: "Nov 17", kind: "person", who: "Jonah Okafor", icon: "phone", text: "Call about pressure washing the pool deck, 9 min." },
    { id: "l2", daysAgo: 15, at: "Nov 14", kind: "integration", who: "Calendar sync", icon: "calendar", text: "Site visit booked for Fri, Nov 21 at 10:00." },
    { id: "l3", daysAgo: 19, at: "Nov 10", kind: "person", who: "Maya Chen", icon: "mail", text: "Sent our W-9 and certificate of insurance." },
    { id: "l4", daysAgo: 23, at: "Nov 6", kind: "assistant", who: "Assistant", via: "voicemail", icon: "note", text: "Transcribed a voicemail: asked about the holiday cleaning schedule." },
    { id: "l5", daysAgo: 30, at: "Oct 30", kind: "person", who: "Jonah Okafor", icon: "mail", text: "Intro email after the Austin property managers' meetup." },
    { id: "l6", daysAgo: 32, at: "Oct 28", kind: "integration", who: "Website form", icon: "file", text: "Asked for a quote: 220 units, common areas and pool deck." },
  ],
}

type Note = { id: string; who: string; at: string; text: string }
const NOTES: Record<string, Note[]> = {
  jamie: [{ id: "n1", who: "Jonah Okafor", at: "Nov 24", text: "Prefers texts before 9 am. Signs off on anything under $5k herself; above that it goes to the owner group." }],
  sofia: [{ id: "n2", who: "Maya Chen", at: "Nov 20", text: "Renewal hinges on the Riverside lobby. Wants a single monthly invoice for all buildings." }],
  tomas: [{ id: "n3", who: "Dana Ortiz", at: "Oct 18", text: "Mentioned two new buildings in Pflugerville closing in Q1. Follow up in November." }],
  ben: [{ id: "n4", who: "Maya Chen", at: "Oct 7", text: "Asked about ACH. We said yes and never sent the form." }],
}

const SEQUENCES = [
  { id: "renewal", name: "Renewal check-in", steps: "3 emails over 2 weeks" },
  { id: "welcome", name: "Welcome to Northwind", steps: "Kickoff, first-week survey" },
  { id: "review", name: "Quarterly site review", steps: "Booking link, reminder" },
]

/* ---------------------------------------------------------------- helpers */

function ago(d: number) {
  if (d <= 0) return "Today"
  if (d === 1) return "Yesterday"
  if (d < 7) return \`\${d} days ago\`
  if (d < 14) return "1 week ago"
  if (d < 60) return \`\${Math.floor(d / 7)} weeks ago\`
  return \`\${Math.round(d / 30)} months ago\`
}
const first = (name: string) => name.replace(/^Dr\\.\\s/, "").split(" ")[0]!

function Photo({ name, className, alt = "" }: { name: string; className?: string; alt?: string }) {
  const [ok, setOk] = React.useState(true)
  if (!ok) return <span aria-hidden className={cn("block bg-muted", className)} />
  return <img src={daylightPhoto(name)} alt={alt} loading="lazy" draggable={false} onError={() => setOk(false)} className={cn("bg-muted object-cover", className)} />
}

/** Animate a state change with the View Transitions API where supported. */
function transition(update: () => void) {
  type VT = { ready: Promise<void>; finished: Promise<void>; updateCallbackDone: Promise<void> }
  const doc = document as Document & { startViewTransition?: (cb: () => void) => VT }
  if (!doc.startViewTransition || matchMedia("(prefers-reduced-motion: reduce)").matches) return update()
  const t = doc.startViewTransition(() => flushSync(update))
  for (const p of [t.ready, t.finished, t.updateCallbackDone]) p.catch(() => {})
}

function LastContact({ days, className }: { days: number; className?: string }) {
  const stale = days > STALE_DAYS
  return (
    <span className={cn("inline-flex items-center gap-1.5 whitespace-nowrap tabular-nums", stale ? "font-medium text-warning" : "text-foreground/70", className)}>
      {stale ? <span aria-hidden className="size-1.5 rounded-full bg-warning" /> : null}{ago(days)}
      {stale ? <span className="sr-only"> (needs attention)</span> : null}
    </span>
  )
}

function Tags({ tags, className }: { tags: Tag[]; className?: string }) {
  if (!tags.length) return <span className={cn("text-xs text-muted-foreground", className)}>No tags</span>
  return (
    <span className={cn("flex flex-wrap gap-1", className)}>
      {tags.map((t) => <Badge key={t} size="sm" variant={t === "Decision maker" ? "outline" : "secondary"}>{t}</Badge>)}
    </span>
  )
}

function AccountChip({ account, className }: { account: AccountKey; className?: string }) {
  const a = ACCOUNTS[account]
  return (
    <span className={cn("flex min-w-0 items-center gap-2", className)}>
      <Photo name={a.photo} className="size-5 shrink-0 rounded-[5px]" />
      <span className="truncate">{a.name}</span>
    </span>
  )
}

const EVENT_ICON = { mail: Mail, phone: Phone, note: MessageSquare, file: FileText, calendar: CalendarDays, merge: GitMerge, check: CheckCircle2 }

/* ---------------------------------------------------------------- block */

export default function CrmDaylightPeople() {
  const [people, setPeople] = React.useState(PEOPLE)
  const [activity, setActivity] = React.useState(ACTIVITY)
  const [notes, setNotes] = React.useState(NOTES)
  const [query, setQuery] = React.useState("")
  const [account, setAccount] = React.useState<string>("all")
  const [role, setRole] = React.useState<string>("all")
  const [attention, setAttention] = React.useState(false)
  const [checked, setChecked] = React.useState<Set<string>>(new Set())
  const [active, setActive] = React.useState("jamie")
  const [merged, setMerged] = React.useState(false)
  const [dismissed, setDismissed] = React.useState(false)
  const [emailTo, setEmailTo] = React.useState<string[] | null>(null)
  const [sheetOpen, setSheetOpen] = React.useState(false)
  const [wide, setWide] = React.useState(false)

  React.useEffect(() => {
    const mq = matchMedia("(min-width: 1280px)")
    const on = () => setWide(mq.matches)
    on()
    mq.addEventListener("change", on)
    return () => mq.removeEventListener("change", on)
  }, [])

  const accountCount = new Set(people.map((p) => p.account)).size
  const stale = people.filter((p) => p.lastContact > STALE_DAYS)
  const q = query.trim().toLowerCase()
  const rows = people.filter((p) =>
    (account === "all" || p.account === account) &&
    (role === "all" || p.tags.includes(role as Tag)) &&
    (!attention || p.lastContact > STALE_DAYS) &&
    (!q || [p.name, p.title, p.email, ACCOUNTS[p.account].name].some((s) => s.toLowerCase().includes(q))))
  const sel = people.find((p) => p.id === active) ?? people[0]!
  const picked = people.filter((p) => checked.has(p.id))
  const filtered = account !== "all" || role !== "all" || attention || !!q
  const allChecked = rows.length > 0 && rows.every((r) => checked.has(r.id))
  const someChecked = rows.some((r) => checked.has(r.id))
  const duplicate = !merged && people.some((p) => p.id === "jlee")

  const open = (id: string) => { setActive(id); if (!wide) setSheetOpen(true) }
  const toggle = (id: string, on: boolean) => setChecked((s) => { const n = new Set(s); if (on) n.add(id); else n.delete(id); return n })
  const toggleAll = (on: boolean) => setChecked((s) => { const n = new Set(s); rows.forEach((r) => (on ? n.add(r.id) : n.delete(r.id))); return n })
  const clearFilters = () => { setQuery(""); setAccount("all"); setRole("all"); setAttention(false) }

  /* The merge: keep Jamie Lee, move J. Lee's 6 activities over, keep both phone numbers, drop the J. Lee record. */
  const merge = () => {
    const before = { people, activity, checked, active }
    transition(() => {
      setPeople((ps) => ps.filter((p) => p.id !== "jlee").map((p) => (p.id === "jamie" ? { ...p, phones: [p.phones[0]!, { label: "Mobile", number: "(512) 555-0199" }] } : p)))
      setActivity((a) => {
        const moved = (a.jlee ?? []).map((e) => ({ ...e, from: "J. Lee" }))
        const mergedEvent: Activity = { id: "merge", daysAgo: 0, at: "Just now", kind: "assistant", who: "Assistant", icon: "merge", text: "Merged J. Lee into this record. Moved 6 activities and kept both phone numbers." }
        const { jlee: _gone, ...rest } = a
        return { ...rest, jamie: [mergedEvent, ...[...(a.jamie ?? []), ...moved].sort((x, y) => x.daysAgo - y.daysAgo)] }
      })
      setChecked((s) => { const n = new Set(s); n.delete("jlee"); return n })
      setActive("jamie")
      setMerged(true)
    })
    return () => transition(() => { setPeople(before.people); setActivity(before.activity); setChecked(before.checked); setActive(before.active); setMerged(false) })
  }

  const sendEmail = (ids: string[], subject: string) => {
    const before = { people, activity }
    setPeople((ps) => ps.map((p) => (ids.includes(p.id) ? { ...p, lastContact: 0 } : p)))
    setActivity((a) => {
      const n = { ...a }
      for (const id of ids) n[id] = [{ id: \`sent-\${Date.now()}-\${id}\`, daysAgo: 0, at: "Just now", kind: "person", who: "Dana Ortiz", icon: "mail", text: \`Emailed “\${subject}”.\` }, ...(a[id] ?? defaultActivity(people.find((p) => p.id === id)!))]
      return n
    })
    setChecked(new Set())
    setEmailTo(null)
    toast.success(ids.length === 1 ? \`Email sent to \${people.find((p) => p.id === ids[0])?.name}\` : \`Email sent to \${ids.length} people\`, {
      description: subject,
      action: { label: "Undo", onAction: () => { setPeople(before.people); setActivity(before.activity) } },
    })
  }

  const addToSequence = (seqId: string) => {
    const seq = SEQUENCES.find((s) => s.id === seqId)!
    const ids = [...checked]
    const before = people
    setPeople((ps) => ps.map((p) => (ids.includes(p.id) ? { ...p, sequence: seq.name } : p)))
    setChecked(new Set())
    toast.success(\`\${ids.length} \${ids.length === 1 ? "person" : "people"} added to “\${seq.name}”\`, {
      description: \`\${seq.steps}. The first email goes out Monday at 9:00.\`,
      action: { label: "Undo", onAction: () => setPeople(before) },
    })
  }

  const exportCsv = () => {
    const header = ["Name", "Title", "Account", "Email", "Phone", "Last contact", "Owner", "Tags"]
    const esc = (v: string) => (/[",\\n]/.test(v) ? \`"\${v.replace(/"/g, '""')}"\` : v)
    const lines = [header, ...picked.map((p) => [p.name, p.title, ACCOUNTS[p.account].name, p.email, p.phones.map((x) => x.number).join(" / "), ago(p.lastContact), p.owner, p.tags.join("; ")])].map((r) => r.map(esc).join(","))
    const file = \`northwind-people-\${TODAY}.csv\`
    try {
      const url = URL.createObjectURL(new Blob([lines.join("\\n")], { type: "text/csv" }))
      const a = document.createElement("a")
      a.href = url
      a.download = file
      a.click()
      setTimeout(() => URL.revokeObjectURL(url), 1000)
    } catch { /* downloads can be blocked in a sandboxed preview; the toast still says what was built */ }
    toast.success(\`Exported \${picked.length} \${picked.length === 1 ? "person" : "people"}\`, { description: \`\${file} · \${picked.length} rows, 8 columns\` })
  }

  const addNote = (id: string, text: string) => {
    setNotes((n) => ({ ...n, [id]: [{ id: \`note-\${Date.now()}\`, who: "Dana Ortiz", at: "Just now", text }, ...(n[id] ?? [])] }))
    toast.success("Note added", { description: \`On \${people.find((p) => p.id === id)?.name}\` })
  }

  const panel = (close?: () => void) => (
    <PersonPanel key={sel.id} person={sel} events={activity[sel.id] ?? defaultActivity(sel)} notes={notes[sel.id] ?? []}
      onEmail={() => setEmailTo([sel.id])} onAddNote={(t) => addNote(sel.id, t)} onClose={close} />
  )

  return (
    <div data-theme="daylight" className="relative flex h-svh overflow-hidden bg-background text-foreground">
      <main className="flex min-w-0 flex-1 flex-col">
        <header className="flex h-14 shrink-0 items-center gap-3 border-b px-4 sm:px-6">
          <Users className="size-4 text-muted-foreground" />
          <h1 className="text-sm font-semibold">People</h1>
          <span className="hidden text-[13px] tabular-nums text-muted-foreground sm:inline">{people.length} contacts</span>
          <div className="ml-auto flex items-center gap-2">
            <Button variant="ghost" size="sm" className="hidden sm:inline-flex" onPress={() => toast("Import contacts", { description: "Drop a CSV or connect Google Contacts. Duplicates are checked before anything is added." })}><Upload className="size-3.5" /> Import</Button>
            <Button size="sm" onPress={() => toast("New person", { description: "Add a name, an account and how to reach them." })}><Plus className="size-4" /> New person</Button>
          </div>
        </header>

        <div className="relative min-h-0 flex-1 overflow-y-auto">
          <div className="mx-auto max-w-[1080px] px-4 pb-28 pt-7 sm:px-6 sm:pt-8">
            <h2 className="max-w-[720px] text-balance font-display text-[28px] leading-[1.15] sm:text-[34px]">
              <span className="tabular-nums">{people.length}</span> people at <span className="tabular-nums">{accountCount}</span> accounts;{" "}
              {stale.length ? <><span className="text-warning tabular-nums">{stale.length}</span> {stale.length === 1 ? "hasn't" : "haven't"} heard from you in a month.</> : "everyone has heard from you this month."}
            </h2>
            <p className="mt-2 max-w-[640px] text-[15px] leading-relaxed text-foreground/70">
              {stale.length ? <>{stale.map((p) => p.name).join(", ").replace(/, ([^,]*)$/, " and $1")} went quiet. </> : null}
              {duplicate ? (dismissed ? "The Oakridge duplicate is set aside for now." : "Oakridge has two records that look like the same person.") : "No duplicate records found."}
            </p>

            {duplicate ? (
              <SuggestionCard className="mt-6" aria-label="Suggested merge at Oakridge Apartments" onAccept={merge} onDismiss={() => setDismissed(true)}
                acceptedMessage="Merged J. Lee into Jamie Lee" acceptedDescription="6 activities moved and both phone numbers kept. 23 people now.">
                <SuggestionContent media={<Photo name="oakridge" className="size-[72px] rounded-[10px]" />}>
                  <SuggestionHeader noticedAt="07:48" />
                  <SuggestionTitle>“Jamie Lee” and “J. Lee” at Oakridge look like one person</SuggestionTitle>
                  <SuggestionBody>Both records use the oakridgeatx.com domain and the same office line, and Jonah logged calls on each. Merge them into Jamie Lee?</SuggestionBody>
                  <SuggestionEvidence>
                    <li className="w-full">
                      <div className="grid gap-2 sm:grid-cols-2">
                        <DupRecord person={people.find((p) => p.id === "jamie")!} events={(activity.jamie ?? []).length} keep />
                        <DupRecord person={people.find((p) => p.id === "jlee")!} events={(activity.jlee ?? []).length} />
                      </div>
                    </li>
                    <SuggestionEvidenceItem kind="note">Same domain and same phone, (512) 555-0142. No other Lee works at Oakridge, and the name on both inboxes is Jamie Lee.</SuggestionEvidenceItem>
                  </SuggestionEvidence>
                </SuggestionContent>
                <SuggestionFooter>
                  <SuggestionChanges changes={MERGE_CHANGES} />
                  <SuggestionActions acceptLabel="Merge records" />
                </SuggestionFooter>
              </SuggestionCard>
            ) : null}

            {/* Filters */}
            <div className="mt-8 flex flex-col gap-2.5 md:flex-row md:items-center">
              <SearchField aria-label="Search people" placeholder="Search people, emails, accounts" value={query} onChange={setQuery} className="md:w-[300px]" />
              <div className="grid grid-cols-2 gap-2.5 md:flex md:items-center">
                <Select aria-label="Account" selectedKey={account} onSelectionChange={(k) => setAccount(String(k))} className="min-w-0 md:w-[188px]">
                  <SelectItem id="all">All accounts</SelectItem>
                  {(Object.keys(ACCOUNTS) as AccountKey[]).map((k) => <SelectItem key={k} id={k}>{ACCOUNTS[k].name}</SelectItem>)}
                </Select>
                <Select aria-label="Role" selectedKey={role} onSelectionChange={(k) => setRole(String(k))} className="min-w-0 md:w-[160px]">
                  <SelectItem id="all">All roles</SelectItem>
                  {TAGS.map((t) => <SelectItem key={t} id={t}>{t}</SelectItem>)}
                </Select>
              </div>
              <Switch isSelected={attention} onChange={setAttention} className="md:ml-auto">
                <span>Needs attention <span className="tabular-nums text-muted-foreground">{stale.length}</span></span>
              </Switch>
            </div>
            <div className="mt-3 flex h-5 items-center gap-2 text-[12.5px] text-muted-foreground">
              <span className="tabular-nums">{rows.length === people.length ? \`\${rows.length} people\` : \`\${rows.length} of \${people.length} people\`}</span>
              {filtered ? <button type="button" onClick={clearFilters} className="rounded font-medium text-foreground underline-offset-2 outline-none hover:underline focus-visible:ring-[3px] focus-visible:ring-ring">Clear filters</button> : null}
            </div>

            {rows.length === 0 ? (
              <div className="mt-3 rounded-2xl border border-dashed px-6 py-12 text-center">
                <p className="font-display text-xl">Nobody matches that.</p>
                <p className="mt-1 text-sm text-muted-foreground">Try another account or role, or clear the search.</p>
                <Button variant="outline" size="sm" className="mt-4" onPress={clearFilters}>Clear filters</Button>
              </div>
            ) : (
              <>
                {/* Table, tablet and up */}
                <div className="@container mt-3 hidden overflow-hidden rounded-2xl border bg-card md:block">
                  <table className="w-full table-fixed text-left text-[13px]">
                    <thead className="text-xs text-muted-foreground">
                      <tr className="border-b">
                        <th scope="col" className="w-11 py-2.5 pl-4"><Checkbox size="sm" aria-label="Select all shown" isSelected={allChecked} isIndeterminate={someChecked && !allChecked} onChange={toggleAll} /></th>
                        <th scope="col" className="px-3 py-2.5 font-medium">Name</th>
                        <th scope="col" className="w-[30%] px-3 py-2.5 font-medium @[60rem]:w-[18%]">Account</th>
                        <th scope="col" className="hidden w-[25%] px-3 py-2.5 font-medium @3xl:table-cell @[60rem]:w-[19%]">Email</th>
                        <th scope="col" className="w-[112px] px-3 py-2.5 font-medium">Last contact</th>
                        <th scope="col" className="w-[68px] px-3 py-2.5 font-medium">Owner</th>
                        <th scope="col" className="hidden w-[196px] px-3 py-2.5 pr-4 font-medium @[60rem]:table-cell">Tags</th>
                      </tr>
                    </thead>
                    <tbody>
                      {rows.map((p) => {
                        const isChecked = checked.has(p.id)
                        const isActive = wide && active === p.id
                        const dup = duplicate && (p.id === "jamie" || p.id === "jlee")
                        return (
                          <tr key={p.id} onClick={() => open(p.id)} style={{ viewTransitionName: \`dl-person-\${p.id}\` }}
                            className={cn("cursor-default border-b transition-colors last:border-0 hover:bg-accent/60", isChecked && "bg-accent/70", isActive && "bg-accent shadow-[inset_2px_0_0_var(--color-foreground)]")}>
                            <td className="py-2 pl-4" onClick={(e) => e.stopPropagation()}><Checkbox size="sm" aria-label={\`Select \${p.name}\`} isSelected={isChecked} onChange={(on) => toggle(p.id, on)} /></td>
                            <td className="px-3 py-2">
                              <button type="button" onClick={(e) => { e.stopPropagation(); open(p.id) }} className="flex w-full min-w-0 items-center gap-2.5 rounded text-left outline-none focus-visible:ring-[3px] focus-visible:ring-ring">
                                <Avatar name={p.name} size="xs" />
                                <span className="min-w-0 leading-tight">
                                  <span className="flex items-center gap-1.5">
                                    <span className="truncate font-semibold">{p.name}</span>
                                    {p.sequence ? <Repeat aria-label={\`In sequence: \${p.sequence}\`} className="size-3 shrink-0 text-muted-foreground" /> : null}
                                  </span>
                                  <span className="flex min-w-0 items-center gap-1.5 text-xs text-muted-foreground">
                                    <span className="truncate">{p.title}</span>
                                    {dup ? <span className="shrink-0 rounded-full bg-info/12 px-1.5 text-[10.5px] font-medium leading-4 text-info">Duplicate?</span> : null}
                                  </span>
                                </span>
                              </button>
                              {p.tags.length ? <Tags tags={p.tags} className="mt-1 pl-[34px] @[60rem]:hidden" /> : null}
                            </td>
                            <td className="px-3 py-2 text-foreground/80"><AccountChip account={p.account} /></td>
                            <td className="hidden truncate px-3 py-2 text-foreground/70 @3xl:table-cell">{p.email}</td>
                            <td className="px-3 py-2"><LastContact days={p.lastContact} /></td>
                            <td className="px-3 py-2"><span title={p.owner} className="inline-flex"><Avatar name={p.owner} size="xs" /><span className="sr-only">{p.owner}</span></span></td>
                            <td className="hidden px-3 py-2 pr-4 @[60rem]:table-cell"><Tags tags={p.tags} className="flex-nowrap overflow-hidden" /></td>
                          </tr>
                        )
                      })}
                    </tbody>
                  </table>
                </div>

                {/* Card list, phones */}
                <ul className="mt-3 space-y-2 md:hidden" aria-label="People">
                  {rows.map((p) => {
                    const isChecked = checked.has(p.id)
                    const dup = duplicate && (p.id === "jamie" || p.id === "jlee")
                    return (
                      <li key={p.id} style={{ viewTransitionName: \`dl-card-\${p.id}\` }} className={cn("flex gap-3 rounded-xl border bg-card p-3 transition-colors", isChecked && "border-foreground/30 bg-accent/60")}>
                        <Checkbox size="sm" aria-label={\`Select \${p.name}\`} isSelected={isChecked} onChange={(on) => toggle(p.id, on)} className="pt-1" />
                        <button type="button" onClick={() => open(p.id)} className="min-w-0 flex-1 rounded text-left outline-none focus-visible:ring-[3px] focus-visible:ring-ring">
                          <span className="flex items-start gap-2.5">
                            <Avatar name={p.name} size="xs" />
                            <span className="min-w-0 flex-1 leading-tight">
                              <span className="flex items-center gap-1.5">
                                <span className="truncate text-[14px] font-semibold">{p.name}</span>
                                {p.sequence ? <Repeat aria-label={\`In sequence: \${p.sequence}\`} className="size-3 shrink-0 text-muted-foreground" /> : null}
                              </span>
                              <span className="block truncate text-xs text-muted-foreground">{p.title}</span>
                            </span>
                            <LastContact days={p.lastContact} className="text-xs" />
                          </span>
                          <span className="mt-2 flex items-center gap-2 pl-[34px] text-[12.5px] text-foreground/75">
                            <AccountChip account={p.account} className="min-w-0 flex-1" />
                            {dup ? <span className="shrink-0 rounded-full bg-info/12 px-1.5 text-[10.5px] font-medium text-info">Duplicate?</span> : null}
                          </span>
                          {p.tags.length ? <Tags tags={p.tags} className="mt-2 pl-[34px]" /> : null}
                        </button>
                      </li>
                    )
                  })}
                </ul>
              </>
            )}
          </div>
        </div>

        {/* Bulk bar */}
        {picked.length ? (
          <div className="pointer-events-none absolute inset-x-0 bottom-4 z-10 flex justify-center px-4 xl:right-[392px]">
            <div role="toolbar" aria-label="Bulk actions" className="pointer-events-auto flex max-w-full animate-rise items-center gap-1 rounded-2xl border bg-card p-1.5 pl-3.5 shadow-lg">
              <span className="mr-1 whitespace-nowrap text-[13px] font-medium tabular-nums">{picked.length} selected</span>
              <Button variant="ghost" size="sm" onPress={() => setEmailTo(picked.map((p) => p.id))}><Mail className="size-3.5" /><span className="hidden sm:inline">Email selected</span><span className="sm:hidden">Email</span></Button>
              <MenuTrigger>
                <Button variant="ghost" size="sm"><Repeat className="size-3.5" /><span className="hidden sm:inline">Add to sequence</span><span className="sm:hidden">Sequence</span></Button>
                <MenuPopover placement="top">
                  <Menu aria-label="Sequences" onAction={(k) => addToSequence(String(k))}>
                    {SEQUENCES.map((s) => <MenuItem key={s.id} id={s.id} description={s.steps}>{s.name}</MenuItem>)}
                  </Menu>
                </MenuPopover>
              </MenuTrigger>
              <Button variant="ghost" size="sm" aria-label="Export selected as CSV" onPress={exportCsv}><Download className="size-3.5" /><span className="hidden sm:inline">Export</span></Button>
              <Button variant="ghost" size="icon-sm" aria-label="Clear selection" onPress={() => setChecked(new Set())}><X /></Button>
            </div>
          </div>
        ) : null}
      </main>

      {/* Person panel: a column on wide screens, a sheet below that. */}
      <aside aria-label="Selected person" className="relative hidden w-[392px] shrink-0 overflow-y-auto border-l bg-card xl:block">
        {wide ? panel() : null}
      </aside>
      <SheetContent isOpen={sheetOpen && !wide} onOpenChange={setSheetOpen} aria-label={sel.name} hideClose className="overflow-hidden">
        {({ close }) => <div data-theme="daylight" className="flex min-h-0 flex-1 flex-col overflow-y-auto bg-card text-foreground">{panel(close)}</div>}
      </SheetContent>

      <EmailDialog to={emailTo ? people.filter((p) => emailTo.includes(p.id)) : []} isOpen={!!emailTo} onClose={() => setEmailTo(null)} onSend={sendEmail} />
      <Toaster placement={wide ? "bottom-left" : "top-center"} />
    </div>
  )
}

const MERGE_CHANGES: FieldChange[] = [
  { field: "Keep", from: "2 records", to: "Jamie Lee", tone: "positive" },
  { field: "Activities", from: "4", to: "10 (6 moved)", tone: "positive" },
  { field: "Phone", to: "Mobile (512) 555-0199", kind: "added" },
  { field: "Record", from: "J. Lee", kind: "removed" },
]

function defaultActivity(p: Person): Activity[] {
  const prev = p.lastContact + 9 + (p.name.length % 6)
  return [
    { id: \`\${p.id}-a\`, daysAgo: p.lastContact, at: ago(p.lastContact), kind: "person", who: p.owner, icon: p.lastContact % 2 ? "phone" : "mail", text: \`\${p.lastContact % 2 ? "Call" : "Email"} with \${first(p.name)} about \${p.about}.\` },
    { id: \`\${p.id}-b\`, daysAgo: prev, at: ago(prev), kind: "integration", who: "Gmail sync", icon: "mail", text: \`\${first(p.name)} was copied on the \${ACCOUNTS[p.account].name} service report.\` },
  ]
}

/* ---------------------------------------------------------------- parts */

function DupRecord({ person, events, keep }: { person: Person; events: number; keep?: boolean }) {
  const [domain] = person.email.split("@").slice(1)
  return (
    <div className={cn("rounded-xl border bg-background p-3 text-[12.5px]", keep && "border-foreground/25")}>
      <div className="flex items-center gap-2">
        <Avatar name={person.name} size="xs" />
        <span className="min-w-0 flex-1 leading-tight">
          <span className="block truncate text-[13px] font-semibold">{person.name}</span>
          <span className="block truncate text-muted-foreground">{person.title}</span>
        </span>
        <Badge size="sm" variant={keep ? "success" : "secondary"}>{keep ? "Keep" : "Merge in"}</Badge>
      </div>
      <dl className="mt-2.5 grid grid-cols-[52px_minmax(0,1fr)] gap-x-2 gap-y-1">
        <dt className="text-muted-foreground">Email</dt>
        <dd className="truncate">{person.email.split("@")[0]}@<mark className="rounded bg-info/12 px-0.5 text-info">{domain}</mark></dd>
        {person.phones.map((ph) => (
          <React.Fragment key={ph.number}>
            <dt className="text-muted-foreground">{ph.label}</dt>
            <dd className="tabular-nums">{ph.number === "(512) 555-0142" ? <mark className="rounded bg-info/12 px-0.5 text-info">{ph.number}</mark> : ph.number}</dd>
          </React.Fragment>
        ))}
        <dt className="text-muted-foreground">History</dt>
        <dd className="tabular-nums">{events} activities · last {ago(person.lastContact).toLowerCase()}</dd>
      </dl>
    </div>
  )
}

function CopyRow({ label, value, children }: { label: string; value: string; children?: React.ReactNode }) {
  const [copied, setCopied] = React.useState(false)
  const copy = async () => {
    try { await navigator.clipboard?.writeText(value) } catch { /* clipboard may be blocked in a preview frame */ }
    setCopied(true)
    toast(\`Copied \${label.toLowerCase()}\`, { description: value })
    setTimeout(() => setCopied(false), 1400)
  }
  return (
    <>
      <dt className="pt-1 text-muted-foreground">{label}</dt>
      <dd className="flex min-w-0 items-center gap-1">
        <span className="min-w-0 flex-1 truncate tabular-nums">{children ?? value}</span>
        <Button variant="ghost" size="icon-xs" aria-label={\`Copy \${label.toLowerCase()} \${value}\`} onPress={copy} className="shrink-0 text-muted-foreground">
          {copied ? <Check className="text-success" /> : <Copy />}
        </Button>
      </dd>
    </>
  )
}

function PersonPanel({ person, events, notes, onEmail, onAddNote, onClose }: {
  person: Person; events: Activity[]; notes: Note[]; onEmail: () => void; onAddNote: (text: string) => void; onClose?: () => void
}) {
  const a = ACCOUNTS[person.account]
  const [draft, setDraft] = React.useState("")
  return (
    <div className="animate-fade-in">
      {/* Account photo strip */}
      <div className="relative h-[124px]">
        <Photo name={a.photo} alt={a.name} className="absolute inset-0 size-full" />
        <div className="absolute inset-0 bg-gradient-to-t from-black/70 via-black/20 to-transparent" />
        <div className="absolute bottom-3 right-4 text-right text-white">
          <div className="text-[13px] font-semibold leading-tight">{a.name}</div>
          <div className="text-[11.5px] opacity-85">{a.kind} · {a.city}</div>
        </div>
        {onClose ? <Button variant="secondary" size="icon-sm" aria-label="Close" className="absolute right-3 top-3 bg-card/90" onPress={onClose}><X /></Button> : null}
      </div>
      <div className="px-5">
        <Avatar name={person.name} size="lg" className="-mt-7 rounded-full ring-4 ring-card" />
        <h3 className="mt-2 font-display text-[26px] leading-tight">{person.name}</h3>
        <p className="text-[13px] text-foreground/70">{person.title} at {a.name}</p>
        <Tags tags={person.tags} className="mt-2.5" />
        {person.sequence ? <p className="mt-2 flex items-center gap-1.5 text-xs text-muted-foreground"><Repeat className="size-3" />In “{person.sequence}”</p> : null}
        <div className="mt-4 flex gap-2">
          <Button size="sm" onPress={onEmail}><Mail className="size-3.5" /> Email</Button>
          <Button variant="outline" size="sm" onPress={() => toast(\`Calling \${person.name}…\`, { description: person.phones[0]!.number })}><Phone className="size-3.5" /> Call</Button>
        </div>
      </div>

      <dl className="mt-5 grid grid-cols-[84px_minmax(0,1fr)] items-start gap-x-2 gap-y-1.5 border-t px-5 py-4 text-[13px]">
        <CopyRow label="Email" value={person.email} />
        {person.phones.map((ph) => <CopyRow key={ph.number} label={ph.label} value={ph.number} />)}
        <dt className="pt-1 text-muted-foreground">Account</dt><dd className="pt-1"><AccountChip account={person.account} /></dd>
        <dt className="pt-1 text-muted-foreground">Owner</dt><dd className="flex items-center gap-2 pt-1"><Avatar name={person.owner} size="xs" />{person.owner}</dd>
        <dt className="pt-1 text-muted-foreground">Last contact</dt><dd className="pt-1"><LastContact days={person.lastContact} /></dd>
      </dl>

      <div className="border-t px-5 py-4">
        <h4 className="flex items-baseline gap-2 text-[13px] font-semibold">Recent activity <span className="text-xs font-normal tabular-nums text-muted-foreground">{events.length}</span></h4>
        <ol className="relative mt-3 space-y-4 before:absolute before:bottom-2 before:left-[11px] before:top-2 before:w-px before:bg-border">
          {events.map((e) => {
            const I = EVENT_ICON[e.icon]
            return (
              <li key={e.id} className="relative flex gap-3">
                <span className={cn("relative z-[1] grid size-[23px] shrink-0 place-items-center rounded-full border", e.kind === "assistant" ? "border-transparent bg-info/10 text-info" : "bg-card text-muted-foreground")}><I className="size-3" /></span>
                <div className="min-w-0 flex-1">
                  <div className="flex min-w-0 items-center gap-2">
                    <ProvenanceTag kind={e.kind} name={e.who} via={e.via} at={e.at} className="min-w-0" />
                    {e.from ? <span className="shrink-0 rounded bg-muted px-1 text-[10.5px] text-muted-foreground">from {e.from}</span> : null}
                  </div>
                  <p className="mt-0.5 text-[13px] leading-relaxed">{e.text}</p>
                </div>
              </li>
            )
          })}
        </ol>
      </div>

      <div className="border-t px-5 py-4 pb-8">
        <h4 className="text-[13px] font-semibold">Notes</h4>
        {notes.length ? (
          <ul className="mt-2.5 space-y-2.5">
            {notes.map((n) => (
              <li key={n.id} className="rounded-xl bg-muted/70 px-3 py-2.5">
                <p className="text-[13px] leading-relaxed">{n.text}</p>
                <ProvenanceTag kind="person" name={n.who} at={n.at} className="mt-1.5" />
              </li>
            ))}
          </ul>
        ) : <p className="mt-1 text-[13px] text-muted-foreground">No notes about {first(person.name)} yet.</p>}
        <form className="mt-3 space-y-2" onSubmit={(e) => { e.preventDefault(); if (draft.trim()) { onAddNote(draft.trim()); setDraft("") } }}>
          <TextField aria-label={\`Note about \${person.name}\`} placeholder={\`What should the team know about \${first(person.name)}?\`} multiline rows={2} value={draft} onChange={setDraft} />
          <div className="flex justify-end"><Button type="submit" size="sm" variant="outline" isDisabled={!draft.trim()}>Add note</Button></div>
        </form>
      </div>
    </div>
  )
}

function EmailDialog({ to, isOpen, onClose, onSend }: { to: Person[]; isOpen: boolean; onClose: () => void; onSend: (ids: string[], subject: string) => void }) {
  const [subject, setSubject] = React.useState("Your winter service schedule")
  const [body, setBody] = React.useState("")
  const greeting = to.length === 1 ? \`Hi \${first(to[0]!.name)},\` : "Hi {first name},"
  React.useEffect(() => {
    if (isOpen) setBody(\`\${greeting}\\n\\nOur holiday schedule is set: crews skip Dec 25 and Jan 1, and everything else runs as usual. If you need an extra clean before guests or year-end visits, reply and we'll book it.\\n\\nDana\`)
  }, [isOpen, greeting])
  return (
    <DialogContent isOpen={isOpen} onOpenChange={(o) => { if (!o) onClose() }} aria-label="Email" size="md" hideClose className="overflow-hidden">
      <div data-theme="daylight" className="-m-6 bg-popover p-6 text-foreground">
        <div className="flex items-center gap-2">
          <h2 className="font-display text-xl">Email {to.length === 1 ? to[0]!.name : \`\${to.length} people\`}</h2>
          <Button variant="ghost" size="icon-xs" aria-label="Close" className="ml-auto" onPress={onClose}><X /></Button>
        </div>
        <div className="mt-3 flex max-h-[84px] flex-wrap gap-1.5 overflow-y-auto">
          {to.map((p) => (
            <span key={p.id} className="inline-flex h-7 items-center gap-1.5 rounded-full border bg-card pl-0.5 pr-2.5 text-[12.5px]">
              <Avatar name={p.name} size="xs" />{p.name}{to.length <= 2 ? <span className="hidden text-muted-foreground sm:inline">{p.email}</span> : null}
            </span>
          ))}
        </div>
        <div className="mt-4 space-y-3">
          <TextField label="Subject" value={subject} onChange={setSubject} />
          <TextField label="Message" multiline rows={6} value={body} onChange={setBody} description={to.length > 1 ? "Each person gets their own copy with their first name." : undefined} />
        </div>
        <div className="mt-5 flex items-center justify-end gap-2">
          <span className="mr-auto text-xs text-muted-foreground">From dana@northwind.co</span>
          <Button variant="ghost" size="sm" onPress={onClose}>Cancel</Button>
          <Button size="sm" isDisabled={!subject.trim() || !to.length} onPress={() => onSend(to.map((p) => p.id), subject.trim())}><Send className="size-3.5" /> Send</Button>
        </div>
      </div>
    </DialogContent>
  )
}

`;export{e as default};