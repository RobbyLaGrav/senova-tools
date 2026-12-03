var e=`// SPDX-License-Identifier: MIT
// Copyright (c) 2026 Senova Systems LLC and contributors
"use client"
import * as React from "react"
import { flushSync } from "react-dom"
import {
  ArrowLeft, Bell, CalendarDays, CreditCard, Download, Eye, Hash, Lock, Mail, Plug, Plus, Receipt, RotateCcw, Send, Settings,
  ShieldCheck, Sparkles, Trash2, Upload, UserPlus, Users, X,
} from "@/components/ui/icons"
import { Button } from "@/components/ui/button"
import { Badge } from "@/components/ui/badge"
import { Avatar } from "@/components/ui/avatar"
import { Select, SelectItem } from "@/components/ui/select"
import { Switch } from "@/components/ui/switch"
import { Checkbox } from "@/components/ui/checkbox"
import { TextField } from "@/components/ui/text-field"
import { ToggleGroup, ToggleGroupItem } from "@/components/ui/toggle-group"
import { Tooltip, TooltipTrigger } from "@/components/ui/tooltip"
import { Menu, MenuItem, MenuPopover, MenuTrigger } from "@/components/ui/menu"
import { Toaster, toast } from "@/components/ui/toast"
import { AutosaveIndicator, useAutosave } from "@/components/ui/autosave-indicator"
import { InlineConfirm } from "@/components/ui/inline-confirm"
import { ProvenanceTag } from "@/components/ui/provenance-tag"
import type { FieldChange } from "@/components/ui/change-preview"
import {
  SuggestionActions, SuggestionBody, SuggestionCard, SuggestionChanges, SuggestionContent, SuggestionEvidence, SuggestionEvidenceItem,
  SuggestionFooter, SuggestionHeader, SuggestionTitle, type SuggestionStatus,
} from "@/components/ui/suggestion-card"
import { daylightPhoto } from "@/components/blocks/template-daylight-crm"
import { cn, formatCurrency } from "@/lib/utils"
import type { Meta } from "@/lib/meta"

export const meta = {
  title: "Settings: Daylight workspace settings",
  description: "Workspace settings for a CRM in the Daylight theme: General with autosave, Team with roles and invites, an Assistant section that groups what the AI may do by risk (suggest only, do with undo, always ask) with a live suggestion preview and an activity log, a notification matrix, Billing and Integrations with inline disconnect confirms.",
  category: "Settings",
  tags: ["settings", "workspace", "crm", "daylight", "assistant", "permissions", "team", "billing", "integrations", "notifications", "autosave"],
  agent: "Use as the workspace settings page of a CRM or service-business app. Keep data-theme=\\"daylight\\" on the root. Replace GENERAL, MEMBERS, PENDING, RISK_GROUPS, ACTIVITY, EVENTS, CHANNELS, INVOICES and INTEGRATIONS with your data and wire the save function in useAutosave, the invite and role handlers, and Connect / Disconnect to your APIs. The Assistant section is the key part: each permission switch is grouped by risk, the evidence switch stays locked on, and the sample SuggestionCard rebuilds from the switches so people see exactly what a suggestion will contain. Integrations feed the rest (no Gmail means no inbox reading; no Slack disables the Slack column). Phones get a section Select instead of the side nav.",
  height: 1080,
} satisfies Meta

/* ---------------------------------------------------------------- data */

type SectionId = "general" | "team" | "assistant" | "notifications" | "billing" | "integrations"
const SECTIONS: { id: SectionId; label: string; icon: React.ComponentType<{ className?: string }>; hint: string }[] = [
  { id: "general", label: "General", icon: Settings, hint: "Name, logo, time zone" },
  { id: "team", label: "Team", icon: Users, hint: "People and roles" },
  { id: "assistant", label: "Assistant", icon: Sparkles, hint: "What it may do" },
  { id: "notifications", label: "Notifications", icon: Bell, hint: "Who hears about what" },
  { id: "billing", label: "Billing", icon: CreditCard, hint: "Plan and invoices" },
  { id: "integrations", label: "Integrations", icon: Plug, hint: "Connected apps" },
]

type Logo = { kind: "monogram" | "initials" | "image"; src?: string }
type General = { name: string; timezone: string; currency: string; days: string[]; start: string; end: string; logo: Logo }
const GENERAL: General = {
  name: "Northwind Facilities",
  timezone: "America/Chicago",
  currency: "USD",
  days: ["Mon", "Tue", "Wed", "Thu", "Fri"],
  start: "07:00",
  end: "18:00",
  logo: { kind: "monogram" },
}
const TIMEZONES = [
  ["America/Chicago", "Central Time · Austin (UTC−6)"],
  ["America/Denver", "Mountain Time · Denver (UTC−7)"],
  ["America/New_York", "Eastern Time · New York (UTC−5)"],
  ["America/Los_Angeles", "Pacific Time · Los Angeles (UTC−8)"],
  ["America/Mexico_City", "Mexico City (UTC−6)"],
] as const
const CURRENCIES = [["USD", "US dollar · $"], ["CAD", "Canadian dollar · CA$"], ["MXN", "Mexican peso · MX$"], ["EUR", "Euro · €"]] as const
const DAYS = ["Mon", "Tue", "Wed", "Thu", "Fri", "Sat", "Sun"]
const HOURS = ["05:00", "06:00", "07:00", "08:00", "09:00", "10:00", "15:00", "16:00", "17:00", "18:00", "19:00", "20:00"]
const clock = (h: string) => { const [hh] = h.split(":").map(Number); const n = hh!; return \`\${((n + 11) % 12) + 1}:00 \${n < 12 ? "AM" : "PM"}\` }

type Role = "Owner" | "Admin" | "Member" | "Viewer"
const ROLES: { id: Role; desc: string }[] = [
  { id: "Admin", desc: "Everything except billing ownership" },
  { id: "Member", desc: "Deals, contacts and their own tasks" },
  { id: "Viewer", desc: "Read only, good for finance" },
]
type Member = { id: string; name: string; email: string; title: string; role: Role; active: string }
const MEMBERS: Member[] = [
  { id: "dana", name: "Dana Ortiz", email: "dana@northwind.co", title: "Head of sales", role: "Owner", active: "Active now" },
  { id: "maya", name: "Maya Chen", email: "maya@northwind.co", title: "Account manager", role: "Admin", active: "12 min ago" },
  { id: "jonah", name: "Jonah Okafor", email: "jonah@northwind.co", title: "Account executive", role: "Member", active: "1 h ago" },
  { id: "lucia", name: "Lucía Torres", email: "lucia@northwind.co", title: "Field operations lead", role: "Member", active: "Yesterday" },
  { id: "sam", name: "Sam Patel", email: "sam@northwind.co", title: "Bookkeeper", role: "Viewer", active: "Nov 24" },
]
type Invite = { id: string; email: string; role: Role; sent: string }
const PENDING: Invite[] = [
  { id: "i1", email: "andre.wallace@northwind.co", role: "Member", sent: "Sent Nov 27" },
  { id: "i2", email: "crew-leads@northwind.co", role: "Viewer", sent: "Sent Nov 20 · reminded Nov 25" },
]

type PermKey = "readInbox" | "proposeDeals" | "logCalls" | "attachFiles" | "sendEmails" | "changeAmounts"
type IntegrationId = "gmail" | "quickbooks" | "calendar" | "slack"
type Perm = { key: PermKey; label: string; desc: string; needs?: IntegrationId }
const RISK_GROUPS: { id: string; title: string; blurb: string; tone: "info" | "success" | "warning"; icon: React.ComponentType<{ className?: string }>; perms: Perm[] }[] = [
  {
    id: "suggest", title: "Suggest only", tone: "info", icon: Eye, blurb: "Reads and proposes. Nothing changes until someone accepts.",
    perms: [
      { key: "readInbox", label: "Read the inbox", desc: "sales@northwind.co and each person's connected mailbox. Read only, never deletes or archives.", needs: "gmail" },
      { key: "proposeDeals", label: "Propose deal updates", desc: "Stage, close date and next step, offered as a suggestion card with its evidence." },
    ],
  },
  {
    id: "undo", title: "Do with undo", tone: "success", icon: RotateCcw, blurb: "Acts on its own, tells you, and keeps Undo for 7 days.",
    perms: [
      { key: "logCalls", label: "Log calls", desc: "Adds calls from the team calendar and phone log to the right account.", needs: "calendar" },
      { key: "attachFiles", label: "Attach files", desc: "Saves signed agreements and quotes from email to the matching account.", needs: "gmail" },
    ],
  },
  {
    id: "ask", title: "Always ask", tone: "warning", icon: ShieldCheck, blurb: "Prepares the change, then waits for a person to approve it.",
    perms: [
      { key: "sendEmails", label: "Send emails", desc: "Drafts replies and follow-ups. Nothing leaves your outbox without an OK." },
      { key: "changeAmounts", label: "Change amounts", desc: "Deal values, quotes and invoice lines, always showing the old and new amount." },
    ],
  },
]
const TONE = {
  info: { text: "text-info", tile: "bg-info/12 text-info", dot: "bg-info" },
  success: { text: "text-success", tile: "bg-success/12 text-success", dot: "bg-success" },
  warning: { text: "text-warning", tile: "bg-warning/15 text-warning", dot: "bg-warning" },
} as const
const PERMS_DEFAULT: Record<PermKey, boolean> = { readInbox: true, proposeDeals: true, logCalls: true, attachFiles: true, sendEmails: true, changeAmounts: false }

type ActivityEntry = { id: string; kind: "assistant" | "integration"; name: string; via: string; at: string; dateTime: string; text: string; mode: "undo" | "approved" | "accepted" | "synced"; undone?: boolean }
const ACTIVITY: ActivityEntry[] = [
  { id: "a1", kind: "assistant", name: "Assistant", via: "Jamie Lee's email", at: "08:14", dateTime: "2026-11-29T08:14:00", text: "Attached Oakridge_Service_Agreement_signed.pdf to Oakridge Apartments.", mode: "undo" },
  { id: "a2", kind: "assistant", name: "Assistant", via: "team calendar", at: "07:40", dateTime: "2026-11-29T07:40:00", text: "Logged a 25-minute call with Sofia Marin on Brightline Property.", mode: "undo" },
  { id: "a3", kind: "assistant", name: "Assistant", via: "rule: amount change", at: "Yesterday", dateTime: "2026-11-28T16:02:00", text: "Asked to change Harbor Labs from $24,000 to $26,500. Maya Chen approved.", mode: "approved" },
  { id: "a4", kind: "assistant", name: "Assistant", via: "sales@ inbox", at: "Yesterday", dateTime: "2026-11-28T11:20:00", text: "Suggested moving Lumen Clinics to Proposal. Dana Ortiz accepted.", mode: "accepted" },
  { id: "a5", kind: "integration", name: "QuickBooks sync", via: "nightly", at: "Nov 27", dateTime: "2026-11-27T02:00:00", text: "Marked invoice INV-1088 for Fieldwork Studio as paid ($4,250).", mode: "synced" },
]

const CHANNELS = [
  { id: "app", label: "In app" },
  { id: "email", label: "Email" },
  { id: "push", label: "Push" },
  { id: "slack", label: "Slack", needs: "slack" as IntegrationId },
] as const
type ChannelId = (typeof CHANNELS)[number]["id"]
const EVENTS = [
  { id: "suggestion", label: "Assistant suggestion waiting", desc: "A proposal with its evidence" },
  { id: "approval", label: "Approval needed", desc: "Emails and amount changes" },
  { id: "lead", label: "New lead assigned to me", desc: "From the website or a referral" },
  { id: "stage", label: "Deal stage changed", desc: "On deals you own or follow" },
  { id: "mention", label: "Mentioned in a note", desc: "Someone wrote @you" },
  { id: "overdue", label: "Invoice overdue", desc: "More than 7 days late" },
  { id: "weekly", label: "Weekly pipeline summary", desc: "Mondays at 7:00 AM" },
] as const
type EventId = (typeof EVENTS)[number]["id"]
type Matrix = Record<EventId, Record<ChannelId, boolean>>
const row = (app: boolean, email: boolean, push: boolean, slack: boolean) => ({ app, email, push, slack })
const MATRIX: Matrix = {
  suggestion: row(true, false, true, false),
  approval: row(true, true, true, false),
  lead: row(true, true, true, false),
  stage: row(true, false, false, false),
  mention: row(true, true, true, false),
  overdue: row(true, true, false, false),
  weekly: row(false, true, false, false),
}

const PLAN = { name: "Team", monthly: 24, yearly: 20, seats: 8 }
const INVOICES = [
  { id: "INV-2026-11", date: "Nov 1, 2026", amount: 192, status: "Paid" },
  { id: "INV-2026-10", date: "Oct 1, 2026", amount: 192, status: "Paid" },
  { id: "INV-2026-09", date: "Sep 1, 2026", amount: 168, status: "Paid" },
  { id: "INV-2026-08", date: "Aug 1, 2026", amount: 168, status: "Paid" },
]

type Integration = { id: IntegrationId; name: string; icon: React.ComponentType<{ className?: string }>; desc: string; account: string; synced: string }
const INTEGRATIONS: Integration[] = [
  { id: "gmail", name: "Gmail", icon: Mail, desc: "Lets the assistant read the inbox and attach files from email.", account: "sales@northwind.co + 4 mailboxes", synced: "Synced 2 min ago" },
  { id: "quickbooks", name: "QuickBooks", icon: Receipt, desc: "Invoices, payments and customer balances on each account.", account: "Northwind Facilities LLC", synced: "Synced 1 h ago" },
  { id: "calendar", name: "Google Calendar", icon: CalendarDays, desc: "Site visits and calls, so they can be logged and checked for clashes.", account: "5 team calendars", synced: "Synced 6 min ago" },
  { id: "slack", name: "Slack", icon: Hash, desc: "Deal alerts and approvals in #sales, with Approve right in the message.", account: "northwind.slack.com · #sales", synced: "" },
]
const CONNECTED_DEFAULT: Record<IntegrationId, boolean> = { gmail: true, quickbooks: true, calendar: true, slack: false }

/* ---------------------------------------------------------------- parts */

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

function LogoMark({ logo, name, className }: { logo: Logo; name: string; className?: string }) {
  if (logo.kind === "image" && logo.src) return <img src={logo.src} alt={\`\${name} logo\`} className={cn("rounded-[14px] bg-card object-cover", className)} />
  const initials = name.split(/\\s+/).filter(Boolean).slice(0, 2).map((w) => w[0]!.toUpperCase()).join("")
  return (
    <span role="img" aria-label={\`\${name} logo\`} className={cn("grid place-items-center rounded-[14px] bg-primary text-primary-foreground", className)}>
      {logo.kind === "monogram" ? <span className="font-display text-[30px] leading-none">{initials[0]}</span> : <span className="text-lg font-semibold tracking-[-0.03em]">{initials}</span>}
    </span>
  )
}

function SectionHead({ title, desc, children }: { title: string; desc: string; children?: React.ReactNode }) {
  return (
    <div className="flex flex-col gap-3 sm:flex-row sm:items-end sm:gap-4">
      <div className="min-w-0 flex-1">
        <h2 className="font-display text-[28px] leading-[1.15] tracking-[-0.01em]">{title}</h2>
        <p className="mt-1 max-w-[560px] text-[14px] leading-relaxed text-foreground/70">{desc}</p>
      </div>
      {children}
    </div>
  )
}

function Panel({ title, desc, right, children, className }: { title?: string; desc?: string; right?: React.ReactNode; children: React.ReactNode; className?: string }) {
  return (
    <section aria-label={title} className={cn("rounded-2xl border bg-card", className)}>
      {title ? (
        <header className="flex flex-wrap items-center gap-x-3 gap-y-1 border-b px-4 py-3 sm:px-5">
          <div className="min-w-0 flex-1">
            <h3 className="text-[14px] font-semibold">{title}</h3>
            {desc ? <p className="text-[12.5px] text-muted-foreground">{desc}</p> : null}
          </div>
          {right}
        </header>
      ) : null}
      {children}
    </section>
  )
}

function Field({ label, hint, children }: { label: string; hint?: string; children: React.ReactNode }) {
  return (
    <div className="grid gap-2 px-4 py-4 sm:grid-cols-[180px_minmax(0,1fr)] sm:gap-6 sm:px-5">
      <div>
        <div className="text-[13px] font-medium">{label}</div>
        {hint ? <div className="mt-0.5 text-[12.5px] leading-snug text-muted-foreground">{hint}</div> : null}
      </div>
      <div className="min-w-0">{children}</div>
    </div>
  )
}

/* ---------------------------------------------------------------- app */

export default function CrmDaylightSettings() {
  const [section, setSection] = React.useState<SectionId>("assistant")
  const [general, setGeneral] = React.useState(GENERAL)
  const [members, setMembers] = React.useState(MEMBERS)
  const [pending, setPending] = React.useState(PENDING)
  const [perms, setPerms] = React.useState(PERMS_DEFAULT)
  const [matrix, setMatrix] = React.useState(MATRIX)
  const [connected, setConnected] = React.useState(CONNECTED_DEFAULT)
  const [seats, setSeats] = React.useState(PLAN.seats)
  const mainRef = React.useRef<HTMLDivElement>(null)

  const go = (id: SectionId) => transition(() => {
    setSection(id)
    mainRef.current?.scrollTo({ top: 0 })
  })
  const used = members.length + pending.length

  return (
    <div data-theme="daylight" className="flex h-svh min-h-[720px] flex-col overflow-hidden bg-background text-foreground">
      <header className="flex h-14 shrink-0 items-center gap-3 border-b px-4 sm:px-6">
        <LogoMark logo={general.logo} name={general.name} className="size-7 rounded-lg [&_span]:!text-[15px]" />
        <div className="min-w-0 text-[13.5px]">
          <span className="font-semibold">{general.name.split(" ")[0]}</span>
          <span className="text-muted-foreground"> / Settings</span>
        </div>
        <Button variant="ghost" size="sm" className="ml-auto" onPress={() => toast("Back to Today", { description: "Your changes are saved." })}>
          <ArrowLeft className="size-3.5" /> <span className="hidden sm:inline">Back to CRM</span><span className="sm:hidden">Back</span>
        </Button>
      </header>

      <div className="flex min-h-0 flex-1">
        <aside className="hidden w-[240px] shrink-0 border-r px-3 py-6 md:block">
          <div className="px-2.5 pb-2 text-[11.5px] font-medium text-muted-foreground">Workspace settings</div>
          <nav aria-label="Settings" className="space-y-0.5">
            {SECTIONS.map(({ id, label, icon: I, hint }) => (
              <button key={id} type="button" onClick={() => go(id)} aria-current={section === id ? "page" : undefined}
                className={cn("flex w-full items-center gap-2.5 rounded-lg px-2.5 py-1.5 text-left outline-none transition focus-visible:ring-[3px] focus-visible:ring-ring",
                  section === id ? "bg-card text-foreground shadow-xs ring-1 ring-border" : "text-muted-foreground hover:bg-accent hover:text-foreground")}>
                <I className={cn("size-4 shrink-0", section === id && id === "assistant" && "text-info")} />
                <span className="min-w-0 flex-1 leading-tight">
                  <span className="block text-[13.5px] font-medium">{label}</span>
                  <span className="block truncate text-[11.5px] text-muted-foreground">{hint}</span>
                </span>
                {id === "integrations" ? <span className="text-xs tabular-nums text-muted-foreground">{Object.values(connected).filter(Boolean).length}</span> : null}
                {id === "team" ? <span className="text-xs tabular-nums text-muted-foreground">{members.length}</span> : null}
              </button>
            ))}
          </nav>
          <div className="mx-2.5 mt-6 rounded-xl border bg-card p-3 text-[12.5px] leading-snug text-foreground/70">
            Changes here apply to everyone in {general.name.split(" ")[0]}. Personal settings live under your name.
          </div>
        </aside>

        <main ref={mainRef} className="min-w-0 flex-1 overflow-y-auto">
          <div className={cn("mx-auto px-4 pb-20 pt-5 sm:px-8 md:pt-9", section === "assistant" ? "max-w-[1040px]" : "max-w-[820px]")}>
            <Select aria-label="Settings section" selectedKey={section} onSelectionChange={(k) => k && go(k as SectionId)} className="mb-5 md:hidden">
              {SECTIONS.map((s) => <SelectItem key={s.id} id={s.id}>{s.label}</SelectItem>)}
            </Select>
            <div key={section} className="animate-fade-in">
              {section === "general" ? <GeneralSection value={general} onChange={setGeneral} /> : null}
              {section === "team" ? <TeamSection members={members} setMembers={setMembers} pending={pending} setPending={setPending} seats={seats} onSeats={() => go("billing")} /> : null}
              {section === "assistant" ? <AssistantSection perms={perms} setPerms={setPerms} connected={connected} onConnect={() => go("integrations")} /> : null}
              {section === "notifications" ? <NotificationsSection matrix={matrix} setMatrix={setMatrix} slack={connected.slack} hours={general} onConnect={() => go("integrations")} /> : null}
              {section === "billing" ? <BillingSection seats={seats} setSeats={setSeats} used={used} currency={general.currency} /> : null}
              {section === "integrations" ? <IntegrationsSection connected={connected} setConnected={setConnected} /> : null}
            </div>
          </div>
        </main>
      </div>
      <Toaster />
    </div>
  )
}

/* ---------------------------------------------------------------- general */

function GeneralSection({ value, onChange }: { value: General; onChange: React.Dispatch<React.SetStateAction<General>> }) {
  const fileRef = React.useRef<HTMLInputElement>(null)
  const [savedAt] = React.useState(() => Date.now() - 3 * 60 * 60 * 1000)
  const save = React.useCallback(async () => { await new Promise((r) => setTimeout(r, 650)) }, [])
  const autosave = useAutosave(value, save, { delay: 700, retries: 1, isEqual: (a, b) => JSON.stringify(a) === JSON.stringify(b) })
  const set = <K extends keyof General>(k: K, v: General[K]) => onChange((g) => ({ ...g, [k]: v }))
  const nameInvalid = value.name.trim().length < 2

  return (
    <div className="space-y-5">
      <SectionHead title="General" desc="How Northwind shows up for your team, on quotes and in the emails the assistant drafts.">
        <div className="flex items-center gap-2">
          <AutosaveIndicator status={autosave.status} lastSavedAt={autosave.lastSavedAt ?? savedAt} isDirty={autosave.isDirty} onRetry={autosave.retry} idleLabel="All changes saved" />
          <Button variant="outline" size="sm" onPress={() => autosave.saveNow()}>Save now</Button>
        </div>
      </SectionHead>

      <Panel>
        <div className="relative h-[120px] overflow-hidden rounded-t-2xl">
          <Photo name="hero" alt="" className="absolute inset-0 size-full object-[50%_35%]" />
          <div className="absolute inset-0 bg-gradient-to-t from-black/45 to-transparent" />
          <span className="absolute bottom-3 right-4 text-xs text-white/85">Cover shown on quotes and the sign-in page</span>
        </div>
        <div className="flex flex-wrap items-end gap-4 px-4 pb-4 sm:px-5">
          <LogoMark logo={value.logo} name={value.name} className="-mt-9 size-[72px] shadow-md ring-4 ring-card" />
          <div className="min-w-0 flex-1 pt-3">
            <div className="truncate text-[15px] font-semibold">{value.name || "Untitled workspace"}</div>
            <div className="text-[12.5px] text-muted-foreground">Logo · PNG or SVG, square, at least 256 px</div>
          </div>
          <input ref={fileRef} type="file" accept="image/*" className="hidden" aria-label="Upload logo" onChange={(e) => {
            const f = e.target.files?.[0]
            if (!f) return
            if (value.logo.src) URL.revokeObjectURL(value.logo.src)
            set("logo", { kind: "image", src: URL.createObjectURL(f) })
            toast.success("Logo replaced", { description: f.name })
          }} />
          <MenuTrigger>
            <Button variant="outline" size="sm"><Upload className="size-3.5" /> Replace</Button>
            <MenuPopover placement="bottom end">
              <Menu aria-label="Replace logo" onAction={(k) => {
                if (k === "upload") fileRef.current?.click()
                else { const before = value.logo; set("logo", { kind: k as Logo["kind"] }); toast("Logo updated", { action: { label: "Undo", onAction: () => set("logo", before) } }) }
              }}>
                <MenuItem id="upload" icon={<Upload />} description="From your computer">Upload image…</MenuItem>
                <MenuItem id="monogram" description="Serif letter on brand colour">Monogram</MenuItem>
                <MenuItem id="initials" description="Two letters, bold">Initials</MenuItem>
              </Menu>
            </MenuPopover>
          </MenuTrigger>
        </div>
      </Panel>

      <Panel className="divide-y">
        <Field label="Workspace name" hint="Shown in the sidebar, invites and email signatures.">
          <TextField aria-label="Workspace name" value={value.name} onChange={(v) => set("name", v)} isInvalid={nameInvalid} errorMessage="Use at least 2 characters." />
        </Field>
        <Field label="Time zone" hint="Due dates, reminders and the assistant's working hours use this.">
          <Select aria-label="Time zone" selectedKey={value.timezone} onSelectionChange={(k) => k && set("timezone", String(k))}>
            {TIMEZONES.map(([id, l]) => <SelectItem key={id} id={id}>{l}</SelectItem>)}
          </Select>
        </Field>
        <Field label="Currency" hint="For deal values, quotes and invoices.">
          <Select aria-label="Currency" selectedKey={value.currency} onSelectionChange={(k) => k && set("currency", String(k))} className="sm:max-w-[260px]">
            {CURRENCIES.map(([id, l]) => <SelectItem key={id} id={id}>{l}</SelectItem>)}
          </Select>
          <p className="mt-1.5 text-[12.5px] tabular-nums text-muted-foreground">Example: {formatCurrency(31500, value.currency)} for Oakridge Apartments</p>
        </Field>
        <Field label="Working hours" hint="Outside these hours the assistant queues actions and alerts wait.">
          <ToggleGroup aria-label="Working days" selectionMode="multiple" selectedKeys={value.days} onSelectionChange={(keys) => set("days", DAYS.filter((d) => keys.has(d)))} className="flex-wrap">
            {DAYS.map((d) => <ToggleGroupItem key={d} id={d} className="w-11 px-0 text-[12.5px]">{d}</ToggleGroupItem>)}
          </ToggleGroup>
          <div className="mt-3 flex flex-wrap items-center gap-2 text-[13px]">
            <Select aria-label="Start time" selectedKey={value.start} onSelectionChange={(k) => k && set("start", String(k))} className="w-[128px]">
              {HOURS.filter((h) => h < value.end).map((h) => <SelectItem key={h} id={h}>{clock(h)}</SelectItem>)}
            </Select>
            <span className="text-muted-foreground">to</span>
            <Select aria-label="End time" selectedKey={value.end} onSelectionChange={(k) => k && set("end", String(k))} className="w-[128px]">
              {HOURS.filter((h) => h > value.start).map((h) => <SelectItem key={h} id={h}>{clock(h)}</SelectItem>)}
            </Select>
          </div>
          <p className="mt-2 text-[12.5px] text-muted-foreground">{value.days.length ? \`\${value.days.length} days a week, \${clock(value.start)} – \${clock(value.end)}\` : "No working days picked. The assistant will wait until you add one."}</p>
        </Field>
      </Panel>
    </div>
  )
}

/* ---------------------------------------------------------------- team */

function TeamSection({ members, setMembers, pending, setPending, seats, onSeats }: {
  members: Member[]; setMembers: React.Dispatch<React.SetStateAction<Member[]>>; pending: Invite[]; setPending: React.Dispatch<React.SetStateAction<Invite[]>>; seats: number; onSeats: () => void
}) {
  const [email, setEmail] = React.useState("")
  const [role, setRole] = React.useState<Role>("Member")
  const [error, setError] = React.useState<string | null>(null)
  const used = members.length + pending.length

  const invite = () => {
    const e = email.trim().toLowerCase()
    if (!/^[^\\s@]+@[^\\s@]+\\.[^\\s@]+$/.test(e)) return setError("Enter a full email address, like name@northwind.co.")
    if (members.some((m) => m.email === e) || pending.some((p) => p.email === e)) return setError("That person is already in the workspace or invited.")
    if (used >= seats) return setError(\`All \${seats} seats are in use. Add a seat in Billing first.\`)
    const inv: Invite = { id: \`i\${Date.now()}\`, email: e, role, sent: "Sent just now" }
    transition(() => setPending((p) => [inv, ...p]))
    setEmail(""); setError(null)
    toast.success(\`Invite sent to \${e}\`, { description: \`\${role} · the link works for 7 days\`, action: { label: "Undo", onAction: () => setPending((p) => p.filter((x) => x.id !== inv.id)) } })
  }

  return (
    <div className="space-y-5">
      <SectionHead title="Team" desc="Who can see Northwind's customers, and what each person can change.">
        <button type="button" onClick={onSeats} className="self-start rounded-md text-left text-[13px] tabular-nums text-muted-foreground outline-none hover:text-foreground focus-visible:ring-[3px] focus-visible:ring-ring">
          <b className="font-semibold text-foreground">{used}</b> of {seats} seats used
        </button>
      </SectionHead>

      <Panel title="Invite people" desc="They join with the role you pick. You can change it any time.">
        <form className="flex flex-col gap-2 p-4 sm:flex-row sm:items-start sm:px-5" onSubmit={(e) => { e.preventDefault(); invite() }}>
          <TextField aria-label="Email address" type="email" placeholder="name@northwind.co" value={email} onChange={(v) => { setEmail(v); setError(null) }} className="min-w-0 flex-1" />
          <div className="flex gap-2">
            <Select aria-label="Role for the invite" selectedKey={role} onSelectionChange={(k) => k && setRole(k as Role)} className="w-[124px]">
              {ROLES.map((r) => <SelectItem key={r.id} id={r.id}>{r.id}</SelectItem>)}
            </Select>
            <Button type="submit" className="flex-1 sm:flex-none"><UserPlus className="size-4" /> Invite</Button>
          </div>
        </form>
        {error ? <p role="alert" className="-mt-2 px-4 pb-3 text-[12.5px] text-destructive sm:px-5">{error}</p> : null}
      </Panel>

      <Panel title="Members" desc={\`\${members.length} people\`}>
        <ul className="divide-y">
          {members.map((m) => (
            <li key={m.id} style={{ viewTransitionName: \`dls-\${m.id}\` }} className="flex flex-wrap items-center gap-x-3 gap-y-2 px-4 py-3 sm:px-5">
              <Avatar name={m.name} size="sm" />
              <div className="min-w-0 flex-1 leading-tight">
                <div className="truncate text-[13.5px] font-semibold">{m.name} <span className="font-normal text-muted-foreground">· {m.title}</span></div>
                <div className="truncate text-xs text-muted-foreground">{m.email} · <span className={cn(m.active === "Active now" && "text-success")}>{m.active}</span></div>
              </div>
              <div className="flex w-full items-center justify-end gap-1.5 sm:w-auto">
                {m.role === "Owner" ? (
                  <Badge variant="outline" className="h-9 rounded-lg px-3"><Lock className="size-3" /> Owner</Badge>
                ) : (
                  <Select aria-label={\`Role for \${m.name}\`} selectedKey={m.role} className="w-[124px]" onSelectionChange={(k) => {
                    if (!k) return
                    const before = m.role
                    setMembers((all) => all.map((x) => (x.id === m.id ? { ...x, role: k as Role } : x)))
                    toast(\`\${m.name.split(" ")[0]} is now \${String(k) === "Admin" ? "an" : "a"} \${k}\`, { action: { label: "Undo", onAction: () => setMembers((all) => all.map((x) => (x.id === m.id ? { ...x, role: before } : x))) } })
                  }}>
                    {ROLES.map((r) => <SelectItem key={r.id} id={r.id} textValue={r.id}>{r.id}</SelectItem>)}
                  </Select>
                )}
                {m.role === "Owner" ? null : (
                  <InlineConfirm size="sm" appearance="ghost" message="Remove?" confirmLabel="Remove" triggerLabel={\`Remove \${m.name}\`} onConfirm={() => {
                    const before = members
                    transition(() => setMembers((all) => all.filter((x) => x.id !== m.id)))
                    toast(\`Removed \${m.name}\`, { description: "Their deals stay, reassigned to Dana Ortiz.", action: { label: "Undo", onAction: () => setMembers(before) } })
                  }}>
                    <Trash2 />
                  </InlineConfirm>
                )}
              </div>
            </li>
          ))}
        </ul>
      </Panel>

      <Panel title="Pending invites" desc={pending.length ? \`\${pending.length} waiting to accept\` : "Nobody waiting"}>
        {pending.length ? (
          <ul className="divide-y">
            {pending.map((p) => (
              <li key={p.id} style={{ viewTransitionName: \`dls-\${p.id}\` }} className="flex flex-wrap items-center gap-x-3 gap-y-2 px-4 py-3 sm:px-5">
                <span className="grid size-8 shrink-0 place-items-center rounded-full border border-dashed text-muted-foreground"><Mail className="size-3.5" /></span>
                <div className="min-w-0 flex-1 leading-tight">
                  <div className="truncate text-[13.5px] font-medium">{p.email}</div>
                  <div className="truncate text-xs text-muted-foreground">{p.role} · {p.sent}</div>
                </div>
                <div className="flex w-full items-center justify-end gap-1 sm:w-auto">
                  <Button variant="ghost" size="sm" onPress={() => { setPending((all) => all.map((x) => (x.id === p.id ? { ...x, sent: "Resent just now" } : x))); toast(\`Invite resent to \${p.email}\`) }}><Send className="size-3.5" /> Resend</Button>
                  <InlineConfirm size="sm" appearance="ghost" message="Revoke?" confirmLabel="Revoke" triggerLabel={\`Revoke invite for \${p.email}\`} onConfirm={() => {
                    const before = pending
                    transition(() => setPending((all) => all.filter((x) => x.id !== p.id)))
                    toast(\`Invite for \${p.email} revoked\`, { action: { label: "Undo", onAction: () => setPending(before) } })
                  }}>
                    <X />
                  </InlineConfirm>
                </div>
              </li>
            ))}
          </ul>
        ) : (
          <p className="px-4 py-5 text-[13px] text-muted-foreground sm:px-5">Invites you send show up here until they're accepted.</p>
        )}
      </Panel>
    </div>
  )
}

/* ---------------------------------------------------------------- assistant */

function AssistantSection({ perms, setPerms, connected, onConnect }: {
  perms: Record<PermKey, boolean>; setPerms: React.Dispatch<React.SetStateAction<Record<PermKey, boolean>>>; connected: Record<IntegrationId, boolean>; onConnect: () => void
}) {
  const [activity, setActivity] = React.useState(ACTIVITY)
  const [why, setWhy] = React.useState(false)
  const [preview, setPreview] = React.useState<{ key: number; status: SuggestionStatus }>({ key: 0, status: "open" })
  // A permission only counts when the app it relies on is connected.
  const eff = (k: PermKey) => {
    const p = RISK_GROUPS.flatMap((g) => g.perms).find((x) => x.key === k)!
    return perms[k] && (!p.needs || connected[p.needs])
  }
  const toggle = (k: PermKey, on: boolean) => {
    setPerms((p) => ({ ...p, [k]: on }))
    setPreview((s) => ({ key: s.key + 1, status: "open" }))
  }
  const on = Object.fromEntries((Object.keys(perms) as PermKey[]).map((k) => [k, eff(k)])) as Record<PermKey, boolean>
  const count = Object.values(on).filter(Boolean).length

  return (
    <div className="space-y-5">
      <SectionHead title="Assistant" desc="Decide what the assistant may do on its own, what it may only suggest, and what always waits for a person. It works inside Northwind's working hours." >
        <Badge variant="info" className="tabular-nums">{count} of 6 allowed</Badge>
      </SectionHead>

      <div className="grid items-start gap-5 lg:grid-cols-[minmax(0,1fr)_minmax(0,1fr)]">
        <div className="space-y-3">
          {RISK_GROUPS.map((g) => {
            const t = TONE[g.tone]
            const I = g.icon
            return (
              <Panel key={g.id}>
                <div className="flex items-start gap-3 border-b px-4 py-3">
                  <span className={cn("grid size-8 shrink-0 place-items-center rounded-lg", t.tile)}><I className="size-4" /></span>
                  <div className="min-w-0">
                    <h3 className={cn("text-[14px] font-semibold", t.text)}>{g.title}</h3>
                    <p className="text-[12.5px] leading-snug text-muted-foreground">{g.blurb}</p>
                  </div>
                </div>
                <div className="divide-y">
                  {g.perms.map((p) => {
                    const missing = p.needs && !connected[p.needs] ? INTEGRATIONS.find((x) => x.id === p.needs)!.name : null
                    return (
                      <div key={p.key} className="px-4 py-3">
                        <Switch labelPosition="start" isSelected={on[p.key]} isDisabled={!!missing} onChange={(v) => toggle(p.key, v)} description={<span className="block pr-12 text-[12.5px] leading-snug text-muted-foreground">{p.desc}</span>}>
                          <span className="text-[13.5px]">{p.label}</span>
                        </Switch>
                        {missing ? (
                          <p className="mt-1.5 text-[12.5px] text-warning">Needs {missing}.{" "}
                            <button type="button" onClick={onConnect} className="rounded font-medium underline underline-offset-2 outline-none focus-visible:ring-[3px] focus-visible:ring-ring">Connect it</button>
                          </p>
                        ) : null}
                      </div>
                    )
                  })}
                </div>
              </Panel>
            )
          })}

          <Panel>
            <div className="px-4 py-3">
              <div className="flex items-start gap-2">
                <Switch labelPosition="start" isSelected isDisabled className="min-w-0 flex-1" description={<span className="block pr-12 text-[12.5px] leading-snug text-muted-foreground">The email, file or calendar event behind each suggestion is shown next to it.</span>}>
                  <span className="inline-flex items-center gap-1.5 text-[13.5px]">Show evidence on every suggestion <Lock className="size-3 text-muted-foreground" /></span>
                </Switch>
              </div>
              <TooltipTrigger delay={200}>
                <Button variant="link" size="xs" className="mt-1 h-6 text-[12.5px] text-info" onPress={() => setWhy((w) => !w)} aria-expanded={why}>Why is this locked?</Button>
                <Tooltip placement="bottom">A suggestion you can't check is a guess. Evidence stays on for every workspace.</Tooltip>
              </TooltipTrigger>
              {why ? (
                <p className="mt-1 animate-fade-in rounded-lg bg-muted/70 px-3 py-2 text-[12.5px] leading-relaxed text-foreground/75">
                  Every proposal has to point at what it's based on, so anyone can check it in a few seconds before accepting. Without it, people either accept blindly or stop trusting the assistant. That's why no plan or role can switch it off.
                </p>
              ) : null}
            </div>
          </Panel>
        </div>

        <div className="space-y-3 lg:sticky lg:top-0">
          <div className="flex items-baseline gap-2">
            <h3 className="text-[14px] font-semibold">Preview</h3>
            <span className="text-[12.5px] text-muted-foreground">What a suggestion looks like with these settings</span>
          </div>
          <SamplePreview on={on} preview={preview} setPreview={setPreview} />
        </div>
      </div>

      <Panel title="Recent automated actions" desc="The last 5 things the assistant and syncs did on their own" right={<Button variant="ghost" size="sm" onPress={() => toast("Full log", { description: "142 actions in the last 30 days, exportable as CSV." })}>View all</Button>}>
        <ol className="divide-y">
          {activity.map((a) => (
            <li key={a.id} className="flex flex-wrap items-start gap-x-3 gap-y-1.5 px-4 py-3 sm:px-5">
              <div className="min-w-0 flex-1">
                <p className={cn("text-[13.5px] leading-relaxed", a.undone && "text-muted-foreground line-through")}>{a.text}</p>
                <ProvenanceTag className="mt-1" kind={a.kind} name={a.name} via={a.via} at={a.at} dateTime={a.dateTime} icon={a.kind === "integration" ? <Receipt /> : undefined} />
              </div>
              <div className="flex shrink-0 items-center gap-2">
                {a.mode === "undo" ? (
                  a.undone ? <Badge variant="outline" size="sm">Undone</Badge> : (
                    <Button variant="outline" size="xs" onPress={() => {
                      setActivity((all) => all.map((x) => (x.id === a.id ? { ...x, undone: true } : x)))
                      toast("Action undone", { description: a.text, action: { label: "Redo", onAction: () => setActivity((all) => all.map((x) => (x.id === a.id ? { ...x, undone: false } : x))) } })
                    }}><RotateCcw /> Undo</Button>
                  )
                ) : (
                  <Badge variant={a.mode === "approved" ? "outline" : a.mode === "accepted" ? "info" : "secondary"} size="sm" className={cn(a.mode === "approved" && "border-warning/40 text-warning")}>{a.mode === "approved" ? "Approved" : a.mode === "accepted" ? "Accepted" : "Synced"}</Badge>
                )}
              </div>
            </li>
          ))}
        </ol>
      </Panel>
    </div>
  )
}

function SamplePreview({ on, preview, setPreview }: { on: Record<PermKey, boolean>; preview: { key: number; status: SuggestionStatus }; setPreview: React.Dispatch<React.SetStateAction<{ key: number; status: SuggestionStatus }>> }) {
  if (!on.readInbox)
    return (
      <div className="rounded-2xl border border-dashed px-5 py-6 text-[13px] leading-relaxed text-muted-foreground">
        <p className="font-medium text-foreground">Nothing to suggest.</p>
        <p className="mt-1">With inbox reading off, the assistant never sees Jamie Lee's email with the signed Oakridge agreement, so it can't point it out.</p>
      </div>
    )

  const changes: (FieldChange & { mode: "suggest" | "undo" | "ask" })[] = []
  if (on.proposeDeals) changes.push({ field: "Stage", from: "Negotiating", to: "Won", tone: "positive", mode: "suggest" })
  if (on.changeAmounts) changes.push({ field: "Amount", from: "$31,500", to: "$34,200", tone: "positive", mode: "ask" })
  if (on.attachFiles) changes.push({ field: "File", to: "Signed agreement", mode: "undo" })
  if (on.logCalls) changes.push({ field: "Activity", to: "Call with Jamie, 18 min", mode: "undo" })
  if (on.sendEmails) changes.push({ field: "Email", to: "Welcome note to Jamie", mode: "ask" })
  const by = (m: "suggest" | "undo" | "ask") => changes.filter((c) => c.mode === m).map((c) => c.field)
  const lines = ([["undo", "Done now, with Undo", "success"], ["ask", "Waits for your OK", "warning"], ["suggest", "Suggested", "info"]] as const).filter(([m]) => by(m).length)

  return (
    <div className="space-y-3">
      {preview.status === "open" ? (
        <SuggestionCard key={preview.key} aria-label="Sample suggestion" onStatusChange={(s) => setPreview((p) => ({ ...p, status: s }))}
          onAccept={() => () => {}} acceptedMessage="Sample accepted" acceptedDescription="This is a preview, so nothing in Oakridge changed.">
          <SuggestionContent media={<Photo name="oakridge" className="size-14 rounded-[10px]" />}>
            <SuggestionHeader noticedAt="08:12" />
            <SuggestionTitle>Oakridge Apartments signed the agreement</SuggestionTitle>
            <SuggestionBody>
              {changes.length ? "Jamie Lee sent back the countersigned service agreement for 220 units, at a higher price than the deal shows." : "Jamie Lee's email looks like a signed agreement. With every action switched off, the assistant only points it out."}
            </SuggestionBody>
            <SuggestionEvidence className="mt-3 flex flex-col items-start gap-2">
              <SuggestionEvidenceItem kind="quote" cite="Jamie Lee, Oakridge Apartments · email at 07:54">Signed copy attached. We're good with $34,200 including the gym deep clean.</SuggestionEvidenceItem>
              <SuggestionEvidenceItem kind="attachment" name="Oakridge_Service_Agreement_signed.pdf" meta="4 pages" onPress={() => toast("Oakridge_Service_Agreement_signed.pdf", { description: "4 pages · signed by Jamie Lee, 28 Nov" })} />
              {on.logCalls ? <SuggestionEvidenceItem kind="note">Matches Tuesday's 18-minute call in Jonah's calendar.</SuggestionEvidenceItem> : null}
            </SuggestionEvidence>
          </SuggestionContent>
          <SuggestionFooter className="@xl/suggestion:flex-col @xl/suggestion:items-stretch">
            {changes.length ? <SuggestionChanges changes={changes.map(({ mode: _m, ...c }) => c)} /> : <p className="text-[12.5px] text-muted-foreground">No changes proposed.</p>}
            <SuggestionActions acceptLabel={changes.length ? \`Accept \${changes.length} \${changes.length === 1 ? "change" : "changes"}\` : "Got it"} className="@xl/suggestion:ml-0" />
          </SuggestionFooter>
        </SuggestionCard>
      ) : (
        <div className="flex flex-wrap items-center gap-3 rounded-2xl border border-dashed px-4 py-4 text-[13px]">
          <p className="min-w-0 flex-1 text-muted-foreground">{preview.status === "accepted" ? "Accepted. Undo is in the toast." : "Dismissed. It won't come back today."}</p>
          <Button variant="outline" size="sm" onPress={() => setPreview((p) => ({ key: p.key + 1, status: "open" }))}><RotateCcw /> Show sample again</Button>
        </div>
      )}
      {lines.length ? (
        <dl className="space-y-1.5 rounded-xl bg-muted/60 px-3.5 py-3 text-[12.5px]">
          {lines.map(([m, label, tone]) => (
            <div key={m} className="flex gap-2">
              <dt className="flex w-[140px] shrink-0 items-center gap-1.5 text-muted-foreground"><span className={cn("size-1.5 rounded-full", TONE[tone].dot)} />{label}</dt>
              <dd className="min-w-0 font-medium">{by(m).join(", ")}</dd>
            </div>
          ))}
        </dl>
      ) : null}
    </div>
  )
}

/* ---------------------------------------------------------------- notifications */

function NotificationsSection({ matrix, setMatrix, slack, hours, onConnect }: { matrix: Matrix; setMatrix: React.Dispatch<React.SetStateAction<Matrix>>; slack: boolean; hours: General; onConnect: () => void }) {
  const [quiet, setQuiet] = React.useState(true)
  const set = (e: EventId, c: ChannelId, v: boolean) => setMatrix((m) => ({ ...m, [e]: { ...m[e], [c]: v } }))
  const col = (c: ChannelId) => EVENTS.filter((e) => matrix[e.id][c]).length
  const setCol = (c: ChannelId, v: boolean) => setMatrix((m) => Object.fromEntries(EVENTS.map((e) => [e.id, { ...m[e.id], [c]: v }])) as Matrix)
  const total = EVENTS.reduce((n, e) => n + CHANNELS.filter((c) => matrix[e.id][c.id] && (c.id !== "slack" || slack)).length, 0)

  return (
    <div className="space-y-5">
      <SectionHead title="Notifications" desc="Workspace defaults for who hears about what. People can turn things down for themselves, never up past these.">
        <Button variant="ghost" size="sm" onPress={() => { const before = matrix; setMatrix(MATRIX); toast("Back to the defaults", { action: { label: "Undo", onAction: () => setMatrix(before) } }) }}><RotateCcw className="size-3.5" /> Reset</Button>
      </SectionHead>

      <Panel title="Channels" desc={\`\${total} alerts on\`}>
        <table className="w-full table-fixed text-left text-[13px]">
          <colgroup><col /><col className="w-12 sm:w-20" /><col className="w-12 sm:w-20" /><col className="w-12 sm:w-20" /><col className="w-12 sm:w-20" /></colgroup>
          <thead>
            <tr className="border-b text-xs text-muted-foreground">
              <th scope="col" className="px-4 py-2.5 font-medium sm:px-5">Event</th>
              {CHANNELS.map((c) => {
                const disabled = c.id === "slack" && !slack
                const n = col(c.id)
                return (
                  <th key={c.id} scope="col" className="px-1 py-2 text-center font-medium">
                    <div className="flex flex-col items-center gap-1.5">
                      <span className={cn("text-[11.5px] sm:text-xs", disabled && "opacity-60")}>{c.label}</span>
                      <Checkbox aria-label={\`All \${c.label} alerts\`} size="sm" isDisabled={disabled} isSelected={n === EVENTS.length} isIndeterminate={n > 0 && n < EVENTS.length} onChange={(v) => setCol(c.id, v)} />
                    </div>
                  </th>
                )
              })}
            </tr>
          </thead>
          <tbody>
            {EVENTS.map((e) => (
              <tr key={e.id} className="border-b last:border-0">
                <th scope="row" className="px-4 py-2.5 font-normal sm:px-5">
                  <div className="text-[13px] font-medium leading-snug">{e.label}</div>
                  <div className="hidden text-xs text-muted-foreground sm:block">{e.desc}</div>
                </th>
                {CHANNELS.map((c) => {
                  const disabled = c.id === "slack" && !slack
                  return (
                    <td key={c.id} className="px-1 py-2.5">
                      <div className="flex justify-center">
                        <Checkbox aria-label={\`\${e.label} by \${c.label}\`} isDisabled={disabled} isSelected={!disabled && matrix[e.id][c.id]} onChange={(v) => set(e.id, c.id, v)} />
                      </div>
                    </td>
                  )
                })}
              </tr>
            ))}
          </tbody>
        </table>
        {!slack ? (
          <div className="flex flex-wrap items-center gap-2 border-t bg-muted/40 px-4 py-2.5 text-[12.5px] text-muted-foreground sm:px-5">
            <Hash className="size-3.5" /> Slack isn't connected, so its column is off.
            <Button variant="link" size="xs" className="h-auto text-[12.5px]" onPress={onConnect}>Connect Slack</Button>
          </div>
        ) : null}
      </Panel>

      <Panel>
        <div className="px-4 py-3.5 sm:px-5">
          <Switch labelPosition="start" isSelected={quiet} onChange={(v) => { setQuiet(v); toast(v ? "Quiet hours on" : "Quiet hours off") }}
            description={<span className="block pr-12 text-[12.5px] text-muted-foreground">Push and Slack wait until {clock(hours.start)} on {hours.days.length ? \`\${hours.days[0]}–\${hours.days[hours.days.length - 1]}\` : "working days"}. Approvals still reach the owner.</span>}>
            <span className="text-[13.5px]">Quiet outside working hours</span>
          </Switch>
        </div>
      </Panel>
    </div>
  )
}

/* ---------------------------------------------------------------- billing */

function BillingSection({ seats, setSeats, used, currency }: { seats: number; setSeats: React.Dispatch<React.SetStateAction<number>>; used: number; currency: string }) {
  const [cycle, setCycle] = React.useState<"monthly" | "yearly">("monthly")
  const price = cycle === "monthly" ? PLAN.monthly : PLAN.yearly
  const next = cycle === "monthly" ? seats * price : seats * price * 12
  const money = (n: number) => formatCurrency(n, currency)
  const pct = Math.min(100, (used / seats) * 100)

  return (
    <div className="space-y-5">
      <SectionHead title="Billing" desc="Your plan, seats and invoices. Billing contact: sam@northwind.co." />

      <div className="grid gap-3 sm:grid-cols-2">
        <Panel className="p-4 sm:p-5">
          <div className="flex items-center gap-2">
            <span className="text-[13px] text-muted-foreground">Plan</span>
            <Badge variant="success" size="sm" className="ml-auto">Active</Badge>
          </div>
          <div className="mt-1 font-display text-[26px] leading-tight">{PLAN.name}</div>
          <div className="text-[13px] tabular-nums text-foreground/70">{money(price)} per seat a month, billed {cycle}</div>
          <div className="mt-4 flex flex-wrap gap-2">
            <Button size="sm" variant="outline" onPress={() => {
              const nextCycle = cycle === "monthly" ? "yearly" : "monthly"
              setCycle(nextCycle)
              toast.success(nextCycle === "yearly" ? "Switched to yearly billing" : "Switched to monthly billing", { description: nextCycle === "yearly" ? \`Saves \${money((PLAN.monthly - PLAN.yearly) * 12 * seats)} a year.\` : "Starts with the next invoice.", action: { label: "Undo", onAction: () => setCycle(cycle) } })
            }}>{cycle === "monthly" ? "Switch to yearly · 2 months free" : "Switch to monthly"}</Button>
          </div>
        </Panel>

        <Panel className="p-4 sm:p-5">
          <div className="flex items-center gap-2">
            <span className="text-[13px] text-muted-foreground">Seats</span>
            <span className="ml-auto text-[12.5px] tabular-nums text-muted-foreground">{used} in use incl. invites</span>
          </div>
          <div className="mt-1 flex items-center gap-3">
            <span className="text-[26px] font-semibold tracking-[-0.02em] tabular-nums">{seats}</span>
            <div className="ml-auto flex items-center gap-1">
              <Button variant="outline" size="icon-sm" aria-label="Remove a seat" isDisabled={seats <= used} onPress={() => { setSeats((s) => s - 1); toast(\`\${seats - 1} seats\`, { description: "Takes effect on the next invoice." }) }}><span className="text-base leading-none">−</span></Button>
              <Button variant="outline" size="icon-sm" aria-label="Add a seat" onPress={() => { setSeats((s) => s + 1); toast.success(\`\${seats + 1} seats\`, { description: \`Prorated today: \${money(price / 2)}.\` }) }}><Plus /></Button>
            </div>
          </div>
          <div className="mt-3 h-1.5 overflow-hidden rounded-full bg-muted" role="presentation"><div className="h-full rounded-full bg-foreground/80 transition-[width] duration-500" style={{ width: \`\${pct}%\` }} /></div>
          <p className="mt-2 text-[12.5px] text-muted-foreground">{seats - used > 0 ? \`\${seats - used} open \${seats - used === 1 ? "seat" : "seats"} for invites.\` : "Every seat is in use. Add one to invite someone."}</p>
        </Panel>
      </div>

      <Panel>
        <div className="flex flex-wrap items-center gap-x-6 gap-y-3 px-4 py-4 sm:px-5">
          <div>
            <div className="text-[12.5px] text-muted-foreground">Next invoice</div>
            <div className="text-[20px] font-semibold tracking-[-0.02em] tabular-nums">{money(next)}</div>
            <div className="text-xs tabular-nums text-muted-foreground">{cycle === "monthly" ? "Dec 1, 2026" : "Dec 1, 2026 · covers 12 months"} · {seats} seats × {money(price)}{cycle === "yearly" ? " × 12" : ""}</div>
          </div>
          <div className="flex min-w-0 items-center gap-2.5 sm:ml-auto">
            <span className="grid h-8 w-11 shrink-0 place-items-center rounded-md border bg-background text-[11px] font-semibold tracking-wide">VISA</span>
            <div className="min-w-0 leading-tight">
              <div className="text-[13px] font-medium tabular-nums">•••• 4242</div>
              <div className="text-xs text-muted-foreground">Expires 08/28</div>
            </div>
            <Button variant="ghost" size="sm" onPress={() => toast("Update card", { description: "A secure card form opens here." })}>Update</Button>
          </div>
        </div>
      </Panel>

      <Panel title="Invoices">
        <ul className="divide-y">
          {INVOICES.map((inv) => (
            <li key={inv.id} className="flex items-center gap-3 px-4 py-2.5 text-[13px] sm:px-5">
              <span className="min-w-0 flex-1 truncate font-medium tabular-nums">{inv.date}<span className="hidden font-normal text-muted-foreground sm:inline"> · {inv.id}</span></span>
              <Badge variant="success" size="sm">{inv.status}</Badge>
              <span className="w-[72px] text-right font-medium tabular-nums">{money(inv.amount)}</span>
              <Button variant="ghost" size="icon-sm" aria-label={\`Download \${inv.id}\`} onPress={() => toast.success(\`Downloaded \${inv.id}.pdf\`, { description: \`\${inv.date} · \${money(inv.amount)}\` })}><Download /></Button>
            </li>
          ))}
        </ul>
      </Panel>
    </div>
  )
}

/* ---------------------------------------------------------------- integrations */

function IntegrationsSection({ connected, setConnected }: { connected: Record<IntegrationId, boolean>; setConnected: React.Dispatch<React.SetStateAction<Record<IntegrationId, boolean>>> }) {
  const [busy, setBusy] = React.useState<IntegrationId | null>(null)
  const [confirming, setConfirming] = React.useState<IntegrationId | null>(null)
  const connect = (i: Integration) => {
    setBusy(i.id)
    window.setTimeout(() => {
      setBusy(null)
      setConnected((c) => ({ ...c, [i.id]: true }))
      toast.success(\`\${i.name} connected\`, { description: i.account })
    }, 900)
  }

  return (
    <div className="space-y-5">
      <SectionHead title="Integrations" desc="The apps Northwind runs on. The assistant can only use what's connected here, and only within its Assistant settings." />
      <div className="grid gap-3 sm:grid-cols-2">
        {INTEGRATIONS.map((i) => {
          const isOn = connected[i.id]
          const I = i.icon
          return (
            <Panel key={i.id} className="flex flex-col p-4">
              <div className="flex items-start gap-3">
                <span className={cn("grid size-10 shrink-0 place-items-center rounded-xl border", isOn ? "bg-background text-foreground" : "bg-muted text-muted-foreground")}><I className="size-[18px]" /></span>
                <div className="min-w-0 flex-1">
                  <div className="flex items-center gap-2">
                    <h3 className="text-[14px] font-semibold">{i.name}</h3>
                    {isOn ? <Badge variant="success" size="sm" dot>Connected</Badge> : <Badge variant="outline" size="sm">Off</Badge>}
                  </div>
                  <p className="mt-0.5 text-[12.5px] leading-snug text-muted-foreground">{i.desc}</p>
                </div>
              </div>
              <div className="mt-4 flex min-h-9 flex-wrap items-center gap-2 border-t pt-3">
                <div className={cn("min-w-0 flex-1 text-xs leading-tight text-muted-foreground", confirming === i.id && "hidden")}>
                  {isOn ? <><div className="truncate font-medium text-foreground/80">{i.account}</div><div>{i.synced || "Synced just now"}</div></> : "Not connected"}
                </div>
                {isOn ? (
                  <InlineConfirm size="sm" className="ml-auto" message={\`Disconnect \${i.name}?\`} confirmLabel="Disconnect" onOpenChange={(o) => setConfirming(o ? i.id : null)} onConfirm={() => {
                    setConnected((c) => ({ ...c, [i.id]: false }))
                    toast(\`\${i.name} disconnected\`, { description: "Nothing was deleted. Reconnect to pick up where it left off.", action: { label: "Undo", onAction: () => setConnected((c) => ({ ...c, [i.id]: true })) } })
                  }}>
                    Disconnect
                  </InlineConfirm>
                ) : (
                  <Button size="sm" isPending={busy === i.id} onPress={() => connect(i)}>{busy === i.id ? "Connecting…" : "Connect"}</Button>
                )}
              </div>
            </Panel>
          )
        })}
      </div>
    </div>
  )
}
`;export{e as default};