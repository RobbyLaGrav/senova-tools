var e=`// SPDX-License-Identifier: MIT
// Copyright (c) 2026 Senova Systems LLC and contributors
import * as React from "react"
import { Pause, Play, RotateCcw } from "@/components/ui/icons"
import { useCountdown } from "@/hooks/use-countdown"
import { Button } from "@/components/ui/button"
import type { Meta } from "@/lib/meta"

export const meta = {
  title: "useCountdown",
  description: "A drift-free countdown to a date or for N seconds, with days/hours/minutes/seconds and start, pause, reset.",
  category: "Hooks",
  tags: ["timer", "countdown", "launch", "sale", "deadline", "pomodoro", "hook"],
  agent: "useCountdown({ target: date }) for launches and sales, or useCountdown({ seconds: 300, autoStart: false }) for timers. Returns days, hours, minutes, seconds, remaining (ms), isRunning, isComplete, start, pause, reset. onComplete callback.",
} satisfies Meta

const pad = (n: number) => String(n).padStart(2, "0")

function LaunchCountdown() {
  const [target] = React.useState(() => Date.now() + ((2 * 24 + 7) * 3600 + 42 * 60 + 18) * 1000)
  const { days, hours, minutes, seconds } = useCountdown({ target })
  return (
    <div className="flex flex-col items-center justify-center gap-3 rounded-2xl border bg-card p-5 shadow-xs">
      <p className="text-xs font-medium uppercase tracking-[0.14em] text-muted-foreground">Orbit 3.0 launches in</p>
      <div className="flex gap-2">
        {[["days", days], ["hours", hours], ["min", minutes], ["sec", seconds]].map(([l, v]) => (
          <div key={l} className="flex w-16 flex-col items-center rounded-xl bg-muted/60 py-2">
            <span key={v as number} className="animate-slide-in-top font-mono text-2xl font-semibold tabular-nums">{pad(v as number)}</span>
            <span className="text-[11px] text-muted-foreground">{l}</span>
          </div>
        ))}
      </div>
      <p className="text-xs text-muted-foreground">Doors open at 9:00 PT. Bring snacks.</p>
    </div>
  )
}

function FocusTimer() {
  const total = 25 * 60
  const t = useCountdown({ seconds: total, autoStart: false })
  const r = 52
  const c = 2 * Math.PI * r
  const frac = t.remaining / (total * 1000)
  return (
    <div className="flex flex-col items-center gap-3 rounded-2xl border bg-card p-5 shadow-xs">
      <div className="relative size-32">
        <svg viewBox="0 0 120 120" className="size-full -rotate-90">
          <circle cx="60" cy="60" r={r} className="fill-none stroke-muted" strokeWidth="8" />
          <circle cx="60" cy="60" r={r} className="fill-none stroke-primary transition-[stroke-dashoffset] duration-1000 ease-linear" strokeWidth="8" strokeLinecap="round" strokeDasharray={c} strokeDashoffset={c * (1 - frac)} />
        </svg>
        <div className="absolute inset-0 flex flex-col items-center justify-center">
          <span className="font-mono text-2xl font-semibold tabular-nums">{pad(t.minutes + t.hours * 60)}:{pad(t.seconds)}</span>
          <span className="text-[11px] text-muted-foreground">{t.isComplete ? "Done!" : "Focus"}</span>
        </div>
      </div>
      <div className="flex gap-2">
        <Button size="sm" variant={t.isRunning ? "outline" : "default"} onPress={t.isRunning ? t.pause : t.start}>{t.isRunning ? <><Pause /> Pause</> : <><Play /> Start</>}</Button>
        <Button size="icon-sm" variant="ghost" aria-label="Reset" onPress={() => t.reset()}><RotateCcw /></Button>
      </div>
    </div>
  )
}

export default function Example() {
  return (
    <div className="flex flex-wrap items-stretch justify-center gap-4">
      <LaunchCountdown />
      <FocusTimer />
    </div>
  )
}
`;export{e as default};