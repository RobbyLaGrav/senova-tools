var e=`// SPDX-License-Identifier: MIT
// Copyright (c) 2026 Senova Systems LLC and contributors
"use client"
import * as React from "react"
import { flushSync } from "react-dom"
import {
  Bell, CheckCircle2, CornerDownLeft, Download, Eye, FileText, Mail, MessageSquare, Plus, Receipt, X,
} from "@/components/ui/icons"
import { Button } from "@/components/ui/button"
import { Badge } from "@/components/ui/badge"
import { Avatar } from "@/components/ui/avatar"
import { SearchField } from "@/components/ui/search-field"
import { Tabs, TabList, Tab } from "@/components/ui/tabs"
import { SheetContent } from "@/components/ui/sheet"
import { Toaster, toast } from "@/components/ui/toast"
import { daylightPhoto } from "@/components/blocks/template-daylight-crm"
import { cn, formatCurrency } from "@/lib/utils"
import type { Meta } from "@/lib/meta"

export const meta = {
  title: "CRM: Daylight invoices",
  description: "Money in, in the Daylight theme: a serif sentence that says what is outstanding and overdue, four summary numbers, a photo-led invoice table with working filters and search, an invoice panel with computed line items and a payment timeline, and an assistant suggestion (switch a late client to the terms she asked for) with evidence, a drafted note and undo.",
  category: "CRM",
  tags: ["crm", "invoices", "billing", "accounts receivable", "payments", "assistant", "photography", "daylight"],
  agent: "Use as the Invoices screen of a CRM or service business. data-theme=\\"daylight\\" is set on the root; photos load from /photos/daylight/<name>.jpg (copy public/photos/daylight and keep CREDITS.md). Replace ACCOUNTS and INVOICES with your data: due dates, statuses, totals, the header sentence and the summary numbers are all derived from issued date, terms, line items and paidOn, so set TODAY to the real date. The assistant card is one concrete proposal (evidence quote, exact changes, drafted note) with Accept (Enter) / Not now (Esc) and a toast with Undo; wire Send reminder, Mark paid and Download PDF to your billing API.",
  height: 920,
} satisfies Meta

/* ---------------------------------------------------------------- data */

const TODAY = "2026-11-29"
const TAX_RATE = 0.0825

type AccountKey = "brightline" | "oakridge" | "harbor" | "lumen" | "fieldwork" | "cedar" | "halcyon"
type Account = { name: string; photo: string; kind: string; contact: string; email: string; owner: string }
const ACCOUNTS: Record<AccountKey, Account> = {
  brightline: { name: "Brightline Property", photo: "brightline", kind: "Property manager · 14 buildings", contact: "Sofia Marin", email: "sofia@brightlineprop.com", owner: "Maya Chen" },
  oakridge: { name: "Oakridge Apartments", photo: "oakridge", kind: "Apartments · 220 units", contact: "Jamie Lee", email: "jamie@oakridgeatx.com", owner: "Jonah Okafor" },
  harbor: { name: "Harbor Labs", photo: "harbor", kind: "Biotech lab", contact: "Ken Ito", email: "ken.ito@harborlabs.bio", owner: "Dana Ortiz" },
  lumen: { name: "Lumen Clinics", photo: "lumen", kind: "3 clinics", contact: "Dr. Alan Pierce", email: "apierce@lumenclinics.com", owner: "Dana Ortiz" },
  fieldwork: { name: "Fieldwork Studio", photo: "fieldwork", kind: "Design studio", contact: "Noor Haddad", email: "noor@fieldwork.studio", owner: "Dana Ortiz" },
  cedar: { name: "Cedar & Stone", photo: "cedar", kind: "Landscape & masonry", contact: "Priya Raman", email: "priya@cedarandstone.co", owner: "Dana Ortiz" },
  halcyon: { name: "Halcyon Coworking", photo: "halcyon", kind: "Coworking · 3 floors", contact: "Marcus Bell", email: "marcus@halcyon.work", owner: "Maya Chen" },
}

/** [description, quantity, unit price] */
type Line = [string, number, number]
type Invoice = {
  id: string
  account: AccountKey
  issued: string
  terms: number
  items: Line[]
  viewed?: string
  reminders?: string[]
  paidOn?: string
  method?: string
}

const INVOICES: Invoice[] = [
  { id: "INV-2044", account: "lumen", issued: "2026-11-25", terms: 15, viewed: "2026-11-26", items: [["Clinic disinfection, trial week · 3 clinics", 3, 560], ["Exam-room supplies kit", 3, 75]] },
  { id: "INV-2043", account: "oakridge", issued: "2026-11-21", terms: 30, viewed: "2026-11-22", items: [["Common-area cleaning, weekly · November", 4, 1650], ["Lobby and gym deep clean", 1, 1850], ["Move-out unit turns", 6, 145]] },
  { id: "INV-2041", account: "brightline", issued: "2026-11-14", terms: 30, viewed: "2026-11-14", items: [["Nightly janitorial · 14 buildings · November", 1, 11200], ["Exterior window cleaning · 6 buildings", 6, 380], ["Carpet extraction, common areas", 1, 1020]] },
  { id: "INV-2040", account: "halcyon", issued: "2026-11-10", terms: 30, viewed: "2026-11-11", paidOn: "2026-11-24", method: "ACH", items: [["Coworking cleaning · 3 floors · November", 1, 7400], ["Kitchen deep clean", 3, 230], ["Event reset, Nov 14", 1, 310]] },
  { id: "INV-2039", account: "harbor", issued: "2026-11-07", terms: 30, viewed: "2026-11-09", items: [["Lab-grade cleaning, 5 nights a week · November", 1, 4900], ["Biohazard waste pickup", 4, 95], ["Restroom supplies", 1, 140]] },
  { id: "INV-2038", account: "cedar", issued: "2026-10-24", terms: 30, viewed: "2026-10-27", reminders: ["2026-11-24"], items: [["Office and showroom cleaning · October", 1, 1480], ["Pressure wash, yard and walkways", 1, 420]] },
  { id: "INV-2036", account: "fieldwork", issued: "2026-10-18", terms: 30, viewed: "2026-10-20", reminders: ["2026-11-18"], items: [["Studio cleaning, twice weekly · October", 9, 310], ["Post-shoot reset, Studio B", 3, 240], ["Concrete floor refinish", 1, 420]] },
  { id: "INV-2035", account: "oakridge", issued: "2026-10-17", terms: 30, viewed: "2026-10-18", paidOn: "2026-11-12", method: "ACH", items: [["Common-area cleaning, weekly · October", 5, 1650], ["Pool deck wash", 1, 480]] },
  { id: "INV-2034", account: "harbor", issued: "2026-10-15", terms: 30, viewed: "2026-10-16", paidOn: "2026-11-13", method: "Card", items: [["Lab-grade cleaning, 5 nights a week · October", 1, 4900], ["Biohazard waste pickup", 4, 95]] },
  { id: "INV-2033", account: "brightline", issued: "2026-10-14", terms: 30, viewed: "2026-10-14", paidOn: "2026-11-06", method: "ACH", items: [["Nightly janitorial · 14 buildings · October", 1, 11200], ["Exterior window cleaning · 4 buildings", 4, 380]] },
  { id: "INV-2032", account: "halcyon", issued: "2026-10-10", terms: 30, viewed: "2026-10-10", paidOn: "2026-10-27", method: "ACH", items: [["Coworking cleaning · 3 floors · October", 1, 7400], ["Kitchen deep clean", 2, 230]] },
  { id: "INV-2031", account: "cedar", issued: "2026-09-24", terms: 30, viewed: "2026-09-28", paidOn: "2026-10-30", method: "Check", items: [["Office and showroom cleaning · September", 1, 1480]] },
]

/** What the assistant noticed: the client's own words, from the inbox. */
const EVIDENCE = {
  from: "Noor Haddad",
  date: "Nov 21",
  subject: "Re: October invoice",
  quote: "Could we move to net-45 going forward? Our clients pay us on 45-day terms, so lining the two up would make cash flow a lot easier on our side. Same scope, same schedule.",
}
const PROPOSED_TERMS = 45

/* ---------------------------------------------------------------- helpers */

const DAY = 86_400_000
const ms = (s: string) => Date.UTC(+s.slice(0, 4), +s.slice(5, 7) - 1, +s.slice(8, 10))
const addDays = (s: string, n: number) => new Date(ms(s) + n * DAY).toISOString().slice(0, 10)
const daysBetween = (a: string, b: string) => Math.round((ms(b) - ms(a)) / DAY)
const dateFmt = new Intl.DateTimeFormat("en-US", { month: "short", day: "numeric", timeZone: "UTC" })
const fmt = (s: string) => dateFmt.format(ms(s))
const longFmt = (s: string) => new Intl.DateTimeFormat("en-US", { month: "long", day: "numeric", timeZone: "UTC" }).format(ms(s))
const money = (n: number) => new Intl.NumberFormat("en-US", { style: "currency", currency: "USD", minimumFractionDigits: 2, maximumFractionDigits: 2 }).format(n)
const round2 = (n: number) => Math.round(n * 100) / 100

type Status = "Paid" | "Due" | "Overdue"
const dueOf = (inv: Invoice) => addDays(inv.issued, inv.terms)
const statusOf = (inv: Invoice): Status => (inv.paidOn ? "Paid" : ms(dueOf(inv)) < ms(TODAY) ? "Overdue" : "Due")
function totalsOf(inv: Invoice) {
  const subtotal = inv.items.reduce((s, [, q, r]) => s + q * r, 0)
  const tax = round2(subtotal * TAX_RATE)
  return { subtotal, tax, total: round2(subtotal + tax) }
}

type EventKind = "sent" | "viewed" | "reminder" | "paid" | "note" | "terms" | "file"
type TimelineEvent = { id: string; on: string; who: string; assistant?: boolean; kind: EventKind; text: string }
const EVENT_ICON = { sent: Mail, viewed: Eye, reminder: Bell, paid: CheckCircle2, note: MessageSquare, terms: FileText, file: Download }

function baseTimeline(inv: Invoice): TimelineEvent[] {
  const a = ACCOUNTS[inv.account]
  const t = totalsOf(inv)
  const list: TimelineEvent[] = [{ id: "sent", on: inv.issued, who: a.owner, kind: "sent", text: \`Sent to \${a.contact} at \${a.email}.\` }]
  if (inv.viewed) list.push({ id: "viewed", on: inv.viewed, who: a.contact, kind: "viewed", text: "Opened the invoice." })
  for (const r of inv.reminders ?? []) list.push({ id: \`r-\${r}\`, on: r, who: "Assistant", assistant: true, kind: "reminder", text: "Automatic reminder sent." })
  if (inv.paidOn) list.push({ id: "paid", on: inv.paidOn, who: a.contact, kind: "paid", text: \`Paid \${money(t.total)} by \${inv.method ?? "ACH"}, \${daysBetween(inv.issued, inv.paidOn)} days after issue.\` })
  return list
}

/** Animate a state change with the View Transitions API where supported. */
function transition(update: () => void) {
  type VT = { ready: Promise<void>; finished: Promise<void>; updateCallbackDone: Promise<void> }
  const doc = document as Document & { startViewTransition?: (cb: () => void) => VT }
  if (!doc.startViewTransition || matchMedia("(prefers-reduced-motion: reduce)").matches) return update()
  const t = doc.startViewTransition(() => flushSync(update))
  for (const p of [t.ready, t.finished, t.updateCallbackDone]) p.catch(() => {})
}

/* ---------------------------------------------------------------- parts */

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

function StatusBadge({ status }: { status: Status }) {
  return <Badge dot variant={status === "Paid" ? "success" : status === "Overdue" ? "warning" : "secondary"} className={cn(status === "Due" && "text-muted-foreground", status === "Overdue" && "text-warning dark:text-warning")}>{status}</Badge>
}

function DueCell({ inv }: { inv: Invoice }) {
  const status = statusOf(inv)
  const due = dueOf(inv)
  if (status === "Overdue") return <span className="tabular-nums text-warning">{fmt(due)} <span className="text-xs">· {daysBetween(due, TODAY)}d late</span></span>
  if (status === "Paid") return <span className="tabular-nums text-muted-foreground">{fmt(due)}</span>
  const left = daysBetween(TODAY, due)
  return <span className="tabular-nums">{fmt(due)} <span className="text-xs text-muted-foreground">· in {left}d</span></span>
}

/* ---------------------------------------------------------------- block */

type Filter = "all" | "outstanding" | "overdue" | "paid"

export default function CrmDaylightInvoices() {
  const [invoices, setInvoices] = React.useState(INVOICES)
  const [extra, setExtra] = React.useState<Record<string, TimelineEvent[]>>({})
  const [proposal, setProposal] = React.useState<"open" | "done">("open")
  const [filter, setFilter] = React.useState<Filter>("all")
  const [query, setQuery] = React.useState("")
  const [selected, setSelected] = React.useState("INV-2036")
  const [sheetOpen, setSheetOpen] = React.useState(false)
  const [wide, setWide] = React.useState(false)

  React.useEffect(() => {
    const mq = matchMedia("(min-width: 1280px)")
    const on = () => setWide(mq.matches)
    on()
    mq.addEventListener("change", on)
    return () => mq.removeEventListener("change", on)
  }, [])

  /* Derived numbers: everything on screen comes from the invoices. */
  const rows = invoices.map((inv) => ({ inv, status: statusOf(inv), ...totalsOf(inv) }))
  const open = rows.filter((r) => r.status !== "Paid")
  const late = rows.filter((r) => r.status === "Overdue")
  const paidMonth = rows.filter((r) => r.inv.paidOn?.startsWith(TODAY.slice(0, 7)))
  const paidAll = rows.filter((r) => r.inv.paidOn)
  const sum = (list: typeof rows) => list.reduce((s, r) => s + r.total, 0)
  const outstanding = sum(open)
  const overdue = sum(late)
  const avgDays = paidAll.length ? Math.round(paidAll.reduce((s, r) => s + daysBetween(r.inv.issued, r.inv.paidOn!), 0) / paidAll.length) : 0
  const oldest = [...late].sort((a, b) => ms(dueOf(a.inv)) - ms(dueOf(b.inv)))[0]
  const dueThisWeek = open.filter((r) => r.status === "Due" && daysBetween(TODAY, dueOf(r.inv)) <= 7)
  const whole = (n: number) => formatCurrency(Math.round(n))

  const counts: Record<Filter, number> = { all: rows.length, outstanding: open.length, overdue: late.length, paid: paidAll.length }
  const q = query.trim().toLowerCase()
  const visible = rows.filter((r) => {
    if (filter === "outstanding" && r.status === "Paid") return false
    if (filter === "overdue" && r.status !== "Overdue") return false
    if (filter === "paid" && r.status !== "Paid") return false
    if (!q) return true
    const a = ACCOUNTS[r.inv.account]
    return [r.inv.id, a.name, a.contact, money(r.total), String(Math.round(r.total))].some((s) => s.toLowerCase().includes(q))
  })

  const sel = rows.find((r) => r.inv.id === selected) ?? rows[0]!
  const fieldwork = invoices.find((i) => i.id === "INV-2036")!
  const showProposal = proposal === "open" && statusOf(fieldwork) === "Overdue"
  const fwLate = daysBetween(dueOf(fieldwork), TODAY)
  const fwNewDue = addDays(fieldwork.issued, PROPOSED_TERMS)

  const openInvoice = (id: string) => { setSelected(id); setSheetOpen(true) }
  const addEvent = (id: string, e: TimelineEvent) => setExtra((x) => ({ ...x, [id]: [...(x[id] ?? []), e] }))
  const snapshot = () => ({ invoices, extra })
  const restore = (s: { invoices: Invoice[]; extra: Record<string, TimelineEvent[]> }) => transition(() => { setInvoices(s.invoices); setExtra(s.extra) })

  const accept = () => {
    const before = snapshot()
    transition(() => {
      setInvoices((list) => list.map((i) => (i.id === fieldwork.id ? { ...i, terms: PROPOSED_TERMS } : i)))
      setExtra((x) => ({ ...x, [fieldwork.id]: [...(x[fieldwork.id] ?? []),
        { id: "terms", on: TODAY, who: "Dana Ortiz", kind: "terms", text: \`Terms changed to net-\${PROPOSED_TERMS}. Due date moved to \${fmt(fwNewDue)}.\` },
        { id: "note", on: TODAY, who: "Assistant", assistant: true, kind: "note", text: "Friendly note sent to Noor Haddad, approved by Dana." },
      ] }))
      setProposal("done")
      setSelected(fieldwork.id)
    })
    toast.success("Fieldwork Studio moved to net-45", {
      description: \`Due \${fmt(fwNewDue)} · note sent to Noor Haddad\`,
      action: { label: "Undo", onAction: () => { restore(before); setProposal("open") } },
    })
  }
  const dismiss = () => transition(() => setProposal("done"))

  const remind = (inv: Invoice) => {
    const a = ACCOUNTS[inv.account]
    addEvent(inv.id, { id: \`rem-\${Date.now()}\`, on: TODAY, who: "Dana Ortiz", kind: "reminder", text: \`Reminder sent to \${a.contact}.\` })
    toast.success(\`Reminder sent to \${a.contact}\`, { description: \`\${inv.id} · \${a.email}\` })
  }
  const markPaid = (inv: Invoice) => {
    const before = snapshot()
    const a = ACCOUNTS[inv.account]
    transition(() => {
      setInvoices((list) => list.map((i) => (i.id === inv.id ? { ...i, paidOn: TODAY, method: "Bank transfer" } : i)))
      addEvent(inv.id, { id: "manual-paid", on: TODAY, who: "Dana Ortiz", kind: "paid", text: \`Marked paid: \${money(totalsOf(inv).total)} received by bank transfer.\` })
    })
    toast.success(\`\${inv.id} marked paid\`, { description: \`\${a.name} · \${money(totalsOf(inv).total)}\`, action: { label: "Undo", onAction: () => restore(before) } })
  }

  const detail = (onClose?: () => void) => (
    <InvoiceDetail key={sel.inv.id} inv={sel.inv} events={[...baseTimeline(sel.inv), ...(extra[sel.inv.id] ?? [])]} onClose={onClose}
      onRemind={() => remind(sel.inv)} onMarkPaid={() => markPaid(sel.inv)} />
  )

  return (
    <div data-theme="daylight" className="relative flex h-svh overflow-hidden bg-background text-foreground">
      <main className="flex min-w-0 flex-1 flex-col">
        <header className="flex h-14 shrink-0 items-center gap-3 border-b px-4 sm:px-6">
          <span className="grid size-7 place-items-center rounded-lg bg-primary text-[13px] font-semibold text-primary-foreground">N</span>
          <h1 className="text-sm font-semibold">Invoices</h1>
          <span className="hidden text-[13px] text-muted-foreground sm:inline">Northwind · November 2026</span>
          <div className="ml-auto flex items-center gap-2">
            <Button variant="ghost" size="sm" className="hidden sm:inline-flex" onPress={() => toast.success(\`Exported \${visible.length} invoices\`, { description: "northwind-invoices-nov-2026.csv" })}><Download className="size-3.5" /> Export</Button>
            <Button size="sm" onPress={() => toast("New invoice", { description: "Pick an account, add line items, choose terms." })}><Plus className="size-4" /> New invoice</Button>
          </div>
        </header>

        <div className="min-h-0 flex-1 overflow-y-auto">
          <div className="mx-auto max-w-[1040px] px-4 pb-16 pt-8 sm:px-6">
            <h2 className="max-w-[720px] font-display text-[28px] leading-[1.15] sm:text-[34px]" style={{ viewTransitionName: "inv-headline" }}>
              <span className="tabular-nums">{whole(outstanding)}</span> is outstanding;{" "}
              {overdue > 0 ? <><span className="tabular-nums">{whole(overdue)}</span> of it is overdue.</> : "none of it is overdue."}
            </h2>
            <p className="mt-2 max-w-[640px] text-[15px] leading-relaxed text-foreground/70">
              {oldest ? <>{ACCOUNTS[oldest.inv.account].name} is the oldest, <b className="font-semibold text-foreground">{daysBetween(dueOf(oldest.inv), TODAY)} days late</b>. </> : "Nothing is late. "}
              {dueThisWeek.length ? <>{dueThisWeek.length} {dueThisWeek.length === 1 ? "invoice comes" : "invoices come"} due in the next 7 days.</> : "Nothing else comes due this week."}
            </p>

            {/* Summary */}
            <section aria-label="Summary" className="mt-6 grid grid-cols-2 rounded-2xl border bg-card lg:grid-cols-4">
              {([
                ["Outstanding", whole(outstanding), \`\${open.length} invoices\`, false],
                ["Overdue", whole(overdue), late.length ? \`\${late.length} \${late.length === 1 ? "invoice" : "invoices"}\` : "All on time", overdue > 0],
                ["Paid this month", whole(sum(paidMonth)), \`\${paidMonth.length} invoices\`, false],
                ["Average days to pay", \`\${avgDays} days\`, \`Across \${paidAll.length} paid\`, false],
              ] as const).map(([l, v, sub, warn], i) => (
                <div key={l} className={cn("min-w-0 px-4 py-4 sm:px-5", i % 2 === 1 && "border-l", i === 2 && "lg:border-l", i > 1 && "border-t lg:border-t-0")}>
                  <div className="truncate text-[12.5px] text-muted-foreground">{l}</div>
                  <div className={cn("mt-1 text-[20px] font-semibold tracking-[-0.02em] tabular-nums sm:text-[22px]", warn && "text-warning")}>{v}</div>
                  <div className="text-xs tabular-nums text-muted-foreground">{sub}</div>
                </div>
              ))}
            </section>

            {/* The assistant's suggestion: one concrete change, its evidence, and exactly what will happen. */}
            {showProposal ? (
              <section aria-label="Suggested change" tabIndex={0} style={{ viewTransitionName: "inv-proposal" }}
                onKeyDown={(e) => { if (e.target !== e.currentTarget) return; if (e.key === "Enter") accept(); if (e.key === "Escape") dismiss() }}
                className="mt-6 animate-fade-in overflow-hidden rounded-2xl border bg-card shadow-[0_1px_1px_rgb(0_0_0/0.03),0_12px_32px_-12px_hsl(var(--shadow-color)/0.25)] outline-none focus-visible:ring-[3px] focus-visible:ring-ring">
                <div className="flex gap-4 p-4 sm:p-5">
                  <Photo name="fieldwork" className="hidden size-[72px] shrink-0 rounded-[10px] sm:block" />
                  <div className="min-w-0 flex-1">
                    <div className="flex items-center gap-2 text-xs text-muted-foreground">
                      <AssistantMark size={16} /><span className="font-medium text-info">Assistant</span> · noticed this morning
                      <Button variant="ghost" size="icon-xs" aria-label="Dismiss" className="-my-1 ml-auto" onPress={dismiss}><X /></Button>
                    </div>
                    <div className="mt-1 text-base font-semibold tracking-[-0.01em]">Fieldwork Studio is {fwLate} days overdue, and Noor asked for net-45</div>
                    <p className="mt-1 text-sm leading-relaxed text-foreground/70">
                      A second reminder would cross her email. Switch Fieldwork to net-45 as she asked, which moves {fieldwork.id} to {fmt(fwNewDue)}, and send a friendly note instead.
                    </p>

                    <div className="mt-3 grid gap-3 lg:grid-cols-2">
                      <figure className="min-w-0 rounded-xl border bg-background px-3.5 py-3">
                        <figcaption className="flex min-w-0 items-center gap-2 text-xs text-muted-foreground">
                          <Avatar name={EVIDENCE.from} size="xs" />
                          <span className="font-medium text-foreground/80">{EVIDENCE.from}</span>
                          <span className="truncate">· {EVIDENCE.date} · {EVIDENCE.subject}</span>
                        </figcaption>
                        <blockquote className="mt-2 border-l-2 border-input pl-3 text-[13px] leading-relaxed text-foreground/80">“{EVIDENCE.quote}”</blockquote>
                      </figure>
                      <div className="min-w-0 rounded-xl border border-info/25 bg-info/[0.04] px-3.5 py-3">
                        <div className="flex items-center gap-2 text-xs text-muted-foreground"><Mail className="size-3.5 text-info" /><span className="font-medium text-info">Draft note</span> · to Noor Haddad</div>
                        <p className="mt-2 text-[13px] leading-relaxed text-foreground/85">
                          Hi Noor, net-45 works for us. I've moved {fieldwork.id} to the new terms, so it's now due {longFmt(fwNewDue)}, and every invoice from here on will be net-45. Nothing to do on your side. Thanks for the heads-up. Dana
                        </p>
                      </div>
                    </div>
                  </div>
                </div>
                <div className="flex flex-col gap-3 border-t bg-background/60 px-4 py-3 sm:px-5 md:flex-row md:items-center">
                  <dl className="flex flex-wrap gap-x-5 gap-y-1 text-[12.5px]">
                    <div className="flex gap-1.5"><dt className="text-muted-foreground">Terms</dt><dd><s className="text-muted-foreground">Net 30</s> → <b className="font-semibold">Net 45</b></dd></div>
                    <div className="flex gap-1.5"><dt className="text-muted-foreground">Due</dt><dd className="tabular-nums"><s className="text-muted-foreground">{fmt(dueOf(fieldwork))}</s> → <b className="font-semibold">{fmt(fwNewDue)}</b></dd></div>
                    <div className="flex gap-1.5"><dt className="text-muted-foreground">Status</dt><dd><s className="text-warning">Overdue</s> → <b className="font-semibold">Due</b></dd></div>
                    <div className="flex gap-1.5"><dt className="text-muted-foreground">Message</dt><dd className="font-medium">Note, not a reminder</dd></div>
                  </dl>
                  <div className="flex gap-2 md:ml-auto">
                    <Button variant="ghost" size="sm" onPress={dismiss}>Not now</Button>
                    <Button size="sm" onPress={accept}>Switch to net-45 <CornerDownLeft className="size-3.5 opacity-60" /></Button>
                  </div>
                </div>
              </section>
            ) : null}

            {/* Invoices */}
            <div className="mt-9 flex flex-col gap-3 md:flex-row md:items-center">
              <h3 className="text-[15px] font-semibold">All invoices</h3>
              <div className="flex min-w-0 flex-col gap-2 sm:flex-row sm:items-center md:ml-auto">
                <Tabs variant="segment" selectedKey={filter} onSelectionChange={(k) => setFilter(k as Filter)} className="min-w-0">
                  <TabList aria-label="Filter invoices" className="max-w-full">
                    {([["all", "All"], ["outstanding", "Outstanding"], ["overdue", "Overdue"], ["paid", "Paid"]] as const).map(([k, t]) => (
                      <Tab key={k} id={k} className="px-2.5 text-[12.5px]">{t}<span className="text-[11px] tabular-nums text-muted-foreground">{counts[k]}</span></Tab>
                    ))}
                  </TabList>
                </Tabs>
                <SearchField aria-label="Search invoices" placeholder="Search invoices" size="sm" value={query} onChange={setQuery} className="sm:w-[240px]" />
              </div>
            </div>

            {visible.length === 0 ? (
              <div className="mt-3 rounded-2xl border border-dashed bg-card px-6 py-10 text-center">
                <Receipt className="mx-auto size-5 text-muted-foreground" />
                <p className="mt-2 text-sm font-medium">No invoices match{q ? \` “\${query.trim()}”\` : " this filter"}.</p>
                <Button variant="ghost" size="sm" className="mt-2" onPress={() => { setQuery(""); setFilter("all") }}>Show all invoices</Button>
              </div>
            ) : (
              <>
                {/* Table (md and up) */}
                <div className="mt-3 hidden overflow-hidden rounded-2xl border bg-card md:block">
                  <table className="w-full text-left text-[13px]">
                    <thead className="text-xs text-muted-foreground">
                      <tr className="border-b">
                        {["Account", "Number", "Issued", "Due", "Amount", "Status"].map((h) => <th key={h} scope="col" className={cn("px-4 py-2.5 font-medium", h === "Amount" && "text-right", h === "Issued" && "hidden lg:table-cell")}>{h}</th>)}
                      </tr>
                    </thead>
                    <tbody>
                      {visible.map((r) => {
                        const a = ACCOUNTS[r.inv.account]
                        const isSel = wide && selected === r.inv.id
                        return (
                          <tr key={r.inv.id} onClick={() => openInvoice(r.inv.id)} style={{ viewTransitionName: \`inv-\${r.inv.id}\` }}
                            className={cn("cursor-default border-b transition-colors last:border-0 hover:bg-accent", isSel && "bg-accent")}>
                            <td className="px-4 py-2.5">
                              <button type="button" onClick={(e) => { e.stopPropagation(); openInvoice(r.inv.id) }} aria-pressed={isSel}
                                className="flex min-w-0 items-center gap-2.5 rounded text-left outline-none focus-visible:ring-[3px] focus-visible:ring-ring">
                                <Photo name={a.photo} className="size-8 shrink-0 rounded-md" />
                                <span className="min-w-0 leading-tight"><span className="block truncate font-semibold">{a.name}</span><span className="block truncate text-xs text-muted-foreground">{a.contact}</span></span>
                              </button>
                            </td>
                            <td className="px-4 py-2.5 tabular-nums text-foreground/70">{r.inv.id}</td>
                            <td className="hidden px-4 py-2.5 tabular-nums text-foreground/70 lg:table-cell">{fmt(r.inv.issued)}</td>
                            <td className="whitespace-nowrap px-4 py-2.5"><DueCell inv={r.inv} /></td>
                            <td className="px-4 py-2.5 text-right font-medium tabular-nums">{money(r.total)}</td>
                            <td className="px-4 py-2.5"><StatusBadge status={r.status} /></td>
                          </tr>
                        )
                      })}
                    </tbody>
                  </table>
                </div>

                {/* Cards (phones) */}
                <ul className="mt-3 space-y-2 md:hidden">
                  {visible.map((r) => {
                    const a = ACCOUNTS[r.inv.account]
                    return (
                      <li key={r.inv.id}>
                        <button type="button" onClick={() => openInvoice(r.inv.id)}
                          className="flex w-full items-center gap-3 rounded-xl border bg-card p-3 text-left outline-none transition hover:border-input focus-visible:ring-[3px] focus-visible:ring-ring">
                          <Photo name={a.photo} className="size-11 shrink-0 rounded-lg" />
                          <span className="min-w-0 flex-1">
                            <span className="flex items-baseline gap-2"><span className="truncate text-[13.5px] font-semibold">{a.name}</span><span className="ml-auto shrink-0 text-[13.5px] font-semibold tabular-nums">{money(r.total)}</span></span>
                            <span className="mt-1 flex items-center gap-2 text-xs"><span className="shrink-0 tabular-nums text-muted-foreground">{r.inv.id}</span><span className="min-w-0 truncate"><DueCell inv={r.inv} /></span><span className="ml-auto shrink-0"><StatusBadge status={r.status} /></span></span>
                          </span>
                        </button>
                      </li>
                    )
                  })}
                </ul>
              </>
            )}
          </div>
        </div>
      </main>

      {/* Invoice panel: a column on wide screens, a sheet below that. */}
      <aside aria-label="Selected invoice" className="hidden w-[400px] shrink-0 overflow-y-auto border-l bg-card xl:block">
        {detail()}
      </aside>
      <SheetContent isOpen={sheetOpen && !wide} onOpenChange={setSheetOpen} aria-label={\`Invoice \${sel.inv.id}\`} hideClose className="overflow-hidden">
        {({ close }) => (
          <div data-theme="daylight" className="flex min-h-0 flex-1 flex-col overflow-y-auto bg-card text-foreground">{detail(close)}</div>
        )}
      </SheetContent>
      <Toaster placement={wide ? "bottom-left" : "top-center"} />
    </div>
  )
}

/* ---------------------------------------------------------------- invoice panel */

function InvoiceDetail({ inv, events, onClose, onRemind, onMarkPaid }: {
  inv: Invoice; events: TimelineEvent[]; onClose?: () => void; onRemind: () => void; onMarkPaid: () => void
}) {
  const a = ACCOUNTS[inv.account]
  const status = statusOf(inv)
  const due = dueOf(inv)
  const { subtotal, tax, total } = totalsOf(inv)
  const [preparing, setPreparing] = React.useState(false)
  const timer = React.useRef<ReturnType<typeof setTimeout>>(undefined)
  React.useEffect(() => () => clearTimeout(timer.current), [])

  const download = () => {
    setPreparing(true)
    timer.current = setTimeout(() => {
      setPreparing(false)
      toast.success(\`\${inv.id}.pdf downloaded\`, { description: \`\${a.name} · \${money(total)} · 1 page\` })
    }, 700)
  }

  return (
    <div className="animate-fade-in">
      <div className="relative h-[150px]">
        <Photo name={a.photo} alt={a.name} className="absolute inset-0 size-full" />
        <div className="absolute inset-0 bg-gradient-to-t from-black/65 via-black/15 to-transparent" />
        {onClose ? (
          <button type="button" aria-label="Close" onClick={onClose} className="absolute right-3 top-3 grid size-8 place-items-center rounded-full bg-black/35 text-white outline-none backdrop-blur-sm hover:bg-black/50 focus-visible:ring-[3px] focus-visible:ring-white/70"><X className="size-4" /></button>
        ) : null}
        <div className="absolute inset-x-5 bottom-4 text-white">
          <div className="text-xs tabular-nums opacity-85">{inv.id} · {a.kind}</div>
          <div className="font-display text-2xl leading-tight">{a.name}</div>
        </div>
      </div>

      <div className="flex items-center gap-2 border-b px-5 py-3">
        <StatusBadge status={status} />
        <span className="text-[15px] font-semibold tabular-nums">{money(total)}</span>
        <span className="ml-auto text-xs tabular-nums text-muted-foreground">
          {status === "Paid" ? \`Paid \${fmt(inv.paidOn!)}\` : status === "Overdue" ? <span className="text-warning">{daysBetween(due, TODAY)} days late</span> : \`Due in \${daysBetween(TODAY, due)} days\`}
        </span>
      </div>

      <dl className="grid grid-cols-[96px_1fr] gap-y-2 px-5 py-4 text-[13px]">
        <dt className="text-muted-foreground">Bill to</dt><dd className="min-w-0"><span className="font-medium">{a.contact}</span> <span className="block truncate text-muted-foreground">{a.email}</span></dd>
        <dt className="text-muted-foreground">Issued</dt><dd className="tabular-nums">{fmt(inv.issued)}</dd>
        <dt className="text-muted-foreground">Terms</dt><dd style={{ viewTransitionName: "inv-terms" }}>Net {inv.terms}</dd>
        <dt className="text-muted-foreground">Due</dt><dd className={cn("tabular-nums", status === "Overdue" && "text-warning")}>{fmt(due)}</dd>
        <dt className="text-muted-foreground">Owner</dt><dd className="flex items-center gap-2"><Avatar name={a.owner} size="xs" />{a.owner}</dd>
      </dl>

      <div className="border-t px-5 py-4">
        <div className="flex items-center justify-between">
          <h4 className="text-[13px] font-semibold">Line items</h4>
          <Button variant="ghost" size="xs" className="-mr-2" isPending={preparing} onPress={download}><Download /> {preparing ? "Preparing…" : "Download PDF"}</Button>
        </div>
        <ul className="mt-2 divide-y text-[13px]">
          {inv.items.map(([d, qty, rate]) => (
            <li key={d} className="flex gap-3 py-2">
              <div className="min-w-0 flex-1">
                <div className="leading-snug">{d}</div>
                <div className="text-xs tabular-nums text-muted-foreground">{qty} × {money(rate)}</div>
              </div>
              <div className="shrink-0 font-medium tabular-nums">{money(qty * rate)}</div>
            </li>
          ))}
        </ul>
        <dl className="mt-1 space-y-1 border-t pt-2.5 text-[13px] tabular-nums">
          <div className="flex justify-between"><dt className="text-muted-foreground">Subtotal</dt><dd>{money(subtotal)}</dd></div>
          <div className="flex justify-between"><dt className="text-muted-foreground">Sales tax ({(TAX_RATE * 100).toFixed(2)}%)</dt><dd>{money(tax)}</dd></div>
          <div className="flex justify-between pt-1 text-[14px] font-semibold"><dt>Total</dt><dd>{money(total)}</dd></div>
          <div className="flex justify-between text-[13px]"><dt className="text-muted-foreground">Amount due</dt><dd className={cn("font-medium", status === "Overdue" && "text-warning", status === "Paid" && "text-success")}>{money(status === "Paid" ? 0 : total)}</dd></div>
        </dl>
      </div>

      <div className="border-t px-5 py-4">
        <h4 className="text-[13px] font-semibold">Payment timeline</h4>
        <ol className="relative mt-3 space-y-3.5 before:absolute before:bottom-2 before:left-[11px] before:top-2 before:w-px before:bg-border">
          {events.map((e) => {
            const I = EVENT_ICON[e.kind]
            return (
              <li key={e.id} className="relative flex gap-3">
                <span className={cn("relative z-[1] grid size-[23px] shrink-0 place-items-center rounded-full border",
                  e.assistant ? "border-transparent bg-info/10 text-info" : e.kind === "paid" ? "border-transparent bg-success/12 text-success" : "bg-card text-muted-foreground")}><I className="size-3" /></span>
                <div className="min-w-0 pt-0.5">
                  <div className="flex items-center gap-1.5 text-xs text-muted-foreground">
                    <span className={cn("font-medium", e.assistant ? "text-info" : "text-foreground/75")}>{e.who}</span> · <span className="tabular-nums">{e.on === TODAY ? "Today" : fmt(e.on)}</span>
                  </div>
                  <p className="mt-0.5 text-[13px] leading-relaxed">{e.text}</p>
                </div>
              </li>
            )
          })}
          {status !== "Paid" ? (
            <li className="relative flex gap-3">
              <span className={cn("relative z-[1] grid size-[23px] shrink-0 place-items-center rounded-full border border-dashed bg-card", status === "Overdue" ? "border-warning text-warning" : "text-muted-foreground")}><span className="size-1.5 rounded-full bg-current" /></span>
              <div className="min-w-0 pt-0.5 text-[13px]">
                <span className={cn("font-medium", status === "Overdue" && "text-warning")}>{status === "Overdue" ? \`Was due \${fmt(due)}\` : \`Due \${fmt(due)}\`}</span>
                <span className="text-muted-foreground"> · {status === "Overdue" ? "not paid yet" : \`net \${inv.terms}\`}</span>
              </div>
            </li>
          ) : null}
        </ol>
      </div>

      <div className="sticky bottom-0 z-10 flex gap-2 border-t bg-card px-5 py-3">
        <Button variant="outline" size="sm" className="flex-1" isDisabled={status === "Paid"} onPress={onRemind}><Bell className="size-3.5" /> Send reminder</Button>
        <Button size="sm" className="flex-1" isDisabled={status === "Paid"} onPress={onMarkPaid}><CheckCircle2 className="size-3.5" /> {status === "Paid" ? \`Paid \${fmt(inv.paidOn!)}\` : "Mark paid"}</Button>
      </div>
    </div>
  )
}
`;export{e as default};