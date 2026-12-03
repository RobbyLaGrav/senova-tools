var e=`// SPDX-License-Identifier: MIT
// Copyright (c) 2026 Senova Systems LLC and contributors
"use client"
import * as React from "react"
import { Diamond, Plus, X } from "@/components/ui/icons"
import { Button } from "@/components/ui/button"
import { Avatar } from "@/components/ui/avatar"
import { Badge } from "@/components/ui/badge"
import { SegmentedControl, SegmentedControlItem } from "@/components/ui/segmented-control"
import { Progress } from "@/components/ui/progress"
import { cn } from "@/lib/utils"
import { Toaster, toast } from "@/components/ui/toast"
import type { Meta } from "@/lib/meta"

export const meta = {
  title: "Roadmap: quarterly timeline of initiatives",
  description: "A Gantt-style product roadmap: initiatives grouped by team as bars across months and quarters, with progress fill, status, owner, milestones, a today line and a details popover.",
  category: "Productivity",
  tags: ["roadmap", "gantt", "timeline", "planning", "initiatives", "quarters", "milestones"],
  agent: "Use as a planning/roadmap page. Replace INITIATIVES (start and end month index 0–11 within YEAR, progress, status). The grid scrolls horizontally on narrow screens.",
  height: 760,
} satisfies Meta

type Status = "On track" | "At risk" | "Done" | "Planned"
interface Init { id: string; team: string; title: string; start: number; end: number; progress: number; status: Status; owner: string; milestone?: number }

const MONTHS = ["Jan", "Feb", "Mar", "Apr", "May", "Jun", "Jul", "Aug", "Sep", "Oct", "Nov", "Dec"]
const TODAY = 10.9
const INITIATIVES: Init[] = [
  { id: "i1", team: "Growth", title: "Self-serve onboarding", start: 0, end: 3, progress: 100, status: "Done", owner: "Maya Chen" },
  { id: "i2", team: "Growth", title: "Usage-based pricing", start: 4, end: 8, progress: 100, status: "Done", owner: "Kai Brennan", milestone: 7 },
  { id: "i3", team: "Growth", title: "Referral program", start: 9, end: 12, progress: 55, status: "On track", owner: "Ana Lima" },
  { id: "i4", team: "Platform", title: "Multi-region data residency", start: 2, end: 10, progress: 82, status: "At risk", owner: "Mo Farah", milestone: 9 },
  { id: "i5", team: "Platform", title: "Audit log API", start: 6, end: 9, progress: 100, status: "Done", owner: "Ines Duarte" },
  { id: "i6", team: "Platform", title: "SOC 2 Type II renewal", start: 9, end: 12, progress: 40, status: "On track", owner: "Mo Farah", milestone: 11 },
  { id: "i7", team: "Product", title: "Dashboards 2.0", start: 1, end: 6, progress: 100, status: "Done", owner: "Lily Chen" },
  { id: "i8", team: "Product", title: "AI insights beta", start: 7, end: 11, progress: 70, status: "On track", owner: "Jonas Weber" },
  { id: "i9", team: "Product", title: "Mobile app", start: 10, end: 12, progress: 10, status: "Planned", owner: "Aiko Tanaka" },
]
const TEAMS = [{ name: "Growth", tone: "bg-chart-1" }, { name: "Platform", tone: "bg-chart-2" }, { name: "Product", tone: "bg-chart-5" }]
const STATUS_BADGE: Record<Status, "success" | "warning" | "info" | "secondary"> = { "On track": "info", "At risk": "warning", Done: "success", Planned: "secondary" }

export default function ProdRoadmap() {
  const [zoom, setZoom] = React.useState("year")
  const [open, setOpen] = React.useState<string | null>("i4")
  const [items, setItems] = React.useState(INITIATIVES)
  const addInitiative = () => {
    const id = \`new-\${Date.now()}\`
    const start = Math.floor(TODAY) + 1
    setItems((all) => [...all, { id, title: "Untitled initiative", team: "Product", owner: "You", start, end: Math.min(12, start + 2), status: "Planned", progress: 0 } satisfies Init])
    setOpen(id)
    toast.success("Initiative added to Product", { description: "Planned for December. Set an owner and dates when you're ready." })
  }
  const range = zoom === "year" ? [0, 12] : [6, 12]
  const span = range[1]! - range[0]!
  const pct = (m: number) => ((Math.max(range[0]!, Math.min(range[1]!, m)) - range[0]!) / span) * 100
  const months = MONTHS.slice(range[0], range[1])
  const picked = items.find((i) => i.id === open)

  return (
    <div className="min-h-[760px] bg-background px-4 py-6 sm:px-8 sm:py-8">
      <div className="mx-auto max-w-6xl">
        <div className="flex flex-wrap items-center gap-3">
          <div className="min-w-0 flex-1"><p className="text-sm text-muted-foreground">Meridian · Product</p><h1 className="text-2xl font-semibold tracking-tight">2026 Roadmap</h1></div>
          <SegmentedControl aria-label="Zoom" size="sm" value={zoom} onChange={setZoom}><SegmentedControlItem value="year">Year</SegmentedControlItem><SegmentedControlItem value="h2">H2</SegmentedControlItem></SegmentedControl>
          <Button size="sm" onPress={addInitiative}><Plus /> Initiative</Button>
        </div>
        <div className="mt-4 flex flex-wrap gap-4 text-xs text-muted-foreground">{TEAMS.map((t) => <span key={t.name} className="flex items-center gap-1.5"><span className={cn("size-2.5 rounded-sm", t.tone)} />{t.name}</span>)}<span className="flex items-center gap-1.5"><Diamond className="size-3 fill-foreground" />Milestone</span></div>

        <div className="relative mt-5 overflow-x-auto rounded-2xl border bg-card shadow-xs">
          <div className="min-w-[860px]">
            <div className="grid grid-cols-[220px_1fr] border-b bg-muted/40 text-xs font-medium text-muted-foreground">
              <div className="px-4 py-2">Initiative</div>
              <div className="relative">
                <div className="grid border-b border-border/60" style={{ gridTemplateColumns: \`repeat(\${span / 3}, 1fr)\` }}>{Array.from({ length: span / 3 }, (_, q) => <div key={q} className="border-l px-2 py-1 first:border-l-0">Q{Math.floor((range[0]! + q * 3) / 3) + 1}</div>)}</div>
                <div className="grid" style={{ gridTemplateColumns: \`repeat(\${span}, 1fr)\` }}>{months.map((m) => <div key={m} className="border-l px-2 py-1 first:border-l-0">{m}</div>)}</div>
              </div>
            </div>
            {TEAMS.map((t) => (
              <div key={t.name}>
                <div className="grid grid-cols-[220px_1fr] border-b bg-muted/20"><div className="flex items-center gap-2 px-4 py-2 text-xs font-semibold uppercase tracking-wider text-muted-foreground"><span className={cn("size-2 rounded-full", t.tone)} />{t.name}</div><div /></div>
                {items.filter((i) => i.team === t.name).map((i) => {
                  const left = pct(i.start)
                  const width = pct(i.end) - left
                  return (
                    <div key={i.id} className="grid grid-cols-[220px_1fr] border-b last:border-b-0">
                      <div className="flex items-center gap-2 px-4 py-3"><Avatar name={i.owner} size="xs" /><span className="truncate text-sm font-medium">{i.title}</span></div>
                      <div className="relative" style={{ backgroundImage: \`repeating-linear-gradient(to right, var(--color-border) 0 1px, transparent 1px calc(100% / \${span}))\` }}>
                        {width > 0 ? (
                          <button
                            type="button"
                            onClick={() => setOpen(i.id)}
                            aria-label={\`\${i.title}, \${i.status}, \${i.progress}%\`}
                            className={cn("absolute top-1/2 flex h-7 -translate-y-1/2 items-center overflow-hidden rounded-lg text-left text-xs font-medium text-white shadow-sm outline-none ring-offset-2 ring-offset-card transition-all hover:brightness-110 focus-visible:ring-2 focus-visible:ring-ring", open === i.id && "ring-2 ring-foreground/60", i.status === "Planned" && "opacity-60")}
                            style={{ left: \`\${left}%\`, width: \`\${width}%\` }}
                          >
                            <span className={cn("absolute inset-0 opacity-35", t.tone)} />
                            <span className={cn("absolute inset-y-0 left-0", t.tone)} style={{ width: \`\${i.progress}%\` }} />
                            <span className="relative truncate px-2.5">{i.progress}%</span>
                          </button>
                        ) : null}
                        {i.milestone !== undefined && pct(i.milestone) > 0 && pct(i.milestone) < 100 ? <Diamond className="absolute top-1/2 size-3.5 -translate-x-1/2 -translate-y-1/2 fill-foreground text-background" style={{ left: \`\${pct(i.milestone)}%\` }} aria-label="Milestone" /> : null}
                      </div>
                    </div>
                  )
                })}
              </div>
            ))}
          </div>
          <div aria-hidden className="pointer-events-none absolute bottom-0 top-0 min-w-[860px]" style={{ left: 0, right: 0 }}>
            <div className="relative ml-[220px] h-full">
              <span className="absolute bottom-0 top-0 w-px bg-destructive" style={{ left: \`\${pct(TODAY)}%\` }}><span className="absolute -left-5 top-1 rounded bg-destructive px-1.5 py-0.5 text-[10px] font-semibold text-white">Today</span></span>
            </div>
          </div>
        </div>

        {picked ? (
          <div className="mt-4 flex animate-fade-in flex-wrap items-center gap-x-6 gap-y-3 rounded-2xl border bg-card p-4 shadow-xs">
            <div className="min-w-48 flex-1"><p className="text-xs text-muted-foreground">{picked.team}</p><p className="font-semibold">{picked.title}</p></div>
            <Badge variant={STATUS_BADGE[picked.status]} dot>{picked.status}</Badge>
            <span className="flex items-center gap-2 text-sm"><Avatar name={picked.owner} size="xs" />{picked.owner}</span>
            <span className="text-sm text-muted-foreground">{MONTHS[picked.start]} – {MONTHS[Math.min(11, picked.end - 1)]}</span>
            <Progress aria-label="Progress" value={picked.progress} size="sm" className="w-32" />
            <Button variant="ghost" size="icon-xs" aria-label="Close details" onPress={() => setOpen(null)}><X /></Button>
          </div>
        ) : null}
      </div>
      <Toaster />
    </div>
  )
}
`;export{e as default};