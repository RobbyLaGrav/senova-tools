var e=`// SPDX-License-Identifier: MIT
// Copyright (c) 2026 Senova Systems LLC and contributors
"use client"
import * as React from "react"
import { ArrowUp, Bell, Check, ChevronRight, FileText, Filter, Mail, PanelRightClose, Search, Sparkles, X } from "@/components/ui/icons"
import { Button } from "@/components/ui/button"
import { Badge } from "@/components/ui/badge"
import { Avatar } from "@/components/ui/avatar"
import { Input } from "@/components/ui/text-field"
import { ShimmerText } from "@/components/ui/shimmer-text"
import { cn, formatCurrency } from "@/lib/utils"
import { Toaster, toast } from "@/components/ui/toast"
import type { Meta } from "@/lib/meta"

export const meta = {
  title: "Copilot: assistant docked beside a page",
  description: "An in-app copilot panel docked to the right of an invoices page: it knows the page context, suggests actions, answers with references to rows and proposes changes you approve inline.",
  category: "AI",
  tags: ["ai", "copilot", "assistant", "sidebar", "contextual", "agentic", "in-app"],
  agent: "Use to add an assistant to any app page. Pass the page's data as context to your model; proposed actions render as approval cards. Below lg the panel opens as an overlay from the Ask button.",
  height: 780,
} satisfies Meta

const INVOICES = [
  { id: "INV-3021", client: "Brightline Media", amount: 12400, due: "Nov 4", status: "Overdue", days: 24 },
  { id: "INV-3018", client: "Kestrel Bank", amount: 8650, due: "Nov 11", status: "Overdue", days: 17 },
  { id: "INV-3024", client: "Harbor Dental", amount: 1920, due: "Nov 19", status: "Overdue", days: 9 },
  { id: "INV-3029", client: "Northwind Travel", amount: 5300, due: "Dec 2", status: "Open", days: 0 },
  { id: "INV-3031", client: "Orbit Freight", amount: 3480, due: "Dec 6", status: "Open", days: 0 },
  { id: "INV-3015", client: "Fieldnote", amount: 990, due: "Oct 30", status: "Paid", days: 0 },
]
const tone = { Overdue: "destructive", Open: "info", Paid: "success" } as const
const SUGGESTED = ["Which clients pay late most often?", "Forecast cash for December", "Draft a polite reminder"]

type Msg = { role: "user" | "ai"; text: string; action?: boolean }

export default function AiCopilotSidebar() {
  const [open, setOpen] = React.useState(true)
  const [msgs, setMsgs] = React.useState<Msg[]>([
    { role: "user", text: "Which invoices need attention?" },
    { role: "ai", text: "3 invoices are overdue, totalling $22,970. Brightline Media is the oldest at 24 days late and has been late on its last 2 invoices.", action: true },
  ])
  const [approved, setApproved] = React.useState<boolean | null>(null)
  const [draft, setDraft] = React.useState("")
  const [thinking, setThinking] = React.useState(false)
  const [mobileOpen, setMobileOpen] = React.useState(false)
  const [invoices, setInvoices] = React.useState(INVOICES)
  const [overdueOnly, setOverdueOnly] = React.useState(false)
  const addInvoice = () => {
    const n = 3032 + invoices.length - INVOICES.length
    setInvoices((l) => [{ id: \`INV-\${n}\`, client: "New client (draft)", amount: 0, due: "Dec 30", status: "Open", days: 0 }, ...l])
    setOverdueOnly(false)
    toast.success(\`Draft INV-\${n} created\`, { description: "Add line items and send it when ready." })
  }
  const overdue = INVOICES.filter((i) => i.status === "Overdue")

  const ask = (q: string) => {
    if (!q.trim()) return
    setMsgs((m) => [...m, { role: "user", text: q }])
    setDraft("")
    setThinking(true)
    setTimeout(() => { setThinking(false); setMsgs((m) => [...m, { role: "ai", text: "Based on the last 12 months, Brightline Media and Kestrel Bank pay 18 days late on average. Everyone else pays within terms." }]) }, 1300)
  }

  const panel = (
    <div className="flex h-full min-h-0 flex-col bg-background">
      <div className="flex items-center gap-2 border-b px-4 py-3">
        <span className="flex size-7 items-center justify-center rounded-lg bg-gradient-to-br from-brand-from to-brand-to text-white"><Sparkles className="size-3.5" /></span>
        <span className="font-semibold tracking-tight">Ledger Copilot</span>
        <Button variant="ghost" size="icon-sm" aria-label="Close copilot" className="ml-auto" onPress={() => { setOpen(false); setMobileOpen(false) }}><PanelRightClose /></Button>
      </div>
      <div className="flex items-center gap-1.5 border-b bg-muted/40 px-4 py-2 text-xs text-muted-foreground">
        <FileText className="size-3.5" /> Context: <span className="font-medium text-foreground">Invoices · {invoices.length} rows</span>
      </div>
      <div className="min-h-0 flex-1 space-y-4 overflow-y-auto p-4">
        {msgs.map((m, i) =>
          m.role === "user" ? (
            <div key={i} className="ml-8 rounded-2xl rounded-br-md bg-primary px-3.5 py-2 text-sm text-primary-foreground">{m.text}</div>
          ) : (
            <div key={i} className="space-y-3">
              <p className="text-sm leading-relaxed">{m.text}</p>
              {m.action ? (
                <>
                  <div className="flex flex-wrap gap-1.5">{overdue.map((o) => <Badge key={o.id} variant="outline" className="font-mono">{o.id}</Badge>)}</div>
                  <div className="rounded-xl border bg-card p-3 shadow-xs">
                    <div className="flex items-center gap-2 text-sm font-medium"><Mail className="size-4 text-primary" />Send 3 payment reminders</div>
                    <p className="mt-1 text-xs text-muted-foreground">Friendly tone, includes a pay-now link. Brightline gets a firmer second notice.</p>
                    {approved === null ? (
                      <div className="mt-3 flex gap-2"><Button size="xs" onPress={() => setApproved(true)}><Check /> Approve & send</Button><Button size="xs" variant="ghost" onPress={() => setApproved(false)}>Not now</Button></div>
                    ) : (
                      <p className={cn("mt-3 flex items-center gap-1.5 text-xs font-medium", approved ? "text-success" : "text-muted-foreground")}>{approved ? <><Check className="size-3.5" /> Reminders sent · 2:14 PM</> : <><X className="size-3.5" /> Skipped</>}</p>
                    )}
                  </div>
                </>
              ) : null}
            </div>
          ),
        )}
        {thinking ? <ShimmerText className="text-sm">Looking at payment history…</ShimmerText> : null}
      </div>
      <div className="border-t p-3">
        <div className="mb-2 flex gap-1.5 overflow-x-auto [scrollbar-width:none]">
          {SUGGESTED.map((s) => <Button key={s} size="xs" variant="outline" className="shrink-0 rounded-full" onPress={() => ask(s)}>{s}</Button>)}
        </div>
        <form onSubmit={(e) => { e.preventDefault(); ask(draft) }} className="flex items-center gap-1 rounded-xl border bg-card p-1 pl-3 focus-within:border-ring focus-within:ring-[3px] focus-within:ring-ring/30">
          <Input aria-label="Ask Copilot" placeholder="Ask about these invoices…" value={draft} onChange={(e) => setDraft(e.target.value)} className="h-8 border-0 bg-transparent px-0 shadow-none data-[focused]:ring-0" />
          <Button type="submit" size="icon-sm" aria-label="Send" isDisabled={!draft.trim()}><ArrowUp /></Button>
        </form>
      </div>
    </div>
  )

  return (
    <div className="relative flex h-[780px] overflow-hidden bg-background">
      <div className="flex min-w-0 flex-1 flex-col">
        <header className="flex items-center gap-3 border-b px-4 py-3 sm:px-6">
          <span className="flex items-center gap-2 font-semibold tracking-tight"><span className="size-6 rounded-md bg-foreground" />Ledger</span>
          <nav className="ml-4 hidden gap-1 text-sm md:flex">{["Overview", "Invoices", "Expenses", "Reports"].map((n) => <span key={n} className={cn("rounded-md px-2.5 py-1.5", n === "Invoices" ? "bg-accent font-medium" : "text-muted-foreground")}>{n}</span>)}</nav>
          <div className="ml-auto flex items-center gap-2">
            <Button variant="ghost" size="icon-sm" aria-label="Notifications" onPress={() => toast("You're all caught up", { description: "Kestrel Bank viewed INV-3018 an hour ago." })}><Bell /></Button>
            {!open ? <Button size="sm" variant="soft" className="hidden lg:inline-flex" onPress={() => setOpen(true)}><Sparkles /> Copilot</Button> : null}
            <Button size="sm" variant="soft" className="lg:hidden" onPress={() => setMobileOpen(true)}><Sparkles /> Ask</Button>
            <Avatar name="Rosa Alvarez" size="sm" />
          </div>
        </header>
        <main className="min-h-0 flex-1 overflow-y-auto p-4 sm:p-6">
          <div className="flex flex-wrap items-end justify-between gap-3">
            <div><h1 className="text-2xl font-semibold tracking-tight">Invoices</h1><p className="text-sm text-muted-foreground">November 2026</p></div>
            <div className="flex gap-2"><Button variant={overdueOnly ? "soft" : "outline"} size="sm" onPress={() => setOverdueOnly((v) => !v)}><Filter /> {overdueOnly ? "Overdue only" : "Filter"}</Button><Button size="sm" onPress={addInvoice}>New invoice</Button></div>
          </div>
          <div className="mt-6 grid grid-cols-2 gap-3 md:grid-cols-3">
            {[{ k: "Outstanding", v: 32310 }, { k: "Overdue", v: 22970, d: true }, { k: "Paid this month", v: 48200 }].map((s) => (
              <div key={s.k} className={cn("rounded-xl border p-4", s.d && "border-destructive/30 bg-destructive/5")}><p className="text-xs text-muted-foreground">{s.k}</p><p className={cn("mt-1 text-xl font-semibold tabular-nums tracking-tight", s.d && "text-destructive")}>{formatCurrency(s.v)}</p></div>
            ))}
          </div>
          <div className="mt-6 overflow-hidden rounded-xl border">
            <div className="flex items-center gap-2 border-b bg-muted/40 px-4 py-2.5 text-sm text-muted-foreground"><Search className="size-4" />Search invoices</div>
            <ul className="divide-y">
              {invoices.filter((inv) => !overdueOnly || inv.status === "Overdue").map((inv) => (
                <li key={inv.id} className={cn("flex items-center gap-3 px-4 py-3 text-sm transition-colors", inv.status === "Overdue" && open && "bg-primary/[0.03]")}>
                  <span className="hidden w-20 font-mono text-xs text-muted-foreground sm:block">{inv.id}</span>
                  <span className="min-w-0 flex-1 truncate font-medium">{inv.client}</span>
                  <span className="hidden text-muted-foreground md:block">Due {inv.due}</span>
                  <Badge size="sm" variant={tone[inv.status as keyof typeof tone]} dot>{inv.status}{inv.days ? \` · \${inv.days}d\` : ""}</Badge>
                  <span className="w-20 text-right font-medium tabular-nums">{formatCurrency(inv.amount)}</span>
                  <ChevronRight className="hidden size-4 text-muted-foreground sm:block" />
                </li>
              ))}
            </ul>
          </div>
        </main>
      </div>

      <aside aria-label="Copilot" className={cn("hidden shrink-0 border-l transition-[width] duration-300 ease-out-expo lg:block", open ? "w-[380px]" : "w-0 border-l-0")}>
        <div className="h-full w-[380px]">{panel}</div>
      </aside>

      {mobileOpen ? (
        <div className="absolute inset-0 z-20 flex justify-end bg-black/30 lg:hidden">
          <div className="h-full w-full max-w-sm animate-slide-in-right border-l shadow-xl">{panel}</div>
        </div>
      ) : null}
      <Toaster />
    </div>
  )
}
`;export{e as default};