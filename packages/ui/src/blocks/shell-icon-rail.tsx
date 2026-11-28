// SPDX-License-Identifier: MIT
// Copyright (c) 2026 Senova Systems LLC and contributors
"use client"
import * as React from "react"
import { Button as AriaButton } from "react-aria-components"
import { Bell, CircleDashed, CircleDot, CircleCheck, Circle, Inbox, Layers, ListTodo, Plus, RefreshCw, Search, Settings, Signal as SignalHigh, Signal as SignalLow, Signal as SignalMedium, SlidersHorizontal, SquarePen, AlertTriangle as TriangleAlert } from "@/components/ui/icons"
import { NavRail, NavRailContent, NavRailFooter, NavRailHeader, NavRailItem, NavRailSeparator } from "@/components/ui/nav-rail"
import { Avatar } from "@/components/ui/avatar"
import { Button } from "@/components/ui/button"
import { Kbd } from "@/components/ui/kbd"
import { cn } from "@/lib/utils"
import type { Meta } from "@/lib/meta"

export const meta = {
  title: "Shell: icon rail with secondary panel",
  description: "Linear-style layout: a narrow icon rail for top-level spaces, a secondary panel of team views, and a dense issue list grouped by status.",
  category: "Application Shells",
  tags: ["app shell", "nav rail", "linear", "issues", "secondary sidebar", "layout"],
  agent: "Root layout for issue trackers and tools with many views per space. Replace RAIL with spaces, VIEWS with saved views and ISSUES with your data. The rail and panel hide below md, replaced by view pills.",
  height: 820,
} satisfies Meta

type Status = "In progress" | "Todo" | "Backlog" | "Done"
type Priority = "urgent" | "high" | "medium" | "low"
type ViewId = "active" | "mine" | "backlog" | "triage"

interface Issue {
  id: string
  title: string
  status: Status
  priority: Priority
  assignee: string
  label: { name: string; color: string }
  cycle?: string
  due?: string
  mine?: boolean
}

const ISSUES: Issue[] = [
  { id: "ORB-412", title: "Websocket reconnect drops queued messages after sleep", status: "In progress", priority: "urgent", assignee: "Jonah Ward", label: { name: "Bug", color: "bg-destructive" }, cycle: "Cycle 24", mine: true },
  { id: "ORB-405", title: "Ship keyboard shortcut cheatsheet", status: "In progress", priority: "medium", assignee: "Ava Lin", label: { name: "Feature", color: "bg-chart-2" }, cycle: "Cycle 24" },
  { id: "ORB-399", title: "Migrate billing webhooks to the new event bus", status: "In progress", priority: "high", assignee: "Theo Park", label: { name: "Infra", color: "bg-chart-4" }, due: "Dec 2" },
  { id: "ORB-418", title: "Empty state for archived projects", status: "Todo", priority: "low", assignee: "Ava Lin", label: { name: "Design", color: "bg-chart-5" }, cycle: "Cycle 24" },
  { id: "ORB-420", title: "Rate-limit public API by token, not IP", status: "Todo", priority: "high", assignee: "Jonah Ward", label: { name: "Infra", color: "bg-chart-4" }, due: "Dec 5", mine: true },
  { id: "ORB-421", title: "Audit log export to CSV", status: "Todo", priority: "medium", assignee: "Ruth Okafor", label: { name: "Feature", color: "bg-chart-2" } },
  { id: "ORB-388", title: "Investigate slow cold start on edge regions", status: "Backlog", priority: "medium", assignee: "Theo Park", label: { name: "Performance", color: "bg-chart-3" } },
  { id: "ORB-376", title: "Dark mode contrast pass on charts", status: "Backlog", priority: "low", assignee: "Ava Lin", label: { name: "Design", color: "bg-chart-5" }, mine: true },
  { id: "ORB-401", title: "SSO: support SCIM group push", status: "Done", priority: "high", assignee: "Ruth Okafor", label: { name: "Feature", color: "bg-chart-2" }, cycle: "Cycle 23" },
]

const VIEWS: { id: ViewId; label: string; icon: React.ReactNode; filter: (i: Issue) => boolean }[] = [
  { id: "active", label: "Active", icon: <CircleDot />, filter: (i) => i.status === "In progress" || i.status === "Todo" },
  { id: "mine", label: "My issues", icon: <ListTodo />, filter: (i) => !!i.mine },
  { id: "backlog", label: "Backlog", icon: <CircleDashed />, filter: (i) => i.status === "Backlog" },
  { id: "triage", label: "All issues", icon: <Layers />, filter: () => true },
]

const TEAMS = [
  { name: "Engineering", key: "ORB", color: "bg-chart-1" },
  { name: "Design", key: "DSN", color: "bg-chart-5" },
  { name: "Growth", key: "GRO", color: "bg-chart-2" },
]

