var e=`// SPDX-License-Identifier: MIT
// Copyright (c) 2026 Senova Systems LLC and contributors
"use client"
import * as React from "react"
import { Button as AriaButton } from "react-aria-components"
import { Bell, CircleDashed, CircleDot, CircleCheck, Circle, Inbox, Layers, ListTodo, Plus, RefreshCw, Search, Settings, Signal as SignalHigh, Signal as SignalLow, Signal as SignalMedium, SlidersHorizontal, SquarePen, AlertTriangle as TriangleAlert } from "@/components/ui/icons"
import { NavRail, NavRailContent, NavRailFooter, NavRailHeader, NavRailItem, NavRailSeparator } from "@/components/ui/nav-rail"
import { Avatar } from "@/components/ui/avatar"
import { Button } from "@/components/ui/button"
import { Dialog, DialogContent, DialogHeader, DialogTitle, DialogFooter } from "@/components/ui/dialog"
import { Popover, PopoverTrigger } from "@/components/ui/popover"
import { SearchField } from "@/components/ui/search-field"
import { Select, SelectItem } from "@/components/ui/select"
import { SegmentedControl, SegmentedControlItem } from "@/components/ui/segmented-control"
import { TextField } from "@/components/ui/text-field"
import { Toaster, toast } from "@/components/ui/toast"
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

const NOTIFICATIONS = [
  { title: "Ava Lin assigned you ORB-420", detail: "Rate-limit public API by token", time: "12m" },
  { title: "Theo Park commented on ORB-399", detail: "“Event bus is green in staging”", time: "1h" },
  { title: "Cycle 24 ends in 4 days", detail: "46% done", time: "Today" },
]

/** The notifications panel opened by the bell: a short feed with Mark all read, which also clears the bell's dot. */
function NotificationsPanel({ read, onMarkRead }: { read: boolean; onMarkRead: () => void }) {
  return (
    <Popover placement="bottom end" aria-label="Notifications" className="w-80 max-w-[calc(100vw-2rem)] p-0">
      <div className="flex items-center justify-between border-b px-4 py-3">
        <p className="text-sm font-semibold">Notifications</p>
        <Button variant="ghost" size="xs" isDisabled={read} onPress={onMarkRead}>Mark all read</Button>
      </div>
      <ul className="divide-y">
        {NOTIFICATIONS.map((n) => (
          <li key={n.title} className="flex gap-3 px-4 py-3 text-sm">
            <span aria-hidden className={read ? "mt-1.5 size-2 shrink-0 rounded-full" : "mt-1.5 size-2 shrink-0 rounded-full bg-primary"} />
            <span className="min-w-0">
              <span className="block font-medium">{n.title}</span>
              <span className="block text-xs text-muted-foreground">{n.detail} · {n.time}</span>
            </span>
          </li>
        ))}
      </ul>
    </Popover>
  )
}

/** A quick-find dialog: type to filter, Enter or click opens a result. */
function SearchDialog({ trigger, items, placeholder, onPick }: { trigger: React.ReactElement; items: { id: string; label: string; hint?: string }[]; placeholder: string; onPick: (id: string) => void }) {
  const [q, setQ] = React.useState("")
  const results = items.filter((i) => \`\${i.label} \${i.hint ?? ""}\`.toLowerCase().includes(q.toLowerCase())).slice(0, 8)
  return (
    <Dialog onOpenChange={(o) => o && setQ("")}>
      {trigger}
      <DialogContent size="md" aria-label={placeholder} hideClose className="mt-[10vh] self-start">
        {({ close }) => (
          <>
            <SearchField aria-label={placeholder} placeholder={placeholder} value={q} onChange={setQ} autoFocus onSubmit={() => { if (results[0]) { onPick(results[0].id); close() } }} />
            <ul className="-mx-2 max-h-72 overflow-y-auto">
              {results.map((r) => (
                <li key={r.id}>
                  <AriaButton onPress={() => { onPick(r.id); close() }} className="flex w-full items-center justify-between gap-3 rounded-md px-2 py-2 text-left text-sm outline-none data-[hovered]:bg-accent data-[focus-visible]:bg-accent">
                    <span className="truncate">{r.label}</span>
                    {r.hint ? <span className="shrink-0 text-xs text-muted-foreground">{r.hint}</span> : null}
                  </AriaButton>
                </li>
              ))}
              {!results.length ? <li className="px-2 py-6 text-center text-sm text-muted-foreground">No results for “{q}”</li> : null}
            </ul>
          </>
        )}
      </DialogContent>
    </Dialog>
  )
}

export default function ShellIconRail() {
  const [space, setSpace] = React.useState("issues")
  const [view, setView] = React.useState<ViewId>("active")
  const [all, setAll] = React.useState(ISSUES)
  const [refresh, setRefresh] = React.useState(0)
  const [order, setOrder] = React.useState("priority")
  const [read, setRead] = React.useState(false)
  const [newOpen, setNewOpen] = React.useState(false)
  const [draft, setDraft] = React.useState({ title: "", priority: "medium" as Priority })
  const [highlight, setHighlight] = React.useState<string | null>(null)
  const current = VIEWS.find((v) => v.id === view)!
  const rank: Record<Priority, number> = { urgent: 0, high: 1, medium: 2, low: 3 }
  const issues = all.filter(current.filter).sort((a, b) => (order === "priority" ? rank[a.priority] - rank[b.priority] : b.id.localeCompare(a.id)))
  const groups = STATUS_ORDER.map((s) => ({ status: s, items: issues.filter((i) => i.status === s) })).filter((g) => g.items.length)
  // Choosing the view you're already on reloads it, like re-clicking a sidebar link.
  const pickView = (id: ViewId) => (id === view ? setRefresh((n) => n + 1) : setView(id))
  const createIssue = () => {
    const id = \`ORB-\${430 + all.length}\`
    setAll((a) => [{ id, title: draft.title.trim(), status: "Todo", priority: draft.priority, assignee: "Jonah Ward", label: { name: "Feature", color: "bg-chart-2" }, mine: true }, ...a])
    if (view === "backlog") setView("active")
    setHighlight(id)
    toast.success(\`\${id} created\`, { description: draft.title.trim() })
    setDraft({ title: "", priority: "medium" })
    setNewOpen(false)
  }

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
          <NavRailItem asListItem={false} label="Settings" icon={<Settings />} isActive={space === "settings"} onPress={() => setSpace("settings")} />
          <Avatar name="Jonah Ward" size="sm" status="online" />
        </NavRailFooter>
      </NavRail>

      <aside aria-label="Views" className="hidden w-60 shrink-0 flex-col border-r border-sidebar-border bg-sidebar text-sidebar-foreground lg:flex">
        <div className="flex h-12 items-center justify-between px-4">
          <span className="text-sm font-semibold">Orbit</span>
          <div className="flex items-center gap-0.5">
            <SearchDialog
              placeholder="Search issues"
              items={all.map((i) => ({ id: i.id, label: i.title, hint: i.id }))}
              onPick={(id) => { setView("triage"); setHighlight(id) }}
              trigger={
                <Button variant="ghost" size="icon-xs" aria-label="Search">
                  <Search />
                </Button>
              }
            />
            <Button variant="ghost" size="icon-xs" aria-label="New issue" onPress={() => setNewOpen(true)}>
              <SquarePen />
            </Button>
          </div>
        </div>
        <nav className="flex-1 overflow-y-auto px-2 pb-4">
          <ul className="flex flex-col gap-0.5">
            {VIEWS.map((v) => {
              const count = all.filter(v.filter).length
              return (
                <li key={v.id}>
                  <AriaButton
                    onPress={() => pickView(v.id)}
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
            <PopoverTrigger>
              <Button variant="ghost" size="xs" className="hidden sm:inline-flex">
                <SlidersHorizontal /> Display
              </Button>
              <Popover placement="bottom end" aria-label="Display options" className="w-64">
                <p className="mb-2 text-xs font-medium text-muted-foreground">Order issues by</p>
                <SegmentedControl aria-label="Order issues by" value={order} onChange={setOrder} size="sm" fullWidth>
                  <SegmentedControlItem value="priority">Priority</SegmentedControlItem>
                  <SegmentedControlItem value="newest">Newest</SegmentedControlItem>
                </SegmentedControl>
              </Popover>
            </PopoverTrigger>
            <PopoverTrigger>
              <Button variant="ghost" size="icon-xs" aria-label="Notifications" className="relative">
                <Bell />
                {!read ? <span aria-hidden className="absolute right-1 top-1 size-1.5 rounded-full bg-primary" /> : null}
              </Button>
              <NotificationsPanel read={read} onMarkRead={() => setRead(true)} />
            </PopoverTrigger>
            <Button size="xs" onPress={() => setNewOpen(true)}>
              <Plus /> <span className="hidden sm:inline">New issue</span>
            </Button>
            <DialogContent isOpen={newOpen} onOpenChange={setNewOpen} size="sm">
              <form className="flex flex-col gap-4" onSubmit={(e) => { e.preventDefault(); createIssue() }}>
                <DialogHeader>
                  <DialogTitle>New issue</DialogTitle>
                </DialogHeader>
                <TextField label="Title" value={draft.title} onChange={(title) => setDraft((d) => ({ ...d, title }))} placeholder="What needs doing?" isRequired autoFocus />
                <Select label="Priority" selectedKey={draft.priority} onSelectionChange={(k) => setDraft((d) => ({ ...d, priority: k as Priority }))}>
                  <SelectItem id="urgent">Urgent</SelectItem>
                  <SelectItem id="high">High</SelectItem>
                  <SelectItem id="medium">Medium</SelectItem>
                  <SelectItem id="low">Low</SelectItem>
                </Select>
                <DialogFooter>
                  <Button variant="outline" onPress={() => setNewOpen(false)}>Cancel</Button>
                  <Button type="submit" isDisabled={!draft.title.trim()}>Create issue</Button>
                </DialogFooter>
              </form>
            </DialogContent>
          </div>
        </header>
        <div className="flex gap-1.5 overflow-x-auto border-b px-4 py-2 [scrollbar-width:none] lg:hidden" role="group" aria-label="Views">
          {VIEWS.map((v) => (
            <AriaButton
              key={v.id}
              onPress={() => pickView(v.id)}
              className={cn(
                "h-7 shrink-0 rounded-full border px-3 text-xs font-medium outline-none data-[focus-visible]:ring-2 data-[focus-visible]:ring-ring",
                view === v.id ? "border-foreground bg-foreground text-background" : "text-muted-foreground",
              )}
            >
              {v.label}
            </AriaButton>
          ))}
        </div>
        <div key={\`\${view}-\${refresh}\`} className="min-h-0 flex-1 animate-fade-in overflow-y-auto">
          {groups.map((g) => (
            <section key={g.status} aria-label={g.status}>
              <h2 className="sticky top-0 z-10 flex h-9 items-center gap-2 border-b bg-muted/60 px-4 text-xs font-medium backdrop-blur">
                {STATUS_ICON[g.status]}
                {g.status}
                <span className="tabular-nums text-muted-foreground">{g.items.length}</span>
              </h2>
              <ul>
                {g.items.map((i) => (
                  <li key={i.id} className={cn("group flex h-11 items-center gap-3 border-b px-4 text-sm transition-colors hover:bg-muted/40", highlight === i.id && "bg-primary/[0.06]")}>
                    <span className="shrink-0">{PRIORITY_ICON[i.priority]}</span>
                    <span className="hidden w-16 shrink-0 font-mono text-xs text-muted-foreground sm:block">{i.id}</span>
                    <span className="shrink-0">{STATUS_ICON[i.status]}</span>
                    <span className="min-w-0 flex-1 break-words">{i.title}</span>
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
      <Toaster />
    </div>
  )
}
`;export{e as default};