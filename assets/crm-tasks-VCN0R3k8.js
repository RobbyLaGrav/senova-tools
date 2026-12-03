var e=`// SPDX-License-Identifier: MIT
// Copyright (c) 2026 Senova Systems LLC and contributors
"use client"
import * as React from "react"
import { AlertCircle, CalendarClock, ChevronDown, Flag, Mail, Phone, Plus, Sun, Users, Wrench } from "@/components/ui/icons"
import { Checkbox as AriaCheckbox, Disclosure, DisclosurePanel, Button as AriaButton, Heading } from "react-aria-components"
import { CheckboxIndicator } from "@/components/ui/checkbox"
import { Avatar } from "@/components/ui/avatar"
import { Badge } from "@/components/ui/badge"
import { Button } from "@/components/ui/button"
import { Input } from "@/components/ui/text-field"
import { Select, SelectItem } from "@/components/ui/select"
import { Tabs, TabList, Tab } from "@/components/ui/tabs"
import { ProgressCircle } from "@/components/ui/progress-circle"
import { cn } from "@/lib/utils"
import type { Meta } from "@/lib/meta"

export const meta = {
  title: "Tasks: my day grouped by due date",
  description: "A personal task list grouped into Overdue, Today and Upcoming, with priorities, linked records, task types, quick add and completion progress.",
  category: "CRM",
  tags: ["crm", "tasks", "to-do", "follow-ups", "checklist", "due dates", "priorities"],
  agent: "Use as /tasks or a home-page widget. Replace TASKS; \`due\` is a day offset from today (negative = overdue). Quick add appends to Today; wire it to your API.",
  height: 820,
} satisfies Meta

type Priority = "urgent" | "high" | "normal" | "low"
type TaskType = "call" | "email" | "meeting" | "todo"

interface Task {
  id: string
  title: string
  record: string
  type: TaskType
  priority: Priority
  due: number // days from today
  time?: string
  done: boolean
}

const TASKS: Task[] = [
  { id: "t1", title: "Send revised quote with eco-product upgrade", record: "Rachel Kim", type: "email", priority: "high", due: -2, done: false },
  { id: "t2", title: "Chase overdue invoice INV-2041 ($1,240)", record: "Oakridge Apartments", type: "call", priority: "urgent", due: -1, done: false },
  { id: "t3", title: "Call Marcus about switching date", record: "Bell & Rowe Law", type: "call", priority: "urgent", due: 0, time: "10:30", done: false },
  { id: "t4", title: "Confirm net-45 terms with finance", record: "Halcyon Coworking", type: "email", priority: "high", due: 0, time: "13:00", done: false },
  { id: "t5", title: "Walkthrough for post-construction clean", record: "Cedar & Stone Builders", type: "meeting", priority: "normal", due: 0, time: "15:30", done: false },
  { id: "t6", title: "Log supply order for Riverside", record: "Brightline Property", type: "todo", priority: "low", due: 0, done: true },
  { id: "t7", title: "Quarterly review prep — 6 sites report", record: "Brightline Property", type: "todo", priority: "normal", due: 1, done: false },
  { id: "t8", title: "Intro call with new property manager", record: "Grant & Hale Realty", type: "call", priority: "normal", due: 2, time: "09:00", done: false },
  { id: "t9", title: "Send holiday schedule to all commercial clients", record: "12 contacts", type: "email", priority: "high", due: 3, done: false },
  { id: "t10", title: "Renewal check-in", record: "Tidewater Dental", type: "meeting", priority: "low", due: 6, done: false },
]

const PRIORITY: Record<Priority, { label: string; cls: string }> = {
  urgent: { label: "Urgent", cls: "text-destructive" },
  high: { label: "High", cls: "text-warning" },
  normal: { label: "Normal", cls: "text-info" },
  low: { label: "Low", cls: "text-muted-foreground/60" },
}

const TYPE_ICON: Record<TaskType, React.ReactNode> = { call: <Phone />, email: <Mail />, meeting: <Users />, todo: <Wrench /> }

const dueLabel = (d: number) => (d < 0 ? \`\${-d}d overdue\` : d === 0 ? "Today" : d === 1 ? "Tomorrow" : ["Sun", "Mon", "Tue", "Wed", "Thu", "Fri", "Sat"][(6 + d) % 7])

function TaskRow({ task, onToggle }: { task: Task; onToggle: (v: boolean) => void }) {
  return (
    <li className="group flex items-center gap-3 border-b px-3 py-2.5 last:border-b-0 sm:px-4">
      <AriaCheckbox aria-label={task.title} isSelected={task.done} onChange={onToggle} className="group/checkbox flex size-6 cursor-default items-center justify-center rounded-md outline-none">
        <CheckboxIndicator size="lg" className="rounded-full" />
      </AriaCheckbox>
      <div className="min-w-0 flex-1">
        <div className={cn("truncate text-sm font-medium transition-colors", task.done && "text-muted-foreground line-through")}>{task.title}</div>
        <div className="mt-0.5 flex items-center gap-2 text-xs text-muted-foreground [&_svg]:size-3">
          <span className="inline-flex items-center gap-1">{TYPE_ICON[task.type]}{task.type === "todo" ? "To-do" : task.type[0]!.toUpperCase() + task.type.slice(1)}</span>
          <span>·</span>
          <span className="truncate">{task.record}</span>
        </div>
      </div>
      <Flag aria-label={\`\${PRIORITY[task.priority].label} priority\`} className={cn("size-4 shrink-0 fill-current", PRIORITY[task.priority].cls)} />
      <span className={cn("hidden w-24 shrink-0 text-right text-xs tabular-nums sm:block", task.due < 0 && !task.done ? "font-medium text-destructive" : "text-muted-foreground")}>
        {task.time ? \`\${dueLabel(task.due)}, \${task.time}\` : dueLabel(task.due)}
      </span>
    </li>
  )
}

function Group({ title, icon, tone, tasks, onToggle }: { title: string; icon: React.ReactNode; tone?: string; tasks: Task[]; onToggle: (id: string, v: boolean) => void }) {
  if (!tasks.length) return null
  return (
    <Disclosure defaultExpanded className="overflow-hidden rounded-xl border bg-card">
      <Heading>
        <AriaButton slot="trigger" className="group flex w-full items-center gap-2 px-4 py-3 text-left outline-none data-[focus-visible]:ring-2 data-[focus-visible]:ring-inset data-[focus-visible]:ring-ring">
          <span className={cn("[&_svg]:size-4", tone)}>{icon}</span>
          <span className="text-sm font-semibold">{title}</span>
          <span className="rounded-full bg-muted px-1.5 text-xs tabular-nums text-muted-foreground">{tasks.filter((t) => !t.done).length}</span>
          <ChevronDown className="ml-auto size-4 text-muted-foreground transition-transform group-aria-[expanded=false]:-rotate-90" />
        </AriaButton>
      </Heading>
      <DisclosurePanel>
        <ul className="border-t">
          {tasks.map((t) => <TaskRow key={t.id} task={t} onToggle={(v) => onToggle(t.id, v)} />)}
        </ul>
      </DisclosurePanel>
    </Disclosure>
  )
}

export default function CrmTasks() {
  const [tasks, setTasks] = React.useState(TASKS)
  const [filter, setFilter] = React.useState("all")
  const [draft, setDraft] = React.useState("")
  const [draftPriority, setDraftPriority] = React.useState<Priority>("normal")

  const toggle = (id: string, v: boolean) => setTasks((ts) => ts.map((t) => (t.id === id ? { ...t, done: v } : t)))
  const shown = tasks.filter((t) => filter === "all" || (filter === "calls" ? t.type === "call" : filter === "emails" ? t.type === "email" : t.type === "meeting"))
  const today = tasks.filter((t) => t.due === 0)
  const doneToday = today.filter((t) => t.done).length

  const add = () => {
    if (!draft.trim()) return
    setTasks((ts) => [...ts, { id: \`t\${Date.now()}\`, title: draft.trim(), record: "No record", type: "todo", priority: draftPriority, due: 0, done: false }])
    setDraft("")
  }

  return (
    <div className="min-h-[820px] bg-background text-foreground">
      <div className="mx-auto max-w-3xl px-4 py-8 sm:px-6">
        <div className="flex items-center gap-4">
          <ProgressCircle aria-label="Today's progress" value={(doneToday / Math.max(1, today.length)) * 100} size={56} tone="success" />
          <div className="min-w-0 flex-1">
            <p className="flex items-center gap-1.5 text-sm text-muted-foreground"><Sun className="size-4" /> Saturday, November 28</p>
            <h1 className="text-2xl font-semibold tracking-tight">Good morning, Maya</h1>
            <p className="text-sm text-muted-foreground">{doneToday} of {today.length} done today · {tasks.filter((t) => t.due < 0 && !t.done).length} overdue</p>
          </div>
          <Avatar name="Maya Chen" size="md" className="hidden sm:inline-flex" />
        </div>

        <form
          className="mt-6 flex flex-col gap-2 rounded-xl border bg-card p-2 shadow-xs sm:flex-row sm:items-center"
          onSubmit={(e) => { e.preventDefault(); add() }}
        >
          <div className="flex min-w-0 flex-1 items-center gap-2 pl-2">
            <Plus className="size-4 shrink-0 text-muted-foreground" />
            <Input aria-label="New task" placeholder="Add a task for today — e.g. Call Amara about keys" value={draft} onChange={(e) => setDraft(e.target.value)} className="border-0 shadow-none focus:ring-0 data-[focused]:ring-0" />
          </div>
          <div className="flex items-center gap-2">
            <Select aria-label="Priority" selectedKey={draftPriority} onSelectionChange={(k) => setDraftPriority(k as Priority)} className="flex-1 sm:w-32 sm:flex-none [&_button]:min-w-0">
              {(Object.keys(PRIORITY) as Priority[]).map((p) => <SelectItem key={p} id={p}>{PRIORITY[p].label}</SelectItem>)}
            </Select>
            <Button type="submit" size="md" isDisabled={!draft.trim()}>Add</Button>
          </div>
        </form>

        <Tabs variant="pills" selectedKey={filter} onSelectionChange={(k) => setFilter(String(k))} className="mt-6">
          <TabList aria-label="Task type">
            <Tab id="all">All</Tab>
            <Tab id="calls" icon={<Phone />}>Calls</Tab>
            <Tab id="emails" icon={<Mail />}>Emails</Tab>
            <Tab id="meetings" icon={<Users />}>Meetings</Tab>
          </TabList>
        </Tabs>

        <div className="mt-4 flex flex-col gap-4">
          <Group title="Overdue" icon={<AlertCircle />} tone="text-destructive" tasks={shown.filter((t) => t.due < 0)} onToggle={toggle} />
          <Group title="Today" icon={<Sun />} tone="text-warning" tasks={shown.filter((t) => t.due === 0)} onToggle={toggle} />
          <Group title="Upcoming" icon={<CalendarClock />} tone="text-info" tasks={shown.filter((t) => t.due > 0)} onToggle={toggle} />
          {!shown.length ? <div className="rounded-xl border border-dashed p-10 text-center text-sm text-muted-foreground">No tasks of this type. <Badge variant="soft">Enjoy it</Badge></div> : null}
        </div>
      </div>
    </div>
  )
}
`;export{e as default};