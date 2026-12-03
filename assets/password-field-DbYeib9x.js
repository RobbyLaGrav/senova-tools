var e=`// SPDX-License-Identifier: MIT
// Copyright (c) 2026 Senova Systems LLC and contributors
"use client"
import * as React from "react"
import { Input, Meter, TextField, ToggleButton, composeRenderProps, type TextFieldProps, type ValidationResult } from "react-aria-components"
import { Check, Eye, EyeOff, X } from "@/components/ui/icons"
import { cn } from "@/lib/utils"
import { FieldDescription, FieldError, FieldGroup, Label } from "@/components/ui/field"

export interface PasswordRule {
  label: string
  test: (value: string) => boolean
}

/** Sensible default rules: length, mixed case, a number and a symbol. */
export const defaultPasswordRules: PasswordRule[] = [
  { label: "At least 8 characters", test: (v) => v.length >= 8 },
  { label: "Upper and lower case letters", test: (v) => /[a-z]/.test(v) && /[A-Z]/.test(v) },
  { label: "At least one number", test: (v) => /\\d/.test(v) },
  { label: "At least one symbol", test: (v) => /[^A-Za-z0-9]/.test(v) },
]

const LEVELS = [
  { label: "Too weak", color: "bg-destructive", text: "text-destructive" },
  { label: "Weak", color: "bg-destructive", text: "text-destructive" },
  { label: "Fair", color: "bg-warning", text: "text-warning-foreground dark:text-warning" },
  { label: "Good", color: "bg-info", text: "text-info" },
  { label: "Strong", color: "bg-success", text: "text-success" },
]

export interface PasswordFieldProps extends Omit<TextFieldProps, "type"> {
  label?: React.ReactNode
  description?: React.ReactNode
  errorMessage?: string | ((v: ValidationResult) => string)
  placeholder?: string
  /** Show the four-segment strength meter. */
  showStrength?: boolean
  /** Show the rule checklist. */
  showRules?: boolean
  rules?: PasswordRule[]
}

/**
 * A password input with show/hide toggle, an accessible strength meter and a live rule checklist.
 * Use plain (no strength) for sign-in, \`showStrength showRules\` for sign-up and password changes.
 */
export function PasswordField({ label = "Password", description, errorMessage, placeholder, showStrength, showRules, rules = defaultPasswordRules, className, value, defaultValue, onChange, ...props }: PasswordFieldProps) {
  const [visible, setVisible] = React.useState(false)
  const [internal, setInternal] = React.useState(defaultValue ?? "")
  const current = value ?? internal
  const passed = rules.map((r) => r.test(current))
  const score = current ? Math.max(1, Math.round((passed.filter(Boolean).length / rules.length) * 4)) : 0
  const level = LEVELS[score]

  return (
    <TextField
      {...props}
      value={current}
      onChange={(v) => { if (value === undefined) setInternal(v); onChange?.(v) }}
      type={visible ? "text" : "password"}
      className={composeRenderProps(className, (c) => cn("group flex flex-col gap-1.5", c))}
    >
      {label ? <Label>{label}</Label> : null}
      <FieldGroup className="w-full">
        <Input
          placeholder={placeholder}
          autoComplete={showStrength ? "new-password" : "current-password"}
          spellCheck={false}
          className="w-full min-w-0 flex-1 bg-transparent px-3 text-sm outline-none placeholder:text-muted-foreground/70"
        />
        <ToggleButton
          isSelected={visible}
          onChange={setVisible}
          aria-label="Show password"
          className={cn(
            "mr-1 flex size-7 shrink-0 cursor-default items-center justify-center rounded-md text-muted-foreground outline-none transition-[background-color,color,transform]",
            "data-[hovered]:bg-accent data-[hovered]:text-foreground data-[pressed]:scale-90 data-[focus-visible]:ring-2 data-[focus-visible]:ring-ring",
          )}
        >
          {visible ? <EyeOff aria-hidden className="size-4" /> : <Eye aria-hidden className="size-4" />}
        </ToggleButton>
      </FieldGroup>
      {description ? <FieldDescription>{description}</FieldDescription> : null}
      <FieldError>{errorMessage}</FieldError>
      {showStrength ? (
        <Meter value={score} minValue={0} maxValue={4} aria-label="Password strength" valueLabel={level.label} className="mt-1 flex flex-col gap-1.5">
          <div className="flex gap-1" aria-hidden>
            {[1, 2, 3, 4].map((i) => (
              <span key={i} className="h-1 flex-1 overflow-hidden rounded-full bg-muted">
                <span className={cn("block h-full origin-left rounded-full transition-[transform,background-color] duration-300 ease-out-expo", level.color, i <= score ? "scale-x-100" : "scale-x-0")} />
              </span>
            ))}
          </div>
          <span className="flex justify-between text-xs">
            <span className="text-muted-foreground">Strength</span>
            <span className={cn("font-medium transition-colors", current ? level.text : "text-muted-foreground")}>{current ? level.label : "Enter a password"}</span>
          </span>
        </Meter>
      ) : null}
      {showRules ? (
        <ul className="mt-1 grid gap-1.5 text-xs" aria-label="Password requirements">
          {rules.map((r, i) => (
            <li key={r.label} className={cn("flex items-center gap-2 transition-colors duration-200", passed[i] ? "text-foreground" : "text-muted-foreground")}>
              <span className={cn("flex size-4 items-center justify-center rounded-full transition-[background-color,color] duration-200", passed[i] ? "bg-success text-success-foreground" : "bg-muted text-muted-foreground")}>
                {passed[i] ? <Check strokeWidth={3} className="size-2.5 animate-zoom-in" aria-hidden /> : <X strokeWidth={3} className="size-2.5" aria-hidden />}
              </span>
              {r.label}
              <span className="sr-only">{passed[i] ? " (met)" : " (not met)"}</span>
            </li>
          ))}
        </ul>
      ) : null}
    </TextField>
  )
}
`;export{e as default};