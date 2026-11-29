// SPDX-License-Identifier: MIT
// Copyright (c) 2026 Senova Systems LLC and contributors
import * as React from "react"
import { ActivityRings, type ActivityRing } from "@/components/ui/activity-rings"
import { Button } from "@/components/ui/button"
import { Plus } from "@/components/ui/icons"
import type { Meta } from "@/lib/meta"

export const meta = {
  title: "Activity Rings",
  description: "Concentric goal rings that fill clockwise, lap past 100 % and come with a legend of values.",
  category: "Charts",
  tags: ["rings", "goals", "fitness", "progress", "radial", "habit", "streak"],
  agent: "Use for two to four daily goals shown together (move, exercise, stand; focus hours, reviews, shipped). For a single value use ProgressCircle or Gauge. Pass `rings` {key, label, value, goal, unit, color}; `size`, `legend` ('right' | 'bottom' | false) and `delay` to stagger a row.",
} satisfies Meta

const COLORS = { move: "var(--color-chart-1)", exercise: "var(--color-chart-3)", stand: "var(--color-chart-2)" }

const WEEK: [string, number, number, number][] = [
  ["Mon", 520, 34, 11], ["Tue", 610, 42, 12], ["Wed", 380, 18, 9], ["Thu", 702, 61, 12], ["Fri", 455, 25, 10], ["Sat", 820, 74, 13],
]

const day = (move: number, exercise: number, stand: number): ActivityRing[] => [
  { key: "move", label: "Move", value: move, goal: 600, unit: "kcal", color: COLORS.move },
  { key: "exercise", label: "Exercise", value: exercise, goal: 30, unit: "min", color: COLORS.exercise },
  { key: "stand", label: "Stand", value: stand, goal: 12, unit: "hr", color: COLORS.stand },
]

export default function Example() {
  const [today, setToday] = React.useState({ move: 486, exercise: 22, stand: 9 })
  return (
    <div className="flex w-full min-w-0 max-w-2xl flex-col gap-6 rounded-2xl border bg-card p-5 shadow-xs @md:p-6">
      <div className="flex flex-wrap items-center justify-between gap-6">
        <ActivityRings rings={day(today.move, today.exercise, today.stand)} size={176}>
          <span className="text-[11px] font-medium uppercase tracking-wide text-muted-foreground">Today</span>
        </ActivityRings>
        <div className="flex flex-col gap-2">
          <Button variant="outline" size="sm" onPress={() => setToday((t) => ({ move: t.move + 120, exercise: t.exercise + 15, stand: Math.min(16, t.stand + 1) }))}>
            <Plus /> Log a 15 min run
          </Button>
          <Button variant="ghost" size="sm" onPress={() => setToday({ move: 486, exercise: 22, stand: 9 })}>
            Reset day
          </Button>
        </div>
      </div>
      <div className="border-t pt-5">
        <div className="mb-3 text-xs font-medium text-muted-foreground">This week</div>
        <div className="flex flex-wrap justify-center gap-x-3 gap-y-3 @md:justify-between @md:gap-x-2">
          {[...WEEK, ["Sun", today.move, today.exercise, today.stand] as [string, number, number, number]].map(([d, m, e, s], i) => (
            <div key={d} className="flex flex-col items-center gap-1.5">
              <ActivityRings rings={day(m, e, s)} size={52} thickness={6} gap={1.5} legend={false} delay={i * 70} />
              <span className="text-[11px] text-muted-foreground">{d}</span>
            </div>
          ))}
        </div>
      </div>
    </div>
  )
}
