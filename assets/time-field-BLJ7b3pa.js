var e=`// SPDX-License-Identifier: MIT
// Copyright (c) 2026 Senova Systems LLC and contributors
"use client"
import * as React from "react"
import { TimeField as AriaTimeField, composeRenderProps, type TimeFieldProps as AriaTimeFieldProps, type TimeValue, type ValidationResult } from "react-aria-components"
import { Clock } from "@/components/ui/icons"
import { cn } from "@/lib/utils"
import { FieldDescription, FieldError, Label } from "@/components/ui/field"
import { DateInput } from "@/components/ui/date-field"

export interface TimeFieldProps<T extends TimeValue> extends AriaTimeFieldProps<T> {
  label?: React.ReactNode
  description?: React.ReactNode
  errorMessage?: string | ((v: ValidationResult) => string)
  /** Show a clock icon inside the field. */
  showIcon?: boolean
}

/**
 * Type a time with hour, minute (and optional second / AM-PM) segments, following the user's locale.
 * Values are \`Time\` objects from @internationalized/date. Use \`granularity\`, \`hourCycle\` and \`minValue\`/\`maxValue\`.
 */
export function TimeField<T extends TimeValue>({ label, description, errorMessage, showIcon = true, className, ...props }: TimeFieldProps<T>) {
  return (
    <AriaTimeField {...props} className={composeRenderProps(className, (c) => cn("group flex flex-col gap-1.5", c))}>
      {label ? <Label>{label}</Label> : null}
      <div className="relative">
        {showIcon ? <Clock aria-hidden className="pointer-events-none absolute left-3 top-1/2 size-4 -translate-y-1/2 text-muted-foreground" /> : null}
        <DateInput className={showIcon ? "pl-9" : undefined} />
      </div>
      {description ? <FieldDescription>{description}</FieldDescription> : null}
      <FieldError>{errorMessage}</FieldError>
    </AriaTimeField>
  )
}
`;export{e as default};