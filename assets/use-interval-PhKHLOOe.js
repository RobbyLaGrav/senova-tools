var e=`// SPDX-License-Identifier: MIT
// Copyright (c) 2026 Senova Systems LLC and contributors
import * as React from "react"
import { Pause, Play, RotateCcw } from "@/components/ui/icons"
import { ToggleButton } from "react-aria-components"
import { useInterval } from "@/hooks/use-interval"
import { Button } from "@/components/ui/button"
import type { Meta } from "@/lib/meta"

export const meta = {
  title: "useInterval",
  description: "A declarative setInterval: pass null to pause, change the delay live, never a stale closure.",
  category: "Hooks",
  tags: ["interval", "timer", "polling", "tick", "setInterval", "hook"],
  agent: "useInterval(() => ..., delay). Pass null as delay to pause. The latest callback always runs, so reading state inside is safe. Use for polling, clocks and carousels; use useCountdown for countdowns.",
} satisfies Meta

export default function Example() {
  const [running, setRunning] = React.useState(true)
  const [speed, setSpeed] = React.useState(1000)
  const [ms, setMs] = React.useState(0)
  const [laps, setLaps] = React.useState<number[]>([])
  useInterval(() => setMs((m) => m + 100), running ? 100 * (1000 / speed) : null)
  const fmt = (v: number) => \`\${String(Math.floor(v / 60000)).padStart(2, "0")}:\${String(Math.floor((v / 1000) % 60)).padStart(2, "0")}.\${Math.floor((v % 1000) / 100)}\`
  return (
    <div className="flex w-full max-w-xs flex-col items-center gap-4 rounded-2xl border bg-card p-6 shadow-xs">
      <p className="font-mono text-5xl font-medium tabular-nums tracking-tight">{fmt(ms)}</p>
      <div className="flex gap-2">
        <Button variant={running ? "outline" : "default"} onPress={() => setRunning((r) => !r)}>{running ? <><Pause /> Pause</> : <><Play /> Start</>}</Button>
        <Button variant="outline" onPress={() => setLaps((l) => [ms, ...l].slice(0, 3))} isDisabled={!running}>Lap</Button>
        <Button variant="ghost" size="icon" aria-label="Reset" onPress={() => { setMs(0); setLaps([]) }}><RotateCcw /></Button>
      </div>
      <div className="flex gap-1 rounded-lg bg-muted p-0.5 text-xs">
        {[1000, 2000, 4000].map((s) => (
          <ToggleButton key={s} isSelected={speed === s} onChange={() => { setSpeed(s); setRunning(true) }} className="rounded-md px-2.5 py-1 font-medium text-muted-foreground outline-none data-[selected]:bg-background data-[selected]:text-foreground data-[selected]:shadow-sm data-[focus-visible]:ring-2 data-[focus-visible]:ring-ring">{s / 1000}× speed</ToggleButton>
        ))}
      </div>
      {laps.length ? (
        <ul className="w-full space-y-1 border-t pt-3 font-mono text-sm tabular-nums text-muted-foreground">
          {laps.map((l, i) => <li key={l + "-" + i} className="flex justify-between"><span>Lap {laps.length - i}</span><span>{fmt(l)}</span></li>)}
        </ul>
      ) : null}
    </div>
  )
}
`;export{e as default};