var e=`// SPDX-License-Identifier: MIT
// Copyright (c) 2026 Senova Systems LLC and contributors
"use client"
import * as React from "react"
import {
  DateField as AriaDateField,
  DateInput as AriaDateInput,
  DateSegment,
  composeRenderProps,
  type DateFieldProps as AriaDateFieldProps,
  type DateInputProps as AriaDateInputProps,
  type DateValue,
  type ValidationResult,
} from "react-aria-components"
import { cn } from "@/lib/utils"
import { FieldDescription, FieldError, Label } from "@/components/ui/field"

/** Styles for one editable segment (month, day, hour...). The focused segment is filled with the primary colour. */
export const dateSegmentStyles = cn(
  "inline rounded-[5px] px-0.5 tabular-nums caret-transparent outline-none transition-colors",
  "data-[type=literal]:px-0 data-[type=literal]:text-muted-foreground/70",
  "data-[placeholder]:text-muted-foreground/70",
  "data-[focused]:bg-primary data-[focused]:text-primary-foreground data-[focused]:data-[placeholder]:text-primary-foreground",
  "data-[invalid]:text-destructive data-[invalid]:data-[focused]:bg-destructive data-[invalid]:data-[focused]:text-destructive-foreground",
  "data-[disabled]:text-muted-foreground",
)

export interface DateInputProps extends Omit<AriaDateInputProps, "children"> {
  /** Render only the segments, without the bordered field surface (used inside DatePicker groups). */
  bare?: boolean
}

/** The segmented input itself. Each part is a spin button: type digits or use the arrow keys. */
export function DateInput({ className, bare, ...props }: DateInputProps) {
  return (
    <AriaDateInput
      {...props}
      className={composeRenderProps(className, (c) =>
        cn(
          "flex items-center whitespace-nowrap text-sm",
          !bare && [
            "h-9 w-full min-w-0 rounded-lg border border-input bg-background px-3 shadow-xs transition-[border-color,box-shadow]",
            "data-[hovered]:border-foreground/25 data-[focus-within]:border-ring data-[focus-within]:ring-[3px] data-[focus-within]:ring-ring/40",
            "data-[invalid]:border-destructive data-[invalid]:data-[focus-within]:ring-destructive/25 data-[disabled]:opacity-50",
          ],
          c,
        ),
      )}
    >
      {(segment) => <DateSegment segment={segment} className={dateSegmentStyles} />}
    </AriaDateInput>
  )
}

export interface DateFieldProps<T extends DateValue> extends AriaDateFieldProps<T> {
  label?: React.ReactNode
  description?: React.ReactNode
  errorMessage?: string | ((v: ValidationResult) => string)
}

/**
 * Type a date with locale-aware segments (no popover). Good for birthdays and dates people know by heart.
 * Use \`granularity\` for date-time, \`minValue\`/\`maxValue\` and \`isRequired\` for validation.
 */
export function DateField<T extends DateValue>({ label, description, errorMessage, className, ...props }: DateFieldProps<T>) {
  return (
    <AriaDateField {...props} className={composeRenderProps(className, (c) => cn("group flex flex-col gap-1.5", c))}>
      {label ? <Label>{label}</Label> : null}
      <DateInput />
      {description ? <FieldDescription>{description}</FieldDescription> : null}
      <FieldError>{errorMessage}</FieldError>
    </AriaDateField>
  )
}
`;export{e as default};