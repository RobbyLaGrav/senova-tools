var e=`// SPDX-License-Identifier: MIT
// Copyright (c) 2026 Senova Systems LLC and contributors
"use client"
import * as React from "react"
import { Button as AriaButton, DateField as AriaDateField, Input, TextField, ToggleButton as AriaToggleButton, type Key } from "react-aria-components"
import { parseDate, type CalendarDate } from "@internationalized/date"
import { cva } from "class-variance-authority"
import { Check, Lock, Pencil } from "@/components/ui/icons"
import { Badge, type BadgeProps } from "@/components/ui/badge"
import { CopyButton } from "@/components/ui/copy-button"
import { DateInput } from "@/components/ui/date-field"
import { inputStyles } from "@/components/ui/field"
import { Select, SelectItem } from "@/components/ui/select"
import { Switch } from "@/components/ui/switch"
import { cn } from "@/lib/utils"

export type PropertyType = "text" | "number" | "currency" | "date" | "select" | "multiselect" | "url" | "email" | "phone" | "boolean"

/** A stored value: strings for text-like types and dates (ISO "2026-03-14"), numbers, booleans, string arrays for tags. */
export type PropertyValue = string | number | boolean | string[] | null

export interface PropertyOption {
  id: string
  label: string
  /** Badge colour for the chip. */
  tone?: BadgeProps["variant"]
}

export interface PropertyDefinition {
  id: string
  label: string
  type: PropertyType
  value: PropertyValue
  /** Small icon before the label. */
  icon?: React.ReactNode
  /** Shown but not editable (lock icon). */
  readOnly?: boolean
  /** Choices for select and multiselect. */
  options?: PropertyOption[]
  /** ISO currency code for currency (default USD). */
  currency?: string
  /** Text shown when the value is empty. Default "Empty". */
  placeholder?: string
  /** Show a copy button. Default true for url, email and phone. */
  copyable?: boolean
  /** Block saving an empty value. */
  required?: boolean
  /** Extra check after the built-in ones; return an error message to block saving. */
  validate?: (value: PropertyValue) => string | null
}

export const propertyGridVariants = cva("flex flex-col", {
  variants: {
    density: {
      comfortable: "gap-0.5 text-sm",
      compact: "gap-0 text-[13px]",
    },
  },
  defaultVariants: { density: "comfortable" },
})

export interface PropertyGridProps extends Omit<React.ComponentProps<"dl">, "onChange"> {
  properties: PropertyDefinition[]
  /** Called after a value is saved, with the new and previous values. */
  onChange?: (id: string, value: PropertyValue, previous: PropertyValue, property: PropertyDefinition) => void
  density?: "comfortable" | "compact"
  /** Width of the label column (any CSS length). Default "38%". */
  labelWidth?: string
  locale?: string
}

const isEmpty = (v: PropertyValue) => v == null || v === "" || (Array.isArray(v) && v.length === 0)
const sameValue = (a: PropertyValue, b: PropertyValue) => (Array.isArray(a) && Array.isArray(b) ? a.length === b.length && a.every((x, i) => x === b[i]) : a === b)

function toDateObj(iso: string) {
  const [y, m, d] = iso.split("-").map(Number)
  return new Date(y!, (m ?? 1) - 1, d ?? 1)
}

/** Formats a stored value as display text (used for read mode, copy and accessible names). */
export function formatPropertyValue(p: PropertyDefinition, value: PropertyValue = p.value, locale?: string): string {
  if (isEmpty(value)) return ""
  switch (p.type) {
    case "currency":
      return new Intl.NumberFormat(locale, { style: "currency", currency: p.currency ?? "USD", maximumFractionDigits: Number(value) % 1 ? 2 : 0 }).format(Number(value))
    case "number":
      return new Intl.NumberFormat(locale).format(Number(value))
    case "date":
      return new Intl.DateTimeFormat(locale, { dateStyle: "medium" }).format(toDateObj(String(value)))
    case "select":
      return p.options?.find((o) => o.id === value)?.label ?? String(value)
    case "multiselect":
      return (value as string[]).map((id) => p.options?.find((o) => o.id === id)?.label ?? id).join(", ")
    case "boolean":
      return value ? "Yes" : "No"
    case "url":
      return String(value).replace(/^https?:\\/\\//, "").replace(/\\/$/, "")
    default:
      return String(value)
  }
}

/** Built-in checks per type. Returns the value to store, or an error. */
function parseDraft(p: PropertyDefinition, draft: PropertyValue): { value: PropertyValue } | { error: string } {
  let v: PropertyValue = typeof draft === "string" ? draft.trim() : draft
  if (isEmpty(v)) return p.required ? { error: \`\${p.label} is required\` } : { value: p.type === "multiselect" ? [] : p.type === "number" || p.type === "currency" ? null : "" }
  switch (p.type) {
    case "number":
    case "currency": {
      const n = Number(String(v).replace(/[^0-9.\\-]/g, ""))
      if (!Number.isFinite(n) || !/\\d/.test(String(v))) return { error: "Enter a number" }
      v = n
      break
    }
    case "email":
      if (!/^[^\\s@]+@[^\\s@]+\\.[^\\s@]{2,}$/.test(String(v))) return { error: "Enter an email like name@company.com" }
      break
    case "url": {
      const s = /^https?:\\/\\//i.test(String(v)) ? String(v) : \`https://\${v}\`
      try {
        const u = new URL(s)
        if (!u.hostname.includes(".")) throw new Error("no tld")
        v = s
      } catch {
        return { error: "Enter a web address like acme.com" }
      }
      break
    }
    case "phone": {
      const digits = String(v).replace(/\\D/g, "")
      if (digits.length < 7 || digits.length > 15 || /[^\\d\\s()+.\\-]/.test(String(v))) return { error: "Enter a phone number with 7 to 15 digits" }
      break
    }
  }
  const custom = p.validate?.(v)
  return custom ? { error: custom } : { value: v }
}

const editorInput = cn(inputStyles, "h-8 px-2.5")

interface RowProps {
  property: PropertyDefinition
  value: PropertyValue
  onSave: (value: PropertyValue) => void
  compact: boolean
  locale?: string
}

function ValueDisplay({ property: p, value, locale }: { property: PropertyDefinition; value: PropertyValue; locale?: string }) {
  if (isEmpty(value)) return <span className="text-muted-foreground/70">{p.placeholder ?? "Empty"}</span>
  if (p.type === "select") {
    const o = p.options?.find((x) => x.id === value)
    return (
      <Badge variant={o?.tone ?? "secondary"} dot>
        {o?.label ?? String(value)}
      </Badge>
    )
  }
  if (p.type === "multiselect") {
    return (
      <span className="flex flex-wrap gap-1">
        {(value as string[]).map((id) => {
          const o = p.options?.find((x) => x.id === id)
          return (
            <Badge key={id} variant={o?.tone ?? "secondary"} size="sm" className="h-5 px-2 text-[11px]">
              {o?.label ?? id}
            </Badge>
          )
        })}
      </span>
    )
  }
  const text = formatPropertyValue(p, value, locale)
  const numeric = p.type === "number" || p.type === "currency" || p.type === "phone" || p.type === "date"
  return <span className={cn("truncate", numeric && "tabular-nums", p.type === "url" && "underline decoration-muted-foreground/40 underline-offset-2")}>{text}</span>
}

function PropertyRow({ property: p, value, onSave, compact, locale }: RowProps) {
  const [editing, setEditing] = React.useState(false)
  const [draft, setDraft] = React.useState<PropertyValue>(null)
  const [error, setError] = React.useState<string | null>(null)
  const [flash, setFlash] = React.useState(false)
  const valueRef = React.useRef<HTMLButtonElement>(null)
  const boxRef = React.useRef<HTMLDivElement>(null)
  const refocus = React.useRef(false)
  const pickedRef = React.useRef<Key | null>(null)
  const flashTimer = React.useRef<ReturnType<typeof setTimeout>>(undefined)
  const errorId = React.useId()
  React.useEffect(() => () => clearTimeout(flashTimer.current), [])
  React.useEffect(() => {
    if (!editing && refocus.current) {
      refocus.current = false
      valueRef.current?.focus()
    }
  }, [editing])

  const copyable = p.copyable ?? (p.type === "url" || p.type === "email" || p.type === "phone")
  const text = formatPropertyValue(p, value, locale)

  const pulse = () => {
    setFlash(true)
    clearTimeout(flashTimer.current)
    flashTimer.current = setTimeout(() => setFlash(false), 650)
  }
  const commit = (next: PropertyValue) => {
    if (!sameValue(next, value)) {
      onSave(next)
      pulse()
    }
  }

  const start = () => {
    if (p.readOnly) return
    pickedRef.current = null
    setDraft(p.type === "number" || p.type === "currency" ? (value == null ? "" : String(value)) : value)
    setError(null)
    setEditing(true)
  }
  const cancel = (focusBack = true) => {
    refocus.current = focusBack
    setEditing(false)
    setError(null)
  }
  const save = (focusBack = true, override?: PropertyValue) => {
    const res = parseDraft(p, override !== undefined ? override : draft)
    if ("error" in res) {
      setError(res.error)
      return
    }
    refocus.current = focusBack
    setEditing(false)
    commit(res.value)
  }

  const rowPad = compact ? "min-h-8 py-0.5" : "min-h-10 py-1"

  const label = (
    <dt className={cn("flex min-w-0 items-start gap-2 pl-2 text-muted-foreground", compact ? "pt-[7px]" : "pt-[11px]", "self-start")}>
      {p.icon ? <span aria-hidden className="mt-[3px] flex shrink-0 [&_svg]:size-3.5">{p.icon}</span> : null}
      <span className="min-w-0 break-words leading-snug">{p.label}</span>
    </dt>
  )

  let body: React.ReactNode
  if (p.type === "boolean") {
    body = (
      <div className={cn("flex items-center px-2", rowPad)}>
        <Switch
          size="sm"
          aria-label={p.label}
          isSelected={!!value}
          isReadOnly={p.readOnly}
          onChange={(on) => commit(on)}
        >
          <span className="font-normal text-foreground">{value ? "Yes" : "No"}</span>
        </Switch>
        {p.readOnly ? <Lock aria-label="Read-only" className="ml-auto size-3.5 text-muted-foreground/70" /> : null}
      </div>
    )
  } else if (editing && p.type === "select") {
    body = (
      <div className={cn("flex items-center", rowPad)}>
        <Select
          aria-label={p.label}
          defaultOpen
          autoFocus
          defaultSelectedKey={(value as string) ?? undefined}
          onSelectionChange={(k) => (pickedRef.current = k)}
          onOpenChange={(open) => {
            if (open) return
            const k = pickedRef.current
            if (k != null) save(true, String(k))
            else cancel()
          }}
          className="w-full [&_button]:h-8"
        >
          {(p.options ?? []).map((o) => (
            <SelectItem key={o.id} id={o.id}>
              {o.label}
            </SelectItem>
          ))}
        </Select>
      </div>
    )
  } else if (editing) {
    const onKeyDown = (e: React.KeyboardEvent) => {
      if (e.key === "Enter") {
        e.preventDefault()
        save()
      } else if (e.key === "Escape") {
        e.preventDefault()
        e.stopPropagation()
        cancel()
      }
    }
    let editor: React.ReactNode
    if (p.type === "date") {
      let dv: CalendarDate | null = null
      try {
        dv = draft ? parseDate(String(draft)) : null
      } catch {
        dv = null
      }
      editor = (
        <AriaDateField aria-label={p.label} value={dv} onChange={(d) => { setDraft(d ? d.toString() : ""); setError(null) }} isInvalid={!!error} autoFocus aria-describedby={error ? errorId : undefined}>
          <DateInput className="h-8 px-2.5" />
        </AriaDateField>
      )
    } else if (p.type === "multiselect") {
      const chosen = (draft as string[] | null) ?? []
      editor = (
        <div className="flex flex-col gap-2 rounded-lg border border-ring p-2 ring-[3px] ring-ring/40" role="group" aria-label={\`\${p.label}: choose any\`}>
          <div className="flex flex-wrap gap-1.5">
            {(p.options ?? []).map((o, i) => (
              <AriaToggleButton
                key={o.id}
                autoFocus={i === 0}
                isSelected={chosen.includes(o.id)}
                onChange={(on) => setDraft(on ? [...chosen, o.id] : chosen.filter((x) => x !== o.id))}
                className={cn(
                  "inline-flex h-6 cursor-default items-center gap-1 rounded-full border px-2 text-xs font-medium outline-none transition-colors",
                  "border-input text-muted-foreground data-[hovered]:bg-accent data-[hovered]:text-foreground",
                  "data-[selected]:border-primary/30 data-[selected]:bg-primary/10 data-[selected]:text-primary",
                  "data-[focus-visible]:ring-2 data-[focus-visible]:ring-ring",
                )}
              >
                {chosen.includes(o.id) ? <Check aria-hidden className="size-3" /> : null}
                {o.label}
              </AriaToggleButton>
            ))}
          </div>
          <div className="flex items-center justify-between gap-2">
            <span className="truncate text-[11px] text-muted-foreground">Enter saves · Esc cancels</span>
            <AriaButton
              onPress={() => save()}
              className="h-6 rounded-md bg-primary px-2 text-xs font-medium text-primary-foreground outline-none data-[hovered]:bg-primary/90 data-[focus-visible]:ring-2 data-[focus-visible]:ring-ring"
            >
              Done
            </AriaButton>
          </div>
        </div>
      )
    } else {
      const prefix = p.type === "currency" ? new Intl.NumberFormat(locale, { style: "currency", currency: p.currency ?? "USD" }).formatToParts(0).find((x) => x.type === "currency")?.value : null
      editor = (
        <TextField
          aria-label={p.label}
          value={String(draft ?? "")}
          onChange={(v) => { setDraft(v); setError(null) }}
          isInvalid={!!error}
          autoFocus
          type={p.type === "email" ? "email" : p.type === "url" ? "url" : p.type === "phone" ? "tel" : "text"}
          inputMode={p.type === "number" || p.type === "currency" ? "decimal" : undefined}
          aria-describedby={error ? errorId : undefined}
          className="relative w-full"
        >
          {prefix ? <span aria-hidden className="pointer-events-none absolute inset-y-0 left-2.5 flex items-center text-muted-foreground">{prefix}</span> : null}
          <Input className={cn(editorInput, prefix && "pl-6", (p.type === "number" || p.type === "currency" || p.type === "phone") && "tabular-nums")} onFocus={(e) => e.currentTarget.select()} placeholder={p.placeholder} />
        </TextField>
      )
    }
    body = (
      <div
        ref={boxRef}
        className={cn("flex flex-col gap-1", compact ? "py-0.5" : "py-1")}
        onKeyDown={onKeyDown}
        onBlur={(e) => {
          if (boxRef.current?.contains(e.relatedTarget as Node)) return
          save(false)
        }}
      >
        {editor}
        {error ? (
          <p id={errorId} role="alert" className="px-0.5 text-xs font-medium text-destructive">
            {error}
          </p>
        ) : null}
      </div>
    )
  } else {
    body = (
      <div className={cn("group/val flex min-w-0 items-center gap-1", rowPad)}>
        {p.readOnly ? (
          <div className="flex min-w-0 flex-1 items-center gap-2 px-2">
            <ValueDisplay property={p} value={value} locale={locale} />
            <Lock aria-label="Read-only" className="ml-auto size-3.5 shrink-0 text-muted-foreground/60" />
          </div>
        ) : (
          <AriaButton
            ref={valueRef}
            onPress={start}
            aria-label={\`\${p.label}: \${text || "empty"}. Edit\`}
            className={cn(
              "flex min-w-0 flex-1 cursor-text items-center gap-2 rounded-md px-2 text-left outline-none transition-colors",
              compact ? "min-h-7" : "min-h-8",
              "data-[hovered]:bg-accent data-[focus-visible]:ring-2 data-[focus-visible]:ring-ring",
            )}
          >
            <span className="flex min-w-0 flex-1 items-center">
              <ValueDisplay property={p} value={value} locale={locale} />
            </span>
            <Pencil aria-hidden className="size-3 shrink-0 text-muted-foreground opacity-0 transition-opacity group-hover/val:opacity-100" />
          </AriaButton>
        )}
        {copyable && !isEmpty(value) ? (
          <CopyButton
            value={String(value)}
            size="icon-xs"
            aria-label={\`Copy \${p.label.toLowerCase()}\`}
            className="opacity-60 transition-opacity group-hover/val:opacity-100 data-[focus-visible]:opacity-100"
          />
        ) : null}
      </div>
    )
  }

  return (
    <div
      data-slot="property-row"
      data-flash={flash || undefined}
      data-editing={editing || undefined}
      className={cn(
        "grid grid-cols-[minmax(6.5rem,var(--pg-label))_minmax(0,1fr)] items-start gap-x-2 rounded-lg pr-1 transition-colors ease-out",
        flash ? "bg-success/12 duration-0" : "duration-700",
      )}
    >
      {label}
      <dd className="min-w-0">{body}</dd>
    </div>
  )
}

/**
 * An editable key/value panel for record details (a CRM side panel). Click a value or press Enter to edit it with the right
 * input for its type; Enter or blur saves, Esc cancels, invalid values show an error and saved rows flash before \`onChange\` fires.
 */
export function PropertyGrid({ properties, onChange, density, labelWidth = "38%", locale, className, style, ...props }: PropertyGridProps) {
  const [local, setLocal] = React.useState<Record<string, PropertyValue>>({})
  return (
    <dl
      data-slot="property-grid"
      className={cn(propertyGridVariants({ density }), className)}
      style={{ ["--pg-label" as string]: labelWidth, ...style }}
      {...props}
    >
      {properties.map((p) => {
        const value = p.id in local ? local[p.id]! : p.value
        return (
          <PropertyRow
            key={p.id}
            property={p}
            value={value}
            compact={density === "compact"}
            locale={locale}
            onSave={(next) => {
              setLocal((m) => ({ ...m, [p.id]: next }))
              onChange?.(p.id, next, value, p)
            }}
          />
        )
      })}
    </dl>
  )
}
`;export{e as default};