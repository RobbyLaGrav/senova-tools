var e=`// SPDX-License-Identifier: MIT
// Copyright (c) 2026 Senova Systems LLC and contributors
import { useState } from "react"
import { Calendar, CalendarDays, CalendarRange, Kanban, LayoutGrid, List } from "@/components/ui/icons"
import { SegmentedControl, SegmentedControlItem } from "@/components/ui/segmented-control"
import type { Meta } from "@/lib/meta"

export const meta = {
  title: "Segmented Control",
  description: "iOS-style segmented control with a sliding pill, icons, three sizes and a full-width mode.",
  category: "Inputs",
  tags: ["segmented", "tabs", "switcher", "toggle", "view mode", "pill"],
  agent: "Use to switch views or modes with 2-5 short options (Day/Week/Month, List/Board). It's a radio group: value/onChange, arrow keys. Children: SegmentedControlItem (value, icon). Props: size, fullWidth. For page sections with panels use Tabs; for formatting toggles use ToggleGroup.",
} satisfies Meta

const RANGE_LABEL: Record<string, string> = { day: "Friday, Nov 27", week: "Nov 23 – 29", month: "November 2026" }
const WEEK = ["M", "T", "W", "T", "F", "S", "S"]

export default function Example() {
  const [range, setRange] = useState("week")
  return (
    <div className="flex w-full max-w-md flex-col items-center gap-7">
      <div className="flex w-full flex-col gap-3 rounded-xl border bg-card p-4 shadow-xs">
        <div className="flex items-center justify-between">
          <p className="font-semibold tracking-tight">{RANGE_LABEL[range]}</p>
          <SegmentedControl aria-label="Calendar range" value={range} onChange={setRange} size="sm">
            <SegmentedControlItem value="day">Day</SegmentedControlItem>
            <SegmentedControlItem value="week">Week</SegmentedControlItem>
            <SegmentedControlItem value="month">Month</SegmentedControlItem>
          </SegmentedControl>
        </div>
        {range === "day" ? (
          <div className="flex h-16 flex-col justify-center gap-1.5 text-xs">
            <div className="rounded-md bg-muted px-2.5 py-1.5"><span className="tabular-nums text-muted-foreground">9:30</span> Standup</div>
            <div className="rounded-md bg-primary/15 px-2.5 py-1.5 text-primary"><span className="tabular-nums">14:00</span> Design review</div>
          </div>
        ) : range === "week" ? (
          <div className="grid h-16 grid-cols-7 gap-1">
            {WEEK.map((d, i) => (
              <div key={i} className={\`flex flex-col items-center justify-center rounded-md text-xs \${i === 4 ? "bg-primary/15 text-primary" : "bg-muted text-muted-foreground"}\`}>
                <span>{d}</span>
                <span className="font-medium tabular-nums text-foreground">{23 + i}</span>
              </div>
            ))}
          </div>
        ) : (
          <div className="grid h-16 grid-cols-7 gap-0.5">
            {Array.from({ length: 42 }, (_, i) => {
              const day = i - 5
              return <div key={i} className={\`rounded-sm \${day === 27 ? "bg-primary/60" : day >= 1 && day <= 30 ? "bg-muted" : ""}\`} />
            })}
          </div>
        )}
      </div>
      <SegmentedControl aria-label="Layout" defaultValue="board">
        <SegmentedControlItem value="list" icon={<List />}>List</SegmentedControlItem>
        <SegmentedControlItem value="board" icon={<Kanban />}>Board</SegmentedControlItem>
        <SegmentedControlItem value="grid" icon={<LayoutGrid />}>Gallery</SegmentedControlItem>
      </SegmentedControl>
      <SegmentedControl aria-label="Billing period" defaultValue="yearly" size="lg" fullWidth>
        <SegmentedControlItem value="monthly">Monthly</SegmentedControlItem>
        <SegmentedControlItem value="yearly">Yearly · save 20%</SegmentedControlItem>
      </SegmentedControl>
      <SegmentedControl aria-label="Zoom" defaultValue="d">
        <SegmentedControlItem value="d" icon={<Calendar />} aria-label="Day view" />
        <SegmentedControlItem value="w" icon={<CalendarDays />} aria-label="Week view" />
        <SegmentedControlItem value="m" icon={<CalendarRange />} aria-label="Month view" isDisabled />
      </SegmentedControl>
    </div>
  )
}
`;export{e as default};