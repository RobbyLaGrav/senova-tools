var e=`// SPDX-License-Identifier: MIT
// Copyright (c) 2026 Senova Systems LLC and contributors
"use client"
import * as React from "react"
import { Form } from "react-aria-components"
import { BookOpen, Check, Droplets, Dumbbell, Flame, Footprints, Moon, Plus, Brain, Sparkles } from "@/components/ui/icons"
import { Dialog, DialogBody, DialogContent, DialogFooter, DialogHeader, DialogTitle } from "@/components/ui/dialog"
import { TextField } from "@/components/ui/text-field"
import { Heatmap } from "@/components/ui/heatmap"
import { Button } from "@/components/ui/button"
import { ProgressCircle } from "@/components/ui/progress-circle"
import { cn } from "@/lib/utils"
import { Toaster, toast } from "@/components/ui/toast"
import type { Meta } from "@/lib/meta"

export const meta = {
  title: "Habit tracker: streak heatmap and daily checklist",
  description: "A personal habit tracker: a year contribution heatmap, current and best streaks, today's checklist with satisfying check-offs and a ring, and a seven-day dot grid per habit.",
  category: "Productivity",
  tags: ["habits", "streak", "heatmap", "tracker", "routine", "wellness", "checklist"],
  agent: "Use for habit or routine tracking. Replace HABITS and the generated history with your stored completions (date → count). Checking a habit updates today's ring and heatmap.",
  height: 820,
} satisfies Meta

const HABITS = [
  { id: "read", name: "Read 20 pages", icon: BookOpen, tone: "bg-chart-1", streak: 23 },
  { id: "move", name: "Workout", icon: Dumbbell, tone: "bg-chart-2", streak: 6 },
  { id: "walk", name: "10k steps", icon: Footprints, tone: "bg-chart-3", streak: 12 },
  { id: "water", name: "2L water", icon: Droplets, tone: "bg-info", streak: 41 },
  { id: "meditate", name: "Meditate 10 min", icon: Brain, tone: "bg-chart-5", streak: 3 },
  { id: "sleep", name: "In bed by 11", icon: Moon, tone: "bg-chart-4", streak: 0 },
]
const END = new Date(2026, 10, 28)
const iso = (d: Date) => \`\${d.getFullYear()}-\${String(d.getMonth() + 1).padStart(2, "0")}-\${String(d.getDate()).padStart(2, "0")}\`
const HISTORY = Array.from({ length: 364 }, (_, i) => {
  const d = new Date(END); d.setDate(END.getDate() - (363 - i))
  const v = Math.round(Math.max(0, Math.min(6, 2.4 + Math.sin(i / 9) * 1.6 + Math.sin(i * 1.7) * 1.4 + i / 160)))
  return { date: iso(d), value: v }
}).slice(0, -1)
const WEEK = ["M", "T", "W", "T", "F", "S", "S"]

export default function ProdHabitTracker() {
  const [done, setDone] = React.useState<Set<string>>(new Set(["read", "water"]))
  const [habits, setHabits] = React.useState(HABITS)
  const [name, setName] = React.useState("")
  const addHabit = () => {
    const n = name.trim()
    if (!n) return
    setHabits((hs) => [...hs, { id: \`h-\${Date.now()}\`, name: n, icon: Sparkles, tone: "bg-primary", streak: 0 }])
    setName("")
    toast.success(\`Added “\${n}”\`, { description: "Check it off today to start a streak." })
  }
  const toggle = (id: string) => setDone((s) => { const n = new Set(s); if (n.has(id)) n.delete(id); else n.add(id); return n })
  const values = [...HISTORY, { date: iso(END), value: done.size }]
  const pct = Math.round((done.size / habits.length) * 100)

  return (
    <div className="min-h-[820px] bg-background px-4 py-6 sm:px-8 sm:py-10">
      <div className="mx-auto max-w-5xl">
        <div className="flex flex-wrap items-end justify-between gap-4">
          <div><p className="text-sm text-muted-foreground">Saturday, November 28</p><h1 className="mt-1 text-3xl font-semibold tracking-tight">Good morning, Theo</h1></div>
          <Dialog>
            <Button variant="outline" size="sm"><Plus /> New habit</Button>
            <DialogContent size="sm" aria-label="New habit">
              {({ close }) => (
                <Form onSubmit={(e) => { e.preventDefault(); addHabit(); close() }}>
                  <DialogHeader><DialogTitle>New habit</DialogTitle></DialogHeader>
                  <DialogBody><TextField label="Habit" value={name} onChange={setName} placeholder="Stretch for 5 minutes" autoFocus isRequired /></DialogBody>
                  <DialogFooter><Button variant="outline" onPress={close}>Cancel</Button><Button type="submit">Add habit</Button></DialogFooter>
                </Form>
              )}
            </DialogContent>
          </Dialog>
        </div>

        <div className="mt-6 grid grid-cols-1 gap-4 md:grid-cols-3">
          {[{ k: "Current streak", v: "23 days", i: Flame, c: "text-orange-500" }, { k: "Best streak", v: "58 days", i: Flame, c: "text-muted-foreground" }, { k: "Completion this year", v: "71%", i: Check, c: "text-success" }].map((s) => (
            <div key={s.k} className="flex items-center gap-3 rounded-2xl border bg-card p-4"><s.i className={cn("size-6", s.c)} /><div><p className="text-xs text-muted-foreground">{s.k}</p><p className="text-xl font-semibold tabular-nums tracking-tight">{s.v}</p></div></div>
          ))}
        </div>

        <section aria-label="Year" className="relative mt-4 overflow-hidden rounded-2xl border bg-card p-5">
          <p className="mb-4 text-sm font-semibold">{values.reduce((n, v) => n + v.value, 0).toLocaleString()} check-ins in the last year</p>
          <div className="overflow-x-auto"><Heatmap values={values} endDate={iso(END)} unit="habits done" label="Habit check-ins over the last year" color="var(--color-chart-2)" className="min-w-[680px]" /></div>
        </section>

        <div className="mt-4 grid grid-cols-1 gap-4 lg:grid-cols-[320px_1fr]">
          <section aria-label="Today" className="flex flex-col items-center rounded-2xl border bg-card p-6 text-center">
            <ProgressCircle value={pct} size={140} thickness={12} tone={pct === 100 ? "success" : "primary"} aria-label="Today's progress">
              <span className="flex flex-col items-center"><span className="text-3xl font-semibold tabular-nums">{done.size}/{habits.length}</span><span className="text-xs text-muted-foreground">today</span></span>
            </ProgressCircle>
            <p className="mt-4 font-medium">{pct === 100 ? "Perfect day! 🎉" : pct >= 50 ? "Over halfway there" : "Let's get started"}</p>
            <p className="mt-1 text-sm text-muted-foreground">Finish all {habits.length} to extend your streak to 24 days.</p>
          </section>

          <section aria-label="Habits" className="rounded-2xl border bg-card">
            <div className="flex items-center justify-between border-b px-5 py-3"><h2 className="text-sm font-semibold">Today's habits</h2><div className="hidden gap-[18px] pr-1 text-[11px] font-medium text-muted-foreground sm:flex">{WEEK.map((d, i) => <span key={i} className="w-3 text-center">{d}</span>)}</div></div>
            <ul className="divide-y">
              {habits.map((h, hi) => {
                const on = done.has(h.id)
                return (
                  <li key={h.id} className="flex items-center gap-3 px-5 py-3">
                    <button type="button" role="checkbox" aria-checked={on} aria-label={h.name} onClick={() => toggle(h.id)} className={cn("flex size-9 shrink-0 items-center justify-center rounded-xl border-2 outline-none transition-all duration-200 ease-spring focus-visible:ring-2 focus-visible:ring-ring active:scale-90", on ? cn(h.tone, "border-transparent text-white") : "border-dashed text-muted-foreground hover:border-solid")}>
                      {on ? <Check className="size-5 animate-zoom-in" strokeWidth={3} /> : <h.icon className="size-4" />}
                    </button>
                    <div className="min-w-0 flex-1">
                      <p className={cn("truncate text-sm font-medium transition-colors", on && "text-muted-foreground line-through")}>{h.name}</p>
                      <p className="flex items-center gap-1 text-xs text-muted-foreground">{h.streak + (on && hi > 1 ? 1 : 0) > 0 ? <><Flame className="size-3 text-orange-500" />{h.streak + (on && hi > 1 ? 1 : 0)} day streak</> : "Start a streak today"}</p>
                    </div>
                    <div className="hidden gap-[18px] sm:flex" aria-label="Last 7 days">
                      {WEEK.map((_, d) => {
                        const isToday = d === 5
                        const filled = isToday ? on : d < 5 && (hi + d * 3) % 5 !== 0
                        return <span key={d} className={cn("size-3 rounded-full", d > 5 ? "border border-dashed" : filled ? h.tone : "bg-muted", isToday && "ring-2 ring-offset-2 ring-offset-card ring-primary/40")} />
                      })}
                    </div>
                  </li>
                )
              })}
            </ul>
          </section>
        </div>
      </div>
      <Toaster />
    </div>
  )
}
`;export{e as default};