const STATUS_ORDER: Status[] = ["In progress", "Todo", "Backlog", "Done"]
const STATUS_ICON: Record<Status, React.ReactNode> = {
  "In progress": <CircleDot className="size-4 text-warning" />,
  Todo: <Circle className="size-4 text-muted-foreground" />,
  Backlog: <CircleDashed className="size-4 text-muted-foreground" />,
  Done: <CircleCheck className="size-4 text-primary" />,
}
const PRIORITY_ICON: Record<Priority, React.ReactNode> = {
  urgent: <TriangleAlert className="size-4 text-destructive" aria-label="Urgent" />,
  high: <SignalHigh className="size-4 text-foreground" aria-label="High priority" />,
  medium: <SignalMedium className="size-4 text-muted-foreground" aria-label="Medium priority" />,
  low: <SignalLow className="size-4 text-muted-foreground/70" aria-label="Low priority" />,
}

export default function ShellIconRail() {
  const [space, setSpace] = React.useState("issues")
  const [view, setView] = React.useState<ViewId>("active")
  const current = VIEWS.find((v) => v.id === view)!
  const issues = ISSUES.filter(current.filter)
  const groups = STATUS_ORDER.map((s) => ({ status: s, items: issues.filter((i) => i.status === s) })).filter((g) => g.items.length)

  return (
    <div className="flex h-svh min-h-[640px] w-full overflow-hidden bg-sidebar text-foreground">
      <NavRail aria-label="Spaces" className="hidden w-14 md:flex">
        <NavRailHeader>
          <span className="flex size-9 items-center justify-center rounded-xl bg-foreground text-background">
            <svg viewBox="0 0 24 24" className="size-5" aria-hidden>
              <circle cx="12" cy="12" r="4" fill="currentColor" />
              <ellipse cx="12" cy="12" rx="10" ry="4.5" fill="none" stroke="currentColor" strokeWidth="1.8" transform="rotate(-25 12 12)" />
            </svg>
          </span>
        </NavRailHeader>
        <NavRailSeparator />
        <NavRailContent>
          <NavRailItem label="Inbox" icon={<Inbox />} badge={3} isActive={space === "inbox"} onPress={() => setSpace("inbox")} />
          <NavRailItem label="Issues" icon={<ListTodo />} isActive={space === "issues"} onPress={() => setSpace("issues")} />
          <NavRailItem label="Cycles" icon={<RefreshCw />} isActive={space === "cycles"} onPress={() => setSpace("cycles")} />
          <NavRailItem label="Projects" icon={<Layers />} isActive={space === "projects"} onPress={() => setSpace("projects")} />
        </NavRailContent>
        <NavRailFooter>
          <NavRailItem asListItem={false} label="Settings" icon={<Settings />} />
          <Avatar name="Jonah Ward" size="sm" status="online" />
        </NavRailFooter>
      </NavRail>

      <aside aria-label="Views" className="hidden w-60 shrink-0 flex-col border-r border-sidebar-border bg-sidebar text-sidebar-foreground lg:flex">
        <div className="flex h-12 items-center justify-between px-4">
          <span className="text-sm font-semibold">Orbit</span>
          <div className="flex items-center gap-0.5">
            <Button variant="ghost" size="icon-xs" aria-label="Search">
              <Search />
            </Button>
            <Button variant="ghost" size="icon-xs" aria-label="New issue">
              <SquarePen />
            </Button>
          </div>
        </div>
        <nav className="flex-1 overflow-y-auto px-2 pb-4">
          <ul className="flex flex-col gap-0.5">
            {VIEWS.map((v) => {
              const count = ISSUES.filter(v.filter).length
              return (
                <li key={v.id}>
                  <AriaButton
                    onPress={() => setView(v.id)}
                    aria-current={view === v.id ? "page" : undefined}
                    className={cn(
                      "flex h-8 w-full items-center gap-2 rounded-md px-2 text-sm outline-none transition-colors [&_svg]:size-4 [&_svg]:text-sidebar-foreground/60",
                      "data-[hovered]:bg-sidebar-accent data-[focus-visible]:ring-2 data-[focus-visible]:ring-sidebar-ring",
                      view === v.id ? "bg-sidebar-accent font-medium text-sidebar-accent-foreground" : "text-sidebar-foreground/80",
                    )}
                  >
                    {v.icon}
                    <span className="flex-1 truncate text-left">{v.label}</span>
                    <span className="text-xs tabular-nums text-sidebar-foreground/50">{count}</span>
                  </AriaButton>
                </li>
              )
            })}
          </ul>
          <div className="mb-1 mt-5 flex items-center justify-between px-2 text-xs font-medium text-sidebar-foreground/60">
            Your teams
            <Plus className="size-3.5" aria-hidden />
          </div>
          <ul className="flex flex-col gap-0.5">
            {TEAMS.map((t) => (
              <li key={t.key} className="flex h-8 items-center gap-2.5 rounded-md px-2 text-sm text-sidebar-foreground/80 hover:bg-sidebar-accent">
                <span className={cn("flex size-5 items-center justify-center rounded-md text-[9px] font-bold text-white", t.color)}>{t.name[0]}</span>
                <span className="flex-1 truncate">{t.name}</span>
                <span className="font-mono text-[10px] text-sidebar-foreground/40">{t.key}</span>
              </li>
            ))}
          </ul>
          <div className="mx-2 mt-6 rounded-lg border border-sidebar-border bg-background p-3">
            <div className="flex items-center gap-2 text-xs font-medium">
              <RefreshCw className="size-3.5 text-primary" /> Cycle 24
              <span className="ml-auto text-sidebar-foreground/50">4 days left</span>
            </div>
            <div className="mt-2 flex h-1.5 overflow-hidden rounded-full bg-muted">
              <div className="w-[46%] bg-primary" />
              <div className="w-[22%] bg-warning" />
            </div>
            <p className="mt-2 text-[11px] text-sidebar-foreground/60">46% done · 22% in progress</p>
          </div>
        </nav>
      </aside>

      <main className="flex min-w-0 flex-1 flex-col bg-background md:my-2 md:mr-2 md:rounded-xl md:border md:shadow-xs lg:ml-0">
        <header className="flex h-12 shrink-0 items-center gap-3 border-b px-4">
          <h1 className="truncate text-sm font-semibold">{current.label}</h1>
          <span className="text-xs tabular-nums text-muted-foreground">{issues.length}</span>
          <div className="ml-auto flex items-center gap-1.5">
            <Button variant="ghost" size="xs" className="hidden sm:inline-flex">
              <SlidersHorizontal /> Display
            </Button>
            <Button variant="ghost" size="icon-xs" aria-label="Notifications">
              <Bell />
            </Button>
            <Button size="xs">
              <Plus /> <span className="hidden sm:inline">New issue</span>
            </Button>
          </div>
        </header>
        <div className="flex gap-1.5 overflow-x-auto border-b px-4 py-2 [scrollbar-width:none] lg:hidden" role="group" aria-label="Views">
          {VIEWS.map((v) => (
            <AriaButton
              key={v.id}
              onPress={() => setView(v.id)}
              className={cn(
                "h-7 shrink-0 rounded-full border px-3 text-xs font-medium outline-none data-[focus-visible]:ring-2 data-[focus-visible]:ring-ring",
                view === v.id ? "border-foreground bg-foreground text-background" : "text-muted-foreground",
              )}
            >
              {v.label}
            </AriaButton>
          ))}
        </div>
        <div className="min-h-0 flex-1 overflow-y-auto">
          {groups.map((g) => (
            <section key={g.status} aria-label={g.status}>
              <h2 className="sticky top-0 z-10 flex h-9 items-center gap-2 border-b bg-muted/60 px-4 text-xs font-medium backdrop-blur">
                {STATUS_ICON[g.status]}
                {g.status}
                <span className="tabular-nums text-muted-foreground">{g.items.length}</span>
              </h2>
              <ul>
                {g.items.map((i) => (
                  <li key={i.id} className="group flex h-11 items-center gap-3 border-b px-4 text-sm transition-colors hover:bg-muted/40">
                    <span className="shrink-0">{PRIORITY_ICON[i.priority]}</span>
                    <span className="hidden w-16 shrink-0 font-mono text-xs text-muted-foreground sm:block">{i.id}</span>
                    <span className="shrink-0">{STATUS_ICON[i.status]}</span>
                    <span className="min-w-0 flex-1 truncate">{i.title}</span>
                    <span className="hidden shrink-0 items-center gap-1.5 rounded-full border px-2 py-0.5 text-xs text-muted-foreground md:inline-flex">
                      <span className={cn("size-1.5 rounded-full", i.label.color)} />
                      {i.label.name}
                    </span>
                    {i.cycle ? <span className="hidden shrink-0 text-xs text-muted-foreground xl:inline">{i.cycle}</span> : null}
                    {i.due ? <span className="hidden shrink-0 text-xs text-muted-foreground sm:inline">{i.due}</span> : null}
                    <Avatar name={i.assignee} size="xs" />
                  </li>
                ))}
              </ul>
            </section>
          ))}
        </div>
        <footer className="hidden h-9 shrink-0 items-center gap-2 border-t px-4 text-xs text-muted-foreground sm:flex">
          <Kbd size="sm">C</Kbd> create
          <Kbd size="sm" className="ml-3">/</Kbd> search
          <Kbd size="sm" className="ml-3">⌘K</Kbd> commands
        </footer>
      </main>
    </div>
  )
}
