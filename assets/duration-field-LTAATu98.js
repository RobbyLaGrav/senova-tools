var e=`// SPDX-License-Identifier: MIT
// Copyright (c) 2026 Senova Systems LLC and contributors
import * as React from "react"
import { Button } from "@/components/ui/button"
import { DurationField, formatDuration } from "@/components/ui/duration-field"
import { Toaster, toast } from "@/components/ui/toast"
import type { Meta } from "@/lib/meta"

export const meta = {
  title: "Duration Field",
  description: "Type durations naturally (1h 30m, 90m, 1:30, 1.5h) and get a parsed, normalised value in minutes with a stepper and arrow keys.",
  category: "Inputs",
  tags: ["duration", "time spent", "estimate", "hours", "minutes", "timesheet", "length"],
  agent: "Use for lengths of time (time logged, estimates, meeting length, SLA). Value is minutes (\`value\` / \`onChange\`, null when empty); \`step\` sets stepper and arrow increments, \`bareUnit\` decides whether '2' means minutes or hours, \`format\` = short | medium | clock. For a time of day use TimeField.",
} satisfies Meta

const PRESETS = [15, 30, 60, 120]

export default function Example() {
  const [spent, setSpent] = React.useState<number | null>(90)
  const [estimate, setEstimate] = React.useState<number | null>(240)
  const [log, setLog] = React.useState<{ task: string; minutes: number }[]>([{ task: "Checkout tax rounding", minutes: 45 }])
  const total = log.reduce((a, l) => a + l.minutes, 0)
  return (
    <div className="grid w-full max-w-2xl gap-6 rounded-2xl border bg-card p-5 shadow-xs @xl:grid-cols-[1fr_15rem]">
      <div className="flex flex-col gap-3">
        <div>
          <h3 className="text-sm font-semibold tracking-tight">Log time · ENG-1182</h3>
          <p className="text-xs text-muted-foreground">Fix flaky webhook retries</p>
        </div>
        <div className="grid gap-3 @md:grid-cols-2">
          <DurationField label="Time spent" value={spent} onChange={setSpent} description="Try 1:45 or 2h 10m" />
          <DurationField label="Original estimate" value={estimate} onChange={setEstimate} bareUnit="hours" step={30} description="A bare number means hours" />
        </div>
        <div className="flex flex-wrap gap-1.5">
          {PRESETS.map((p) => (
            <Button key={p} size="xs" variant={spent === p ? "soft" : "outline"} onPress={() => setSpent(p)}>
              {formatDuration(p)}
            </Button>
          ))}
        </div>
        {spent != null && estimate ? (
          <div className="flex items-center gap-2 text-xs text-muted-foreground">
            <div className="h-1.5 flex-1 overflow-hidden rounded-full bg-muted">
              <div className={spent + total > estimate ? "h-full bg-warning" : "h-full bg-primary"} style={{ width: \`\${Math.min(100, ((spent + total) / estimate) * 100)}%\` }} />
            </div>
            <span className="tabular-nums">{formatDuration(spent + total)} of {formatDuration(estimate)}</span>
          </div>
        ) : null}
        <Button
          size="sm"
          className="self-start"
          isDisabled={!spent}
          onPress={() => {
            if (!spent) return
            setLog((l) => [{ task: "Fix flaky webhook retries", minutes: spent }, ...l])
            toast.success(\`Logged \${formatDuration(spent, "medium")}\`, { description: "ENG-1182 · Fix flaky webhook retries" })
            setSpent(null)
          }}
        >
          Log time
        </Button>
      </div>
      <div className="flex flex-col gap-2 self-start rounded-xl bg-muted/40 p-3">
        <div className="flex items-baseline justify-between text-xs">
          <span className="font-medium">Today</span>
          <span className="tabular-nums text-muted-foreground">{formatDuration(total, "medium")}</span>
        </div>
        <ul className="flex flex-col gap-1.5">
          {log.map((l, i) => (
            <li key={i} className="flex items-center justify-between gap-2 rounded-lg bg-background px-2.5 py-1.5 text-xs ring-1 ring-border">
              <span className="truncate">{l.task}</span>
              <span className="font-medium tabular-nums">{formatDuration(l.minutes)}</span>
            </li>
          ))}
        </ul>
      </div>
      <Toaster />
    </div>
  )
}
`;export{e as default};