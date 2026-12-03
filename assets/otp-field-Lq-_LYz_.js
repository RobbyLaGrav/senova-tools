var e=`// SPDX-License-Identifier: MIT
// Copyright (c) 2026 Senova Systems LLC and contributors
"use client"
import * as React from "react"
import { Input, TextField, composeRenderProps, type TextFieldProps, type ValidationResult } from "react-aria-components"
import { cn } from "@/lib/utils"
import { FieldDescription, FieldError, Label } from "@/components/ui/field"

export interface OtpFieldProps extends Omit<TextFieldProps, "children" | "type" | "maxLength" | "pattern"> {
  label?: React.ReactNode
  description?: React.ReactNode
  errorMessage?: string | ((v: ValidationResult) => string)
  /** Number of characters. */
  length?: number
  /** Insert a visual separator after every N slots (e.g. 3 → 123–456). 0 disables. */
  groupSize?: number
  /** Allowed characters. */
  charset?: "numeric" | "alphanumeric"
  /** Called once all slots are filled. */
  onComplete?: (code: string) => void
  size?: "md" | "lg"
}

/**
 * A one-time code input (2FA, email verification) shown as separate slots but backed by one real input,
 * so paste, SMS autofill (autocomplete="one-time-code"), backspace and screen readers all just work.
 */
export function OtpField({ label, description, errorMessage, length = 6, groupSize = 3, charset = "numeric", onComplete, size = "md", value, defaultValue, onChange, className, ...props }: OtpFieldProps) {
  const [internal, setInternal] = React.useState(defaultValue ?? "")
  const current = (value ?? internal).slice(0, length)
  const [focused, setFocused] = React.useState(false)

  const sanitize = (v: string) => (charset === "numeric" ? v.replace(/\\D/g, "") : v.replace(/[^a-z0-9]/gi, "").toUpperCase()).slice(0, length)
  const handleChange = (raw: string) => {
    const next = sanitize(raw)
    if (value === undefined) setInternal(next)
    onChange?.(next)
    if (next.length === length && current.length !== length) onComplete?.(next)
  }
  const keepCaretAtEnd = (e: React.SyntheticEvent<HTMLInputElement>) => {
    const el = e.currentTarget
    const end = el.value.length
    if (el.selectionStart !== end || el.selectionEnd !== end) el.setSelectionRange(end, end)
  }

  const active = focused ? Math.min(current.length, length - 1) : -1
  const slot = size === "lg" ? "h-14 w-12 text-2xl" : "h-11 w-10 text-lg"

  return (
    <TextField
      {...props}
      value={current}
      onChange={handleChange}
      className={composeRenderProps(className, (c) => cn("group flex flex-col gap-2", c))}
    >
      {label ? <Label>{label}</Label> : null}
      <div className="relative w-fit max-w-full">
        <div className="flex items-center gap-2" aria-hidden>
          {Array.from({ length }, (_, i) => {
            const ch = current[i]
            const isActive = i === active
            return (
              <React.Fragment key={i}>
                {groupSize > 0 && i > 0 && i % groupSize === 0 ? <span className="h-0.5 w-2.5 shrink-0 rounded-full bg-border" /> : null}
                <span
                  data-active={isActive || undefined}
                  data-filled={ch ? true : undefined}
                  className={cn(
                    "relative flex items-center justify-center rounded-lg border border-input bg-background font-mono font-medium tabular-nums shadow-xs",
                    "transition-[border-color,box-shadow,transform] duration-150",
                    "data-[active]:border-ring data-[active]:ring-[3px] data-[active]:ring-ring/40",
                    "group-data-[invalid]:border-destructive group-data-[invalid]:data-[active]:ring-destructive/25",
                    "group-data-[disabled]:opacity-50",
                    slot,
                  )}
                >
                  {ch ? <span key={ch + i} className="animate-zoom-in">{ch}</span> : null}
                  {isActive && !ch ? <span className="h-[45%] w-px animate-blink bg-foreground" /> : null}
                </span>
              </React.Fragment>
            )
          })}
        </div>
        <Input
          inputMode={charset === "numeric" ? "numeric" : "text"}
          autoComplete="one-time-code"
          maxLength={length}
          pattern={charset === "numeric" ? \`\\\\d{\${length}}\` : \`[A-Za-z0-9]{\${length}}\`}
          spellCheck={false}
          onFocus={() => setFocused(true)}
          onBlur={() => setFocused(false)}
          onSelect={keepCaretAtEnd}
          aria-description={\`\${length} \${charset === "numeric" ? "digit" : "character"} code\`}
          className="absolute inset-0 h-full w-full cursor-text rounded-lg bg-transparent font-mono text-transparent caret-transparent outline-none selection:bg-transparent disabled:cursor-not-allowed"
        />
      </div>
      {description ? <FieldDescription>{description}</FieldDescription> : null}
      <FieldError>{errorMessage}</FieldError>
    </TextField>
  )
}
`;export{e as default};