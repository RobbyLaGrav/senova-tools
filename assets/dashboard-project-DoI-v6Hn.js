var e=`// SPDX-License-Identifier: MIT
// Copyright (c) 2026 Senova Systems LLC and contributors
"use client"
import * as React from "react"
import { CalendarDays, Flag, MessageSquare, Paperclip, Plus } from "@/components/ui/icons"
import { Avatar, AvatarGroup } from "@/components/ui/avatar"
import { Badge } from "@/components/ui/badge"
import { Button } from "@/components/ui/button"
import { Dialog, DialogContent, DialogHeader, DialogTitle, DialogDescription, DialogFooter } from "@/components/ui/dialog"
import { TextField } from "@/components/ui/text-field"
import { Toaster, toast } from "@/components/ui/toast"
import { Checkbox } from "@/components/ui/checkbox"
import { ProgressCircle } from "@/components/ui/progress-circle"
import { BarChart } from "@/components/ui/bar-chart"
import { Tabs, TabList, Tab } from "@/components/ui/tabs"
import { cn } from "@/lib/utils"
import type { Meta } from "@/lib/meta"

export const meta = {
  title: "Dashboard: projects and team workload",
  description: "Delivery dashboard for a product team: project cards with progress rings and health, a checkable list of tasks due, team workload by assignee and upcoming milestones.",
  category: "Dashboard",
  tags: ["projects", "tasks", "workload", "team", "milestones", "project management"],
  agent: "Use as the home of a project management tool or agency portal. Replace PROJECTS, TASKS, WORKLOAD and MILESTONES. Task checkboxes and the Today/This week tabs are live.",
  height: 900,
} satisfies Meta

type Health = "On track" | "At risk" | "Off track"

const PROJECTS: { name: string; client: string; progress: number; health: Health; due: string; team: string[]; color: string }[] = [
  { name: "Mobile app 2.0", client: "Fieldnote", progress: 72, health: "On track", due: "Dec 18", team: ["Ava Lin", "Theo Park", "Sam Ito", "Kim Seo"], color: "bg-chart-1" },
  { name: "Billing migration", client: "Internal", progress: 46, health: "At risk", due: "Dec 9", team: ["Jonah Ward", "Ruth Okafor"], color: "bg-chart-2" },
  { name: "Brand refresh", client: "Halcyon Labs", progress: 88, health: "On track", due: "Dec 4", team: ["Lena Fox", "Ava Lin", "Omar Haddad"], color: "bg-chart-5" },
  { name: "Partner API", client: "Brightwave", progress: 21, health: "Off track", due: "Jan 15", team: ["Theo Park", "Jonah Ward", "Dev Patel", "Ida Berg", "Noah Kent"], color: "bg-chart-4" },
]

const HEALTH_VARIANT: Record<Health, "success" | "warning" | "destructive"> = { "On track": "success", "At risk": "warning", "Off track": "destructive" }

const TASKS = [
  { id: "t1", title: "Review onboarding flow prototypes", project: "Mobile app 2.0", due: "Today", priority: true, comments: 4, files: 2, assignee: "Ava Lin" },
  { id: "t2", title: "Write migration runbook for invoices table", project: "Billing migration", due: "Today", priority: true, comments: 7, files: 1, assignee: "Jonah Ward" },
  { id: "t3", title: "Send logo lockups for client sign-off", project: "Brand refresh", due: "Today", comments: 2, files: 6, assignee: "Lena Fox" },
  { id: "t4", title: "Define rate limits for partner tiers", project: "Partner API", due: "Tomorrow", comments: 3, files: 0, assignee: "Theo Park" },
  { id: "t5", title: "QA push notification deep links", project: "Mobile app 2.0", due: "Wed", comments: 1, files: 0, assignee: "Sam Ito" },
  { id: "t6", title: "Draft December status report", project: "Internal", due: "Fri", comments: 0, files: 1, assignee: "Ruth Okafor" },
]

const WORKLOAD = [
  { name: "Ava", done: 14, progress: 6, todo: 4 },
  { name: "Theo", done: 9, progress: 8, todo: 9 },
  { name: "Jonah", done: 11, progress: 5, todo: 7 },
  { name: "Ruth", done: 8, progress: 3, todo: 2 },
  { name: "Lena", done: 12, progress: 2, todo: 3 },
  { name: "Sam", done: 6, progress: 4, todo: 5 },
]

const MILESTONES = [
  { date: "DEC 4", title: "Brand refresh hand-off", project: "Halcyon Labs" },
  { date: "DEC 9", title: "Billing cutover window", project: "Internal" },
  { date: "DEC 18", title: "App Store submission", project: "Fieldnote" },
]

export default function DashboardProject() {
  const [done, setDone] = React.useState<Set<string>>(() => new Set(["t3"]))
  const [range, setRange] = React.useState("today")
  const [projects, setProjects] = React.useState(PROJECTS)
  const [draft, setDraft] = React.useState({ name: "", client: "", due: "" })
  const tasks = TASKS.filter((t) => range === "week" || t.due === "Today")
  const toggle = (id: string, v: boolean) => setDone((d) => { const n = new Set(d); if (v) n.add(id); else n.delete(id); return n })

  return (
    <div className="min-h-svh bg-muted/30">
      <div className="mx-auto flex max-w-7xl flex-col gap-6 p-4 sm:p-6 lg:p-8">
        <header className="flex flex-col gap-4 sm:flex-row sm:items-center sm:justify-between">
          <div>
            <h1 className="text-2xl font-semibold tracking-tight">Delivery</h1>
            <p className="mt-1 text-sm text-muted-foreground">4 active projects · 23 open tasks · sprint ends in 5 days</p>
          </div>
          <div className="flex items-center gap-3">
            <AvatarGroup people={[{ name: "Ava Lin" }, { name: "Theo Park" }, { name: "Jonah Ward" }, { name: "Ruth Okafor" }, { name: "Lena Fox" }, { name: "Sam Ito" }]} max={5} />
            <Dialog>
              <Button size="sm"><Plus /> New project</Button>
              <DialogContent size="sm">
                {({ close }) => (
                  <form
                    className="flex flex-col gap-4"
                    onSubmit={(e) => {
                      e.preventDefault()
                      const colors = ["bg-chart-1", "bg-chart-2", "bg-chart-3", "bg-chart-4", "bg-chart-5"]
                      setProjects((ps) => [...ps, { name: draft.name.trim(), client: draft.client.trim() || "Internal", progress: 0, health: "On track", due: draft.due.trim() || "TBD", team: ["Ava Lin"], color: colors[ps.length % colors.length] }])
                      toast.success(\`\${draft.name.trim()} created\`, { description: "You're the owner. Invite teammates from the project page." })
                      setDraft({ name: "", client: "", due: "" })
                      close()
                    }}
                  >
                    <DialogHeader>
                      <DialogTitle>New project</DialogTitle>
                      <DialogDescription>Projects group tasks, milestones and the people working on them.</DialogDescription>
                    </DialogHeader>
                    <TextField label="Project name" value={draft.name} onChange={(name) => setDraft((d) => ({ ...d, name }))} placeholder="Website relaunch" isRequired autoFocus />
                    <TextField label="Client" value={draft.client} onChange={(client) => setDraft((d) => ({ ...d, client }))} placeholder="Internal" />
                    <TextField label="Due date" value={draft.due} onChange={(due) => setDraft((d) => ({ ...d, due }))} placeholder="Jan 30" />
                    <DialogFooter>
                      <Button variant="outline" onPress={close}>Cancel</Button>
                      <Button type="submit" isDisabled={!draft.name.trim()}>Create project</Button>
                    </DialogFooter>
                  </form>
                )}
              </DialogContent>
            </Dialog>
          </div>
        </header>

        <div className="grid gap-4 sm:grid-cols-2 xl:grid-cols-4">
          {projects.map((p) => (
            <article key={p.name} className="relative flex flex-col overflow-hidden rounded-xl border bg-card p-5 shadow-xs">
              <span className={cn("absolute inset-x-0 top-0 h-1", p.color)} />
              <div className="flex items-start justify-between gap-3">
                <div className="min-w-0">
                  <p className="text-xs text-muted-foreground">{p.client}</p>
                  <h2 className="mt-0.5 truncate font-semibold tracking-tight">{p.name}</h2>
                </div>
                <ProgressCircle aria-label={\`\${p.name} progress\`} value={p.progress} size="sm" tone={p.health === "Off track" ? "destructive" : p.health === "At risk" ? "warning" : "primary"} />
              </div>
              <div className="mt-5 flex items-center justify-between">
                <AvatarGroup people={p.team.map((name) => ({ name }))} max={3} size="xs" />
                <Badge variant={HEALTH_VARIANT[p.health]} dot size="sm">{p.health}</Badge>
              </div>
              <p className="mt-3 flex items-center gap-1.5 border-t pt-3 text-xs text-muted-foreground"><CalendarDays className="size-3.5" /> Due {p.due}</p>
            </article>
          ))}
        </div>

        <div className="grid gap-5 lg:grid-cols-[minmax(0,1.5fr)_minmax(0,1fr)]">
          <section className="min-w-0 rounded-xl border bg-card shadow-xs">
            <Tabs selectedKey={range} onSelectionChange={(k) => setRange(String(k))} className="gap-0">
              <div className="flex flex-wrap items-center justify-between gap-2 px-5 pt-4">
                <h2 className="text-base font-semibold tracking-tight">My tasks</h2>
                <TabList aria-label="Due">
                  <Tab id="today" count={TASKS.filter((t) => t.due === "Today").length}>Today</Tab>
                  <Tab id="week" count={TASKS.length}>This week</Tab>
                </TabList>
              </div>
            </Tabs>
            <ul className="divide-y">
              {tasks.map((t) => {
                const isDone = done.has(t.id)
                return (
                  <li key={t.id} className="flex items-center gap-3 px-5 py-3">
                    <Checkbox aria-label={\`Complete \${t.title}\`} isSelected={isDone} onChange={(v) => toggle(t.id, v)} />
                    <div className="min-w-0 flex-1">
                      <p className={cn("truncate text-sm font-medium transition-colors", isDone && "text-muted-foreground line-through")}>{t.title}</p>
                      <p className="mt-0.5 flex items-center gap-3 text-xs text-muted-foreground">
                        <span className="truncate">{t.project}</span>
                        {t.comments ? <span className="flex items-center gap-1"><MessageSquare className="size-3" />{t.comments}</span> : null}
                        {t.files ? <span className="flex items-center gap-1"><Paperclip className="size-3" />{t.files}</span> : null}
                      </p>
                    </div>
                    {t.priority && !isDone ? <Flag className="size-3.5 shrink-0 fill-destructive text-destructive" aria-label="High priority" /> : null}
                    <span className={cn("hidden w-16 text-right text-xs sm:block", t.due === "Today" && !isDone ? "font-medium text-foreground" : "text-muted-foreground")}>{t.due}</span>
                    <Avatar name={t.assignee} size="xs" />
                  </li>
                )
              })}
            </ul>
            <p className="border-t px-5 py-3 text-xs text-muted-foreground">{tasks.filter((t) => done.has(t.id)).length} of {tasks.length} done</p>
          </section>

          <div className="flex min-w-0 flex-col gap-5">
            <section className="rounded-xl border bg-card p-5 shadow-xs">
              <h2 className="text-sm font-medium text-muted-foreground">Team workload</h2>
              <p className="text-xs text-muted-foreground">Tasks this sprint</p>
              <BarChart
                className="mt-3"
                data={WORKLOAD}
                index="name"
                layout="horizontal"
                type="stacked"
                series={[{ key: "done", label: "Done", color: "var(--color-chart-2)" }, { key: "progress", label: "In progress", color: "var(--color-chart-4)" }, { key: "todo", label: "To do", color: "color-mix(in oklab, var(--color-muted-foreground) 30%, transparent)" }]}
                height={220}
                barSize={14}
                legendPosition="bottom"
              />
            </section>
            <section className="rounded-xl border bg-card p-5 shadow-xs">
              <h2 className="text-sm font-medium text-muted-foreground">Upcoming milestones</h2>
              <ul className="mt-3 space-y-3">
                {MILESTONES.map((m) => (
                  <li key={m.title} className="flex items-center gap-3">
                    <span className="flex w-12 shrink-0 flex-col items-center rounded-lg border bg-muted/40 py-1 text-[10px] font-semibold leading-tight text-muted-foreground">
                      {m.date.split(" ")[0]}<span className="text-base text-foreground">{m.date.split(" ")[1]}</span>
                    </span>
                    <span className="min-w-0">
                      <span className="block truncate text-sm font-medium">{m.title}</span>
                      <span className="text-xs text-muted-foreground">{m.project}</span>
                    </span>
                  </li>
                ))}
              </ul>
            </section>
          </div>
        </div>
      </div>
      <Toaster />
    </div>
  )
}
`;export{e as default};