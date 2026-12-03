var e=`// SPDX-License-Identifier: MIT
// Copyright (c) 2026 Senova Systems LLC and contributors
"use client"
import * as React from "react"
import { Time } from "@internationalized/date"
import { TimeField as AriaTimeField, Group, Button as AriaButton } from "react-aria-components"
import { ArrowRight, ChevronDown, Clock } from "@/components/ui/icons"
import { cn } from "@/lib/utils"
import { Label } from "@/components/ui/field"
import { DateInput } from "@/components/ui/date-field"
import { Menu, MenuItem, MenuPopover, MenuTrigger } from "@/components/ui/menu"

export interface TimeRange {
  start: Time | null
  end: Time | null
}

export interface TimeRangePreset {
  label: string
  start: Time
  end: Time
}

/** Morning 8–12, Afternoon 1–5 and Full day 8–5. */
export const DEFAULT_TIME_PRESETS: TimeRangePreset[] = [
  { label: "Morning", start: new Time(8), end: new Time(12) },
  { label: "Afternoon", start: new Time(13), end: new Time(17) },
  { label: "Full day", start: new Time(8), end: new Time(17) },
]

const toMin = (t: Time) => t.hour * 60 + t.minute

/** Format minutes as "2 h 30 min", "45 min" or "8 h". */
export function formatMinutes(total: number): string {
  const h = Math.floor(total / 60)
  const m = Math.round(total % 60)
  if (!h) return \`\${m} min\`
  return m ? \`\${h} h \${m} min\` : \`\${h} h\`
}

/**
 * Minutes between start and end. With \`overnight: "next-day"\` an end before the start counts into the next day;
 * otherwise that range returns null, as does an incomplete one.
 */
export function getRangeMinutes(range: TimeRange, overnight: "next-day" | "error" = "error"): number | null {
  if (!range.start || !range.end) return null
  const d = toMin(range.end) - toMin(range.start)
  if (d > 0) return d
  if (d < 0 && overnight === "next-day") return d + 1440
  return null
}

export interface TimeRangeFieldProps {
  value?: TimeRange
  defaultValue?: TimeRange
  onChange?: (range: TimeRange) => void
  label?: React.ReactNode
  /** Accessible name when there is no visible label, e.g. "Monday hours". */
  "aria-label"?: string
  description?: React.ReactNode
  /** Your own error, shown instead of the built-in checks. */
  errorMessage?: React.ReactNode
  isInvalid?: boolean
  isRequired?: boolean
  isDisabled?: boolean
  /** What an end before the start means: a shift that runs past midnight ("next-day") or a mistake ("error", default). */
  overnight?: "next-day" | "error"
  /** Quick ranges. \`true\` uses DEFAULT_TIME_PRESETS. */
  presets?: TimeRangePreset[] | boolean
  /** Show presets as chips under the field (default) or in a compact menu inside it. */
  presetDisplay?: "chips" | "menu"
  /** Minute step, e.g. 15. Typed times snap to it when the field loses focus. */
  step?: number
  /** Earliest start allowed. */
  minValue?: Time
  /** Latest end allowed (same-day ranges). */
  maxValue?: Time
  /** Show the duration inside the field. Default true. */
  showDuration?: boolean
  hourCycle?: 12 | 24
  className?: string
}

/**
 * A start and end time in one field (React Aria TimeField segments) with live duration, presets, minute step,
 * min/max and a choice of how an end before the start behaves (\`overnight\`: "next-day" or "error").
 */
export function TimeRangeField({
  value: valueProp,
  defaultValue,
  onChange,
  label,
  description,
  errorMessage,
  isInvalid: invalidProp,
  isRequired,
  isDisabled,
  overnight = "error",
  presets,
  presetDisplay = "chips",
  step,
  minValue,
  maxValue,
  showDuration = true,
  hourCycle,
  className,
  ...props
}: TimeRangeFieldProps) {
  const [inner, setInner] = React.useState<TimeRange>(defaultValue ?? { start: null, end: null })
  const value = valueProp ?? inner
  const set = (next: TimeRange) => {
    setInner(next)
    onChange?.(next)
  }
  const presetList = presets === true ? DEFAULT_TIME_PRESETS : presets || []

  const snap = (t: Time | null) => {
    if (!t || !step) return t
    const m = Math.round(toMin(t) / step) * step
    return m >= 1440 ? new Time(23, 60 - step) : new Time(Math.floor(m / 60), m % 60)
  }

  const fmt = (t: Time) => {
    const h = hourCycle === 24 ? String(t.hour).padStart(2, "0") : String(((t.hour + 11) % 12) + 1)
    const suffix = hourCycle === 24 ? "" : t.hour < 12 ? " AM" : " PM"
    return \`\${h}:\${String(t.minute).padStart(2, "0")}\${suffix}\`
  }

  // Built-in checks.
  const { start, end } = value
  const crossesMidnight = !!start && !!end && toMin(end) < toMin(start)
  let problem: string | null = null
  if (start && end && toMin(end) === toMin(start)) problem = "Start and end are the same."
  else if (crossesMidnight && overnight === "error") problem = "End time must be after the start."
  else if (start && minValue && toMin(start) < toMin(minValue)) problem = \`Starts before \${fmt(minValue)}, the earliest allowed.\`
  else if (end && maxValue && !crossesMidnight && toMin(end) > toMin(maxValue)) problem = \`Ends after \${fmt(maxValue)}, the latest allowed.\`
  else if (step && ((start && start.minute % step) || (end && end.minute % step))) problem = \`Use \${step}-minute steps.\`
  else if (isRequired && (!start || !end) && (start || end)) problem = "Add both a start and an end."
  const isInvalid = invalidProp || !!problem
  const shownError = invalidProp && errorMessage ? errorMessage : problem

  const minutes = getRangeMinutes(value, overnight)
  const activePreset = presetList.find((p) => start && end && toMin(p.start) === toMin(start) && toMin(p.end) === toMin(end))

  const labelId = React.useId()
  const descId = React.useId()
  const errId = React.useId()
  const name = typeof label === "string" ? label : props["aria-label"]
  const describedBy = shownError ? errId : description ? descId : undefined

  const segmentField = (which: "start" | "end") => (
    <AriaTimeField
      aria-label={\`\${which === "start" ? "Start" : "End"} time\${name ? \`, \${name}\` : ""}\`}
      aria-describedby={describedBy}
      value={value[which]}
      onChange={(t) => set({ ...value, [which]: t })}
      onBlur={() => {
        const s = snap(value[which])
        if (s && value[which] && toMin(s) !== toMin(value[which]!)) set({ ...value, [which]: s })
      }}
      isDisabled={isDisabled}
      isRequired={isRequired}
      isInvalid={isInvalid}
      hourCycle={hourCycle}
      shouldForceLeadingZeros={hourCycle === 24}
      className="flex shrink-0 items-center"
    >
      <DateInput bare className="px-1" />
    </AriaTimeField>
  )

  return (
    <div className={cn("group @container flex min-w-0 flex-col gap-1.5", className)} data-invalid={isInvalid || undefined}>
      {label ? (
        <Label id={labelId} elementType="span">
          {label}
        </Label>
      ) : null}
      <Group
        aria-labelledby={label ? labelId : undefined}
        aria-label={label ? undefined : props["aria-label"]}
        isDisabled={isDisabled}
        isInvalid={isInvalid}
        className={cn(
          "flex h-9 w-full min-w-0 items-center rounded-lg border border-input bg-background pl-2.5 shadow-xs transition-[border-color,box-shadow]",
          "data-[hovered]:border-foreground/25 data-[focus-within]:border-ring data-[focus-within]:ring-[3px] data-[focus-within]:ring-ring/40",
          "data-[invalid]:border-destructive data-[invalid]:data-[focus-within]:ring-destructive/25 data-[disabled]:opacity-50",
        )}
      >
        <Clock aria-hidden className="mr-1 hidden size-4 shrink-0 text-muted-foreground @xs:block" />
        {segmentField("start")}
        <ArrowRight aria-hidden className="mx-0.5 size-3.5 shrink-0 text-muted-foreground/70" />
        {segmentField("end")}
        {crossesMidnight && overnight === "next-day" ? (
          <span className="ml-1 shrink-0 rounded bg-info/12 px-1 py-px text-[10.5px] font-medium text-info" title="Ends the next day">
            +1<span className="hidden @xs:inline"> day</span>
          </span>
        ) : null}
        <span className="min-w-0 flex-1" />
        {showDuration ? (
          // In a very narrow field the times need the room: the duration is still announced, just not drawn.
          <span className="sr-only @[17rem]:not-sr-only @[17rem]:shrink-0" aria-live="polite">
            <span
              className={cn(
                "mr-1 inline-block whitespace-nowrap rounded-md px-1.5 py-0.5 text-xs font-medium tabular-nums",
                minutes != null ? "bg-muted text-foreground" : "text-muted-foreground",
              )}
            >
              {minutes != null ? formatMinutes(minutes) : "–"}
            </span>
          </span>
        ) : null}
        {presetList.length && presetDisplay === "menu" ? (
          <MenuTrigger>
            <AriaButton
              aria-label={\`Presets\${name ? \` for \${name}\` : ""}\`}
              isDisabled={isDisabled}
              className="flex h-full shrink-0 cursor-default items-center gap-0.5 border-l px-2 text-xs font-medium text-muted-foreground outline-none data-[hovered]:bg-accent data-[hovered]:text-foreground data-[focus-visible]:bg-accent data-[pressed]:bg-accent"
            >
              <ChevronDown aria-hidden className="size-3.5" />
            </AriaButton>
            <MenuPopover placement="bottom end">
              <Menu
                selectionMode="single"
                selectedKeys={activePreset ? [activePreset.label] : []}
                onAction={(k) => {
                  const p = presetList.find((x) => x.label === k)
                  if (p) set({ start: p.start, end: p.end })
                }}
              >
                {presetList.map((p) => (
                  <MenuItem key={p.label} id={p.label} textValue={p.label} description={\`\${fmt(p.start)} – \${fmt(p.end)}\`}>
                    {p.label}
                  </MenuItem>
                ))}
              </Menu>
            </MenuPopover>
          </MenuTrigger>
        ) : (
          <span className="w-1.5 shrink-0" />
        )}
      </Group>
      {presetList.length && presetDisplay === "chips" ? (
        <div className="flex flex-wrap gap-1.5" role="group" aria-label={\`Presets\${name ? \` for \${name}\` : ""}\`}>
          {presetList.map((p) => {
            const active = activePreset === p
            return (
              <AriaButton
                key={p.label}
                isDisabled={isDisabled}
                onPress={() => set({ start: p.start, end: p.end })}
                aria-pressed={active}
                className={cn(
                  "inline-flex h-7 cursor-default items-center gap-1.5 rounded-full border px-2.5 text-xs font-medium outline-none transition-colors",
                  "data-[focus-visible]:ring-2 data-[focus-visible]:ring-ring data-[pressed]:scale-[0.97] data-[disabled]:opacity-50",
                  active ? "border-primary/30 bg-primary/10 text-primary" : "bg-background text-foreground/80 data-[hovered]:bg-accent data-[hovered]:text-foreground",
                )}
              >
                {p.label}
                <span className={cn("tabular-nums", active ? "text-primary/70" : "text-muted-foreground")}>
                  {fmt(p.start).replace(":00", "")}–{fmt(p.end).replace(":00", "")}
                </span>
              </AriaButton>
            )
          })}
        </div>
      ) : null}
      {description && !shownError ? (
        <p id={descId} className="text-xs text-muted-foreground">
          {description}
        </p>
      ) : null}
      {shownError ? (
        <p id={errId} className="text-xs font-medium text-destructive">
          {shownError}
        </p>
      ) : null}
    </div>
  )
}
`;export{e as default};