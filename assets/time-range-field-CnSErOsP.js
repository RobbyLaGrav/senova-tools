var e=`// SPDX-License-Identifier: MIT
// Copyright (c) 2026 Senova Systems LLC and contributors
import * as React from "react"
import { Time } from "@internationalized/date"
import { TimeRangeField, formatMinutes, getRangeMinutes, type TimeRange, type TimeRangePreset } from "@/components/ui/time-range-field"
import { Switch } from "@/components/ui/switch"
import { Button } from "@/components/ui/button"
import { Copy } from "@/components/ui/icons"
import { Toaster, toast } from "@/components/ui/toast"
import { cn } from "@/lib/utils"
import type { Meta } from "@/lib/meta"

export const meta = {
  title: "Time Range Field",
  description: "A start and end time in one field with a live duration, presets, 15-minute steps, min and max, and a choice between overnight shifts and an error when the end comes first.",
  category: "Inputs",
  tags: ["time range", "hours", "shift", "opening hours", "working hours", "schedule", "start end time", "duration"],
  agent:
    "Use for a time window within a day: opening hours, shifts, quiet hours, delivery slots. Value is { start, end } of \`Time\` from @internationalized/date. \`overnight=\\"next-day\\"\` treats an earlier end as past midnight, \\"error\\" flags it; \`presets\` (true for defaults), \`presetDisplay=\\"menu\\"\` for dense rows, \`step\`, \`minValue\`/\`maxValue\`. Use DateRangePicker for dates and DurationField for a length without clock times.",
} satisfies Meta

const DAYS = ["Monday", "Tuesday", "Wednesday", "Thursday", "Friday"] as const
type Day = (typeof DAYS)[number]

const PRESETS: TimeRangePreset[] = [
  { label: "Morning", start: new Time(8), end: new Time(12) },
  { label: "Afternoon", start: new Time(13), end: new Time(17) },
  { label: "Full day", start: new Time(8), end: new Time(17) },
  { label: "Evening clean", start: new Time(18), end: new Time(22) },
  { label: "Night clean", start: new Time(22), end: new Time(2) },
]

type Row = { closed: boolean; range: TimeRange }
const INITIAL: Record<Day, Row> = {
  Monday: { closed: false, range: { start: new Time(7), end: new Time(15, 30) } },
  Tuesday: { closed: false, range: { start: new Time(7), end: new Time(15, 30) } },
  Wednesday: { closed: false, range: { start: new Time(8), end: new Time(12) } },
  Thursday: { closed: true, range: { start: new Time(7), end: new Time(15, 30) } },
  Friday: { closed: false, range: { start: new Time(18), end: new Time(0, 30) } },
}

export default function Example() {
  const [rows, setRows] = React.useState(INITIAL)
  const [deepClean, setDeepClean] = React.useState<TimeRange>({ start: new Time(9), end: new Time(14) })
  const update = (day: Day, patch: Partial<Row>) => setRows((r) => ({ ...r, [day]: { ...r[day], ...patch } }))

  const minutesOf = (day: Day) => (rows[day].closed ? 0 : (getRangeMinutes(rows[day].range, "next-day") ?? 0))
  const total = DAYS.reduce((a, d) => a + minutesOf(d), 0)
  const openDays = DAYS.filter((d) => !rows[d].closed).length
  const longest = Math.max(...DAYS.map(minutesOf), 1)

  return (
    <div className="w-full max-w-2xl rounded-2xl border bg-card shadow-xs">
      <div className="flex flex-wrap items-end justify-between gap-3 border-b px-4 py-4 @md:px-5">
        <div className="min-w-0">
          <h3 className="text-sm font-semibold tracking-tight">Working hours · Crew B, Austin</h3>
          <p className="text-xs text-muted-foreground">15-minute steps, from 5 AM. Night shifts may end the next day.</p>
        </div>
        <div className="@xl:text-right">
          <div className="text-xl font-semibold tabular-nums tracking-tight">{formatMinutes(total)}</div>
          <div className="text-xs text-muted-foreground">
            per week · {openDays} {openDays === 1 ? "day" : "days"}
          </div>
        </div>
      </div>

      <ul className="divide-y">
        {DAYS.map((day) => {
          const row = rows[day]
          const mins = minutesOf(day)
          return (
            <li key={day} className="grid items-center gap-x-4 gap-y-2 px-4 py-3 @md:px-5 @xl:grid-cols-[7rem_minmax(0,1fr)_5.5rem]">
              <div className="flex items-center justify-between gap-3 @xl:justify-start">
                <span className={cn("text-sm font-medium", row.closed && "text-muted-foreground")}>{day}</span>
                <Switch size="sm" isSelected={row.closed} onChange={(closed) => update(day, { closed })} className="@xl:hidden" aria-label={\`\${day} closed\`}>
                  Closed
                </Switch>
              </div>
              {row.closed ? (
                <div className="flex h-9 items-center rounded-lg border border-dashed px-3 text-sm text-muted-foreground">Closed all day</div>
              ) : (
                <TimeRangeField
                  aria-label={\`\${day} hours\`}
                  value={row.range}
                  onChange={(range) => update(day, { range })}
                  overnight="next-day"
                  presets={PRESETS}
                  presetDisplay="menu"
                  step={15}
                  minValue={new Time(5)}
                  showDuration
                />
              )}
              <div className="hidden items-center gap-2 @xl:flex">
                <Switch size="sm" isSelected={row.closed} onChange={(closed) => update(day, { closed })} aria-label={\`\${day} closed\`}>
                  Closed
                </Switch>
              </div>
              <div aria-hidden className="h-1 overflow-hidden rounded-full bg-muted @xl:col-span-3">
                <div className="h-full rounded-full bg-primary/45 transition-[width] duration-500 ease-out-expo" style={{ width: \`\${(mins / longest) * 100}%\` }} />
              </div>
            </li>
          )
        })}
      </ul>

      <div className="border-t bg-muted/30 px-4 py-4 @md:px-5">
        <TimeRangeField
          label="One-off: Sat, Dec 20 deep clean"
          value={deepClean}
          onChange={setDeepClean}
          presets
          step={15}
          maxValue={new Time(20)}
          description="Same-day only, finishing by 8 PM. An end before the start is flagged."
          className="max-w-md"
        />
      </div>

      <div className="flex flex-wrap items-center justify-between gap-2 border-t px-4 py-3 @md:px-5">
        <Button
          size="sm"
          variant="ghost"
          onPress={() => {
            const mon = rows.Monday
            setRows((r) => Object.fromEntries(DAYS.map((d) => [d, d === "Monday" ? r[d] : { ...mon }])) as Record<Day, Row>)
            toast("Monday’s hours copied to Tue–Fri")
          }}
        >
          <Copy aria-hidden />
          Copy Monday to all
        </Button>
        <Button
          size="sm"
          onPress={() => toast.success("Working hours saved", { description: \`Crew B · \${formatMinutes(total)} across \${openDays} days\` })}
        >
          Save hours
        </Button>
      </div>
      <Toaster />
    </div>
  )
}
`;export{e as default};