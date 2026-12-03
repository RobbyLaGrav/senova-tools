var e=`// SPDX-License-Identifier: MIT
// Copyright (c) 2026 Senova Systems LLC and contributors
"use client"
import * as React from "react"
import { ChevronDown, CircleDashed, Circle, CircleDot, CheckCircle2, CircleX as XCircle, Plus, SlidersHorizontal, MoreHorizontal, Minus, Signal as SignalHigh, Signal as SignalMedium, Signal as SignalLow, AlertTriangle, Inbox, Layers, Users, Target } from "@/components/ui/icons"
import { Button } from "@/components/ui/button"
import { Avatar } from "@/components/ui/avatar"
import { Kbd } from "@/components/ui/kbd"
import { Checkbox } from "@/components/ui/checkbox"
import { Menu, MenuItem, MenuPopover, MenuTrigger, MenuSection } from "@/components/ui/menu"
import { cn } from "@/lib/utils"
import { Toaster, toast } from "@/components/ui/toast"
import type { Meta } from "@/lib/meta"

export const meta = {
  title: "Issue list: Linear-style grouped tasks",
  description: "A dense, keyboard-first issue list: status icons, priority bars, labels, assignees and due dates, grouped by status with collapsible sections, row selection, group-by menu and shortcut hints.",
  category: "Productivity",
  tags: ["issues", "tasks", "linear", "list", "tracker", "keyboard", "grouping", "project management"],
  agent: "Use as an issues/tasks view. Replace ISSUES; change grouping with the Group menu. j/k move focus, x selects and s cycles status in this demo; wire them to your actions.",
  height: 820,
} satisfies Meta

type Status = "backlog" | "todo" | "progress" | "done" | "canceled"
type Priority = "urgent" | "high" | "medium" | "low" | "none"
interface Issue { id: string; title: string; status: Status; priority: Priority; labels: string[]; assignee?: string; due?: string; project: string }

const STATUS: Record<Status, { label: string; icon: typeof Circle; cls: string }> = {
  progress: { label: "In Progress", icon: CircleDot, cls: "text-warning" },
  todo: { label: "Todo", icon: Circle, cls: "text-muted-foreground" },
  backlog: { label: "Backlog", icon: CircleDashed, cls: "text-muted-foreground/70" },
  done: { label: "Done", icon: CheckCircle2, cls: "text-primary" },
  canceled: { label: "Canceled", icon: XCircle, cls: "text-muted-foreground/60" },
}
const PRIORITY: Record<Priority, { label: string; icon: typeof Minus; cls: string }> = {
  urgent: { label: "Urgent", icon: AlertTriangle, cls: "text-destructive" },
  high: { label: "High", icon: SignalHigh, cls: "text-foreground" },
  medium: { label: "Medium", icon: SignalMedium, cls: "text-foreground" },
  low: { label: "Low", icon: SignalLow, cls: "text-foreground" },
  none: { label: "No priority", icon: Minus, cls: "text-muted-foreground" },
}
const LABEL_DOT: Record<string, string> = { Bug: "bg-destructive", Feature: "bg-chart-5", Improvement: "bg-info", Design: "bg-chart-4", Infra: "bg-chart-2" }

const ISSUES: Issue[] = [
  { id: "LUM-482", title: "Chart tooltips clip at the right edge on small screens", status: "progress", priority: "urgent", labels: ["Bug"], assignee: "Ines Duarte", due: "Today", project: "Dashboards" },
  { id: "LUM-479", title: "Funnel report: support custom conversion windows", status: "progress", priority: "high", labels: ["Feature"], assignee: "Kai Brennan", due: "Dec 2", project: "Reports" },
  { id: "LUM-471", title: "Speed up cohort query for workspaces over 10M events", status: "progress", priority: "medium", labels: ["Infra"], assignee: "Mo Farah", project: "Platform" },
  { id: "LUM-488", title: "Saved views: share with a link", status: "todo", priority: "high", labels: ["Feature"], assignee: "Lily Chen", due: "Dec 6", project: "Dashboards" },
  { id: "LUM-490", title: "Empty state for dashboards with no data source", status: "todo", priority: "low", labels: ["Design"], assignee: "Ana Lima", project: "Dashboards" },
  { id: "LUM-491", title: "Retry failed CSV imports automatically", status: "todo", priority: "medium", labels: ["Improvement"], project: "Platform" },
  { id: "LUM-455", title: "Annotate charts with release markers", status: "backlog", priority: "none", labels: ["Feature"], project: "Dashboards" },
  { id: "LUM-449", title: "Keyboard shortcuts cheat sheet", status: "backlog", priority: "low", labels: ["Improvement"], project: "Core" },
  { id: "LUM-466", title: "Migrate auth tokens to rotating refresh tokens", status: "done", priority: "high", labels: ["Infra"], assignee: "Mo Farah", project: "Platform" },
  { id: "LUM-462", title: "Dark mode for embedded charts", status: "done", priority: "medium", labels: ["Design"], assignee: "Lily Chen", project: "Dashboards" },
]
const ORDER: Status[] = ["progress", "todo", "backlog", "done", "canceled"]
const VIEWS = [{ id: "mine", label: "My issues", icon: Inbox }, { id: "active", label: "Active", icon: Target }, { id: "all", label: "All issues", icon: Layers }, { id: "team", label: "Team", icon: Users }]

export default function ProdTaskList() {
  const [issues, setIssues] = React.useState(ISSUES)
  const [collapsed, setCollapsed] = React.useState<Set<string>>(new Set(["done"]))
  const [selected, setSelected] = React.useState<Set<string>>(new Set())
  const [focus, setFocus] = React.useState(0)
  const [group, setGroup] = React.useState<"status" | "priority">("status")
  const [view, setView] = React.useState("all")
  const listRef = React.useRef<HTMLDivElement>(null)

  const groups = group === "status"
    ? ORDER.map((s) => ({ key: s, label: STATUS[s].label, icon: STATUS[s].icon, cls: STATUS[s].cls, items: issues.filter((i) => i.status === s) }))
    : (Object.keys(PRIORITY) as Priority[]).map((p) => ({ key: p, label: PRIORITY[p].label, icon: PRIORITY[p].icon, cls: PRIORITY[p].cls, items: issues.filter((i) => i.priority === p) }))
  const flat = groups.flatMap((g) => (collapsed.has(g.key) ? [] : g.items))
  const cycle = (id: string) => setIssues((all) => all.map((i) => (i.id === id ? { ...i, status: ORDER[(ORDER.indexOf(i.status) + 1) % 4]! } : i)))
  const newIssue = () => {
    const n = 483 + issues.length - ISSUES.length
    setIssues((all) => [{ id: \`LUM-\${n}\`, title: "Untitled issue", status: "todo", priority: "none", labels: [], project: "Dashboards" }, ...all])
    setCollapsed((c) => { const next = new Set(c); next.delete("todo"); next.delete("none"); return next })
    toast.success(\`LUM-\${n} created\`, { description: "Added to Todo in Dashboards." })
  }
  const toggleSel = (id: string) => setSelected((s) => { const n = new Set(s); if (n.has(id)) n.delete(id); else n.add(id); return n })

  const onKey = (e: React.KeyboardEvent) => {
    const cur = flat[focus]
    if (e.key === "j" || e.key === "ArrowDown") { e.preventDefault(); setFocus((f) => Math.min(flat.length - 1, f + 1)) }
    else if (e.key === "k" || e.key === "ArrowUp") { e.preventDefault(); setFocus((f) => Math.max(0, f - 1)) }
    else if (e.key === "x" && cur) toggleSel(cur.id)
    else if (e.key === "s" && cur) cycle(cur.id)
    else if (e.key === "c") { e.preventDefault(); newIssue() }
  }

  return (
    <div className="flex h-[820px] bg-background">
      <aside className="hidden w-56 shrink-0 flex-col gap-1 border-r bg-muted/30 p-3 md:flex">
        <div className="mb-3 flex items-center gap-2 px-2 py-1 text-sm font-semibold tracking-tight"><span className="size-5 rounded-md bg-gradient-to-br from-brand-from to-brand-to" />Lumen</div>
        {VIEWS.map((v) => (
          <Button key={v.id} variant="ghost" size="sm" onPress={() => setView(v.id)} className={cn("justify-start gap-2.5 font-normal text-muted-foreground", view === v.id && "bg-accent font-medium text-foreground")}><v.icon />{v.label}</Button>
        ))}
        <p className="mt-5 px-2 text-xs font-medium text-muted-foreground">Projects</p>
        {["Dashboards", "Reports", "Platform", "Core"].map((p, i) => <span key={p} className="flex items-center gap-2.5 rounded-md px-3 py-1.5 text-sm text-muted-foreground"><span className={cn("size-2 rounded-sm", ["bg-chart-1", "bg-chart-2", "bg-chart-3", "bg-chart-4"][i])} />{p}</span>)}
        <div className="mt-auto grid gap-1.5 rounded-xl border bg-background p-3 text-xs text-muted-foreground">
          {[["j / k", "Move"], ["x", "Select"], ["s", "Cycle status"], ["c", "New issue"]].map(([k, d]) => <span key={k} className="flex items-center justify-between">{d}<Kbd size="sm">{k}</Kbd></span>)}
        </div>
      </aside>

      <main className="flex min-w-0 flex-1 flex-col">
        <header className="flex flex-wrap items-center gap-2 border-b px-4 py-2.5">
          <h1 className="text-sm font-semibold">All issues</h1>
          <span className="text-sm text-muted-foreground tabular-nums">{issues.length}</span>
          <div className="ml-auto flex items-center gap-1">
            <MenuTrigger>
              <Button variant="ghost" size="sm"><SlidersHorizontal /> <span className="hidden sm:inline">Group: {group}</span><ChevronDown className="!size-3.5" /></Button>
              <MenuPopover placement="bottom end">
                <Menu aria-label="Group by" selectionMode="single" selectedKeys={[group]} onSelectionChange={(k) => { const v = [...k][0]; if (v) setGroup(v as "status" | "priority") }}>
                  <MenuSection title="Group by"><MenuItem id="status">Status</MenuItem><MenuItem id="priority">Priority</MenuItem></MenuSection>
                </Menu>
              </MenuPopover>
            </MenuTrigger>
            <Button size="sm" onPress={newIssue}><Plus /> <span className="hidden sm:inline">New issue</span><Kbd size="sm" variant="inverted" className="ml-1 hidden sm:inline-flex">C</Kbd></Button>
          </div>
        </header>
        {selected.size ? (
          <div className="flex items-center gap-2 border-b bg-primary/5 px-4 py-2 text-sm">
            <span className="font-medium">{selected.size} selected</span>
            <Button size="xs" variant="outline" onPress={() => { setIssues((all) => all.map((i) => (selected.has(i.id) ? { ...i, status: "done" } : i))); setSelected(new Set()) }}><CheckCircle2 /> Mark done</Button>
            <Button size="xs" variant="ghost" className="ml-auto" onPress={() => setSelected(new Set())}>Clear</Button>
          </div>
        ) : null}
        <div ref={listRef} tabIndex={0} role="grid" aria-label="Issues" onKeyDown={onKey} className="min-h-0 flex-1 overflow-y-auto outline-none">
          {groups.filter((g) => g.items.length).map((g) => (
            <section key={g.key} aria-label={g.label}>
              <button type="button" onClick={() => setCollapsed((c) => { const n = new Set(c); if (n.has(g.key)) n.delete(g.key); else n.add(g.key); return n })} aria-expanded={!collapsed.has(g.key)} className="sticky top-0 z-10 flex w-full items-center gap-2 border-b bg-muted/70 px-4 py-2 text-sm backdrop-blur outline-none hover:bg-muted focus-visible:ring-2 focus-visible:ring-inset focus-visible:ring-ring">
                <ChevronDown className={cn("size-3.5 text-muted-foreground transition-transform", collapsed.has(g.key) && "-rotate-90")} />
                <g.icon className={cn("size-4", g.cls)} /><span className="font-medium">{g.label}</span><span className="text-muted-foreground tabular-nums">{g.items.length}</span>
                <Plus className="ml-auto size-4 text-muted-foreground" />
              </button>
              {!collapsed.has(g.key) ? g.items.map((i) => {
                const idx = flat.indexOf(i)
                const S = STATUS[i.status]
                const P = PRIORITY[i.priority]
                return (
                  <div key={i.id} role="row" aria-selected={selected.has(i.id)} onMouseEnter={() => setFocus(idx)} className={cn("group flex h-11 items-center gap-3 border-b px-4 text-sm transition-colors", focus === idx && "bg-accent/60", selected.has(i.id) && "bg-primary/[0.06]")}>
                    <Checkbox aria-label={\`Select \${i.id}\`} isSelected={selected.has(i.id)} onChange={() => toggleSel(i.id)} size="sm" className={cn("hidden sm:flex", !selected.size && "sm:opacity-0 sm:group-hover:opacity-100")} />
                    <P.icon className={cn("size-4 shrink-0", P.cls)} aria-label={P.label} />
                    <span className="hidden w-16 shrink-0 font-mono text-xs text-muted-foreground sm:block">{i.id}</span>
                    <button type="button" onClick={() => cycle(i.id)} aria-label={\`Status: \${S.label}. Change\`} className="shrink-0 rounded-full outline-none focus-visible:ring-2 focus-visible:ring-ring"><S.icon className={cn("size-4", S.cls)} /></button>
                    <span className={cn("min-w-0 flex-1 break-words", i.status === "done" && "text-muted-foreground")}>{i.title}</span>
                    <span className="hidden items-center gap-1 lg:flex">{i.labels.map((l) => <span key={l} className="flex items-center gap-1.5 rounded-full border px-2 py-0.5 text-xs text-muted-foreground"><span className={cn("size-1.5 rounded-full", LABEL_DOT[l])} />{l}</span>)}</span>
                    <span className="hidden w-24 truncate text-xs text-muted-foreground xl:block">{i.project}</span>
                    {i.due ? <span className={cn("hidden w-12 text-right text-xs sm:block", i.due === "Today" ? "font-medium text-destructive" : "text-muted-foreground")}>{i.due}</span> : <span className="hidden w-12 sm:block" />}
                    {i.assignee ? <Avatar name={i.assignee} size="xs" /> : <span className="flex size-6 items-center justify-center rounded-full border border-dashed text-muted-foreground"><Users className="size-3" /></span>}
                    <Button variant="ghost" size="icon-xs" aria-label="More" className="hidden opacity-0 group-hover:opacity-100 sm:inline-flex"><MoreHorizontal /></Button>
                  </div>
                )
              }) : null}
            </section>
          ))}
        </div>
      </main>
      <Toaster />
    </div>
  )
}
`;export{e as default};