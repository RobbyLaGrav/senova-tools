var e=`// SPDX-License-Identifier: MIT
// Copyright (c) 2026 Senova Systems LLC and contributors
"use client"
import * as React from "react"
import { Coffee, Pause, Play, RotateCcw, SkipForward, Volume2, VolumeX, Zap } from "@/components/ui/icons"
import { Button } from "@/components/ui/button"
import { SegmentedControl, SegmentedControlItem } from "@/components/ui/segmented-control"
import { ToggleButton } from "@/components/ui/toggle-button"
import { Input } from "@/components/ui/text-field"
import { cn } from "@/lib/utils"
import type { Meta } from "@/lib/meta"

export const meta = {
  title: "Pomodoro: focus timer with session log",
  description: "A focus timer: a large progress ring for focus, short and long breaks, start/pause/skip, the current task, four-session cycle dots and a log of today's completed sessions with totals.",
  category: "Productivity",
  tags: ["pomodoro", "timer", "focus", "productivity", "countdown", "deep work", "session"],
  agent: "Use as a focus timer. MODES sets durations in minutes; completed focus sessions append to the log. Persist the log and play a sound on completion in your app.",
  height: 760,
} satisfies Meta

const MODES = { focus: { label: "Focus", min: 25, tone: "text-primary", ring: "stroke-primary" }, short: { label: "Short break", min: 5, tone: "text-success", ring: "stroke-success" }, long: { label: "Long break", min: 15, tone: "text-info", ring: "stroke-info" } } as const
type Mode = keyof typeof MODES
const SEED = [
  { task: "Write Q1 planning doc", start: "8:30", min: 25 },
  { task: "Write Q1 planning doc", start: "9:00", min: 25 },
  { task: "Review PR #1284", start: "9:35", min: 25 },
]

export default function ProdPomodoro() {
  const [mode, setMode] = React.useState<Mode>("focus")
  const [left, setLeft] = React.useState(MODES.focus.min * 60 - 452)
  const [running, setRunning] = React.useState(false)
  const [task, setTask] = React.useState("Design review prep")
  const [log, setLog] = React.useState(SEED)
  const [sound, setSound] = React.useState(true)
  const total = MODES[mode].min * 60
  const cycle = log.length % 4

  const complete = React.useCallback(() => {
    setRunning(false)
    if (mode === "focus") {
      setLog((l) => [...l, { task: task || "Untitled focus", start: new Date().toLocaleTimeString("en-US", { hour: "numeric", minute: "2-digit" }).replace(/ [AP]M/, ""), min: MODES.focus.min }])
      const next: Mode = (log.length + 1) % 4 === 0 ? "long" : "short"
      setMode(next); setLeft(MODES[next].min * 60)
    } else { setMode("focus"); setLeft(MODES.focus.min * 60) }
  }, [mode, task, log.length])

  React.useEffect(() => {
    if (!running) return
    const t = setInterval(() => setLeft((s) => s - 1), 1000)
    return () => clearInterval(t)
  }, [running])
  React.useEffect(() => { if (left <= 0 && running) complete() }, [left, running, complete])

  const switchMode = (m: Mode) => { setMode(m); setLeft(MODES[m].min * 60); setRunning(false) }
  const R = 132
  const C = 2 * Math.PI * R
  const frac = 1 - left / total
  const mm = String(Math.floor(Math.max(0, left) / 60)).padStart(2, "0")
  const ss = String(Math.max(0, left) % 60).padStart(2, "0")
  const focusMin = log.reduce((n, s) => n + s.min, 0)

  return (
    <div className="grid min-h-[760px] bg-background lg:grid-cols-[1fr_360px]">
      <main className="flex flex-col items-center justify-center px-4 py-10">
        <div className="mb-8 flex items-center gap-2 text-sm font-semibold tracking-tight"><span className="flex size-6 items-center justify-center rounded-full bg-primary text-primary-foreground"><Zap className="size-3.5" /></span>Tempo</div>
        <SegmentedControl aria-label="Timer mode" value={mode} onChange={(v) => switchMode(v as Mode)}>
          {(Object.keys(MODES) as Mode[]).map((m) => <SegmentedControlItem key={m} value={m}>{MODES[m].label}</SegmentedControlItem>)}
        </SegmentedControl>

        <div className="relative mt-10 flex size-[300px] items-center justify-center sm:size-[320px]">
          <svg viewBox="0 0 300 300" className="absolute inset-0 -rotate-90" aria-hidden>
            <circle cx="150" cy="150" r={R} fill="none" strokeWidth="10" className="stroke-muted" />
            <circle cx="150" cy="150" r={R} fill="none" strokeWidth="10" strokeLinecap="round" className={cn("transition-[stroke-dashoffset] duration-1000 ease-linear", MODES[mode].ring)} strokeDasharray={C} strokeDashoffset={C * (1 - frac)} />
          </svg>
          <div className={cn("absolute inset-6 rounded-full transition-opacity duration-700", running ? "opacity-100" : "opacity-0")} style={{ boxShadow: "0 0 80px -10px color-mix(in oklch, var(--color-primary) 35%, transparent)" }} />
          <div className="relative text-center" role="timer" aria-live="off" aria-label={\`\${mm} minutes \${ss} seconds left\`}>
            <p className="font-mono text-7xl font-medium tabular-nums tracking-tighter">{mm}:{ss}</p>
            <p className={cn("mt-2 flex items-center justify-center gap-1.5 text-sm font-medium", MODES[mode].tone)}>{mode === "focus" ? <Zap className="size-4" /> : <Coffee className="size-4" />}{running ? (mode === "focus" ? "Stay focused" : "Take a breather") : "Paused"}</p>
          </div>
        </div>

        <div className="mt-6 flex items-center gap-2" aria-label={\`Session \${cycle + 1} of 4\`}>
          {[0, 1, 2, 3].map((i) => <span key={i} className={cn("h-1.5 rounded-full transition-all", i < cycle ? "w-6 bg-primary" : i === cycle && mode === "focus" ? "w-10 bg-primary/40" : "w-6 bg-muted")} />)}
        </div>

        <div className="mt-8 flex items-center gap-3">
          <Button variant="outline" size="icon-lg" aria-label="Reset" className="rounded-full" onPress={() => { setLeft(total); setRunning(false) }}><RotateCcw /></Button>
          <Button size="xl" className="h-14 w-40 rounded-full text-base" onPress={() => setRunning(!running)}>{running ? <Pause className="!size-5" /> : <Play className="!size-5 fill-current" />}{running ? "Pause" : left < total ? "Resume" : "Start"}</Button>
          <Button variant="outline" size="icon-lg" aria-label="Skip to next" className="rounded-full" onPress={complete}><SkipForward /></Button>
        </div>

        <div className="mt-8 flex w-full max-w-sm items-center gap-2 rounded-xl border bg-card p-1.5 pl-4">
          <span className="text-xs text-muted-foreground">Working on</span>
          <Input aria-label="Current task" value={task} onChange={(e) => setTask(e.target.value)} className="h-8 border-0 bg-transparent px-1 font-medium shadow-none data-[focused]:ring-0" />
          <ToggleButton aria-label={sound ? "Mute sound" : "Unmute sound"} size="icon-sm" isSelected={!sound} onChange={() => setSound(!sound)}>{sound ? <Volume2 /> : <VolumeX />}</ToggleButton>
        </div>
      </main>

      <aside aria-label="Today's sessions" className="flex flex-col border-t bg-muted/30 p-6 lg:border-l lg:border-t-0">
        <h2 className="font-semibold tracking-tight">Today</h2>
        <div className="mt-4 grid grid-cols-3 gap-3">
          {[{ k: "Sessions", v: log.length }, { k: "Focused", v: \`\${Math.floor(focusMin / 60)}h \${focusMin % 60}m\` }, { k: "Goal", v: \`\${log.length}/8\` }].map((s) => <div key={s.k} className="rounded-xl border bg-card p-3"><p className="text-[11px] text-muted-foreground">{s.k}</p><p className="mt-0.5 text-lg font-semibold tabular-nums">{s.v}</p></div>)}
        </div>
        <div className="mt-5 flex h-16 items-end gap-1" aria-label="Focus by hour">
          {[0, 1, 2, 2, 1, 0, 0, 1, 0, 0].map((v, i) => <span key={i} className="flex-1 rounded-t bg-primary/70" style={{ height: \`\${10 + (v + (i === 2 ? log.length - 3 : 0)) * 30}%\`, opacity: v ? 1 : 0.25 }} />)}
        </div>
        <div className="mt-1 flex justify-between text-[10px] text-muted-foreground"><span>8am</span><span>12pm</span><span>5pm</span></div>
        <ol className="mt-6 grid gap-2">
          {[...log].reverse().map((s, i) => (
            <li key={log.length - i} className="flex animate-fade-in items-center gap-3 rounded-xl border bg-card p-3">
              <span className="flex size-8 items-center justify-center rounded-lg bg-primary/10 text-xs font-semibold tabular-nums text-primary">{log.length - i}</span>
              <div className="min-w-0 flex-1"><p className="truncate text-sm font-medium">{s.task}</p><p className="text-xs text-muted-foreground">{s.start} · {s.min} min</p></div>
            </li>
          ))}
        </ol>
      </aside>
    </div>
  )
}
`;export{e as default};