var e=`// SPDX-License-Identifier: MIT
// Copyright (c) 2026 Senova Systems LLC and contributors
"use client"
import * as React from "react"
import { SortBuilder, applySort, type SortField, type SortRule } from "@/components/ui/sort-builder"
import { Badge } from "@/components/ui/badge"
import type { Meta } from "@/lib/meta"

export const meta = {
  title: "Sort Builder",
  description: "A multi-column sort list with one-press direction toggles, drag or keyboard reordering and an add-sort menu of unused fields.",
  category: "Forms",
  tags: ["sort", "order by", "multi sort", "columns", "priority", "reorder", "table settings"],
  agent: "Use in table and list view settings when people need more than one sort level. Pass \`fields\` ({ id, label, type: text|number|date }) and control \`value\`/\`onChange\` (rules: { id, field, direction }). Sort data with \`applySort(rows, rules)\`. For a single column, use Table's sortable headers instead.",
} satisfies Meta

const FIELDS: SortField[] = [
  { id: "date", label: "Scheduled", type: "date" },
  { id: "priority", label: "Priority", type: "number" },
  { id: "crew", label: "Crew", type: "text" },
  { id: "client", label: "Client", type: "text" },
  { id: "hours", label: "Est. hours", type: "number" },
]

const JOBS = [
  { client: "Harbor View Dental", crew: "Eastside", date: "2026-12-03", priority: 1, hours: 3 },
  { client: "Lakeside Offices", crew: "Downtown", date: "2026-12-01", priority: 1, hours: 6 },
  { client: "Okafor residence", crew: "Eastside", date: "2026-12-03", priority: 2, hours: 4 },
  { client: "Fernhill Bakery", crew: "Northside", date: "2026-12-02", priority: 3, hours: 2 },
  { client: "Riverside Vet Clinic", crew: "Downtown", date: "2026-12-03", priority: 2, hours: 5 },
]

const fmt = (d: string) => new Intl.DateTimeFormat("en", { weekday: "short", day: "numeric", month: "short", timeZone: "UTC" }).format(new Date(\`\${d}T12:00:00Z\`))

export default function Example() {
  const [rules, setRules] = React.useState<SortRule[]>([
    { id: "s1", field: "date", direction: "asc" },
    { id: "s2", field: "priority", direction: "asc" },
  ])
  const rows = applySort(JOBS, rules)
  return (
    <div className="grid w-full max-w-2xl gap-4">
      <div className="min-w-0 rounded-2xl border bg-card p-4 shadow-xs">
        <p className="mb-3 text-sm font-semibold tracking-tight">Sort jobs</p>
        <SortBuilder fields={FIELDS} value={rules} onChange={setRules} />
      </div>
      <ol className="divide-y overflow-hidden rounded-2xl border bg-card shadow-xs" aria-label="Sorted jobs">
        {rows.map((j) => (
          <li key={j.client} className="flex items-center gap-3 px-4 py-2.5 text-sm">
            <span className="hidden w-[4.5rem] shrink-0 text-xs tabular-nums text-muted-foreground @md:block">{fmt(j.date)}</span>
            <div className="min-w-0 flex-1">
              <div className="font-medium">{j.client}</div>
              {/* In a narrow frame the date and crew move under the client instead of squeezing it. */}
              <div className="text-xs tabular-nums text-muted-foreground @md:hidden">{fmt(j.date)} · {j.crew}</div>
            </div>
            <Badge size="sm" variant={j.priority === 1 ? "destructive" : j.priority === 2 ? "warning" : "secondary"}>P{j.priority}</Badge>
            <span className="hidden w-20 shrink-0 text-right text-xs text-muted-foreground @md:block">{j.crew}</span>
          </li>
        ))}
      </ol>
    </div>
  )
}
`;export{e as default};