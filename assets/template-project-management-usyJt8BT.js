var e=`// SPDX-License-Identifier: MIT
// Copyright (c) 2026 Senova Systems LLC and contributors
"use client"
import * as React from "react"
import { Button as AriaButton, Dialog as AriaDialog, Heading, Modal, ModalOverlay } from "react-aria-components"
import { OctagonAlert as AlertOctagon, AtSign, BarChart2, Box, ChevronsUpDown, Circle, CircleCheck, CircleDashed, CircleDot, Clock, Inbox, KanbanSquare, Layers, ListFilter, Map as MapIcon, MessageSquare, Minus, Plus, RefreshCcw, Search, Signal as SignalHigh, Signal as SignalLow, Signal as SignalMedium, Timer, UserCircle as UserCircle2, X } from "@/components/ui/icons"
import {
  Sidebar, SidebarContent, SidebarFooter, SidebarGroup, SidebarGroupLabel, SidebarHeader, SidebarInset, SidebarMenu, SidebarMenuButton,
  SidebarMenuItem, SidebarProvider, SidebarRail, SidebarTrigger, useSidebar,
} from "@/components/ui/sidebar"
import { CommandDialog, CommandGroup, CommandItem, useCommandShortcut } from "@/components/ui/command"
import { Kanban, type KanbanColumn } from "@/components/ui/kanban"
import { LineChart } from "@/components/ui/line-chart"
import { Avatar } from "@/components/ui/avatar"
import { Badge } from "@/components/ui/badge"
import { Button } from "@/components/ui/button"
import { Kbd } from "@/components/ui/kbd"
import { Menu, MenuItem, MenuPopover, MenuTrigger } from "@/components/ui/menu"
import { cn } from "@/lib/utils"
import { Toaster, toast } from "@/components/ui/toast"
import type { Meta } from "@/lib/meta"

export const meta = {
  title: "Template: project management (Linear-style)",
  description: "Trace, a keyboard-first issue tracker: inbox with notification preview, My issues grouped by status, a drag-and-drop board, a quarter roadmap timeline and cycles with burn-up chart, plus issue sheet and ⌘K palette.",
  category: "Templates",
  tags: ["template", "project management", "issues", "linear", "kanban", "roadmap", "cycles", "sprints", "app"],
  agent: "Starting point for an issue tracker. Replace ISSUES, PROJECTS and NOTIFICATIONS with API data. Screens switch via state; clicking any issue opens the issue sheet where status and priority can change. ⌘K opens the palette; sidebar collapses (⌘B) and becomes a sheet on mobile.",
  height: 860,
} satisfies Meta

type Screen = "inbox" | "my" | "board" | "roadmap" | "cycles"
type Status = "backlog" | "todo" | "progress" | "review" | "done"
type Priority = "urgent" | "high" | "medium" | "low" | "none"
interface Issue { id: string; columnId: Status; title: string; priority: Priority; assignee: string; labels: string[]; project: string; estimate: number; updated: string }

const ME = "Ava Lindqvist"
const ISSUES: Issue[] = [
  { id: "TRC-482", columnId: "progress", title: "Offline edits lost when sync reconnects mid-save", priority: "urgent", assignee: ME, labels: ["Bug"], project: "Sync v3", estimate: 3, updated: "12m" },
  { id: "TRC-479", columnId: "todo", title: "Keyboard shortcut sheet for the editor", priority: "medium", assignee: ME, labels: ["Feature"], project: "Editor", estimate: 2, updated: "1h" },
  { id: "TRC-476", columnId: "review", title: "Migrate search to the new tokenizer", priority: "high", assignee: "Marcus Ode", labels: ["Infra"], project: "Search", estimate: 5, updated: "2h" },
  { id: "TRC-475", columnId: "progress", title: "Conflict banner copy and design", priority: "medium", assignee: ME, labels: ["Design"], project: "Sync v3", estimate: 1, updated: "3h" },
  { id: "TRC-471", columnId: "done", title: "Weekly digest email redesign", priority: "low", assignee: "Kai Moreno", labels: ["Design"], project: "Growth", estimate: 2, updated: "1d" },
  { id: "TRC-468", columnId: "todo", title: "Rate-limit public API per workspace", priority: "high", assignee: "Noor Haddad", labels: ["Infra"], project: "API", estimate: 3, updated: "1d" },
  { id: "TRC-466", columnId: "review", title: "Inline comments on checklist items", priority: "medium", assignee: ME, labels: ["Feature"], project: "Editor", estimate: 3, updated: "1d" },
  { id: "TRC-463", columnId: "backlog", title: "Import from Notion: databases and relations", priority: "none", assignee: "Lena Fischer", labels: ["Feature"], project: "Growth", estimate: 8, updated: "2d" },
  { id: "TRC-460", columnId: "todo", title: "Crash on iPad when rotating with keyboard open", priority: "urgent", assignee: "Marcus Ode", labels: ["Bug", "iOS"], project: "Mobile", estimate: 2, updated: "2d" },
  { id: "TRC-457", columnId: "done", title: "Ship incremental indexing", priority: "high", assignee: ME, labels: ["Infra"], project: "Search", estimate: 5, updated: "3d" },
  { id: "TRC-455", columnId: "backlog", title: "Dark mode for embedded widgets", priority: "low", assignee: "Kai Moreno", labels: ["Design"], project: "Editor", estimate: 2, updated: "4d" },
  { id: "TRC-451", columnId: "done", title: "Presence avatars in shared docs", priority: "medium", assignee: "Lena Fischer", labels: ["Feature"], project: "Sync v3", estimate: 3, updated: "5d" },
]

const STATUS: { id: Status; title: string; icon: React.ReactNode; tone: KanbanColumn["tone"] }[] = [
  { id: "backlog", title: "Backlog", icon: <CircleDashed className="size-3.5 text-muted-foreground" />, tone: "neutral" },
  { id: "todo", title: "Todo", icon: <Circle className="size-3.5 text-muted-foreground" />, tone: "neutral" },
  { id: "progress", title: "In Progress", icon: <CircleDot className="size-3.5 text-warning" />, tone: "warning" },
  { id: "review", title: "In Review", icon: <CircleDot className="size-3.5 text-success" />, tone: "success" },
  { id: "done", title: "Done", icon: <CircleCheck className="size-3.5 text-chart-5" />, tone: "violet" },
]
const statusOf = (s: Status) => STATUS.find((x) => x.id === s)!
const PRIORITY: Record<Priority, { label: string; icon: React.ReactNode }> = {
  urgent: { label: "Urgent", icon: <AlertOctagon className="size-3.5 text-destructive" /> },
  high: { label: "High", icon: <SignalHigh className="size-3.5" /> },
  medium: { label: "Medium", icon: <SignalMedium className="size-3.5" /> },
  low: { label: "Low", icon: <SignalLow className="size-3.5" /> },
  none: { label: "No priority", icon: <Minus className="size-3.5 text-muted-foreground" /> },
}
const labelTone: Record<string, string> = { Bug: "bg-destructive", Feature: "bg-info", Infra: "bg-chart-5", Design: "bg-success", iOS: "bg-warning" }

const NOTIFICATIONS = [
  { id: "n1", issue: "TRC-482", who: "Marcus Ode", kind: "comment", text: "I can reproduce this on a throttled connection. The save promise resolves before the op log flushes.", time: "12m", unread: true },
  { id: "n2", issue: "TRC-476", who: "Marcus Ode", kind: "review", text: "requested your review on the tokenizer migration.", time: "2h", unread: true },
  { id: "n3", issue: "TRC-466", who: "Lena Fischer", kind: "mention", text: "@Ava can you check the hover state on the comment marker?", time: "1d", unread: false },
  { id: "n4", issue: "TRC-457", who: "Noor Haddad", kind: "status", text: "moved Ship incremental indexing to Done.", time: "3d", unread: false },
]

const PROJECTS = [
  { name: "Sync v3", lead: ME, start: 0, end: 7, progress: 64, tone: "bg-primary" },
  { name: "Search", lead: "Marcus Ode", start: 1, end: 5, progress: 82, tone: "bg-chart-5" },
  { name: "Editor", lead: "Kai Moreno", start: 3, end: 10, progress: 35, tone: "bg-info" },
  { name: "Mobile", lead: "Marcus Ode", start: 5, end: 12, progress: 12, tone: "bg-warning" },
  { name: "API", lead: "Noor Haddad", start: 6, end: 11, progress: 20, tone: "bg-success" },
  { name: "Growth", lead: "Lena Fischer", start: 8, end: 13, progress: 5, tone: "bg-chart-2" },
]
const WEEKS = ["Nov 2", "Nov 9", "Nov 16", "Nov 23", "Nov 30", "Dec 7", "Dec 14", "Dec 21", "Dec 28", "Jan 4", "Jan 11", "Jan 18", "Jan 25"]

function NavButton({ id, label, icon, badge, active, onSelect }: { id: Screen; label: string; icon: React.ReactNode; badge?: number; active: boolean; onSelect: (s: Screen) => void }) {
  const { isMobile, setOpenMobile } = useSidebar()
  return (
    <SidebarMenuItem>
      <SidebarMenuButton isActive={active} icon={icon} badge={badge} onPress={() => { onSelect(id); if (isMobile) setOpenMobile(false) }}>{label}</SidebarMenuButton>
    </SidebarMenuItem>
  )
}

function IssueRow({ issue, onOpen }: { issue: Issue; onOpen: (i: Issue) => void }) {
  return (
    <AriaButton onPress={() => onOpen(issue)} className="group flex w-full items-center gap-3 border-b px-4 py-2 text-left text-sm outline-none transition-colors data-[hovered]:bg-muted/60 data-[focus-visible]:bg-muted sm:px-6">
      <span className="[&_svg]:text-muted-foreground" title={PRIORITY[issue.priority].label}>{PRIORITY[issue.priority].icon}</span>
      <span className="hidden w-16 shrink-0 font-mono text-xs text-muted-foreground sm:block">{issue.id}</span>
      {statusOf(issue.columnId).icon}
      <span className={cn("min-w-0 flex-1 break-words", issue.columnId === "done" && "text-muted-foreground")}>{issue.title}</span>
      <span className="hidden items-center gap-1.5 md:flex">
        {issue.labels.map((l) => <span key={l} className="flex items-center gap-1.5 rounded-full border px-2 py-0.5 text-[11px] text-muted-foreground"><span className={cn("size-1.5 rounded-full", labelTone[l])} />{l}</span>)}
      </span>
      <span className="hidden w-20 text-right text-xs text-muted-foreground lg:block">{issue.project}</span>
      <Avatar name={issue.assignee} size="xs" />
    </AriaButton>
  )
}

function InboxScreen({ onOpen, issues }: { onOpen: (i: Issue) => void; issues: Issue[] }) {
  const [sel, setSel] = React.useState("n1")
  const [read, setRead] = React.useState<Set<string>>(new Set())
  const n = NOTIFICATIONS.find((x) => x.id === sel)!
  const issue = issues.find((i) => i.id === n.issue)!
  return (
    <div className="grid min-h-0 flex-1 md:grid-cols-[22rem_minmax(0,1fr)]">
      <ul className="border-b md:border-b-0 md:border-r">
        {NOTIFICATIONS.map((x) => {
          const unread = x.unread && !read.has(x.id)
          return (
            <li key={x.id}>
              <AriaButton onPress={() => { setSel(x.id); setRead((r) => new Set(r).add(x.id)) }} className={cn("flex w-full gap-3 border-b px-4 py-3 text-left outline-none transition-colors data-[focus-visible]:bg-muted", sel === x.id ? "bg-accent" : "data-[hovered]:bg-muted/50")}>
                <Avatar name={x.who} size="sm" />
                <span className="min-w-0 flex-1">
                  <span className="flex items-center justify-between gap-2 text-sm"><span className={cn("truncate", unread && "font-semibold")}>{issues.find((i) => i.id === x.issue)?.title}</span><span className="shrink-0 text-xs text-muted-foreground">{x.time}</span></span>
                  <span className="mt-0.5 block truncate text-xs text-muted-foreground">{x.who.split(" ")[0]} {x.kind === "comment" ? "commented" : x.kind === "mention" ? "mentioned you" : x.kind === "review" ? "requested review" : "changed status"}</span>
                </span>
                {unread ? <span className="mt-1.5 size-2 shrink-0 rounded-full bg-primary" /> : null}
              </AriaButton>
            </li>
          )
        })}
      </ul>
      <div key={sel} className="animate-fade-in p-6">
        <p className="font-mono text-xs text-muted-foreground">{issue.id}</p>
        <h2 className="mt-1 text-xl font-semibold tracking-tight">{issue.title}</h2>
        <div className="mt-3 flex flex-wrap items-center gap-2 text-xs">
          <span className="flex items-center gap-1.5 rounded-md border px-2 py-1">{statusOf(issue.columnId).icon}{statusOf(issue.columnId).title}</span>
          <span className="flex items-center gap-1.5 rounded-md border px-2 py-1">{PRIORITY[issue.priority].icon}{PRIORITY[issue.priority].label}</span>
          <span className="flex items-center gap-1.5 rounded-md border px-2 py-1"><Avatar name={issue.assignee} size="xs" className="[&>span]:size-4 [&>span]:text-[8px]" />{issue.assignee}</span>
        </div>
        <div className="mt-6 flex gap-3 rounded-xl border bg-card p-4">
          <Avatar name={n.who} size="sm" />
          <div className="min-w-0 text-sm"><p><span className="font-medium">{n.who}</span> <span className="text-muted-foreground">· {n.time} ago</span></p><p className="mt-1 leading-relaxed">{n.text}</p></div>
        </div>
        <div className="mt-4 flex gap-2"><Button size="sm" onPress={() => onOpen(issue)}>Open issue</Button><Button size="sm" variant="outline">Reply</Button><Button size="sm" variant="ghost">Snooze</Button></div>
      </div>
    </div>
  )
}

function MyIssues({ issues, onOpen }: { issues: Issue[]; onOpen: (i: Issue) => void }) {
  const [tab, setTab] = React.useState<"assigned" | "all">("assigned")
  const list = issues.filter((i) => tab === "all" || i.assignee === ME)
  return (
    <div className="flex flex-col">
      <div className="flex items-center gap-1 border-b px-4 py-2 sm:px-6">
        {(["assigned", "all"] as const).map((t) => (
          <AriaButton key={t} onPress={() => setTab(t)} className={cn("h-7 rounded-md px-2.5 text-sm outline-none data-[focus-visible]:ring-2 data-[focus-visible]:ring-ring", tab === t ? "bg-accent font-medium" : "text-muted-foreground data-[hovered]:text-foreground")}>{t === "assigned" ? "Assigned to me" : "All issues"}</AriaButton>
        ))}
        <div className="flex-1" />
        <Button variant="ghost" size="xs"><ListFilter />Filter</Button>
      </div>
      {STATUS.slice().reverse().filter((s) => s.id !== "done").concat(statusOf("done")).map((s) => {
        const rows = list.filter((i) => i.columnId === s.id)
        if (!rows.length) return null
        return (
          <section key={s.id}>
            <h3 className="flex items-center gap-2 border-b bg-muted/40 px-4 py-1.5 text-xs font-medium sm:px-6">{s.icon}{s.title}<span className="text-muted-foreground">{rows.length}</span></h3>
            {rows.map((i) => <IssueRow key={i.id} issue={i} onOpen={onOpen} />)}
          </section>
        )
      })}
    </div>
  )
}

function Board({ issues, setIssues, onOpen }: { issues: Issue[]; setIssues: (i: Issue[]) => void; onOpen: (i: Issue) => void }) {
  return (
    <div className="overflow-x-auto p-4 sm:p-6">
      <Kanban
        columns={STATUS.map((s) => ({ id: s.id, title: s.title, tone: s.tone }))}
        items={issues}
        onItemsChange={setIssues}
        columnWidth={264}
        getTextValue={(i) => \`\${i.id} \${i.title}\`}
        onCardAction={onOpen}
        renderCard={(i) => (
          <div className="space-y-2.5">
            <div className="flex items-center justify-between text-xs text-muted-foreground"><span className="font-mono">{i.id}</span><Avatar name={i.assignee} size="xs" /></div>
            <p className="text-sm font-medium leading-snug">{i.title}</p>
            <div className="flex flex-wrap items-center gap-1.5">
              <span className="grid size-5 place-items-center rounded border [&_svg]:text-muted-foreground">{PRIORITY[i.priority].icon}</span>
              {i.labels.map((l) => <span key={l} className="flex items-center gap-1 rounded-full border px-1.5 py-0.5 text-[10px] text-muted-foreground"><span className={cn("size-1.5 rounded-full", labelTone[l])} />{l}</span>)}
              <span className="ml-auto text-[11px] text-muted-foreground">{i.estimate} pts</span>
            </div>
          </div>
        )}
      />
    </div>
  )
}

function Roadmap({ focus }: { focus?: string }) {
  const now = 4.3
  return (
    <div className="p-4 sm:p-6">
      <div className="overflow-x-auto rounded-xl border bg-card">
        <div className="min-w-[820px]">
          <div className="grid grid-cols-[11rem_1fr] border-b text-xs text-muted-foreground">
            <div className="px-4 py-2.5 font-medium">Project</div>
            <div className="relative grid" style={{ gridTemplateColumns: \`repeat(\${WEEKS.length}, minmax(0,1fr))\` }}>
              {WEEKS.map((w) => <div key={w} className="border-l px-2 py-2.5">{w}</div>)}
            </div>
          </div>
          {PROJECTS.map((p) => (
            <div key={p.name} className={cn("grid grid-cols-[11rem_1fr] border-b transition-colors last:border-b-0", focus === p.name && "bg-primary/[0.06]")}>
              <div className="flex items-center gap-2.5 px-4 py-3"><Box className="size-4 text-muted-foreground" /><div className="min-w-0"><p className="truncate text-sm font-medium">{p.name}</p><p className="truncate text-xs text-muted-foreground">{p.lead}</p></div></div>
              <div className="relative">
                <div className="absolute inset-0 grid" style={{ gridTemplateColumns: \`repeat(\${WEEKS.length}, minmax(0,1fr))\` }}>{WEEKS.map((w) => <div key={w} className="border-l" />)}</div>
                <div className="absolute inset-y-0 w-px bg-primary" style={{ left: \`\${(now / WEEKS.length) * 100}%\` }} />
                <div className="absolute top-1/2 h-7 -translate-y-1/2 overflow-hidden rounded-md border bg-background shadow-xs" style={{ left: \`calc(\${(p.start / WEEKS.length) * 100}% + 4px)\`, width: \`calc(\${((p.end - p.start) / WEEKS.length) * 100}% - 8px)\` }}>
                  <div className={cn("h-full opacity-25", p.tone)} style={{ width: \`\${p.progress}%\` }} />
                  <span className="absolute inset-0 flex items-center gap-2 px-2.5 text-xs font-medium"><span className={cn("size-2 rounded-full", p.tone)} />{p.progress}%</span>
                </div>
              </div>
            </div>
          ))}
        </div>
      </div>
      <p className="mt-3 flex items-center gap-2 text-xs text-muted-foreground"><span className="h-3 w-px bg-primary" />Today, Dec 2 · bars show planned dates, fill shows completion</p>
    </div>
  )
}

function Cycles({ issues, onOpen }: { issues: Issue[]; onOpen: (i: Issue) => void }) {
  const days = ["Nov 23", "Nov 24", "Nov 25", "Nov 26", "Nov 27", "Nov 30", "Dec 1", "Dec 2", "Dec 3", "Dec 4"]
  const data = days.map((d, i) => ({ day: d, Scope: [34, 34, 36, 36, 38, 38, 39, 39, 39, 39][i], Completed: i <= 7 ? [0, 3, 5, 9, 12, 16, 19, 23][i] : null, Target: Math.round((39 / 9) * i) }))
  const inCycle = issues.filter((i) => i.columnId !== "backlog")
  return (
    <div className="flex flex-col gap-4 p-4 sm:p-6">
      <div className="grid gap-4 lg:grid-cols-[minmax(0,1.5fr)_minmax(0,1fr)]">
        <section className="rounded-xl border bg-card p-5">
          <div className="flex items-start justify-between">
            <div><p className="text-xs text-muted-foreground">Current cycle</p><h3 className="text-lg font-semibold tracking-tight">Cycle 42 · Nov 23 – Dec 4</h3></div>
            <Badge variant="soft" size="sm"><Timer />2 days left</Badge>
          </div>
          <LineChart className="mt-4" data={data} index="day" series={[{ key: "Scope", color: "var(--color-muted-foreground)" }, { key: "Completed", color: "var(--color-primary)" }, { key: "Target", color: "var(--color-border)" }]} height={220} showLegend connectNulls={false} />
        </section>
        <section className="grid grid-cols-2 gap-4">
          {[["Scope", "39 pts", "+5 added"], ["Completed", "23 pts", "59%"], ["In progress", "9 pts", "4 issues"], ["Velocity", "31 pts", "3-cycle avg"]].map(([l, v, d]) => (
            <div key={l} className="rounded-xl border bg-card p-4"><p className="text-xs text-muted-foreground">{l}</p><p className="mt-1 text-xl font-semibold tabular-nums tracking-tight">{v}</p><p className="text-xs text-muted-foreground">{d}</p></div>
          ))}
        </section>
      </div>
      <section className="overflow-hidden rounded-xl border bg-card">
        <h3 className="border-b px-4 py-2.5 text-sm font-medium sm:px-6">Issues in cycle <span className="text-muted-foreground">{inCycle.length}</span></h3>
        {inCycle.slice(0, 7).map((i) => <IssueRow key={i.id} issue={i} onOpen={onOpen} />)}
      </section>
      <section className="grid gap-3 sm:grid-cols-3">
        {[["Cycle 43", "Dec 7 – Dec 18", "Upcoming · 12 issues"], ["Cycle 41", "Nov 9 – Nov 20", "Completed · 94%"], ["Cycle 40", "Oct 26 – Nov 6", "Completed · 88%"]].map(([n, d, s]) => (
          <div key={n} className="flex items-center gap-3 rounded-xl border bg-card p-4"><RefreshCcw className="size-4 text-muted-foreground" /><div><p className="text-sm font-medium">{n} <span className="font-normal text-muted-foreground">· {d}</span></p><p className="text-xs text-muted-foreground">{s}</p></div></div>
        ))}
      </section>
    </div>
  )
}

function IssueSheet({ issue, onClose, onChange }: { issue: Issue | null; onClose: () => void; onChange: (i: Issue) => void }) {
  return (
    <ModalOverlay isOpen={!!issue} onOpenChange={(o) => !o && onClose()} isDismissable className="fixed inset-0 z-50 bg-black/30 data-[entering]:animate-fade-in data-[exiting]:animate-fade-out">
      <Modal className="fixed inset-y-0 right-0 w-full max-w-lg border-l bg-background shadow-xl outline-none data-[entering]:animate-slide-in-right data-[exiting]:animate-slide-out-right">
        <AriaDialog aria-label={issue?.title ?? "Issue"} className="flex h-full flex-col outline-none">
          {issue ? (
            <>
              <div className="flex items-center justify-between border-b px-5 py-3">
                <span className="font-mono text-xs text-muted-foreground">{issue.project} › {issue.id}</span>
                <Button variant="ghost" size="icon-sm" aria-label="Close" onPress={onClose}><X /></Button>
              </div>
              <div className="flex-1 overflow-y-auto p-5">
                <Heading slot="title" className="text-xl font-semibold tracking-tight">{issue.title}</Heading>
                <p className="mt-3 text-sm leading-relaxed text-muted-foreground">When the connection drops while a save is in flight, the reconnect handler replays the op log from the last acknowledged version. Edits made in that window are not in the log yet and get discarded.</p>
                <div className="mt-6 space-y-4">
                  <div>
                    <p className="mb-2 text-xs font-medium text-muted-foreground">Status</p>
                    <div className="flex flex-wrap gap-1.5">
                      {STATUS.map((s) => <AriaButton key={s.id} onPress={() => onChange({ ...issue, columnId: s.id })} className={cn("flex h-7 items-center gap-1.5 rounded-md border px-2 text-xs outline-none data-[focus-visible]:ring-2 data-[focus-visible]:ring-ring", issue.columnId === s.id ? "border-foreground/30 bg-accent font-medium" : "text-muted-foreground data-[hovered]:text-foreground")}>{s.icon}{s.title}</AriaButton>)}
                    </div>
                  </div>
                  <div>
                    <p className="mb-2 text-xs font-medium text-muted-foreground">Priority</p>
                    <div className="flex flex-wrap gap-1.5">
                      {(Object.keys(PRIORITY) as Priority[]).map((p) => <AriaButton key={p} onPress={() => onChange({ ...issue, priority: p })} className={cn("flex h-7 items-center gap-1.5 rounded-md border px-2 text-xs outline-none data-[focus-visible]:ring-2 data-[focus-visible]:ring-ring", issue.priority === p ? "border-foreground/30 bg-accent font-medium" : "text-muted-foreground data-[hovered]:text-foreground")}>{PRIORITY[p].icon}{PRIORITY[p].label}</AriaButton>)}
                    </div>
                  </div>
                  <dl className="grid grid-cols-2 gap-3 rounded-xl border p-4 text-sm">
                    <div><dt className="text-xs text-muted-foreground">Assignee</dt><dd className="mt-1 flex items-center gap-2"><Avatar name={issue.assignee} size="xs" />{issue.assignee}</dd></div>
                    <div><dt className="text-xs text-muted-foreground">Estimate</dt><dd className="mt-1">{issue.estimate} points</dd></div>
                    <div><dt className="text-xs text-muted-foreground">Cycle</dt><dd className="mt-1">Cycle 42</dd></div>
                    <div><dt className="text-xs text-muted-foreground">Labels</dt><dd className="mt-1 flex gap-1">{issue.labels.map((l) => <span key={l} className="flex items-center gap-1 text-xs"><span className={cn("size-1.5 rounded-full", labelTone[l])} />{l}</span>)}</dd></div>
                  </dl>
                </div>
                <h3 className="mt-6 text-sm font-medium">Activity</h3>
                <ol className="mt-3 space-y-3 text-sm">
                  <li className="flex gap-3"><Avatar name="Marcus Ode" size="xs" /><p className="text-muted-foreground"><span className="font-medium text-foreground">Marcus Ode</span> commented · 12m<span className="mt-1 block rounded-lg border bg-card p-3 text-foreground">Reproduced on a throttled connection. The save promise resolves before the op log flushes.</span></p></li>
                  <li className="flex gap-3"><Avatar name={ME} size="xs" /><p className="text-muted-foreground"><span className="font-medium text-foreground">{ME}</span> moved to In Progress · 1h</p></li>
                </ol>
              </div>
              <div className="border-t p-3"><div className="flex items-center gap-2 rounded-lg border px-3 py-2 text-sm text-muted-foreground"><MessageSquare className="size-4" />Leave a comment…</div></div>
            </>
          ) : null}
        </AriaDialog>
      </Modal>
    </ModalOverlay>
  )
}

export default function TemplateProjectManagement() {
  const [screen, setScreenRaw] = React.useState<Screen>("my")
  const [visit, setVisit] = React.useState(0)
  const [focusProject, setFocusProject] = React.useState<string | undefined>(undefined)
  const [density, setDensity] = React.useState<"comfortable" | "compact">("comfortable")
  const [workspace, setWorkspace] = React.useState("Trace workspace")
  const setScreen = (s: Screen, project?: string) => { setScreenRaw(s); setFocusProject(project); setVisit((v) => v + 1) }
  const newIssue = () => {
    const n = Math.max(...issues.map((i) => Number(i.id.split("-")[1]))) + 1
    const issue: Issue = { id: \`TRC-\${n}\`, columnId: "todo", title: "Untitled issue", priority: "none", assignee: ME, labels: [], project: "Sync v3", estimate: 1, updated: "now" }
    setIssues((l) => [issue, ...l])
    setOpenId(issue.id)
    toast.success(\`TRC-\${n} created\`, { description: "Assigned to you in Todo." })
  }
  const [issues, setIssues] = React.useState(ISSUES)
  const [openId, setOpenId] = React.useState<string | null>(null)
  const [cmd, setCmd] = React.useState(false)
  useCommandShortcut(() => setCmd((o) => !o))
  const open = (i: Issue) => setOpenId(i.id)
  const openIssue = issues.find((i) => i.id === openId) ?? null
  const titles: Record<Screen, string> = { inbox: "Inbox", my: "My issues", board: "Board", roadmap: "Roadmap", cycles: "Cycles" }

  return (
    <SidebarProvider className="h-svh min-h-[600px]">
      <Sidebar collapsible="icon" aria-label="Trace navigation">
        <SidebarHeader>
          <SidebarMenu>
            <SidebarMenuItem>
              <MenuTrigger>
                <SidebarMenuButton size="lg" tooltip="Fieldnote">
                  <span className="grid size-8 shrink-0 place-items-center rounded-lg bg-gradient-to-br from-chart-5 to-info font-semibold text-white">F</span>
                  <span className="grid min-w-0 flex-1 leading-tight"><span className="truncate font-semibold">Fieldnote</span><span className="truncate text-xs text-sidebar-foreground/60">{workspace}</span></span>
                  <ChevronsUpDown className="ml-auto size-4 text-sidebar-foreground/50" />
                </SidebarMenuButton>
                <MenuPopover placement="bottom start" className="w-56">
                  <Menu aria-label="Workspace" selectionMode="single" selectedKeys={[workspace]} onSelectionChange={(k) => { const v = [...k][0]; if (v) { setWorkspace(String(v)); toast(\`Switched to \${String(v)}\`) } }}>
                    <MenuItem id="Trace workspace">Trace workspace</MenuItem>
                    <MenuItem id="Design workspace">Design workspace</MenuItem>
                  </Menu>
                </MenuPopover>
              </MenuTrigger>
            </SidebarMenuItem>
            <SidebarMenuItem>
              <SidebarMenuButton icon={<Search />} tooltip="Search" onPress={() => setCmd(true)}><span className="flex-1">Search</span><Kbd size="sm">⌘K</Kbd></SidebarMenuButton>
            </SidebarMenuItem>
          </SidebarMenu>
        </SidebarHeader>
        <SidebarContent>
          <SidebarGroup>
            <SidebarMenu>
              <NavButton id="inbox" label="Inbox" icon={<Inbox />} badge={2} active={screen === "inbox"} onSelect={setScreen} />
              <NavButton id="my" label="My issues" icon={<UserCircle2 />} active={screen === "my"} onSelect={setScreen} />
            </SidebarMenu>
          </SidebarGroup>
          <SidebarGroup>
            <SidebarGroupLabel>Platform team</SidebarGroupLabel>
            <SidebarMenu>
              <NavButton id="board" label="Board" icon={<KanbanSquare />} active={screen === "board"} onSelect={setScreen} />
              <NavButton id="cycles" label="Cycles" icon={<RefreshCcw />} active={screen === "cycles"} onSelect={setScreen} />
              <NavButton id="roadmap" label="Roadmap" icon={<MapIcon />} active={screen === "roadmap"} onSelect={setScreen} />
            </SidebarMenu>
          </SidebarGroup>
          <SidebarGroup>
            <SidebarGroupLabel>Projects</SidebarGroupLabel>
            <SidebarMenu>
              {PROJECTS.slice(0, 4).map((p) => (
                <SidebarMenuItem key={p.name}><SidebarMenuButton tooltip={p.name} isActive={screen === "roadmap" && focusProject === p.name} onPress={() => setScreen("roadmap", p.name)}><span className={cn("ml-1 size-2 shrink-0 rounded-sm", p.tone)} /><span className="flex-1 truncate">{p.name}</span><span className="text-xs text-sidebar-foreground/50">{p.progress}%</span></SidebarMenuButton></SidebarMenuItem>
              ))}
            </SidebarMenu>
          </SidebarGroup>
        </SidebarContent>
        <SidebarFooter>
          <SidebarMenu>
            <SidebarMenuItem>
              <MenuTrigger>
                <SidebarMenuButton size="lg" tooltip={ME}><Avatar name={ME} size="sm" status="online" /><span className="grid min-w-0 flex-1 leading-tight"><span className="truncate text-sm font-medium">{ME}</span><span className="truncate text-xs text-sidebar-foreground/60">Staff engineer</span></span></SidebarMenuButton>
                <MenuPopover placement="top start" className="w-56">
                  <Menu aria-label="Account" onAction={(k) => (k === "mine" ? setScreen("my") : toast(k === "prefs" ? "Opening preferences" : "Signed out", { description: k === "prefs" ? "Theme, notifications and shortcuts." : "Demo: you stay signed in here." }))}>
                    <MenuItem id="mine">My issues</MenuItem>
                    <MenuItem id="prefs">Preferences</MenuItem>
                    <MenuItem id="out">Sign out</MenuItem>
                  </Menu>
                </MenuPopover>
              </MenuTrigger>
            </SidebarMenuItem>
          </SidebarMenu>
        </SidebarFooter>
        <SidebarRail />
      </Sidebar>
      <SidebarInset>
        <header className="sticky top-0 z-20 flex h-12 shrink-0 items-center gap-2 border-b bg-background/85 px-3 backdrop-blur-md sm:px-4">
          <SidebarTrigger className="-ml-1" />
          <h1 className="text-sm font-medium">{titles[screen]}</h1>
          {screen === "cycles" ? <Badge variant="outline" size="sm">Cycle 42</Badge> : null}
          <div className="flex-1" />
          <MenuTrigger>
            <Button variant="ghost" size="xs" className="hidden sm:inline-flex"><Layers />Display</Button>
            <MenuPopover placement="bottom end">
              <Menu aria-label="Display density" selectionMode="single" selectedKeys={[density]} onSelectionChange={(k) => { const v = [...k][0]; if (v) setDensity(v as "comfortable" | "compact") }}>
                <MenuItem id="comfortable" description="Roomy rows">Comfortable</MenuItem>
                <MenuItem id="compact" description="Fit more on screen">Compact</MenuItem>
              </Menu>
            </MenuPopover>
          </MenuTrigger>
          <Button size="xs" onPress={newIssue}><Plus />New issue</Button>
        </header>
        <div key={\`\${screen}-\${visit}\`} className={cn("flex flex-1 animate-fade-in flex-col", density === "compact" && "[zoom:0.9]")}>
          {screen === "inbox" && <InboxScreen issues={issues} onOpen={open} />}
          {screen === "my" && <MyIssues issues={issues} onOpen={open} />}
          {screen === "board" && <Board issues={issues} setIssues={setIssues} onOpen={open} />}
          {screen === "roadmap" && <Roadmap focus={focusProject} />}
          {screen === "cycles" && <Cycles issues={issues} onOpen={open} />}
        </div>
      </SidebarInset>
      <IssueSheet issue={openIssue} onClose={() => setOpenId(null)} onChange={(n) => setIssues((l) => l.map((i) => (i.id === n.id ? n : i)))} />
      <CommandDialog isOpen={cmd} onOpenChange={setCmd} onAction={(k) => { const s = String(k); if (s.startsWith("go:")) setScreen(s.slice(3) as Screen); else if (s.startsWith("issue:")) setOpenId(s.slice(6)); else if (s === "new") newIssue() }}>
        <CommandGroup title="Navigate">
          {(Object.keys(titles) as Screen[]).map((s) => <CommandItem key={s} id={\`go:\${s}\`} icon={{ inbox: <Inbox />, my: <UserCircle2 />, board: <KanbanSquare />, roadmap: <MapIcon />, cycles: <RefreshCcw /> }[s]}>{titles[s]}</CommandItem>)}
        </CommandGroup>
        <CommandGroup title="Issues">
          {issues.slice(0, 8).map((i) => <CommandItem key={i.id} id={\`issue:\${i.id}\`} icon={statusOf(i.columnId).icon} description={i.id}>{i.title}</CommandItem>)}
        </CommandGroup>
        <CommandGroup title="Actions">
          <CommandItem id="new" icon={<Plus />} shortcut="C">Create issue</CommandItem>
          <CommandItem id="assign" icon={<AtSign />} shortcut="A">Assign to…</CommandItem>
          <CommandItem id="stats" icon={<BarChart2 />}>Team insights</CommandItem>
          <CommandItem id="time" icon={<Clock />}>Set due date</CommandItem>
        </CommandGroup>
      </CommandDialog>
      <Toaster />
    </SidebarProvider>
  )
}
`;export{e as default};