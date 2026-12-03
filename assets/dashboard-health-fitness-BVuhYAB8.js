var e=`// SPDX-License-Identifier: MIT
// Copyright (c) 2026 Senova Systems LLC and contributors
"use client"
import * as React from "react"
import { Bike, Droplets, Dumbbell, Flame, Footprints, Heart, Moon, Accessibility as PersonStanding, Timer, Waves } from "@/components/ui/icons"
import { BarChart } from "@/components/ui/bar-chart"
import { AreaChart } from "@/components/ui/area-chart"
import { Avatar } from "@/components/ui/avatar"
import { Badge } from "@/components/ui/badge"
import { SegmentedControl, SegmentedControlItem } from "@/components/ui/segmented-control"
import { cn } from "@/lib/utils"
import type { Meta } from "@/lib/meta"

export const meta = {
  title: "Dashboard: health and fitness",
  description: "Personal fitness dashboard with Move/Exercise/Stand activity rings, weekly activity bars, resting heart rate trend, sleep stages, hydration and a recent workouts list.",
  category: "Dashboard",
  tags: ["fitness", "health", "activity rings", "workouts", "sleep", "heart rate", "wellness"],
  agent: "Use for wellness, coaching and wearable companion apps. Replace RINGS, WEEK, HEART, SLEEP and WORKOUTS from your health data source. The metric toggle switches the weekly bars.",
  height: 880,
} satisfies Meta

const RINGS = [
  { key: "move", label: "Move", value: 486, goal: 600, unit: "kcal", color: "var(--color-chart-1)" },
  { key: "exercise", label: "Exercise", value: 38, goal: 30, unit: "min", color: "var(--color-chart-2)" },
  { key: "stand", label: "Stand", value: 9, goal: 12, unit: "hrs", color: "var(--color-chart-3)" },
]

const WEEK = [
  { day: "Mon", steps: 9412, active: 52 },
  { day: "Tue", steps: 11240, active: 64 },
  { day: "Wed", steps: 6830, active: 31 },
  { day: "Thu", steps: 12950, active: 71 },
  { day: "Fri", steps: 8120, active: 45 },
  { day: "Sat", steps: 15420, active: 96 },
  { day: "Sun", steps: 7310, active: 38 },
]

const HEART = Array.from({ length: 30 }, (_, i) => ({ day: \`Nov \${i + 1}\`, bpm: Math.round(61 - i * 0.12 + Math.sin(i / 2.4) * 2.2) }))

const SLEEP = [
  { stage: "Deep", minutes: 92, color: "bg-chart-2" },
  { stage: "Core", minutes: 238, color: "bg-chart-2/60" },
  { stage: "REM", minutes: 104, color: "bg-chart-5" },
  { stage: "Awake", minutes: 18, color: "bg-muted-foreground/30" },
]

const WORKOUTS = [
  { name: "Outdoor run", detail: "8.2 km · 5'12\\" /km", time: "Today, 7:04 AM", kcal: 612, icon: <PersonStanding />, tone: "bg-chart-1/12 text-chart-1" },
  { name: "Strength training", detail: "Upper body · 42 min", time: "Yesterday", kcal: 286, icon: <Dumbbell />, tone: "bg-chart-4/15 text-chart-4" },
  { name: "Pool swim", detail: "1,600 m · 34 min", time: "Wed", kcal: 401, icon: <Waves />, tone: "bg-chart-2/12 text-chart-2" },
  { name: "Indoor cycle", detail: "Zone 2 · 45 min", time: "Tue", kcal: 455, icon: <Bike />, tone: "bg-chart-5/12 text-chart-5" },
]

function Rings() {
  const size = 180
  const stroke = 16
  return (
    <svg viewBox={\`0 0 \${size} \${size}\`} className="size-44 shrink-0 -rotate-90" role="img" aria-label="Activity rings">
      {RINGS.map((r, i) => {
        const radius = size / 2 - stroke / 2 - i * (stroke + 4)
        const c = 2 * Math.PI * radius
        const pct = Math.min(1, r.value / r.goal)
        return (
          <g key={r.key}>
            <circle cx={size / 2} cy={size / 2} r={radius} fill="none" stroke={r.color} strokeOpacity={0.16} strokeWidth={stroke} />
            <circle cx={size / 2} cy={size / 2} r={radius} fill="none" stroke={r.color} strokeWidth={stroke} strokeLinecap="round" strokeDasharray={\`\${c * pct} \${c}\`} className="transition-[stroke-dasharray] duration-700" />
          </g>
        )
      })}
    </svg>
  )
}

export default function DashboardHealthFitness() {
  const [metric, setMetric] = React.useState<"steps" | "active">("steps")
  const sleepTotal = SLEEP.reduce((s, x) => s + x.minutes, 0)

  return (
    <div className="min-h-svh bg-background">
      <div className="mx-auto flex max-w-6xl flex-col gap-5 p-4 sm:p-6 lg:p-8">
        <header className="flex items-center justify-between gap-4">
          <div className="flex items-center gap-3">
            <Avatar name="Lena Fox" size="lg" />
            <div>
              <p className="text-sm text-muted-foreground">Friday, Nov 28</p>
              <h1 className="text-2xl font-semibold tracking-tight">Nice work, Lena</h1>
            </div>
          </div>
          <Badge variant="soft" size="lg"><Flame /> 12-day streak</Badge>
        </header>

        <div className="grid gap-5 lg:grid-cols-[minmax(0,1.1fr)_minmax(0,1fr)]">
          <section className="flex flex-col items-center gap-6 rounded-3xl border bg-card p-6 shadow-xs sm:flex-row">
            <Rings />
            <ul className="w-full space-y-4">
              {RINGS.map((r) => (
                <li key={r.key}>
                  <p className="text-sm font-medium" style={{ color: r.color }}>{r.label}</p>
                  <p className="text-2xl font-semibold tracking-tight tabular-nums">
                    {r.value}<span className="text-base font-normal text-muted-foreground">/{r.goal} {r.unit}</span>
                  </p>
                  <p className="text-xs text-muted-foreground">{r.value >= r.goal ? "Goal closed" : \`\${r.goal - r.value} \${r.unit} to go\`}</p>
                </li>
              ))}
            </ul>
          </section>
          <section className="min-w-0 rounded-3xl border bg-card p-5 shadow-xs">
            <div className="flex flex-wrap items-center justify-between gap-3">
              <div>
                <h2 className="text-sm font-medium text-muted-foreground">This week</h2>
                <p className="text-xl font-semibold tracking-tight tabular-nums">{metric === "steps" ? "71,282 steps" : "397 active min"}</p>
              </div>
              <SegmentedControl aria-label="Weekly metric" value={metric} onChange={(v) => setMetric(v as "steps" | "active")} size="sm">
                <SegmentedControlItem value="steps" icon={<Footprints />}>Steps</SegmentedControlItem>
                <SegmentedControlItem value="active" icon={<Timer />}>Active</SegmentedControlItem>
              </SegmentedControl>
            </div>
            <BarChart key={metric} className="mt-4" data={WEEK} index="day" series={[{ key: metric, label: metric === "steps" ? "Steps" : "Active minutes", color: metric === "steps" ? "var(--color-chart-1)" : "var(--color-chart-2)" }]} valueFormat={metric === "steps" ? "compact" : (n) => \`\${n}m\`} height={200} radius={8} barSize={30} />
          </section>
        </div>

        <div className="grid gap-5 md:grid-cols-2 lg:grid-cols-3">
          <section className="relative min-w-0 overflow-hidden rounded-3xl border bg-card p-5 shadow-xs">
            <h2 className="flex items-center gap-2 text-sm font-medium text-muted-foreground"><Heart className="size-4 text-destructive" /> Resting heart rate</h2>
            <p className="mt-1 text-2xl font-semibold tracking-tight tabular-nums">58 <span className="text-sm font-normal text-muted-foreground">bpm · −3 this month</span></p>
            <AreaChart className="mt-3" data={HEART} index="day" series={[{ key: "bpm", label: "Resting BPM", color: "var(--color-destructive)" }]} height={120} showYAxis={false} showXAxis={false} showGrid={false} minValue={50} />
          </section>
          <section className="rounded-3xl border bg-card p-5 shadow-xs">
            <h2 className="flex items-center gap-2 text-sm font-medium text-muted-foreground"><Moon className="size-4 text-chart-5" /> Sleep</h2>
            <p className="mt-1 text-2xl font-semibold tracking-tight tabular-nums">7h 32m <span className="text-sm font-normal text-muted-foreground">· score 86</span></p>
            <div className="mt-5 flex h-3 overflow-hidden rounded-full" role="img" aria-label="Sleep stages">
              {SLEEP.map((s) => <span key={s.stage} className={s.color} style={{ width: \`\${(s.minutes / sleepTotal) * 100}%\` }} />)}
            </div>
            <ul className="mt-4 grid grid-cols-2 gap-x-4 gap-y-2 text-sm">
              {SLEEP.map((s) => (
                <li key={s.stage} className="flex items-center gap-2">
                  <span className={cn("size-2 rounded-full", s.color)} />
                  <span className="flex-1 text-muted-foreground">{s.stage}</span>
                  <span className="tabular-nums">{Math.floor(s.minutes / 60)}h {s.minutes % 60}m</span>
                </li>
              ))}
            </ul>
          </section>
          <section className="rounded-3xl border bg-card p-5 shadow-xs md:col-span-2 lg:col-span-1">
            <h2 className="flex items-center gap-2 text-sm font-medium text-muted-foreground"><Droplets className="size-4 text-info" /> Hydration</h2>
            <p className="mt-1 text-2xl font-semibold tracking-tight tabular-nums">1.8 L <span className="text-sm font-normal text-muted-foreground">of 2.5 L</span></p>
            <div className="mt-5 flex gap-1.5" role="img" aria-label="7 of 10 glasses">
              {Array.from({ length: 10 }, (_, i) => (
                <span key={i} className={cn("h-10 flex-1 rounded-md border", i < 7 ? "border-info/30 bg-info/70" : "bg-muted/50")} />
              ))}
            </div>
            <p className="mt-3 text-xs text-muted-foreground">3 more glasses to hit today's goal.</p>
          </section>
        </div>

        <section className="rounded-3xl border bg-card shadow-xs">
          <h2 className="px-5 pt-5 text-base font-semibold tracking-tight">Recent workouts</h2>
          <ul className="mt-2 grid divide-y sm:grid-cols-2 sm:divide-y-0">
            {WORKOUTS.map((w) => (
              <li key={w.name} className="flex items-center gap-3 px-5 py-3">
                <span className={cn("flex size-10 shrink-0 items-center justify-center rounded-2xl [&_svg]:size-5", w.tone)}>{w.icon}</span>
                <div className="min-w-0 flex-1">
                  <p className="truncate text-sm font-medium">{w.name}</p>
                  <p className="truncate text-xs text-muted-foreground">{w.detail} · {w.time}</p>
                </div>
                <span className="text-sm font-semibold tabular-nums">{w.kcal}<span className="text-xs font-normal text-muted-foreground"> kcal</span></span>
              </li>
            ))}
          </ul>
        </section>
      </div>
    </div>
  )
}
`;export{e as default};