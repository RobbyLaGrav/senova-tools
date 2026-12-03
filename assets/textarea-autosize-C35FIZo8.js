var e=`// SPDX-License-Identifier: MIT
// Copyright (c) 2026 Senova Systems LLC and contributors
"use client"
import * as React from "react"
import { TextArea, TextField, composeRenderProps, type TextFieldProps, type ValidationResult } from "react-aria-components"
import { cn } from "@/lib/utils"
import { FieldDescription, FieldError, Label, inputStyles } from "@/components/ui/field"

export interface TextareaAutosizeProps extends TextFieldProps {
  label?: React.ReactNode
  description?: React.ReactNode
  errorMessage?: string | ((v: ValidationResult) => string)
  placeholder?: string
  /** Rows shown when empty. */
  minRows?: number
  /** Stop growing after this many rows and scroll instead. */
  maxRows?: number
  /** Show a live character counter (uses maxLength when set). */
  showCount?: boolean
  textAreaClassName?: string
}

/**
 * A multi-line text input that grows with its content between \`minRows\` and \`maxRows\`, with an optional character counter.
 * Pass \`maxLength\` with \`showCount\` for a limit that warns as it approaches.
 */
export function TextareaAutosize({ label, description, errorMessage, placeholder, minRows = 2, maxRows = 10, showCount, maxLength, className, textAreaClassName, value, defaultValue, onChange, ...props }: TextareaAutosizeProps) {
  const ref = React.useRef<HTMLTextAreaElement>(null)
  const [internal, setInternal] = React.useState(defaultValue ?? "")
  const current = value ?? internal

  React.useLayoutEffect(() => {
    const el = ref.current
    if (!el) return
    const cs = window.getComputedStyle(el)
    const line = parseFloat(cs.lineHeight) || 20
    const pad = parseFloat(cs.paddingTop) + parseFloat(cs.paddingBottom) + parseFloat(cs.borderTopWidth) + parseFloat(cs.borderBottomWidth)
    el.style.height = "auto"
    const min = line * minRows + pad
    const max = line * maxRows + pad
    const next = Math.min(max, Math.max(min, el.scrollHeight + parseFloat(cs.borderTopWidth) + parseFloat(cs.borderBottomWidth)))
    el.style.height = \`\${next}px\`
    el.style.overflowY = el.scrollHeight + 2 > max ? "auto" : "hidden"
  }, [current, minRows, maxRows])

  const count = current.length
  const ratio = maxLength ? count / maxLength : 0

  return (
    <TextField
      {...props}
      value={current}
      maxLength={maxLength}
      onChange={(v) => { if (value === undefined) setInternal(v); onChange?.(v) }}
      className={composeRenderProps(className, (c) => cn("group flex flex-col gap-1.5", c))}
    >
      {label ? <Label>{label}</Label> : null}
      <TextArea
        ref={ref}
        placeholder={placeholder}
        rows={minRows}
        className={cn(inputStyles, "resize-none py-2 leading-5 transition-[border-color,box-shadow,height] duration-100", textAreaClassName)}
      />
      {description || showCount ? (
        <div className="flex items-start justify-between gap-4">
          {description ? <FieldDescription>{description}</FieldDescription> : <span />}
          {showCount ? (
            <span
              aria-live={ratio >= 0.9 ? "polite" : "off"}
              className={cn(
                "shrink-0 text-xs tabular-nums transition-colors",
                ratio >= 1 ? "font-medium text-destructive" : ratio >= 0.9 ? "text-warning-foreground dark:text-warning" : "text-muted-foreground",
              )}
            >
              {maxLength ? \`\${count} / \${maxLength}\` : \`\${count} characters\`}
            </span>
          ) : null}
        </div>
      ) : null}
      <FieldError>{errorMessage}</FieldError>
    </TextField>
  )
}
`;export{e as default};