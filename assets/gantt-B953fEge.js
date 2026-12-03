var e=`// SPDX-License-Identifier: MIT
// Copyright (c) 2026 Senova Systems LLC and contributors
"use client"
import * as React from "react"
import { Button as AriaButton } from "react-aria-components"
import { useLocale } from "react-aria"
import { cn } from "@/lib/utils"
import { Avatar } from "@/components/ui/avatar"

export type GanttTone = "primary" | "info" | "success" | "warning" | "destructive" | "violet" | "neutral"

export interface GanttTask {
  id: string
  name: string
  start: Date
  /** Inclusive last day. Equal to \`start\` for a one-day task or milestone. */
  end: Date
  /** 0–100. */
  progress?: number
  tone?: GanttTone
  /** Ids of tasks that must finish first (drawn as arrows). */
  dependencies?: string[]
  assignee?: string
  /** Section header the task belongs to. Consecutive tasks with the same group are grouped. */
  group?: string
  /** Render as a diamond on \`start\`. */
  milestone?: boolean
}

export interface GanttProps extends Omit<React.ComponentProps<"div">, "children"> {
  tasks: GanttTask[]
  /** Visible range. Defaults to the tasks' range, padded to whole weeks. */
  startDate?: Date
  endDate?: Date
  /** Pixels per day. Default 30. */
  dayWidth?: number
  rowHeight?: number
  /** Today marker. Defaults to the current date (client-side). Pass null to hide. */
  today?: Date | null
  showDependencies?: boolean
  onTaskPress?: (task: GanttTask) => void
  /** Width of the task name column. Default 220. */
  listWidth?: number
}

const tones: Record<GanttTone, { track: string; fill: string; text: string; on: string }> = {
  primary: { track: "bg-primary/15", fill: "bg-primary", text: "text-primary", on: "text-primary-foreground" },
  info: { track: "bg-info/15", fill: "bg-info", text: "text-info", on: "text-info-foreground" },
  success: { track: "bg-success/15", fill: "bg-success", text: "text-success", on: "text-success-foreground" },
  warning: { track: "bg-warning/25", fill: "bg-warning", text: "text-warning-foreground dark:text-warning", on: "text-warning-foreground" },
  destructive: { track: "bg-destructive/15", fill: "bg-destructive", text: "text-destructive", on: "text-destructive-foreground" },
  violet: { track: "bg-chart-5/15", fill: "bg-chart-5", text: "text-chart-5", on: "text-white" },
  neutral: { track: "bg-muted-foreground/15", fill: "bg-muted-foreground", text: "text-muted-foreground", on: "text-background" },
}

const DAY = 86_400_000
const midnight = (d: Date) => new Date(d.getFullYear(), d.getMonth(), d.getDate())
const daysBetween = (a: Date, b: Date) => Math.round((midnight(b).getTime() - midnight(a).getTime()) / DAY)

/**
 * Project timeline: tasks as bars across days and weeks, progress fill, milestones, group headers, a today line and
 * optional dependency arrows. The name column stays pinned while the timeline scrolls horizontally.
 */
export function Gantt({ tasks, startDate, endDate, dayWidth = 30, rowHeight = 40, today: todayProp, showDependencies = true, onTaskPress, listWidth = 220, className, ...props }: GanttProps) {
  const { locale } = useLocale()
  const arrowId = \`gantt-arrow-\${React.useId().replace(/[^a-zA-Z0-9]/g, "")}\`
  const [clientToday, setClientToday] = React.useState<Date | null>(null)
  React.useEffect(() => setClientToday(new Date()), [])
  const todayDate = todayProp === undefined ? clientToday : todayProp

  const range = React.useMemo(() => {
    const min = startDate ?? new Date(Math.min(...tasks.map((t) => t.start.getTime())))
    const max = endDate ?? new Date(Math.max(...tasks.map((t) => t.end.getTime())))
    const s = midnight(min)
    if (!startDate) s.setDate(s.getDate() - ((s.getDay() + 6) % 7)) // back to Monday
    const e = midnight(max)
    if (!endDate) e.setDate(e.getDate() + (6 - ((e.getDay() + 6) % 7)) + 7) // to Sunday, plus one week of air
    return { start: s, days: daysBetween(s, e) + 1 }
  }, [tasks, startDate, endDate])

  type Line = { kind: "group"; label: string } | { kind: "task"; task: GanttTask }
  const lines: Line[] = []
  let lastGroup: string | undefined
  for (const t of tasks) {
    if (t.group && t.group !== lastGroup) lines.push({ kind: "group", label: t.group })
    lastGroup = t.group
    lines.push({ kind: "task", task: t })
  }
  const rowOf = new Map<string, number>()
  lines.forEach((l, i) => l.kind === "task" && rowOf.set(l.task.id, i))
  const width = range.days * dayWidth
  const height = lines.length * rowHeight
  const x = (d: Date) => daysBetween(range.start, d) * dayWidth
  const weekFmt = new Intl.DateTimeFormat(locale, { month: "short", day: "numeric" })
  const dayFmt = new Intl.DateTimeFormat(locale, { weekday: "narrow" })
  const rangeFmt = new Intl.DateTimeFormat(locale, { month: "short", day: "numeric" })
  const days = Array.from({ length: range.days }, (_, i) => new Date(range.start.getFullYear(), range.start.getMonth(), range.start.getDate() + i))
  const todayX = todayDate ? x(todayDate) + ((todayDate.getHours() * 60 + todayDate.getMinutes()) / 1440) * dayWidth : null
  const showToday = todayX != null && todayX >= 0 && todayX <= width

  return (
    <div data-slot="gantt" className={cn("overflow-hidden rounded-xl border bg-card text-card-foreground shadow-xs", className)} {...props}>
      <div className="overflow-x-auto [scrollbar-width:thin]">
        <div className="relative" style={{ width: listWidth + width }}>
          {/* Header */}
          <div className="sticky top-0 z-20 flex border-b bg-card">
            <div className="sticky left-0 z-10 flex shrink-0 items-end border-r bg-card px-4 pb-2 text-xs font-medium text-muted-foreground" style={{ width: listWidth }}>
              Task
            </div>
            <div className="relative" style={{ width }}>
              <div className="flex h-7">
                {days.map((d, i) => (d.getDay() === 1 || i === 0 ? (
                  <div key={i} className="absolute top-0 flex h-7 items-center border-l pl-2 text-xs font-medium" style={{ left: i * dayWidth }}>{weekFmt.format(d)}</div>
                ) : null))}
              </div>
              <div className="flex h-6">
                {days.map((d, i) => (
                  <div key={i} className={cn("flex shrink-0 items-center justify-center text-[10px] text-muted-foreground", (d.getDay() === 0 || d.getDay() === 6) && "text-muted-foreground/50")} style={{ width: dayWidth }}>
                    {dayFmt.format(d)}
                  </div>
                ))}
              </div>
              {showToday ? (
                <span className="absolute bottom-0 z-[1] -translate-x-1/2 translate-y-1/2 rounded-full bg-destructive px-1.5 text-[10px] font-semibold leading-4 text-destructive-foreground" style={{ left: todayX! }}>
                  Today
                </span>
              ) : null}
            </div>
          </div>

          {/* Body */}
          <div className="relative flex">
            <ul className="sticky left-0 z-10 shrink-0 border-r bg-card" style={{ width: listWidth }}>
              {lines.map((l, i) =>
                l.kind === "group" ? (
                  <li key={\`g\${i}\`} className="flex items-center bg-muted/50 px-4 text-xs font-semibold uppercase tracking-wider text-muted-foreground" style={{ height: rowHeight }}>
                    {l.label}
                  </li>
                ) : (
                  <li key={l.task.id} className="flex items-center gap-2 border-b border-border/50 px-4 text-sm last:border-b-0" style={{ height: rowHeight }}>
                    <span className="min-w-0 flex-1 truncate">{l.task.name}</span>
                    <span className="sr-only">
                      {rangeFmt.format(l.task.start)} to {rangeFmt.format(l.task.end)}{l.task.progress != null ? \`, \${l.task.progress}% complete\` : ""}
                    </span>
                    {l.task.assignee ? <Avatar name={l.task.assignee} size="xs" /> : null}
                  </li>
                ),
              )}
            </ul>
            <div className="relative" style={{ width, height }} aria-hidden={!onTaskPress}>
              {/* Weekend shading + week lines */}
              {days.map((d, i) => (d.getDay() === 0 || d.getDay() === 6 ? (
                <div key={i} className="absolute inset-y-0 bg-muted/45" style={{ left: i * dayWidth, width: dayWidth }} />
              ) : d.getDay() === 1 ? (
                <div key={i} className="absolute inset-y-0 border-l border-border/60" style={{ left: i * dayWidth }} />
              ) : null))}
              {lines.map((l, i) => (
                <div key={i} className={cn("absolute inset-x-0 border-b border-border/50", l.kind === "group" && "bg-muted/50")} style={{ top: i * rowHeight, height: rowHeight }} />
              ))}

              {showDependencies ? (
                <svg className="pointer-events-none absolute inset-0 z-[1] overflow-visible text-muted-foreground/70" width={width} height={height}>
                  <defs>
                    <marker id={arrowId} viewBox="0 0 8 8" refX="7" refY="4" markerWidth="7" markerHeight="7" orient="auto">
                      <path d="M0,0 L8,4 L0,8 z" fill="currentColor" />
                    </marker>
                  </defs>
                  {tasks.flatMap((t) =>
                    (t.dependencies ?? []).map((depId) => {
                      const dep = tasks.find((d) => d.id === depId)
                      if (!dep) return null
                      const r1 = rowOf.get(dep.id)!
                      const r2 = rowOf.get(t.id)!
                      const x1 = x(dep.end) + dayWidth
                      const y1 = r1 * rowHeight + rowHeight / 2
                      const x2 = x(t.start) + (t.milestone ? dayWidth / 2 - 7 : 0)
                      const y2 = r2 * rowHeight + rowHeight / 2
                      const mid = Math.max(x1 + 10, Math.min(x2 - 10, x1 + 10))
                      const d = x2 - 10 >= x1
                        ? \`M\${x1},\${y1} H\${mid} V\${y2} H\${x2 - 1}\`
                        : \`M\${x1},\${y1} H\${x1 + 10} V\${y1 + (y2 > y1 ? rowHeight / 2 : -rowHeight / 2)} H\${x2 - 12} V\${y2} H\${x2 - 1}\`
                      return <path key={\`\${depId}-\${t.id}\`} d={d} fill="none" stroke="currentColor" strokeWidth={1.25} markerEnd={\`url(#\${arrowId})\`} strokeLinejoin="round" />
                    }),
                  )}
                </svg>
              ) : null}

              {lines.map((l, i) => {
                if (l.kind !== "task") return null
                const t = l.task
                const tone = tones[t.tone ?? "primary"]
                const left = x(t.start)
                const top = i * rowHeight
                const label = \`\${t.name}, \${rangeFmt.format(t.start)} to \${rangeFmt.format(t.end)}\${t.progress != null ? \`, \${t.progress}% complete\` : ""}\`
                if (t.milestone) {
                  const Diamond = onTaskPress ? AriaButton : "div"
                  return (
                    <Diamond
                      key={t.id}
                      {...(onTaskPress ? { onPress: () => onTaskPress(t), "aria-label": label } : {})}
                      className="absolute z-[2] flex items-center gap-2 outline-none"
                      style={{ left: left + dayWidth / 2 - 7, top: top + rowHeight / 2 - 7 }}
                    >
                      <span className={cn("size-3.5 rotate-45 rounded-[3px] shadow-sm ring-2 ring-card", tone.fill)} />
                      <span className="whitespace-nowrap rounded bg-card/90 px-1 text-xs font-medium">{t.name}</span>
                    </Diamond>
                  )
                }
                const w = (daysBetween(t.start, t.end) + 1) * dayWidth - 4
                const Bar = onTaskPress ? AriaButton : "div"
                return (
                  <Bar
                    key={t.id}
                    {...(onTaskPress ? { onPress: () => onTaskPress(t), "aria-label": label } : {})}
                    className={cn(
                      "absolute z-[2] flex items-center overflow-visible rounded-md text-left outline-none transition-shadow",
                      onTaskPress && "data-[hovered]:shadow-md data-[focus-visible]:ring-2 data-[focus-visible]:ring-ring",
                      tone.track,
                    )}
                    style={{ left: left + 2, width: w, top: top + 8, height: rowHeight - 16 }}
                  >
                    <span className={cn("absolute inset-y-0 left-0 rounded-md", tone.fill)} style={{ width: \`\${t.progress ?? 0}%\` }} />
                    {w < t.name.length * 6.4 + 20 ? (
                      <span className="absolute left-full ml-1 whitespace-nowrap rounded bg-card/90 px-1 text-xs font-medium text-foreground">{t.name}</span>
                    ) : (
                      <>
                        <span className="relative truncate px-2 text-xs font-medium text-foreground">
                          {t.name}
                          {t.progress != null && w >= 140 ? <span className="ml-1.5 opacity-70">{t.progress}%</span> : null}
                        </span>
                        {/* Same label in the "on fill" colour, clipped to the progress so text stays readable on both parts. */}
                        <span
                          aria-hidden
                          className={cn("absolute inset-0 flex items-center truncate px-2 text-xs font-medium", tone.on)}
                          style={{ clipPath: \`inset(0 \${100 - (t.progress ?? 0)}% 0 0)\` }}
                        >
                          {t.name}
                          {t.progress != null && w >= 140 ? <span className="ml-1.5 opacity-80">{t.progress}%</span> : null}
                        </span>
                      </>
                    )}
                  </Bar>
                )
              })}

              {showToday ? <div className="pointer-events-none absolute inset-y-0 z-[3] w-px bg-destructive" style={{ left: todayX! }} /> : null}
            </div>
          </div>
        </div>
      </div>
    </div>
  )
}
`;export{e as default};