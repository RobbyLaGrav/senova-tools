var e=`// SPDX-License-Identifier: MIT
// Copyright (c) 2026 Senova Systems LLC and contributors
"use client"
import * as React from "react"
import { flushSync } from "react-dom"
import { UNSAFE_PortalProvider } from "react-aria"
import {
  BarChart3, Building2, CalendarDays, CheckCircle2, ChevronDown, CornerDownLeft, FileText, Home, Inbox, Kanban as KanbanIcon,
  LayoutGrid, LayoutList, ListTodo, Mail, MapPin, MessageSquare, Paperclip, Phone, Plus, Search, Settings, SlidersHorizontal, Users, X,
} from "@/components/ui/icons"
import { Button } from "@/components/ui/button"
import { Badge } from "@/components/ui/badge"
import { Avatar } from "@/components/ui/avatar"
import { CommandDialog, CommandGroup, CommandItem, useCommandShortcut } from "@/components/ui/command"
import { Toaster, toast } from "@/components/ui/toast"
import { Menu, MenuItem, MenuPopover, MenuTrigger } from "@/components/ui/menu"
import { cn, formatCurrency } from "@/lib/utils"
import type { Meta } from "@/lib/meta"

export const meta = {
  title: "Template: Daylight CRM",
  description: "A calm, photo-led CRM 'Today' screen in the Daylight theme: morning briefing, an assistant suggestion that shows its evidence and the exact changes before you accept, monthly numbers, a board or table pipeline where every account carries a photo of its place, a record panel with activity, ⌘K search and undo.",
  category: "Templates",
  tags: ["template", "crm", "daylight", "assistant", "pipeline", "photography", "app"],
  agent: "Set data-theme=\\"daylight\\" on the root (already done here). Photos load from /photos/daylight/<name>.jpg: copy public/photos/daylight from the Senova UI repo (keep CREDITS.md, the photos are CC BY / CC BY-SA, not MIT) or pass your own via ACCOUNTS[].photo. Replace DEALS, ACCOUNTS and TIMELINE with your data. The assistant card is one concrete proposal: evidence (attachment), the exact field changes, Accept (Enter) / Not now (Esc), then a toast with Undo. Export DaylightCrm with embedded to show it inside a page.",
  height: 900,
} satisfies Meta

/* ---------------------------------------------------------------- data */

const STAGES = ["Talking", "Proposal", "Negotiating", "Won"] as const
type Stage = (typeof STAGES)[number]
type Deal = { id: string; name: string; amount: number; owner: string; age: string; assistant?: boolean }

const DEALS: Record<Stage, Deal[]> = {
  Talking: [
    { id: "cedar", name: "Cedar & Stone", amount: 18400, owner: "Dana Ortiz", age: "2d" },
    { id: "lumen", name: "Lumen Clinics", amount: 9200, owner: "Assistant", age: "5h", assistant: true },
  ],
  Proposal: [
    { id: "brightline", name: "Brightline Property", amount: 52800, owner: "Maya Chen", age: "1d" },
    { id: "harbor", name: "Harbor Labs", amount: 24000, owner: "Dana Ortiz", age: "4d" },
  ],
  Negotiating: [
    { id: "oakridge", name: "Oakridge Apartments", amount: 31500, owner: "Jonah Okafor", age: "6d" },
    { id: "fieldwork", name: "Fieldwork Studio", amount: 12750, owner: "Dana Ortiz", age: "3d" },
  ],
  Won: [{ id: "halcyon", name: "Halcyon Coworking", amount: 52800, owner: "Maya Chen", age: "8h" }],
}

type Account = { photo: string; kind: string; city: string; contact: string; role: string; next: string; due: string; dueTone?: "today" | "late"; source: string; close: string }
const ACCOUNTS: Record<string, Account> = {
  cedar: { photo: "cedar", kind: "Landscape & masonry", city: "Austin, TX", contact: "Priya Raman", role: "Owner", next: "Site walkthrough", due: "Tue 10:00", source: "Referral", close: "Dec 12" },
  lumen: { photo: "lumen", kind: "3 clinics", city: "Round Rock, TX", contact: "Dr. Alan Pierce", role: "Practice manager", next: "Intro call", due: "Mon", source: "Pricing page, found by the assistant", close: "Jan 9" },
  brightline: { photo: "brightline", kind: "Property manager · 14 buildings", city: "Austin, TX", contact: "Sofia Marin", role: "Operations director", next: "Review renewal terms", due: "Today", dueTone: "today", source: "Renewal", close: "Dec 5" },
  harbor: { photo: "harbor", kind: "Biotech lab", city: "Cedar Park, TX", contact: "Ken Ito", role: "Facilities lead", next: "Legal review", due: "Thu", source: "Outbound", close: "Dec 19" },
  oakridge: { photo: "oakridge", kind: "Apartments · 220 units", city: "Austin, TX", contact: "Jamie Lee", role: "Property manager", next: "Countersign & kickoff", due: "Today", dueTone: "today", source: "Referral", close: "Nov 28" },
  fieldwork: { photo: "fieldwork", kind: "Design studio", city: "Austin, TX", contact: "Noor Haddad", role: "Founder", next: "Send net-45 terms", due: "Yesterday", dueTone: "late", source: "Website", close: "Dec 8" },
  halcyon: { photo: "halcyon", kind: "Coworking · 3 floors", city: "Austin, TX", contact: "Marcus Bell", role: "General manager", next: "Kickoff call", due: "Mon", source: "Event", close: "Nov 29" },
}

type Event = { id: string; at: string; who: string; assistant?: boolean; icon: "mail" | "phone" | "note" | "file" | "check"; text: string }
const TIMELINE: Record<string, Event[]> = {
  oakridge: [
    { id: "e1", at: "08:12", who: "Assistant", assistant: true, icon: "file", text: "Found Oakridge_Service_Agreement_signed.pdf in Jamie's reply." },
    { id: "e2", at: "Yesterday", who: "Jonah Okafor", icon: "mail", text: "Sent revised pricing: 220 units, weekly common areas." },
    { id: "e3", at: "Nov 24", who: "Jonah Okafor", icon: "phone", text: "Call with Jamie, 18 min. Wants a start on Dec 2." },
    { id: "e4", at: "Nov 21", who: "Dana Ortiz", icon: "note", text: "Walked the property. Lobby and gym need a deep clean first." },
  ],
}

/* ---------------------------------------------------------------- parts */

/** Photos live in /photos/daylight (see CREDITS.md). Respects a Vite base path when there is one. */
export function daylightPhoto(name: string) {
  const base = (import.meta as { env?: { BASE_URL?: string } }).env?.BASE_URL ?? "/"
  return \`\${base}photos/daylight/\${name}.jpg\`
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
function Who({ name, assistant }: { name: string; assistant?: boolean }) {
  return assistant ? <AssistantMark /> : <Avatar name={name} size="xs" />
}

function Due({ a }: { a: Account }) {
  return (
    <span className={cn("inline-flex items-center gap-1 text-xs tabular-nums", a.dueTone === "late" ? "text-warning" : a.dueTone === "today" ? "text-foreground" : "text-muted-foreground")}>
      {a.dueTone ? <span className={cn("size-1.5 rounded-full", a.dueTone === "late" ? "bg-warning" : "bg-foreground")} /> : null}{a.due}
    </span>
  )
}

/** Animate a state change with the View Transitions API where supported (cards glide to their new column). */
function transition(update: () => void) {
  type VT = { ready: Promise<void>; finished: Promise<void>; updateCallbackDone: Promise<void> }
  const doc = document as Document & { startViewTransition?: (cb: () => void) => VT }
  if (!doc.startViewTransition || matchMedia("(prefers-reduced-motion: reduce)").matches) return update()
  const t = doc.startViewTransition(() => flushSync(update))
  // A transition interrupted by the next one rejects these promises; the state update itself still happened.
  for (const p of [t.ready, t.finished, t.updateCallbackDone]) p.catch(() => {})
}

const EVENT_ICON = { mail: Mail, phone: Phone, note: MessageSquare, file: FileText, check: CheckCircle2 }
const NAV = [[Home, "Today", 0], [Inbox, "Inbox", 3], [KanbanIcon, "Deals", 0], [Building2, "Companies", 0], [Users, "People", 0], [ListTodo, "Tasks", 5], [CalendarDays, "Calendar", 0], [BarChart3, "Reports", 0]] as const

/* ---------------------------------------------------------------- app */

export function DaylightCrm({ embedded = false, className }: { embedded?: boolean; className?: string }) {
  const [deals, setDeals] = React.useState(DEALS)
  const [proposal, setProposal] = React.useState<"open" | "done">("open")
  const [selected, setSelected] = React.useState("oakridge")
  const [view, setView] = React.useState<"board" | "table">("board")
  const [cmd, setCmd] = React.useState(false)
  const [events, setEvents] = React.useState(TIMELINE)
  const [active, setActive] = React.useState("Today")
  const [workspace, setWorkspace] = React.useState("Northwind")
  const scrollRef = React.useRef<HTMLDivElement>(null)
  const portal = React.useRef<HTMLDivElement>(null)
  const before = React.useRef(DEALS)
  useCommandShortcut(() => setCmd((o) => !o))

  const all = STAGES.flatMap((s) => deals[s].map((d) => ({ ...d, stage: s })))
  const open = all.filter((d) => d.stage !== "Won")
  const openTotal = open.reduce((s, d) => s + d.amount, 0)
  const wonTotal = deals.Won.reduce((s, d) => s + d.amount, 0)
  const sel = all.find((d) => d.id === selected) ?? all[0]!

  const accept = () => transition(() => {
    before.current = deals
    setDeals((s) => ({ ...s, Negotiating: s.Negotiating.filter((d) => d.id !== "oakridge"), Won: [s.Negotiating.find((d) => d.id === "oakridge")!, ...s.Won] }))
    setProposal("done")
    setSelected("oakridge")
    setEvents((e) => ({ ...e, oakridge: [{ id: "won", at: "Now", who: "Dana Ortiz", icon: "check", text: "Moved to Won. Welcome pack queued for Jamie Lee." }, ...(e.oakridge ?? [])] }))
    toast.success("Oakridge Apartments moved to Won", {
      action: { label: "Undo", onAction: () => transition(() => { setDeals(before.current); setProposal("open"); setEvents((e) => ({ ...e, oakridge: (e.oakridge ?? []).filter((x) => x.id !== "won") })) }) },
    })
  })

  return (
    // Menus, the ⌘K dialog and toasts render into a node inside the themed root, so they keep the Daylight look.
    <UNSAFE_PortalProvider getContainer={() => portal.current}>
    <div data-theme="daylight" className={cn("relative flex overflow-hidden bg-background text-foreground", embedded ? "h-[860px] rounded-[18px]" : "h-svh", className)}>
      {/* Sidebar */}
      <aside className="hidden w-[232px] shrink-0 flex-col border-r px-3 py-3 md:flex">
        <MenuTrigger>
          <Button variant="ghost" className="-mx-1 h-10 justify-start gap-2 px-2">
            <span className="grid size-7 place-items-center rounded-lg bg-primary text-[13px] font-semibold text-primary-foreground">{workspace[0]}</span>
            <span className="font-semibold">{workspace}</span><ChevronDown className="ml-auto size-3.5 text-muted-foreground" />
          </Button>
          <MenuPopover placement="bottom start">
            <Menu aria-label="Workspaces" onAction={(k) => { const w = String(k); if (w === "new") toast("New workspace", { description: "Name it and invite your team." }); else { setWorkspace(w); toast(\`Switched to \${w}\`) } }}>
              <MenuItem id="Northwind" description="Austin · 12 people">Northwind</MenuItem>
              <MenuItem id="Northwind Houston" description="Houston · 5 people">Northwind Houston</MenuItem>
              <MenuItem id="new" icon={<Plus />}>New workspace</MenuItem>
            </Menu>
          </MenuPopover>
        </MenuTrigger>
        <button type="button" onClick={() => setCmd(true)} className="mt-3 flex h-9 items-center gap-2 rounded-lg border bg-card px-2.5 text-[13px] text-muted-foreground outline-none transition hover:border-input focus-visible:ring-[3px] focus-visible:ring-ring">
          <Search className="size-3.5" /> Search or ask <kbd className="ml-auto rounded border bg-background px-1.5 font-mono text-[10.5px]">⌘K</kbd>
        </button>
        <nav aria-label="Main" className="mt-4 space-y-0.5 text-[13.5px]">
          {NAV.map(([I, t, n]) => (
            <button key={t} type="button" onClick={() => { if (active === t) { scrollRef.current?.scrollTo({ top: 0, behavior: "smooth" }); toast(\`\${t} is up to date\`) } else setActive(t) }} aria-current={active === t ? "page" : undefined}
              className={cn("flex h-8 w-full items-center gap-2.5 rounded-lg px-2.5 font-medium outline-none transition focus-visible:ring-[3px] focus-visible:ring-ring",
                active === t ? "bg-card text-foreground shadow-xs ring-1 ring-border" : "text-muted-foreground hover:bg-accent hover:text-foreground")}>
              <I className="size-4" />{t}{n ? <span className="ml-auto text-xs tabular-nums text-muted-foreground">{n}</span> : null}
            </button>
          ))}
        </nav>
        <div className="mt-6 px-2.5 text-[11.5px] font-medium text-muted-foreground">Saved views</div>
        <div className="mt-1 space-y-0.5 text-[13.5px]">
          {["Renewals this quarter", "Property managers", "Quotes waiting"].map((t) => (
            <button key={t} type="button" onClick={() => toast(\`Opened “\${t}”\`)} className="flex h-8 w-full items-center gap-2.5 rounded-lg px-2.5 text-muted-foreground outline-none hover:bg-accent hover:text-foreground focus-visible:ring-[3px] focus-visible:ring-ring"><span className="size-1.5 rounded-full bg-input" />{t}</button>
          ))}
        </div>
        <div className="mt-auto flex items-center gap-2.5 px-2 py-2">
          <Avatar name="Dana Ortiz" size="sm" />
          <div className="min-w-0 leading-tight"><div className="truncate text-[13px] font-semibold">Dana Ortiz</div><div className="truncate text-xs text-muted-foreground">Head of sales</div></div>
          <Button variant="ghost" size="icon-xs" aria-label="Settings" className="ml-auto" onPress={() => toast("Settings")}><Settings /></Button>
        </div>
      </aside>

      {/* Main */}
      <main className="flex min-w-0 flex-1 flex-col">
        <header className="flex h-14 shrink-0 items-center gap-3 border-b px-4 sm:px-6">
          <h1 className="text-sm font-semibold">{active}</h1>
          <span className="hidden text-[13px] text-muted-foreground sm:inline">Saturday, 29 November</span>
          <div className="ml-auto flex items-center gap-2">
            <Button variant="ghost" size="sm" className="hidden sm:inline-flex" onPress={() => toast("Filter: all owners")}><SlidersHorizontal className="size-3.5" /> All owners</Button>
            <Button size="sm" onPress={() => toast("New deal", { description: "Name it, add a place and a value." })}><Plus className="size-4" /> New deal</Button>
          </div>
        </header>

        <div ref={scrollRef} className="min-h-0 flex-1 overflow-y-auto">
          <div className="mx-auto max-w-[1040px] px-4 pb-16 pt-8 sm:px-6">
            <h2 className="font-display text-[34px] leading-[1.1]">Good morning, Dana.</h2>
            <p className="mt-2 max-w-[640px] text-[15.5px] leading-relaxed text-foreground/70">
              <b className="font-semibold tabular-nums text-foreground">{formatCurrency(openTotal)}</b> is open across {open.length} deals and{" "}
              <b className="font-semibold tabular-nums text-foreground">{formatCurrency(wonTotal)}</b> is won this month.{" "}
              {proposal === "open" ? "Oakridge looks signed, and two follow-ups are due today." : "Two follow-ups are due today."}
            </p>

            {/* The assistant's proposal: one concrete change, its evidence, and exactly what will happen. */}
            {proposal === "open" ? (
                <section aria-label="Suggested change" tabIndex={0} style={{ viewTransitionName: "dl-proposal" }}
                  onKeyDown={(e) => { if (e.key === "Enter") accept(); if (e.key === "Escape") transition(() => setProposal("done")) }}
                  className="mt-6 animate-fade-in overflow-hidden rounded-2xl border bg-card shadow-[0_1px_1px_rgb(0_0_0/0.03),0_12px_32px_-12px_hsl(var(--shadow-color)/0.25)] outline-none focus-visible:ring-[3px] focus-visible:ring-ring">
                  <div className="flex gap-4 p-4 sm:p-5">
                    <Photo name="oakridge" className="hidden size-[72px] shrink-0 rounded-[10px] sm:block" />
                    <div className="min-w-0 flex-1">
                      <div className="flex items-center gap-2 text-xs text-muted-foreground">
                        <AssistantMark size={16} /><span className="font-medium text-info">Assistant</span> · noticed at 08:12
                        <Button variant="ghost" size="icon-xs" aria-label="Dismiss" className="-my-1 ml-auto" onPress={() => transition(() => setProposal("done"))}><X /></Button>
                      </div>
                      <div className="mt-1 text-base font-semibold tracking-[-0.01em]">Oakridge Apartments signed the agreement</div>
                      <p className="mt-1 text-sm leading-relaxed text-foreground/70">Jamie Lee replied with the countersigned service agreement. Move the deal to Won and send the welcome pack?</p>
                      <button type="button" onClick={() => toast("Oakridge_Service_Agreement_signed.pdf", { description: "4 pages · signed by Jamie Lee, 28 Nov" })}
                        className="mt-3 inline-flex h-7 max-w-full items-center gap-1.5 rounded-md border bg-background px-2 text-[12.5px] outline-none hover:border-input focus-visible:ring-[3px] focus-visible:ring-ring">
                        <Paperclip className="size-3.5 shrink-0 text-muted-foreground" /><span className="truncate">Oakridge_Service_Agreement_signed.pdf</span><span className="shrink-0 text-muted-foreground">· 4 pages</span>
                      </button>
                    </div>
                  </div>
                  <div className="flex flex-col gap-3 border-t bg-background/60 px-4 py-3 sm:flex-row sm:items-center sm:px-5">
                    <dl className="flex flex-wrap gap-x-5 gap-y-1 text-[12.5px]">
                      <div className="flex gap-1.5"><dt className="text-muted-foreground">Stage</dt><dd><s className="text-muted-foreground">Negotiating</s> → <b className="font-semibold text-success">Won</b></dd></div>
                      <div className="flex gap-1.5"><dt className="text-muted-foreground">Close date</dt><dd className="font-medium">Today</dd></div>
                      <div className="flex gap-1.5"><dt className="text-muted-foreground">Email</dt><dd className="font-medium">Welcome pack to Jamie</dd></div>
                    </dl>
                    <div className="flex gap-2 sm:ml-auto">
                      <Button variant="ghost" size="sm" onPress={() => transition(() => setProposal("done"))}>Not now</Button>
                      <Button size="sm" onPress={accept}>Move to Won <CornerDownLeft className="size-3.5 opacity-60" /></Button>
                    </div>
                  </div>
                </section>
              ) : null}

            {/* Numbers */}
            <section aria-label="This month" className="mt-6 grid grid-cols-2 rounded-2xl border bg-card lg:grid-cols-4">
              {([
                ["Open pipeline", formatCurrency(openTotal), \`\${open.length} deals\`],
                ["Won this month", formatCurrency(wonTotal), \`\${deals.Won.length} \${deals.Won.length === 1 ? "deal" : "deals"}\`],
                ["Win rate", "34%", "+4 pts vs Oct"],
                ["Avg. sales cycle", "21 days", "9 days faster"],
              ] as const).map(([l, v, sub], i) => (
                <div key={l} className={cn("px-5 py-4", i % 2 === 1 && "border-l", i === 2 && "lg:border-l", i > 1 && "border-t lg:border-t-0")}>
                  <div className="whitespace-nowrap text-[12.5px] text-muted-foreground">{l}</div>
                  <div className="mt-1 text-[22px] font-semibold tracking-[-0.02em] tabular-nums">{v}</div>
                  <div className="text-xs tabular-nums text-muted-foreground">{sub}</div>
                </div>
              ))}
            </section>

            {/* Pipeline */}
            <div className="mt-9 flex items-center gap-3">
              <h3 className="text-[15px] font-semibold">Pipeline</h3>
              <div role="tablist" aria-label="View" className="ml-auto inline-flex rounded-lg border bg-card p-0.5">
                {([["board", LayoutGrid, "Board"], ["table", LayoutList, "Table"]] as const).map(([k, I, t]) => (
                  <button key={k} type="button" role="tab" aria-selected={view === k} onClick={() => setView(k)}
                    className={cn("inline-flex h-7 items-center gap-1.5 rounded-md px-2.5 text-[12.5px] font-medium outline-none focus-visible:ring-[3px] focus-visible:ring-ring", view === k ? "bg-muted text-foreground" : "text-muted-foreground hover:text-foreground")}><I className="size-3.5" />{t}</button>
                ))}
              </div>
            </div>

              {view === "board" ? (
                <div className="mt-3 grid gap-3 sm:grid-cols-2 xl:grid-cols-4">
                  {STAGES.map((stage) => {
                    const list = deals[stage]
                    return (
                      <section key={stage} aria-label={stage} className="min-w-0 rounded-2xl bg-muted/70 p-2">
                        <div className="flex items-baseline gap-2 px-2 pb-2 pt-1">
                          <span className={cn("text-[13px] font-semibold", stage === "Won" && "text-success")}>{stage}</span>
                          <span className="text-xs tabular-nums text-muted-foreground">{list.length}</span>
                          <span className="ml-auto text-[12.5px] font-medium tabular-nums text-foreground/70">{formatCurrency(list.reduce((s, d) => s + d.amount, 0))}</span>
                        </div>
                        <div className="space-y-2">
                          {list.map((d) => {
                            const a = ACCOUNTS[d.id]!
                            const flagged = proposal === "open" && d.id === "oakridge"
                            return (
                              <button key={d.id} type="button" style={{ viewTransitionName: \`dl-\${d.id}\` }}
                                aria-pressed={selected === d.id} onClick={() => setSelected(d.id)}
                                className={cn("block w-full overflow-hidden rounded-xl border bg-card text-left outline-none transition-[border-color,box-shadow] hover:border-input hover:shadow-md focus-visible:ring-[3px] focus-visible:ring-ring", selected === d.id && "border-foreground ring-1 ring-foreground")}>
                                <Photo name={a.photo} className="block h-[76px] w-full" />
                                <div className="p-3 pt-2.5">
                                  <div className="text-[13.5px] font-semibold leading-snug">{d.name}</div>
                                  <div className="truncate text-xs text-muted-foreground">{a.kind}</div>
                                  <div className="mt-2 text-[17px] font-semibold tracking-[-0.015em] tabular-nums">{formatCurrency(d.amount)}</div>
                                  <div className="mt-2 flex items-center gap-2 border-t pt-2">
                                    <Who name={d.owner} assistant={d.assistant} />
                                    <span className="min-w-0 flex-1 truncate text-xs text-foreground/70">{flagged ? <span className="font-medium text-info">Signed, ready to close</span> : a.next}</span>
                                  </div>
                                  {flagged ? null : <div className="mt-1 pl-[30px]"><Due a={a} /></div>}
                                </div>
                              </button>
                            )
                          })}
                        </div>
                      </section>
                    )
                  })}
                </div>
              ) : (
                <div className="mt-3 overflow-x-auto rounded-2xl border bg-card">
                  <table className="w-full min-w-[720px] text-left text-[13px]">
                    <thead className="text-xs text-muted-foreground"><tr className="border-b">{["Company", "Stage", "Value", "Owner", "Next step", "Due"].map((h) => <th key={h} scope="col" className="px-4 py-2.5 font-medium">{h}</th>)}</tr></thead>
                    <tbody>
                      {all.map((d) => { const a = ACCOUNTS[d.id]!; return (
                        <tr key={d.id} onClick={() => setSelected(d.id)} className={cn("cursor-default border-b last:border-0 hover:bg-accent", selected === d.id && "bg-accent")}>
                          <td className="px-4 py-2.5"><button type="button" onClick={() => setSelected(d.id)} className="flex items-center gap-2.5 rounded outline-none focus-visible:ring-[3px] focus-visible:ring-ring"><Photo name={a.photo} className="size-7 rounded-md" /><span className="font-semibold">{d.name}</span></button></td>
                          <td className={cn("px-4 py-2.5", d.stage === "Won" && "text-success")}>{d.stage}</td>
                          <td className="px-4 py-2.5 font-medium tabular-nums">{formatCurrency(d.amount)}</td>
                          <td className="px-4 py-2.5"><span className="flex items-center gap-2"><Who name={d.owner} assistant={d.assistant} />{d.owner}</span></td>
                          <td className="px-4 py-2.5 text-foreground/70">{a.next}</td>
                          <td className="px-4 py-2.5"><Due a={a} /></td>
                        </tr>) })}
                    </tbody>
                  </table>
                </div>
              )}
          </div>
        </div>
      </main>

      {/* Record panel */}
      <aside aria-label="Selected deal" className="hidden w-[372px] shrink-0 overflow-y-auto border-l bg-card xl:block">
          <div key={sel.id} className="animate-fade-in">
            <Record deal={sel} stage={sel.stage} events={events[sel.id] ?? [
              { id: "x1", at: \`\${sel.age} ago\`, who: sel.owner, assistant: sel.assistant, icon: "note", text: "Deal created." },
              { id: "x2", at: "Earlier", who: sel.owner, assistant: sel.assistant, icon: "mail", text: \`First email to \${ACCOUNTS[sel.id]!.contact}.\` },
            ]} />
          </div>
      </aside>

      <CommandDialog isOpen={cmd} onOpenChange={setCmd} placeholder="Search deals or type a command" onAction={(k) => {
        const key = String(k)
        if (key === "accept") accept()
        else if (key.startsWith("deal:")) setSelected(key.slice(5))
        else if (key === "new") toast("New deal")
      }}>
        {proposal === "open" ? <CommandGroup title="Suggested"><CommandItem id="accept" icon={<AssistantMark />}>Move Oakridge Apartments to Won</CommandItem></CommandGroup> : null}
        <CommandGroup title="Deals">
          {all.map((d) => <CommandItem key={d.id} id={\`deal:\${d.id}\`} icon={<Photo name={ACCOUNTS[d.id]!.photo} className="size-[18px] rounded" />} description={\`\${d.stage} · \${formatCurrency(d.amount)}\`}>{d.name}</CommandItem>)}
        </CommandGroup>
        <CommandGroup title="Actions"><CommandItem id="new" icon={<Plus />}>New deal</CommandItem></CommandGroup>
      </CommandDialog>
      <Toaster />
      <div ref={portal} />
    </div>
    </UNSAFE_PortalProvider>
  )
}

function Record({ deal, stage, events }: { deal: Deal; stage: Stage; events: Event[] }) {
  const a = ACCOUNTS[deal.id]!
  return (
    <div>
      <div className="relative h-[188px]">
        <Photo name={a.photo} alt={deal.name} className="absolute inset-0 size-full" />
        <div className="absolute inset-0 bg-gradient-to-t from-black/60 via-black/10 to-transparent" />
        <div className="absolute inset-x-5 bottom-4 text-white">
          <div className="text-xs opacity-85">{a.kind}</div>
          <div className="font-display text-2xl leading-tight">{deal.name}</div>
        </div>
      </div>
      <div className="flex items-center gap-2 border-b px-5 py-3">
        <Badge variant={stage === "Won" ? "success" : "secondary"}>{stage}</Badge>
        <span className="text-[15px] font-semibold tabular-nums">{formatCurrency(deal.amount)}</span>
        <div className="ml-auto flex gap-1">
          <Button variant="outline" size="icon-sm" aria-label={\`Email \${a.contact}\`} onPress={() => toast(\`Email to \${a.contact}\`)}><Mail /></Button>
          <Button variant="outline" size="icon-sm" aria-label={\`Call \${a.contact}\`} onPress={() => toast(\`Calling \${a.contact}…\`)}><Phone /></Button>
        </div>
      </div>
      <dl className="grid grid-cols-[104px_1fr] gap-y-2.5 px-5 py-4 text-[13px]">
        <dt className="text-muted-foreground">Contact</dt><dd className="font-medium">{a.contact} <span className="font-normal text-muted-foreground">· {a.role}</span></dd>
        <dt className="text-muted-foreground">Location</dt><dd className="flex items-center gap-1"><MapPin className="size-3.5 text-muted-foreground" />{a.city}</dd>
        <dt className="text-muted-foreground">Owner</dt><dd className="flex items-center gap-2"><Who name={deal.owner} assistant={deal.assistant} />{deal.owner}</dd>
        <dt className="text-muted-foreground">Close date</dt><dd className="tabular-nums">{stage === "Won" && deal.id === "oakridge" ? "Today" : a.close}</dd>
        <dt className="text-muted-foreground">Source</dt><dd>{a.source}</dd>
        <dt className="text-muted-foreground">Next step</dt><dd className="flex flex-wrap items-center gap-x-2">{a.next} <Due a={a} /></dd>
      </dl>
      <div className="border-t px-5 py-4">
        <div className="flex items-center justify-between"><h4 className="text-[13px] font-semibold">Activity</h4><Button variant="ghost" size="xs" onPress={() => toast("Log a call, email or note")}><Plus /> Log</Button></div>
        <ol className="relative mt-3 space-y-4 before:absolute before:bottom-2 before:left-[11px] before:top-2 before:w-px before:bg-border">
          {events.map((e) => {
            const I = EVENT_ICON[e.icon]
            return (
              <li key={e.id} className="relative flex gap-3">
                <span className={cn("relative z-[1] grid size-[23px] shrink-0 place-items-center rounded-full border", e.assistant ? "border-transparent bg-info/10 text-info" : "bg-card text-muted-foreground")}><I className="size-3" /></span>
                <div className="min-w-0 pt-0.5">
                  <div className="text-xs text-muted-foreground"><span className={cn("font-medium", e.assistant ? "text-info" : "text-foreground/75")}>{e.who}</span> · <span className="tabular-nums">{e.at}</span></div>
                  <p className="mt-0.5 text-[13px] leading-relaxed">{e.text}</p>
                </div>
              </li>
            )
          })}
        </ol>
      </div>
    </div>
  )
}

export default function TemplateDaylightCrm() {
  return <DaylightCrm />
}
`;export{e as default};