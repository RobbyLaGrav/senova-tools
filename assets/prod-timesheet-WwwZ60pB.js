var e=`// SPDX-License-Identifier: MIT
// Copyright (c) 2026 Senova Systems LLC and contributors
"use client"
import * as React from "react"
import { ChevronLeft, ChevronRight, Copy, Plus, Send, Trash2 } from "@/components/ui/icons"
import { Button } from "@/components/ui/button"
import { Badge } from "@/components/ui/badge"
import { Select, SelectItem } from "@/components/ui/select"
import { ProgressCircle } from "@/components/ui/progress-circle"
import { cn, formatCurrency } from "@/lib/utils"
import { Toaster, toast } from "@/components/ui/toast"
import type { Meta } from "@/lib/meta"

export const meta = {
  title: "Timesheet: weekly hours grid",
  description: "A weekly timesheet: editable hours per project and day with live row, day and week totals, billable split, overtime warnings, copy last week and submit for approval.",
  category: "Productivity",
  tags: ["timesheet", "time tracking", "hours", "billing", "harvest", "grid", "approval"],
  agent: "Use for time tracking. Replace ROWS and PROJECTS; cells accept decimals or h:mm. Submit sends the week for approval; wire it to your API.",
  height: 740,
} satisfies Meta

const PROJECTS = [
  { id: "kestrel", name: "Kestrel Bank · Mobile app", client: "Kestrel", billable: true, color: "bg-chart-1" },
  { id: "harbor", name: "Harbor Dental · Website", client: "Harbor", billable: true, color: "bg-chart-2" },
  { id: "parallel", name: "Parallel Health · Discovery", client: "Parallel", billable: true, color: "bg-chart-3" },
  { id: "internal", name: "Internal · Hiring", client: "Northwind", billable: false, color: "bg-chart-4" },
  { id: "pto", name: "Time off", client: "—", billable: false, color: "bg-muted-foreground" },
]
interface Row { id: number; project: string; task: string; hours: number[] }
const SEED: Row[] = [
  { id: 1, project: "kestrel", task: "Design system", hours: [4, 5, 3.5, 0, 6, 0, 0] },
  { id: 2, project: "harbor", task: "Development", hours: [2, 1.5, 3, 0, 1, 0, 0] },
  { id: 3, project: "parallel", task: "Workshops", hours: [1.5, 1, 1.5, 0, 0.5, 0, 0] },
  { id: 4, project: "internal", task: "Interviews", hours: [0.5, 1, 0, 0, 1, 0, 0] },
  { id: 5, project: "pto", task: "Thanksgiving", hours: [0, 0, 0, 8, 0, 0, 0] },
]
const parse = (v: string) => { if (v.includes(":")) { const [h, m] = v.split(":").map(Number); return (h || 0) + (m || 0) / 60 } const n = parseFloat(v); return Number.isFinite(n) ? Math.max(0, Math.min(24, n)) : 0 }
const show = (n: number) => (n ? (Number.isInteger(n) ? \`\${n}:00\` : \`\${Math.floor(n)}:\${String(Math.round((n % 1) * 60)).padStart(2, "0")}\`) : "")

export default function ProdTimesheet() {
  const [offset, setOffset] = React.useState(0)
  const [flash, setFlash] = React.useState(0)
  const [sheets, setSheets] = React.useState<Record<number, Row[]>>({ 0: SEED })
  const [statuses, setStatuses] = React.useState<Record<number, "draft" | "submitted">>({})
  const fallback = (o: number): Row[] => SEED.filter((r) => r.project !== "pto").map((r) => ({ ...r, hours: o < 0 ? r.hours.map((_, i) => (i < 5 ? [4, 2, 1.5, 0.5][(r.id + i - o) % 4]! : 0)) : [0, 0, 0, 0, 0, 0, 0] }))
  const rows = sheets[offset] ?? fallback(offset)
  const status = statuses[offset] ?? (offset < 0 ? "submitted" : "draft")
  const setRows = (fn: (all: Row[]) => Row[]) => setSheets((sh) => ({ ...sh, [offset]: fn(sh[offset] ?? fallback(offset)) }))
  const setStatus = (v: "draft" | "submitted") => setStatuses((st) => ({ ...st, [offset]: v }))
  const monday = new Date(2026, 10, 23 + offset * 7)
  const DAYS = Array.from({ length: 7 }, (_, i) => { const d = new Date(monday); d.setDate(monday.getDate() + i); return \`\${d.toLocaleDateString("en-US", { weekday: "short" })} \${d.getDate()}\` })
  const go = (o: number) => { setOffset(o); setFlash((n) => n + 1) }
  const dayTotals = DAYS.map((_, d) => rows.reduce((n, r) => n + r.hours[d]!, 0))
  const total = dayTotals.reduce((a, b) => a + b, 0)
  const billable = rows.filter((r) => PROJECTS.find((p) => p.id === r.project)?.billable).reduce((n, r) => n + r.hours.reduce((a, b) => a + b, 0), 0)
  const locked = status === "submitted"
  const setCell = (id: number, d: number, v: number) => setRows((all) => all.map((r) => (r.id === id ? { ...r, hours: r.hours.map((h, i) => (i === d ? v : h)) } : r)))

  return (
    <div className="min-h-[740px] bg-muted/30 px-4 py-6 sm:px-8 sm:py-8">
      <div className="mx-auto max-w-6xl">
        <div className="flex flex-wrap items-center gap-3">
          <div className="min-w-0 flex-1"><p className="text-sm text-muted-foreground">Northwind Studio · Timesheets</p><h1 key={flash} className={cn("text-2xl font-semibold tracking-tight", flash > 0 && "animate-fade-in")}>Week of {monday.toLocaleDateString("en-US", { month: "short", day: "numeric", year: "numeric" })}</h1></div>
          <div className="flex items-center gap-1"><Button variant="outline" size="icon-sm" aria-label="Previous week" onPress={() => go(offset - 1)}><ChevronLeft /></Button><Button variant="outline" size="sm" onPress={() => go(0)}>This week</Button><Button variant="outline" size="icon-sm" aria-label="Next week" onPress={() => go(offset + 1)}><ChevronRight /></Button></div>
          {locked ? <Badge variant="info" dot>Awaiting approval</Badge> : <Badge variant="secondary" dot>Draft</Badge>}
        </div>

        <div className="mt-6 grid grid-cols-2 gap-3 md:grid-cols-4">
          <div className="flex items-center gap-4 rounded-xl border bg-card p-4"><ProgressCircle value={Math.min(100, (total / 40) * 100)} size="sm" aria-label="Of 40 hour week" tone={total > 40 ? "warning" : "primary"} /><div><p className="text-xs text-muted-foreground">Total</p><p className="text-xl font-semibold tabular-nums">{show(total) || "0:00"}</p></div></div>
          <div className="rounded-xl border bg-card p-4"><p className="text-xs text-muted-foreground">Billable</p><p className="text-xl font-semibold tabular-nums">{show(billable)}</p><p className="text-xs text-muted-foreground">{total ? Math.round((billable / total) * 100) : 0}% of hours</p></div>
          <div className="rounded-xl border bg-card p-4"><p className="text-xs text-muted-foreground">Billable amount</p><p className="text-xl font-semibold tabular-nums">{formatCurrency(billable * 145)}</p><p className="text-xs text-muted-foreground">at $145/h</p></div>
          <div className="rounded-xl border bg-card p-4"><p className="text-xs text-muted-foreground">Capacity left</p><p className={cn("text-xl font-semibold tabular-nums", total > 40 && "text-warning-foreground dark:text-warning")}>{total > 40 ? \`+\${show(total - 40)} OT\` : show(40 - total) || "0:00"}</p></div>
        </div>

        <div className="mt-4 overflow-x-auto rounded-xl border bg-card shadow-xs">
          <table className="w-full min-w-[860px] text-sm">
            <thead>
              <tr className="border-b bg-muted/40 text-xs text-muted-foreground">
                <th className="px-4 py-2.5 text-left font-medium">Project / task</th>
                {DAYS.map((d, i) => <th key={d} className={cn("w-[72px] px-1 py-2.5 text-center font-medium", i >= 5 && "text-muted-foreground/60")}>{d}</th>)}
                <th className="w-20 px-3 py-2.5 text-right font-medium">Total</th><th className="w-10" />
              </tr>
            </thead>
            <tbody className="divide-y">
              {rows.map((r) => {
                const p = PROJECTS.find((x) => x.id === r.project)!
                const rt = r.hours.reduce((a, b) => a + b, 0)
                return (
                  <tr key={r.id} className="group">
                    <td className="px-4 py-2">
                      <div className="flex items-center gap-2.5">
                        <span className={cn("h-8 w-1 rounded-full", p.color)} />
                        <div className="min-w-0"><p className="truncate font-medium">{p.name}</p><p className="text-xs text-muted-foreground">{r.task}{p.billable ? "" : " · non-billable"}</p></div>
                      </div>
                    </td>
                    {r.hours.map((h, d) => (
                      <td key={d} className={cn("px-1 py-2", d >= 5 && "bg-muted/30")}>
                        <input
                          aria-label={\`\${p.name} \${DAYS[d]}\`}
                          defaultValue={show(h)}
                          key={\`\${r.id}-\${d}-\${h}\`}
                          disabled={locked}
                          inputMode="decimal"
                          placeholder="–"
                          onBlur={(e) => setCell(r.id, d, parse(e.target.value))}
                          onKeyDown={(e) => { if (e.key === "Enter") (e.target as HTMLInputElement).blur() }}
                          className="h-9 w-full rounded-md border border-transparent bg-transparent text-center tabular-nums outline-none transition-colors placeholder:text-muted-foreground/40 hover:border-input focus:border-ring focus:bg-background focus:ring-[3px] focus:ring-ring/30 disabled:opacity-70"
                        />
                      </td>
                    ))}
                    <td className="px-3 text-right font-semibold tabular-nums">{show(rt) || "0:00"}</td>
                    <td className="pr-2"><Button size="icon-xs" variant="ghost" aria-label="Remove row" isDisabled={locked} className="opacity-0 group-hover:opacity-100" onPress={() => setRows((all) => all.filter((x) => x.id !== r.id))}><Trash2 /></Button></td>
                  </tr>
                )
              })}
            </tbody>
            <tfoot>
              <tr className="border-t bg-muted/40">
                <td className="px-4 py-3 font-medium">Daily total</td>
                {dayTotals.map((t, i) => <td key={i} className={cn("py-3 text-center font-semibold tabular-nums", t > 8 && "text-warning-foreground dark:text-warning")}>{show(t) || "–"}</td>)}
                <td className="px-3 text-right text-base font-semibold tabular-nums">{show(total)}</td><td />
              </tr>
            </tfoot>
          </table>
        </div>

        <div className="mt-4 flex flex-col gap-3 sm:flex-row sm:items-center">
          <Select aria-label="Add project row" placeholder="Add a project row" selectedKey={null} isDisabled={locked} onSelectionChange={(k) => { if (k) setRows((all) => [...all, { id: Date.now(), project: String(k), task: "General", hours: [0, 0, 0, 0, 0, 0, 0] }]) }} className="sm:w-72">
            {PROJECTS.map((p) => <SelectItem key={p.id} id={p.id}>{p.name}</SelectItem>)}
          </Select>
          <Button variant="ghost" size="sm" isDisabled={locked}><Copy /> Copy last week</Button>
          <div className="flex gap-2 sm:ml-auto">
            {locked ? <Button variant="outline" onPress={() => setStatus("draft")}>Withdraw</Button> : <Button onPress={() => { setStatus("submitted"); toast.success("Timesheet submitted", { description: "Your manager will review it." }) }}><Send /> Submit for approval</Button>}
          </div>
        </div>
        <p className="mt-3 flex items-center gap-1.5 text-xs text-muted-foreground"><Plus className="size-3" />Type 1.5 or 1:30 in any cell. Days over 8h are highlighted.</p>
      </div>
      <Toaster />
    </div>
  )
}
`;export{e as default};