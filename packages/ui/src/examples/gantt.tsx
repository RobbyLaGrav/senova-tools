// SPDX-License-Identifier: MIT
// Copyright (c) 2026 Senova Systems LLC and contributors
import * as React from "react"
import { Gantt, type GanttTask } from "@/components/ui/gantt"
import type { Meta } from "@/lib/meta"

export const meta = {
  title: "Gantt",
  description: "Project timeline with task bars across weeks, progress fill, milestones, group headers, dependency arrows and a today line.",
  category: "Data Display",
  tags: ["gantt", "timeline", "roadmap", "project", "schedule", "dependencies", "planning"],
  agent: "Use for roadmaps and project plans. `tasks` [{id, name, start, end, progress, tone, dependencies, assignee, group, milestone}], `dayWidth`, `rowHeight`, `today` (null hides), `onTaskPress`. The name column stays pinned while the timeline scrolls.",
} satisfies Meta

// [id, name, startOffsetDays (from this Monday), durationDays, progress, tone, deps, assignee, group, milestone]
type Seed = [string, string, number, number, number | undefined, GanttTask["tone"], string[], string?, string?, boolean?]
const SEEDS: Seed[] = [
  ["research", "Customer interviews", -14, 8, 100, "success", [], "Priya Patel", "Discovery"],
  ["spec", "Write spec", -6, 5, 100, "success", ["research"], "Maya Chen", "Discovery"],
  ["design", "Workflow builder design", -1, 8, 60, "violet", ["spec"], "Theo Garcia", "Build"],
  ["api", "Automation API", 2, 10, 35, "primary", ["spec"], "Jonah Okafor", "Build"],
  ["ui", "Frontend implementation", 7, 12, 0, "primary", ["design"], "Lucas Moreau", "Build"],
  ["qa", "QA and beta", 19, 6, undefined, "warning", ["ui", "api"], "Elena Rossi", "Launch"],
  ["launch", "GA launch", 26, 0, undefined, "destructive", ["qa"], undefined, "Launch", true],
]

export default function Example() {
  const [tasks] = React.useState<GanttTask[]>(() => {
    const now = new Date()
    const monday = new Date(now.getFullYear(), now.getMonth(), now.getDate() - ((now.getDay() + 6) % 7))
    const at = (n: number) => new Date(monday.getFullYear(), monday.getMonth(), monday.getDate() + n)
    return SEEDS.map(([id, name, s, dur, progress, tone, dependencies, assignee, group, milestone]) => ({
      id, name, start: at(s), end: at(s + Math.max(0, dur - 1)), progress, tone, dependencies, assignee, group, milestone,
    }))
  })
  return (
    <div className="w-[900px] max-w-full">
      <Gantt tasks={tasks} dayWidth={22} listWidth={230} />
    </div>
  )
}
