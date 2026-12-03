var e=`// SPDX-License-Identifier: MIT
// Copyright (c) 2026 Senova Systems LLC and contributors
"use client"
import * as React from "react"
import { Button as AriaButton, TextArea, TextField } from "react-aria-components"
import { AlertCircle, ArrowLeft, BarChart3, Zap as Bolt, CheckCircle2, ChevronDown, Clock, CreditCard, Globe2, Inbox, Mail, MessageCircle, Paperclip, Plus, Search, Send, Settings, Smile, Star, Tag, Timer, User, Users, Zap } from "@/components/ui/icons"
import {
  Sidebar, SidebarContent, SidebarFooter, SidebarGroup, SidebarGroupLabel, SidebarHeader, SidebarInset, SidebarMenu, SidebarMenuButton,
  SidebarMenuItem, SidebarProvider, SidebarRail, SidebarTrigger, useSidebar,
} from "@/components/ui/sidebar"
import { BarChart } from "@/components/ui/bar-chart"
import { AreaChart } from "@/components/ui/area-chart"
import { Avatar } from "@/components/ui/avatar"
import { Badge } from "@/components/ui/badge"
import { Button } from "@/components/ui/button"
import { Menu, MenuItem, MenuPopover, MenuTrigger } from "@/components/ui/menu"
import { Dialog, DialogBody, DialogContent, DialogFooter, DialogHeader, DialogTitle } from "@/components/ui/dialog"
import { SegmentedControl, SegmentedControlItem } from "@/components/ui/segmented-control"
import { Select, SelectItem } from "@/components/ui/select"
import { TextField as UiTextField } from "@/components/ui/text-field"
import { cn, scrollWithin } from "@/lib/utils"
import { Toaster, toast } from "@/components/ui/toast"
import type { Meta } from "@/lib/meta"

export const meta = {
  title: "Template: help desk",
  description: "Harbor, a complete support tool: views and ticket queue with SLA timers, a threaded conversation with internal notes, macros and a customer sidebar, a macros library with editor, and reports on volume, response times, CSAT and agents.",
  category: "Templates",
  tags: ["template", "help desk", "support", "tickets", "zendesk", "inbox", "macros", "csat", "app"],
  agent: "Starting point for a support desk. Replace TICKETS, MACROS and customer data with your API. Selecting a ticket opens its thread (three panes on wide screens, stacked with a back button on small ones). Insert a macro from the composer; Reply/Note toggles internal notes; Solve updates status.",
  height: 860,
} satisfies Meta

type Screen = "tickets" | "macros" | "reports" | "settings"
type Status = "Open" | "Pending" | "Solved"
type Prio = "Urgent" | "High" | "Normal" | "Low"
interface Msg { from: "customer" | "agent" | "note"; who: string; text: string; time: string }
interface Ticket { id: number; subject: string; customer: string; email: string; company: string; plan: string; channel: "Email" | "Chat" | "Web"; status: Status; prio: Prio; sla: string; slaBreached?: boolean; assignee?: string; tags: string[]; updated: string; unread?: boolean; messages: Msg[] }

const TICKETS: Ticket[] = [
  { id: 4821, subject: "Charged twice for November invoice", customer: "Maya Chen", email: "maya@northwind.io", company: "Northwind", plan: "Business · 42 seats", channel: "Email", status: "Open", prio: "Urgent", sla: "12m", slaBreached: false, assignee: "You", tags: ["billing", "refund"], updated: "4m", unread: true, messages: [
    { from: "customer", who: "Maya Chen", text: "Hi, our card was charged $1,260 twice on Nov 14 for the same invoice (INV-30418). Can you refund the duplicate? Finance is asking.", time: "9:41" },
    { from: "note", who: "Leo Park", text: "Stripe shows a retry after a 3DS timeout. Second charge is legit duplicate. OK to refund.", time: "9:52" },
    { from: "customer", who: "Maya Chen", text: "Also, could you send a corrected invoice to finance@northwind.io? Thanks!", time: "10:03" },
  ] },
  { id: 4819, subject: "SSO login loops back to sign-in page", customer: "Jonah Okafor", email: "jonah@kestrelbank.com", company: "Kestrel Bank", plan: "Enterprise · 380 seats", channel: "Chat", status: "Open", prio: "High", sla: "38m", assignee: "You", tags: ["sso", "okta"], updated: "18m", unread: true, messages: [{ from: "customer", who: "Jonah Okafor", text: "Since this morning about 20 of our users get redirected back to the login page after Okta. Others are fine.", time: "9:20" }] },
  { id: 4816, subject: "How do I export all projects to CSV?", customer: "Priya Patel", email: "priya@copperleaf.co", company: "Copperleaf", plan: "Team · 8 seats", channel: "Web", status: "Pending", prio: "Normal", sla: "3h", assignee: "Leo Park", tags: ["how-to"], updated: "1h", messages: [{ from: "customer", who: "Priya Patel", text: "Is there a way to export every project at once? I only see per-project export.", time: "8:12" }, { from: "agent", who: "Leo Park", text: "Hi Priya! Workspace-wide export is under Settings → Data → Export. Want me to walk you through it?", time: "8:30" }] },
  { id: 4812, subject: "API returns 429 on bulk import", customer: "Lucas Moreau", email: "lucas@vantage.ai", company: "Vantage AI", plan: "Business · 25 seats", channel: "Email", status: "Open", prio: "High", sla: "Breached", slaBreached: true, tags: ["api", "rate-limit"], updated: "2h", messages: [{ from: "customer", who: "Lucas Moreau", text: "We're importing 50k records via the API and get 429s after about 2k requests. Is there a bulk endpoint?", time: "Yesterday" }] },
  { id: 4808, subject: "Feature request: dark mode on mobile", customer: "Amara Lindqvist", email: "amara@halcyon.io", company: "Halcyon", plan: "Team · 12 seats", channel: "Web", status: "Pending", prio: "Low", sla: "1d", assignee: "Ines Duarte", tags: ["feature-request"], updated: "5h", messages: [{ from: "customer", who: "Amara Lindqvist", text: "Any plans for dark mode on the iOS app? My team works late.", time: "Yesterday" }] },
  { id: 4801, subject: "Can't invite guests to a project", customer: "Theo Garcia", email: "theo@mosaic.studio", company: "Mosaic Studio", plan: "Starter · 3 seats", channel: "Chat", status: "Solved", prio: "Normal", sla: "—", assignee: "You", tags: ["permissions"], updated: "1d", messages: [{ from: "customer", who: "Theo Garcia", text: "The invite guest button is greyed out.", time: "Mon" }, { from: "agent", who: "You", text: "Guests are available on Team plans and above. I've enabled a 14-day trial so you can try it.", time: "Mon" }] },
]

const MACROS = [
  { id: "refund", name: "Refund duplicate charge", uses: 214, cat: "Billing", body: "Hi {{first_name}},\\n\\nThanks for flagging this. I've refunded the duplicate charge of {{amount}}; it should appear on your statement within 5–10 business days. A corrected invoice is on its way to your billing email.\\n\\nSorry for the hassle!" },
  { id: "sso", name: "SSO troubleshooting steps", uses: 96, cat: "Technical", body: "Hi {{first_name}},\\n\\nCould you check that the affected users are assigned to the app in your identity provider, and that their email domain matches the one verified in Settings → Security? A HAR file from one affected user would help us dig in." },
  { id: "export", name: "How to export data", uses: 141, cat: "How-to", body: "Hi {{first_name}},\\n\\nYou can export your whole workspace from Settings → Data → Export. You'll get an email with a download link within a few minutes." },
  { id: "feature", name: "Feature request logged", uses: 302, cat: "Product", body: "Hi {{first_name}},\\n\\nThanks for the idea! I've added your vote to our roadmap and we'll email you as soon as it ships." },
]

const statusBadge: Record<Status, "info" | "warning" | "secondary"> = { Open: "info", Pending: "warning", Solved: "secondary" }
const prioTone: Record<Prio, string> = { Urgent: "text-destructive", High: "text-warning-foreground dark:text-warning", Normal: "text-muted-foreground", Low: "text-muted-foreground/60" }

function NavButton({ id, label, icon, badge, active, onSelect }: { id: Screen; label: string; icon: React.ReactNode; badge?: number; active: boolean; onSelect: (s: Screen) => void }) {
  const { isMobile, setOpenMobile } = useSidebar()
  return <SidebarMenuItem><SidebarMenuButton isActive={active} icon={icon} badge={badge} onPress={() => { onSelect(id); if (isMobile) setOpenMobile(false) }}>{label}</SidebarMenuButton></SidebarMenuItem>
}

function ChannelIcon({ c }: { c: Ticket["channel"] }) {
  return c === "Email" ? <Mail className="size-3.5" /> : c === "Chat" ? <MessageCircle className="size-3.5" /> : <Globe2 className="size-3.5" />
}

function Queue({ tickets, selected, onSelect, view }: { tickets: Ticket[]; selected: number | null; onSelect: (id: number) => void; view: string }) {
  return (
    <ul className="divide-y">
      {tickets.map((t) => (
        <li key={t.id}>
          <AriaButton onPress={() => onSelect(t.id)} className={cn("flex w-full flex-col gap-1.5 px-4 py-3 text-left outline-none transition-colors data-[focus-visible]:bg-muted", selected === t.id ? "bg-accent" : "data-[hovered]:bg-muted/50")}>
            <span className="flex items-center gap-2 text-xs text-muted-foreground">
              {t.unread ? <span className="size-1.5 rounded-full bg-primary" /> : null}
              <span className="font-mono">#{t.id}</span><ChannelIcon c={t.channel} /><span className="truncate">{t.customer}</span>
              <span className="ml-auto shrink-0">{t.updated}</span>
            </span>
            <span className={cn("truncate text-sm", t.unread ? "font-semibold" : "font-medium")}>{t.subject}</span>
            <span className="flex items-center gap-2">
              <Badge variant={statusBadge[t.status]} size="sm">{t.status}</Badge>
              <span className={cn("text-xs font-medium", prioTone[t.prio])}>{t.prio}</span>
              {t.status !== "Solved" ? <span className={cn("ml-auto flex items-center gap-1 text-xs tabular-nums", t.slaBreached ? "font-medium text-destructive" : "text-muted-foreground")}><Timer className="size-3" />{t.sla}</span> : null}
            </span>
          </AriaButton>
        </li>
      ))}
      {tickets.length === 0 ? <li className="px-4 py-16 text-center text-sm text-muted-foreground">No tickets in "{view}". Nice work.</li> : null}
    </ul>
  )
}

function Thread({ t, onBack, onUpdate }: { t: Ticket; onBack: () => void; onUpdate: (t: Ticket) => void }) {
  const [mode, setMode] = React.useState("reply")
  const [text, setText] = React.useState("")
  const endRef = React.useRef<HTMLDivElement>(null)
  React.useEffect(() => { scrollWithin(endRef.current, "end") }, [t.messages.length])
  const send = (solve?: boolean) => {
    const body = text.trim()
    const msgs = body ? [...t.messages, { from: mode === "note" ? "note" as const : "agent" as const, who: "You", text: body, time: "now" }] : t.messages
    onUpdate({ ...t, messages: msgs, status: solve ? "Solved" : mode === "reply" && body ? "Pending" : t.status, unread: false })
    setText("")
  }
  return (
    <div className="flex min-h-0 flex-1 flex-col">
      <div className="flex items-center gap-2 border-b px-4 py-3">
        <Button variant="ghost" size="icon-sm" aria-label="Back to queue" onPress={onBack} className="xl:hidden"><ArrowLeft /></Button>
        <div className="min-w-0 flex-1"><p className="truncate font-semibold">{t.subject}</p><p className="text-xs text-muted-foreground">#{t.id} · via {t.channel} · {t.tags.map((g) => \`#\${g}\`).join(" ")}</p></div>
        <Select aria-label="Status" selectedKey={t.status} onSelectionChange={(k) => onUpdate({ ...t, status: k as Status })} className="hidden w-32 sm:flex [&_button]:h-8 [&_button]:min-w-0">
          {(["Open", "Pending", "Solved"] as Status[]).map((s) => <SelectItem key={s} id={s}>{s}</SelectItem>)}
        </Select>
      </div>
      <div className="flex-1 space-y-5 overflow-y-auto bg-muted/20 px-4 py-5">
        {t.messages.map((m, i) => (
          <div key={i} className={cn("flex gap-3", m.from !== "customer" && "flex-row-reverse")}>
            <Avatar name={m.who === "You" ? "Sam Rivera" : m.who} size="sm" />
            <div className={cn("max-w-[80%] rounded-2xl px-4 py-3 text-sm leading-relaxed", m.from === "customer" ? "rounded-tl-sm border bg-card" : m.from === "note" ? "rounded-tr-sm border border-warning/40 bg-warning/10" : "rounded-tr-sm bg-primary text-primary-foreground")}>
              <p className={cn("mb-1 text-xs", m.from === "agent" ? "text-primary-foreground/70" : "text-muted-foreground")}>{m.who}{m.from === "note" ? " · internal note" : ""} · {m.time}</p>
              <p className="whitespace-pre-wrap">{m.text}</p>
            </div>
          </div>
        ))}
        {t.status === "Solved" ? <p className="flex items-center justify-center gap-1.5 text-xs text-muted-foreground"><CheckCircle2 className="size-3.5 text-success" />Ticket solved</p> : null}
        <div ref={endRef} />
      </div>
      <div className="border-t p-3">
        <div className={cn("rounded-xl border bg-card focus-within:border-ring/60", mode === "note" && "border-warning/50 bg-warning/[0.06]")}>
          <div className="flex items-center gap-2 border-b px-2 py-1.5">
            <SegmentedControl aria-label="Message type" value={mode} onChange={setMode} size="sm">
              <SegmentedControlItem value="reply">Public reply</SegmentedControlItem>
              <SegmentedControlItem value="note">Internal note</SegmentedControlItem>
            </SegmentedControl>
            <div className="flex-1" />
            <MenuTrigger>
              <Button variant="ghost" size="xs"><Zap />Macros<ChevronDown /></Button>
              <MenuPopover placement="top end" className="w-64">
                <Menu aria-label="Insert macro" onAction={(k) => { const m = MACROS.find((x) => x.id === k); if (m) setText(m.body.replace("{{first_name}}", t.customer.split(" ")[0]).replace("{{amount}}", "$1,260.00")) }}>
                  {MACROS.map((m) => <MenuItem key={m.id} id={m.id} description={\`\${m.cat} · used \${m.uses}×\`}>{m.name}</MenuItem>)}
                </Menu>
              </MenuPopover>
            </MenuTrigger>
          </div>
          <TextField aria-label={mode === "note" ? "Internal note" : "Reply"} value={text} onChange={setText}>
            <TextArea rows={3} placeholder={mode === "note" ? "Add a note only your team can see…" : \`Reply to \${t.customer.split(" ")[0]}…\`} className="w-full resize-none bg-transparent px-3 py-2 text-sm outline-none placeholder:text-muted-foreground" />
          </TextField>
          <div className="flex items-center gap-1 px-2 pb-2">
            <Button variant="ghost" size="icon-xs" aria-label="Attach"><Paperclip /></Button>
            <Button variant="ghost" size="icon-xs" aria-label="Emoji"><Smile /></Button>
            <div className="flex-1" />
            <Button variant="outline" size="sm" onPress={() => send(true)}><CheckCircle2 />Send & solve</Button>
            <Button size="sm" onPress={() => send()} isDisabled={!text.trim()}><Send />{mode === "note" ? "Add note" : "Send"}</Button>
          </div>
        </div>
      </div>
    </div>
  )
}

function CustomerPanel({ t }: { t: Ticket }) {
  return (
    <aside className="hidden w-72 shrink-0 overflow-y-auto border-l p-5 xl:block">
      <div className="flex flex-col items-center text-center">
        <Avatar name={t.customer} size="xl" />
        <p className="mt-3 font-semibold">{t.customer}</p>
        <p className="text-sm text-muted-foreground">{t.email}</p>
        <div className="mt-3 flex gap-1.5"><Badge variant="outline" size="sm">{t.company}</Badge><Badge variant="soft" size="sm">VIP</Badge></div>
      </div>
      <dl className="mt-6 space-y-3 text-sm">
        {[[CreditCard, "Plan", t.plan], [Star, "CSAT", "4.9 · 11 ratings"], [Clock, "Local time", "10:14 CET"], [Inbox, "Tickets", "14 total · 1 open"]].map(([I, l, v]) => {
          const Icon = I as typeof Clock
          return <div key={l as string} className="flex items-start gap-3"><Icon className="mt-0.5 size-4 text-muted-foreground" /><div><dt className="text-xs text-muted-foreground">{l as string}</dt><dd className="font-medium">{v as string}</dd></div></div>
        })}
      </dl>
      <h3 className="mt-6 text-xs font-semibold uppercase tracking-wider text-muted-foreground">Recent orders</h3>
      <ul className="mt-2 space-y-2 text-sm">
        {[["INV-30418", "$1,260.00", "Refund due"], ["INV-29977", "$1,260.00", "Paid"], ["INV-29530", "$1,140.00", "Paid"]].map(([id, a, s]) => (
          <li key={id} className="flex items-center justify-between rounded-lg border px-3 py-2"><span className="font-mono text-xs">{id}</span><span className="tabular-nums">{a}</span><Badge variant={s === "Paid" ? "success" : "warning"} size="sm">{s}</Badge></li>
        ))}
      </ul>
      <h3 className="mt-6 text-xs font-semibold uppercase tracking-wider text-muted-foreground">Tags</h3>
      <div className="mt-2 flex flex-wrap gap-1.5">{t.tags.map((g) => <span key={g} className="flex items-center gap-1 rounded-md bg-muted px-2 py-1 text-xs"><Tag className="size-3" />{g}</span>)}<button type="button" className="rounded-md border border-dashed px-2 py-1 text-xs text-muted-foreground">+ Add</button></div>
    </aside>
  )
}

function TicketsScreen({ tickets, setTickets, view }: { tickets: Ticket[]; setTickets: React.Dispatch<React.SetStateAction<Ticket[]>>; view: string }) {
  const [sel, setSel] = React.useState<number | null>(4821)
  const [q, setQ] = React.useState("")
  const list = tickets.filter((t) => (view === "Your open tickets" ? t.assignee === "You" && t.status !== "Solved" : view === "Unassigned" ? !t.assignee : view === "Solved" ? t.status === "Solved" : t.status !== "Solved") && (!q || \`\${t.subject} \${t.customer}\`.toLowerCase().includes(q.toLowerCase())))
  const t = tickets.find((x) => x.id === sel)
  return (
    <div className="flex min-h-0 flex-1">
      <div className={cn("flex w-full flex-col border-r md:w-80 md:shrink-0", t && "hidden xl:flex")}>
        <div className="flex items-center gap-2 border-b px-3 py-2.5">
          <div className="flex h-8 flex-1 items-center gap-2 rounded-lg bg-muted/60 px-2.5 text-sm"><Search className="size-4 text-muted-foreground" /><input aria-label="Search tickets" value={q} onChange={(e) => setQ(e.target.value)} placeholder="Search tickets" className="w-full bg-transparent outline-none placeholder:text-muted-foreground" /></div>
        </div>
        <div className="min-h-0 flex-1 overflow-y-auto"><Queue tickets={list} selected={sel} onSelect={(id) => { setSel(id); setTickets((ts) => ts.map((x) => (x.id === id ? { ...x, unread: false } : x))) }} view={view} /></div>
      </div>
      {t ? (
        <>
          <div className="flex min-w-0 flex-1 flex-col"><Thread key={t.id} t={t} onBack={() => setSel(null)} onUpdate={(n) => setTickets((ts) => ts.map((x) => (x.id === n.id ? n : x)))} /></div>
          <CustomerPanel t={t} />
        </>
      ) : (
        <div className="hidden flex-1 items-center justify-center text-sm text-muted-foreground md:flex">Select a ticket to view the conversation</div>
      )}
    </div>
  )
}

function MacrosScreen() {
  const [sel, setSel] = React.useState("refund")
  const m = MACROS.find((x) => x.id === sel)!
  return (
    <div className="grid min-h-0 flex-1 gap-4 p-4 sm:p-6 lg:grid-cols-[20rem_minmax(0,1fr)]">
      <div>
        <div className="flex items-center justify-between"><h2 className="text-lg font-semibold tracking-tight">Macros</h2><Button size="sm"><Plus />New</Button></div>
        <ul className="mt-4 space-y-1.5">
          {MACROS.map((x) => (
            <li key={x.id}><AriaButton onPress={() => setSel(x.id)} className={cn("flex w-full items-center gap-3 rounded-xl border px-3 py-3 text-left outline-none data-[focus-visible]:ring-2 data-[focus-visible]:ring-ring", sel === x.id ? "border-primary/40 bg-primary/[0.05]" : "bg-card data-[hovered]:border-foreground/20")}><Bolt className="size-4 text-primary" /><span className="min-w-0 flex-1"><span className="block truncate text-sm font-medium">{x.name}</span><span className="text-xs text-muted-foreground">{x.cat} · used {x.uses}×</span></span></AriaButton></li>
          ))}
        </ul>
      </div>
      <div key={sel} className="animate-fade-in space-y-4 rounded-2xl border bg-card p-5">
        <div className="grid gap-4 sm:grid-cols-2">
          <UiTextField label="Name" defaultValue={m.name} />
          <Select label="Category" defaultSelectedKey={m.cat}>{["Billing", "Technical", "How-to", "Product"].map((c) => <SelectItem key={c} id={c}>{c}</SelectItem>)}</Select>
        </div>
        <UiTextField label="Reply" multiline rows={8} defaultValue={m.body} description="Placeholders: {{first_name}}, {{amount}}, {{ticket_id}}" />
        <div className="rounded-xl bg-muted/50 p-4 text-sm">
          <p className="text-xs font-medium text-muted-foreground">Actions when applied</p>
          <ul className="mt-2 space-y-1.5"><li className="flex items-center gap-2"><Tag className="size-3.5 text-muted-foreground" />Add tag <b className="font-medium">{m.cat.toLowerCase()}</b></li><li className="flex items-center gap-2"><User className="size-3.5 text-muted-foreground" />Assign to <b className="font-medium">current agent</b></li><li className="flex items-center gap-2"><Clock className="size-3.5 text-muted-foreground" />Set status to <b className="font-medium">Pending</b></li></ul>
        </div>
        <div className="flex justify-end gap-2"><Button variant="outline">Duplicate</Button><Button>Save macro</Button></div>
      </div>
    </div>
  )
}

function ReportsScreen() {
  const days = ["Mon", "Tue", "Wed", "Thu", "Fri", "Sat", "Sun"]
  return (
    <div className="flex flex-col gap-4 p-4 sm:p-6">
      <div className="grid grid-cols-2 gap-4 lg:grid-cols-4">
        {[["New tickets", "1,284", "+6%"], ["First response", "14m", "−22%"], ["Resolution time", "5.2h", "−9%"], ["CSAT", "96%", "+1.4 pts"]].map(([l, v, d]) => (
          <div key={l} className="rounded-xl border bg-card p-5 shadow-xs"><p className="text-sm text-muted-foreground">{l}</p><p className="mt-1 text-2xl font-semibold tabular-nums tracking-tight">{v}</p><p className="mt-1 text-xs font-medium text-success">{d} <span className="font-normal text-muted-foreground">vs last week</span></p></div>
        ))}
      </div>
      <div className="grid gap-4 lg:grid-cols-2">
        <section className="rounded-xl border bg-card p-5 shadow-xs"><h3 className="text-sm font-medium">Volume by channel</h3><BarChart className="mt-4" data={days.map((d, i) => ({ day: d, Email: [120, 140, 132, 128, 110, 40, 32][i], Chat: [80, 96, 102, 90, 88, 30, 22][i], Web: [30, 28, 35, 32, 26, 12, 10][i] }))} index="day" series={["Email", "Chat", "Web"]} type="stacked" height={240} showLegend /></section>
        <section className="rounded-xl border bg-card p-5 shadow-xs"><h3 className="text-sm font-medium">Median first response (minutes)</h3><AreaChart className="mt-4" data={days.map((d, i) => ({ day: d, minutes: [22, 18, 16, 15, 14, 31, 28][i] }))} index="day" series={[{ key: "minutes", label: "Minutes" }]} height={240} /></section>
      </div>
      <section className="rounded-xl border bg-card shadow-xs">
        <h3 className="border-b px-5 py-3 text-sm font-medium">Agent leaderboard</h3>
        <div className="overflow-x-auto">
          <table className="w-full min-w-[520px] text-sm">
            <thead className="text-left text-xs text-muted-foreground"><tr><th className="px-5 py-2 font-medium">Agent</th><th className="px-5 py-2 text-right font-medium">Solved</th><th className="px-5 py-2 text-right font-medium">First response</th><th className="px-5 py-2 text-right font-medium">CSAT</th></tr></thead>
            <tbody className="divide-y">{[["Sam Rivera", 142, "9m", "98%"], ["Leo Park", 131, "12m", "97%"], ["Ines Duarte", 118, "15m", "95%"], ["Kai Moreno", 96, "18m", "94%"]].map(([n, s, f, c]) => (
              <tr key={n as string}><td className="px-5 py-3"><span className="flex items-center gap-2.5"><Avatar name={n as string} size="xs" />{n}</span></td><td className="px-5 py-3 text-right tabular-nums">{s}</td><td className="px-5 py-3 text-right tabular-nums">{f}</td><td className="px-5 py-3 text-right tabular-nums">{c}</td></tr>
            ))}</tbody>
          </table>
        </div>
      </section>
    </div>
  )
}

const VIEWS = ["Your open tickets", "All open", "Unassigned", "Solved"]

function SettingsScreen() {
  return (
    <div className="mx-auto w-full max-w-2xl p-4 sm:p-6">
      <h2 className="text-lg font-semibold tracking-tight">Workspace settings</h2>
      <p className="text-sm text-muted-foreground">How Harbor routes and answers tickets for Northwind Support.</p>
      <form className="mt-6 grid gap-4 rounded-xl border bg-card p-5" onSubmit={(e) => { e.preventDefault(); toast.success("Settings saved") }}>
        <UiTextField label="Support email" defaultValue="support@northwind.io" />
        <UiTextField label="Business hours" defaultValue="Mon–Fri, 8:00–18:00 CET" />
        <UiTextField label="First-response target" defaultValue="1 hour" />
        <div className="flex justify-end"><Button type="submit" size="sm">Save changes</Button></div>
      </form>
    </div>
  )
}

export default function TemplateHelpDesk() {
  const [screen, setScreenRaw] = React.useState<Screen>("tickets")
  const [visit, setVisit] = React.useState(0)
  const setScreen = (s: Screen) => { setScreenRaw(s); setVisit((v) => v + 1) }
  const [team, setTeam] = React.useState("Northwind Support")
  const [presence, setPresence] = React.useState<"Online" | "Away">("Online")
  const [draft, setDraft] = React.useState({ subject: "", email: "", text: "" })
  const [view, setView] = React.useState(VIEWS[0])
  const [tickets, setTickets] = React.useState(TICKETS)
  const createTicket = () => {
    const id = Math.max(...tickets.map((t) => t.id)) + 1
    const email = draft.email.trim() || "customer@example.com"
    const who = email.split("@")[0]!.replace(/[._]/g, " ").replace(/\\b\\w/g, (c) => c.toUpperCase())
    setTickets((ts) => [{ id, subject: draft.subject.trim() || "New request", customer: who, email, company: email.split("@")[1]?.split(".")[0] ?? "—", plan: "Free", channel: "Web", status: "Open", prio: "Normal", sla: "4h", assignee: "You", tags: [], updated: "now", unread: true, messages: [{ from: "customer", who, text: draft.text.trim() || "(no message)", time: "now" }] }, ...ts])
    setDraft({ subject: "", email: "", text: "" })
    setView(VIEWS[0]); setScreen("tickets")
    toast.success(\`Ticket #\${id} created\`, { description: "Assigned to you." })
  }
  const count = (v: string) => tickets.filter((t) => (v === "Your open tickets" ? t.assignee === "You" && t.status !== "Solved" : v === "Unassigned" ? !t.assignee : v === "Solved" ? t.status === "Solved" : t.status !== "Solved")).length

  return (
    <SidebarProvider className="h-svh min-h-[600px]">
      <Sidebar collapsible="icon" aria-label="Harbor navigation">
        <SidebarHeader>
          <SidebarMenu><SidebarMenuItem><MenuTrigger><SidebarMenuButton size="lg" tooltip="Harbor"><span className="grid size-8 shrink-0 place-items-center rounded-lg bg-info text-white"><Users className="size-4" /></span><span className="grid min-w-0 flex-1 leading-tight"><span className="truncate font-semibold">Harbor</span><span className="truncate text-xs text-sidebar-foreground/60">{team}</span></span><ChevronDown className="ml-auto size-4 text-sidebar-foreground/50" /></SidebarMenuButton>
            <MenuPopover placement="bottom start" className="w-56">
              <Menu aria-label="Team" selectionMode="single" selectedKeys={[team]} onSelectionChange={(k) => { const v = [...k][0]; if (v) { setTeam(String(v)); toast(\`Switched to \${String(v)}\`) } }}>
                <MenuItem id="Northwind Support">Northwind Support</MenuItem>
                <MenuItem id="Northwind Billing">Northwind Billing</MenuItem>
              </Menu>
            </MenuPopover>
          </MenuTrigger></SidebarMenuItem></SidebarMenu>
        </SidebarHeader>
        <SidebarContent>
          <SidebarGroup>
            <SidebarMenu>
              <NavButton id="tickets" label="Tickets" icon={<Inbox />} badge={count("All open")} active={screen === "tickets"} onSelect={setScreen} />
              <NavButton id="macros" label="Macros" icon={<Zap />} active={screen === "macros"} onSelect={setScreen} />
              <NavButton id="reports" label="Reports" icon={<BarChart3 />} active={screen === "reports"} onSelect={setScreen} />
            </SidebarMenu>
          </SidebarGroup>
          <SidebarGroup>
            <SidebarGroupLabel>Views</SidebarGroupLabel>
            <SidebarMenu>
              {VIEWS.map((v) => <ViewButton key={v} label={v} count={count(v)} active={screen === "tickets" && view === v} onPress={() => { setView(v); setScreen("tickets") }} />)}
            </SidebarMenu>
          </SidebarGroup>
        </SidebarContent>
        <SidebarFooter>
          <SidebarMenu>
            <SidebarMenuItem><SidebarMenuButton icon={<Settings />} isActive={screen === "settings"} onPress={() => setScreen("settings")}>Settings</SidebarMenuButton></SidebarMenuItem>
            <SidebarMenuItem><MenuTrigger><SidebarMenuButton size="lg" tooltip="Sam Rivera"><Avatar name="Sam Rivera" size="sm" status={presence === "Online" ? "online" : "away"} /><span className="grid min-w-0 flex-1 leading-tight"><span className="truncate text-sm font-medium">Sam Rivera</span><span className="truncate text-xs text-sidebar-foreground/60">{presence} · {count("Your open tickets")} open</span></span></SidebarMenuButton>
              <MenuPopover placement="top start" className="w-56">
                <Menu aria-label="Status" selectionMode="single" selectedKeys={[presence]} onSelectionChange={(k) => { const v = [...k][0]; if (v) { setPresence(v as "Online" | "Away"); toast(v === "Away" ? "You're away. New tickets go to the team." : "You're online") } }}>
                  <MenuItem id="Online" description="Receive new tickets">Online</MenuItem>
                  <MenuItem id="Away" description="Pause assignment">Away</MenuItem>
                </Menu>
              </MenuPopover>
            </MenuTrigger></SidebarMenuItem>
          </SidebarMenu>
        </SidebarFooter>
        <SidebarRail />
      </Sidebar>
      <SidebarInset className="overflow-hidden">
        <header className="flex h-12 shrink-0 items-center gap-2 border-b px-3">
          <SidebarTrigger className="-ml-1" />
          <h1 className="truncate text-sm font-semibold">{screen === "tickets" ? view : screen === "macros" ? "Macros" : screen === "settings" ? "Settings" : "Reports"}</h1>
          {screen === "tickets" ? <Badge variant="secondary" size="sm">{count(view)}</Badge> : null}
          <div className="flex-1" />
          {screen === "tickets" ? <span className="hidden items-center gap-1.5 text-xs text-muted-foreground sm:flex"><AlertCircle className="size-3.5 text-destructive" />1 SLA breached</span> : null}
          <Dialog>
            <Button size="xs"><Plus />New ticket</Button>
            <DialogContent aria-label="New ticket">
              {({ close }) => (
                <form onSubmit={(e) => { e.preventDefault(); createTicket(); close() }}>
                  <DialogHeader><DialogTitle>New ticket</DialogTitle></DialogHeader>
                  <DialogBody className="grid gap-4">
                    <UiTextField label="Customer email" type="email" value={draft.email} onChange={(email) => setDraft((d) => ({ ...d, email }))} placeholder="jordan@acme.com" isRequired autoFocus />
                    <UiTextField label="Subject" value={draft.subject} onChange={(subject) => setDraft((d) => ({ ...d, subject }))} isRequired />
                    <UiTextField label="Message" multiline rows={4} value={draft.text} onChange={(text) => setDraft((d) => ({ ...d, text }))} />
                  </DialogBody>
                  <DialogFooter><Button variant="outline" onPress={close}>Cancel</Button><Button type="submit">Create ticket</Button></DialogFooter>
                </form>
              )}
            </DialogContent>
          </Dialog>
        </header>
        <div key={\`\${screen}-\${visit}\`} className="flex min-h-0 flex-1 animate-fade-in flex-col overflow-y-auto">
          {screen === "tickets" && <TicketsScreen tickets={tickets} setTickets={setTickets} view={view} />}
          {screen === "macros" && <MacrosScreen />}
          {screen === "reports" && <ReportsScreen />}
          {screen === "settings" && <SettingsScreen />}
        </div>
      </SidebarInset>
      <Toaster />
    </SidebarProvider>
  )
}

function ViewButton({ label, count, active, onPress }: { label: string; count: number; active: boolean; onPress: () => void }) {
  const { isMobile, setOpenMobile } = useSidebar()
  return (
    <SidebarMenuItem>
      <SidebarMenuButton isActive={active} tooltip={label} onPress={() => { onPress(); if (isMobile) setOpenMobile(false) }}>
        <span className={cn("ml-1 size-1.5 shrink-0 rounded-full", active ? "bg-primary" : "bg-sidebar-foreground/30")} />
        <span className="flex-1 truncate">{label}</span>
        <span className="text-xs tabular-nums text-sidebar-foreground/50">{count}</span>
      </SidebarMenuButton>
    </SidebarMenuItem>
  )
}
`;export{e as default};