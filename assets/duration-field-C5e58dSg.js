var e=`// SPDX-License-Identifier: MIT
// Copyright (c) 2026 Senova Systems LLC and contributors
"use client"
import * as React from "react"
import { Button as AriaButton, Input, TextField as AriaTextField, type TextFieldProps as AriaTextFieldProps } from "react-aria-components"
import { Clock, Minus, Plus } from "@/components/ui/icons"
import { cn } from "@/lib/utils"
import { FieldDescription, FieldGroup, Label } from "@/components/ui/field"

/**
 * Parse a typed duration into whole minutes. Accepts "1h 30m", "1h30", "1.5h", "90m", "90" (minutes), "1:30" (h:mm),
 * "2 hours 15 min", "1d 2h" (a day is 24 h). Returns null when the text can't be read.
 */
export function parseDuration(text: string, bareUnit: "minutes" | "hours" = "minutes"): number | null {
  const t = text.trim().toLowerCase().replace(/,/g, ".")
  if (!t) return null
  const clock = /^(\\d+):([0-5]?\\d)$/.exec(t)
  if (clock) return Number(clock[1]) * 60 + Number(clock[2])
  if (/^\\d+(\\.\\d+)?$/.test(t)) return Math.round(Number(t) * (bareUnit === "hours" ? 60 : 1))
  const re = /(\\d+(?:\\.\\d+)?)\\s*(days?|d|hours?|hrs?|h|minutes?|mins?|m)?/g
  let total = 0
  let matched = ""
  let m: RegExpExecArray | null
  let lastUnit = ""
  while ((m = re.exec(t))) {
    if (!m[0].trim()) {
      re.lastIndex++
      continue
    }
    matched += m[0]
    const n = Number(m[1])
    // A bare trailing number after hours counts as minutes: "1h30" → 90.
    const unit = m[2] ?? (lastUnit.startsWith("h") ? "m" : lastUnit.startsWith("d") ? "h" : bareUnit === "hours" ? "h" : "m")
    lastUnit = unit
    total += unit.startsWith("d") ? n * 1440 : unit.startsWith("h") ? n * 60 : n
  }
  // Everything except spaces and "and" must have been consumed.
  if (t.replace(/\\band\\b/g, "").replace(/\\s+/g, "") !== matched.replace(/\\s+/g, "")) return null
  return Math.round(total)
}

/** Format minutes as "1h 30m" ("short", default), "1 hr 30 min" ("medium") or "1:30" ("clock"). */
export function formatDuration(minutes: number, style: "short" | "medium" | "clock" = "short") {
  const sign = minutes < 0 ? "−" : ""
  const abs = Math.abs(Math.round(minutes))
  const h = Math.floor(abs / 60)
  const m = abs % 60
  if (style === "clock") return \`\${sign}\${h}:\${String(m).padStart(2, "0")}\`
  if (style === "medium") return sign + [h ? \`\${h} hr\` : "", m || !h ? \`\${m} min\` : ""].filter(Boolean).join(" ")
  return sign + [h ? \`\${h}h\` : "", m || !h ? \`\${m}m\` : ""].filter(Boolean).join(" ")
}

function spoken(minutes: number) {
  const h = Math.floor(minutes / 60)
  const m = minutes % 60
  return [h ? \`\${h} hour\${h === 1 ? "" : "s"}\` : "", m || !h ? \`\${m} minute\${m === 1 ? "" : "s"}\` : ""].filter(Boolean).join(" ")
}

export interface DurationFieldProps extends Omit<AriaTextFieldProps, "value" | "defaultValue" | "onChange" | "children"> {
  label?: React.ReactNode
  description?: React.ReactNode
  /** Value in minutes. \`null\` = empty. */
  value?: number | null
  defaultValue?: number | null
  onChange?: (minutes: number | null) => void
  /** Stepper and arrow-key increment in minutes. Default 15. Shift+arrow steps by an hour. */
  step?: number
  minValue?: number
  maxValue?: number
  /** How a bare number like "2" is read. Default "minutes". */
  bareUnit?: "minutes" | "hours"
  /** Display style once committed. */
  format?: "short" | "medium" | "clock"
  placeholder?: string
  /** Hide the − / + buttons. */
  hideStepper?: boolean
  size?: "sm" | "md"
}

const stepBtn = cn(
  "flex h-full aspect-square cursor-default items-center justify-center text-muted-foreground outline-none transition-colors",
  "data-[hovered]:bg-accent data-[hovered]:text-foreground data-[pressed]:bg-accent/70 data-[focus-visible]:bg-accent",
  "data-[disabled]:pointer-events-none data-[disabled]:opacity-40 [&_svg]:size-3.5",
)

/**
 * A duration input people can type naturally ("1h 30m", "90m", "1:30", "1.5h"). On blur or Enter it parses, clamps and
 * normalises to "1h 30m". Arrow keys and the stepper change it by \`step\` minutes. Value is in minutes.
 */
export function DurationField({
  label,
  description,
  value,
  defaultValue = null,
  onChange,
  step = 15,
  minValue = 0,
  maxValue = 60 * 24 * 7,
  bareUnit = "minutes",
  format = "short",
  placeholder = "e.g. 1h 30m",
  hideStepper,
  size = "md",
  className,
  isDisabled,
  ...props
}: DurationFieldProps) {
  const [internal, setInternal] = React.useState<number | null>(defaultValue)
  const minutes = value !== undefined ? value : internal
  const [text, setText] = React.useState(minutes == null ? "" : formatDuration(minutes, format))
  const [editing, setEditing] = React.useState(false)
  const [invalid, setInvalid] = React.useState(false)

  React.useEffect(() => {
    if (!editing) setText(minutes == null ? "" : formatDuration(minutes, format))
  }, [minutes, format, editing])

  const commit = (next: number | null) => {
    const clamped = next == null ? null : Math.min(maxValue, Math.max(minValue, next))
    if (value === undefined) setInternal(clamped)
    onChange?.(clamped)
    setText(clamped == null ? "" : formatDuration(clamped, format))
    setInvalid(false)
    return clamped
  }
  const parseText = () => {
    if (!text.trim()) return commit(null)
    const p = parseDuration(text, bareUnit)
    if (p == null) {
      setInvalid(true)
      return minutes
    }
    return commit(p)
  }
  const bump = (dir: 1 | -1, amount = step) => {
    const base = (editing ? parseDuration(text, bareUnit) : minutes) ?? 0
    // Snap to the step grid: 50m + 15 → 1h 05m would feel random, so go to 1h.
    const snapped = dir > 0 ? Math.floor(base / amount) * amount + amount : Math.ceil(base / amount) * amount - amount
    commit(snapped)
  }

  const preview = editing && text.trim() ? parseDuration(text, bareUnit) : null
  const h = size === "sm" ? "h-8" : "h-9"

  return (
    <AriaTextField
      {...props}
      isDisabled={isDisabled}
      isInvalid={invalid}
      value={text}
      onChange={(v) => {
        setText(v)
        setInvalid(false)
      }}
      onFocus={() => setEditing(true)}
      onBlur={() => {
        setEditing(false)
        parseText()
      }}
      onKeyDown={(e) => {
        if (e.key === "Enter") parseText()
        else if (e.key === "ArrowUp" || e.key === "ArrowDown") {
          e.preventDefault()
          bump(e.key === "ArrowUp" ? 1 : -1, e.shiftKey ? 60 : step)
        } else if (e.key === "Escape") setText(minutes == null ? "" : formatDuration(minutes, format))
      }}
      className={cn("group flex flex-col gap-1.5", className)}
    >
      {label ? <Label>{label}</Label> : null}
      <FieldGroup className={cn(h, "w-full")}>
        {!hideStepper ? (
          <AriaButton aria-label={\`Decrease by \${spoken(step)}\`} excludeFromTabOrder isDisabled={isDisabled || (minutes ?? 0) <= minValue} onPress={() => bump(-1)} className={cn(stepBtn, "border-r")}>
            <Minus aria-hidden />
          </AriaButton>
        ) : (
          <Clock aria-hidden className="ml-3 size-4 shrink-0 text-muted-foreground" />
        )}
        <Input
          placeholder={placeholder}
          aria-description={minutes != null ? spoken(minutes) : undefined}
          className={cn("w-full min-w-0 flex-1 bg-transparent px-3 text-sm tabular-nums outline-none placeholder:text-muted-foreground/70", !hideStepper && "text-center")}
        />
        {!hideStepper ? (
          <AriaButton aria-label={\`Increase by \${spoken(step)}\`} excludeFromTabOrder isDisabled={isDisabled || (minutes ?? 0) >= maxValue} onPress={() => bump(1)} className={cn(stepBtn, "border-l")}>
            <Plus aria-hidden />
          </AriaButton>
        ) : null}
      </FieldGroup>
      <div className="min-h-4 text-xs" aria-live="polite">
        {invalid ? (
          <span className="font-medium text-destructive">Try a format like 1h 30m, 90m or 1:30</span>
        ) : preview != null ? (
          <span className="text-muted-foreground">= {formatDuration(Math.min(maxValue, Math.max(minValue, preview)), "medium")}</span>
        ) : description ? (
          <FieldDescription>{description}</FieldDescription>
        ) : null}
      </div>
    </AriaTextField>
  )
}
`;export{e as default};