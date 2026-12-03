var e=`// SPDX-License-Identifier: MIT
// Copyright (c) 2026 Senova Systems LLC and contributors
import * as React from "react"
import { CircleDot, Flag, Search, User } from "@/components/ui/icons"
import { FilterBar, type FilterField, type FilterValue } from "@/components/ui/filter-bar"
import { Avatar } from "@/components/ui/avatar"
import { Badge } from "@/components/ui/badge"
import { Button } from "@/components/ui/button"
import { Toaster, toast } from "@/components/ui/toast"
import type { Meta } from "@/lib/meta"

export const meta = {
  title: "Filter Bar",
  description: "Filter chips for data tables: an Add filter menu with multi-select submenus, editable “Status is any of…” chips and Clear all.",
  category: "Navigation",
  tags: ["filter bar", "filters", "chips", "faceted search", "data table", "query builder"],
  agent: "Place above tables and lists. Define fields [{ id, label, icon, options: [{ id, label, icon }] }], keep value (Record<fieldId, string[]>) in state, and filter your rows with it. Slots: search (left), actions (right), summary (e.g. '12 results').",
} satisfies Meta

const dot = (c: string) => <span className={\`size-2 rounded-full \${c}\`} />

const FIELDS: FilterField[] = [
  { id: "status", label: "Status", icon: <CircleDot />, options: [{ id: "todo", label: "Todo", icon: dot("bg-muted-foreground") }, { id: "progress", label: "In progress", icon: dot("bg-warning") }, { id: "review", label: "In review", icon: dot("bg-info") }, { id: "done", label: "Done", icon: dot("bg-success") }] },
  { id: "priority", label: "Priority", icon: <Flag />, options: [{ id: "urgent", label: "Urgent" }, { id: "high", label: "High" }, { id: "medium", label: "Medium" }, { id: "low", label: "Low" }] },
  { id: "assignee", label: "Assignee", icon: <User />, options: ["Maya Okafor", "Theo Lindqvist", "Priya Raman", "Daniel Cho"].map((n) => ({ id: n, label: n, icon: <Avatar name={n} size="xs" className="[&>span]:size-4 [&>span]:text-[8px]" /> })) },
]

const ISSUES = [
  { id: "SEN-412", title: "Sidebar tooltip flickers on collapse", status: "progress", priority: "high", assignee: "Maya Okafor" },
  { id: "SEN-409", title: "Tabs indicator misaligned in RTL", status: "todo", priority: "medium", assignee: "Theo Lindqvist" },
  { id: "SEN-405", title: "Resizable handle needs Home/End", status: "done", priority: "low", assignee: "Priya Raman" },
  { id: "SEN-401", title: "Mobile sheet traps focus twice", status: "review", priority: "urgent", assignee: "Daniel Cho" },
  { id: "SEN-398", title: "Breadcrumb menu clips on small screens", status: "progress", priority: "medium", assignee: "Maya Okafor" },
]

export default function Example() {
  const [value, setValue] = React.useState<FilterValue>({ status: ["progress", "review"] })
  const rows = ISSUES.filter((i) => Object.entries(value).every(([k, v]) => !v.length || v.includes(String(i[k as keyof typeof i]))))
  return (
    <div className="flex w-full min-w-0 max-w-3xl flex-col gap-4 rounded-xl border bg-card p-4 shadow-xs">
      <FilterBar
        fields={FIELDS}
        value={value}
        onChange={setValue}
        search={
          <label className="flex h-8 items-center gap-2 rounded-lg border border-input bg-background px-2.5 text-sm text-muted-foreground shadow-xs focus-within:border-ring focus-within:ring-[3px] focus-within:ring-ring/40">
            <Search className="size-4" />
            <input aria-label="Search issues" placeholder="Search issues…" className="w-full bg-transparent text-foreground outline-none placeholder:text-muted-foreground/70" />
          </label>
        }
        actions={<Button size="sm" variant="outline" onPress={() => toast.success(\`Exported \${rows.length} issues\`, { description: "issues.csv with the current filters applied." })}>Export</Button>}
        summary={\`\${rows.length} of \${ISSUES.length} issues\`}
      />
      <div className="divide-y rounded-lg border">
        {rows.map((i) => (
          <div key={i.id} className="flex items-center gap-3 px-3 py-2.5 text-sm">
            <div className="flex min-w-0 flex-1 flex-col @md:flex-row @md:items-center @md:gap-3">
              <span className="font-mono text-xs text-muted-foreground @md:w-16 @md:shrink-0">{i.id}</span>
              <span className="min-w-0 break-words">{i.title}</span>
            </div>
            <Badge size="sm" variant={i.priority === "urgent" ? "destructive" : i.priority === "high" ? "warning" : "secondary"} className="capitalize">{i.priority}</Badge>
            <Avatar name={i.assignee} size="xs" />
          </div>
        ))}
        {!rows.length ? <div className="p-6 text-center text-sm text-muted-foreground">No issues match these filters.</div> : null}
      </div>
      <Toaster />
    </div>
  )
}
`;export{e as default};