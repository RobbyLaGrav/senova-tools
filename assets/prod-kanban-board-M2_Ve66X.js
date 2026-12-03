var e=`// SPDX-License-Identifier: MIT
// Copyright (c) 2026 Senova Systems LLC and contributors
"use client"
import * as React from "react"
import { CalendarDays, Filter, MessageSquare, Paperclip, Plus, Rows3, Search, Share2, Signal as SignalHigh, Signal as SignalLow, Signal as SignalMedium } from "@/components/ui/icons"
import { Kanban, type KanbanColumn } from "@/components/ui/kanban"
import { Button } from "@/components/ui/button"
import { Avatar, AvatarGroup } from "@/components/ui/avatar"
import { Badge } from "@/components/ui/badge"
import { SegmentedControl, SegmentedControlItem } from "@/components/ui/segmented-control"
import { SearchField } from "@/components/ui/search-field"
import { cn } from "@/lib/utils"
import { Toaster, toast } from "@/components/ui/toast"
import type { Meta } from "@/lib/meta"

export const meta = {
  title: "Kanban: project board with swimlanes",
  description: "A drag-and-drop project board: status lanes with counts, cards with labels, priority, due date, comments and assignees, optional swimlanes by team, search and label filters.",
  category: "Productivity",
  tags: ["kanban", "board", "project management", "drag and drop", "tasks", "swimlanes", "trello"],
  agent: "Use as a project board. Replace CARDS and COLUMNS; persist order from onItemsChange. Swimlanes render one Kanban per team sharing the same item list.",
  height: 820,
} satisfies Meta

type Label = "Design" | "Frontend" | "Backend" | "Research" | "Bug"
interface Card { id: string; columnId: string; title: string; labels: Label[]; priority: "high" | "med" | "low"; due?: string; comments?: number; files?: number; people: string[]; team: "Web" | "Platform" }

const COLUMNS: KanbanColumn[] = [
  { id: "backlog", title: "Backlog", tone: "neutral" },
  { id: "todo", title: "To do", tone: "info" },
  { id: "doing", title: "In progress", tone: "warning" },
  { id: "review", title: "In review", tone: "violet" },
  { id: "done", title: "Done", tone: "success" },
]
const LABEL_TONE: Record<Label, string> = {
  Design: "bg-chart-5/12 text-chart-5", Frontend: "bg-info/12 text-info", Backend: "bg-chart-2/15 text-chart-2", Research: "bg-warning/20 text-warning-foreground dark:text-warning", Bug: "bg-destructive/10 text-destructive",
}
const CARDS: Card[] = [
  { id: "ORB-212", columnId: "backlog", title: "Audit empty states across settings", labels: ["Design"], priority: "low", people: ["Lily Chen"], team: "Web" },
  { id: "ORB-219", columnId: "backlog", title: "Rate-limit webhook retries per endpoint", labels: ["Backend"], priority: "med", comments: 2, people: ["Kai Brennan"], team: "Platform" },
  { id: "ORB-201", columnId: "todo", title: "Interview 5 admins about role permissions", labels: ["Research"], priority: "med", due: "Dec 3", people: ["Ana Lima", "Lily Chen"], team: "Web" },
  { id: "ORB-207", columnId: "todo", title: "Migrate invoices table to cursor pagination", labels: ["Backend"], priority: "high", due: "Dec 5", files: 1, people: ["Mo Farah"], team: "Platform" },
  { id: "ORB-188", columnId: "doing", title: "New onboarding checklist UI", labels: ["Frontend", "Design"], priority: "high", due: "Dec 1", comments: 8, files: 3, people: ["Lily Chen", "Ines Duarte"], team: "Web" },
  { id: "ORB-195", columnId: "doing", title: "Search index rebuild job", labels: ["Backend"], priority: "med", comments: 3, people: ["Kai Brennan"], team: "Platform" },
  { id: "ORB-176", columnId: "review", title: "Fix date picker jumping on Safari", labels: ["Bug", "Frontend"], priority: "high", comments: 5, people: ["Ines Duarte"], team: "Web" },
  { id: "ORB-181", columnId: "review", title: "Usage-based billing meters", labels: ["Backend"], priority: "high", comments: 12, files: 2, people: ["Mo Farah", "Kai Brennan"], team: "Platform" },
  { id: "ORB-160", columnId: "done", title: "Dark mode tokens", labels: ["Design", "Frontend"], priority: "med", people: ["Lily Chen"], team: "Web" },
  { id: "ORB-164", columnId: "done", title: "SAML SSO for Okta", labels: ["Backend"], priority: "high", comments: 4, people: ["Mo Farah"], team: "Platform" },
]
const PRIORITY = { high: { icon: SignalHigh, cls: "text-destructive", label: "High" }, med: { icon: SignalMedium, cls: "text-warning", label: "Medium" }, low: { icon: SignalLow, cls: "text-muted-foreground", label: "Low" } }
const LABELS: Label[] = ["Design", "Frontend", "Backend", "Research", "Bug"]

function CardBody({ c }: { c: Card }) {
  const P = PRIORITY[c.priority]
  return (
    <div className="grid gap-2.5">
      <div className="flex flex-wrap gap-1 pr-6">{c.labels.map((l) => <span key={l} className={cn("rounded-md px-1.5 py-0.5 text-[11px] font-medium", LABEL_TONE[l])}>{l}</span>)}</div>
      <p className="text-sm font-medium leading-snug">{c.title}</p>
      <div className="flex items-center gap-2.5 whitespace-nowrap text-xs text-muted-foreground">
        <span className="font-mono text-[11px]">{c.id}</span>
        <P.icon className={cn("size-3.5", P.cls)} aria-label={\`\${P.label} priority\`} />
        {c.due ? <span className="flex items-center gap-1"><CalendarDays className="size-3" />{c.due}</span> : null}
        {c.comments ? <span className="flex items-center gap-1"><MessageSquare className="size-3" />{c.comments}</span> : null}
        {c.files ? <span className="flex items-center gap-1"><Paperclip className="size-3" />{c.files}</span> : null}
        <AvatarGroup people={c.people.map((name) => ({ name }))} size="xs" max={2} className="ml-auto" />
      </div>
    </div>
  )
}

export default function ProdKanbanBoard() {
  const [items, setItems] = React.useState(CARDS)
  const [lanes, setLanes] = React.useState("none")
  const [q, setQ] = React.useState("")
  const [label, setLabel] = React.useState<Label | null>(null)
  const match = (c: Card) => (!label || c.labels.includes(label)) && c.title.toLowerCase().includes(q.toLowerCase())
  const visible = items.filter(match)

  const board = (subset: Card[]) => (
    <Kanban<Card>
      columns={COLUMNS}
      items={subset}
      onItemsChange={(next) => setItems((all) => { const ids = new Set(next.map((n) => n.id)); return [...all.filter((x) => !ids.has(x.id)), ...next] })}
      getTextValue={(c) => c.title}
      renderCard={(c) => <CardBody c={c} />}
      columnWidth={250}
      columnFooter={() => <Button variant="ghost" size="sm" className="w-full justify-start text-muted-foreground"><Plus /> Add card</Button>}
    />
  )

  return (
    <div className="flex min-h-[820px] flex-col bg-background">
      <header className="border-b px-4 py-4 sm:px-6">
        <div className="flex flex-wrap items-center gap-3">
          <span className="flex size-8 items-center justify-center rounded-lg bg-gradient-to-br from-brand-from to-brand-to text-sm font-bold text-white">O</span>
          <div className="min-w-0 flex-1"><p className="text-xs text-muted-foreground">Orbit · Engineering</p><h1 className="text-lg font-semibold tracking-tight">Q4 Sprint 6</h1></div>
          <AvatarGroup people={["Lily Chen", "Kai Brennan", "Ana Lima", "Mo Farah", "Ines Duarte"].map((name) => ({ name }))} size="sm" max={4} className="hidden sm:flex" />
          <Button variant="outline" size="sm" onPress={() => { void navigator.clipboard?.writeText("https://orbit.app/board/q4-sprint-6").catch(() => {}); toast.success("Board link copied", { description: "Teammates in Orbit · Engineering can open it." }) }}><Share2 /> Share</Button>
          <Button size="sm"><Plus /> New issue</Button>
        </div>
        <div className="mt-4 flex flex-wrap items-center gap-2">
          <SearchField aria-label="Search cards" placeholder="Filter cards" size="sm" value={q} onChange={setQ} className="w-full sm:w-56" />
          <div className="flex flex-wrap items-center gap-1">
            <Filter className="mx-1 size-3.5 text-muted-foreground" />
            {LABELS.map((l) => (
              <Button key={l} size="xs" variant="ghost" aria-pressed={label === l} onPress={() => setLabel(label === l ? null : l)} className={cn("rounded-full border", label === l ? LABEL_TONE[l] + " border-transparent" : "text-muted-foreground")}>{l}</Button>
            ))}
          </div>
          <SegmentedControl aria-label="Swimlanes" size="sm" value={lanes} onChange={setLanes} className="sm:ml-auto">
            <SegmentedControlItem value="none">Board</SegmentedControlItem>
            <SegmentedControlItem value="team" icon={<Rows3 />}>By team</SegmentedControlItem>
          </SegmentedControl>
        </div>
      </header>
      <div className="min-w-0 flex-1 p-4 sm:p-6">
        {lanes === "none" ? board(visible) : (
          <div className="grid gap-6">
            {(["Web", "Platform"] as const).map((t) => (
              <section key={t} aria-label={\`\${t} team\`}>
                <h2 className="mb-2 flex items-center gap-2 text-sm font-semibold"><Avatar name={t} size="xs" shape="square" />{t} team <Badge size="sm" variant="secondary">{visible.filter((c) => c.team === t).length}</Badge></h2>
                {board(visible.filter((c) => c.team === t))}
              </section>
            ))}
          </div>
        )}
      </div>
      <Toaster />
    </div>
  )
}
`;export{e as default};