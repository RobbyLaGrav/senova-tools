var e=`// SPDX-License-Identifier: MIT
// Copyright (c) 2026 Senova Systems LLC and contributors
"use client"
import * as React from "react"
import {
  Button as AriaButton,
  DatePicker as AriaDatePicker,
  Dialog,
  Group,
  Popover as AriaPopover,
  composeRenderProps,
  type DatePickerProps as AriaDatePickerProps,
  type DateValue,
  type PopoverProps,
  type ValidationResult,
} from "react-aria-components"
import { CalendarDays } from "@/components/ui/icons"
import { cn } from "@/lib/utils"
import { FieldDescription, FieldError, Label } from "@/components/ui/field"
import { popoverSurface } from "@/components/ui/popover"
import { DateInput } from "@/components/ui/date-field"
import { Calendar } from "@/components/ui/calendar"

/** The bordered group that holds date segments and the calendar button. Shared by the date pickers. */
export const pickerGroupStyles = cn(
  "flex h-9 w-full min-w-0 items-center gap-1 rounded-lg border border-input bg-background pl-3 pr-1 shadow-xs transition-[border-color,box-shadow]",
  "data-[hovered]:border-foreground/25 data-[focus-within]:border-ring data-[focus-within]:ring-[3px] data-[focus-within]:ring-ring/40",
  "group-data-[invalid]:border-destructive data-[disabled]:opacity-50",
)

export const pickerButtonStyles = cn(
  "ml-auto inline-flex size-7 shrink-0 cursor-default items-center justify-center rounded-md text-muted-foreground outline-none transition-colors",
  "data-[hovered]:bg-accent data-[hovered]:text-foreground data-[pressed]:bg-accent data-[focus-visible]:ring-2 data-[focus-visible]:ring-ring",
  "[&_svg]:size-4",
)

/** The popover surface used by date pickers: zoom animation plus padding. */
export function PickerPopover({ className, children, ...props }: PopoverProps & { children: React.ReactNode }) {
  return (
    <AriaPopover offset={8} placement="bottom start" {...props} className={composeRenderProps(className, (c) => cn(popoverSurface, "overflow-auto", c))}>
      <Dialog className="outline-none">{children}</Dialog>
    </AriaPopover>
  )
}

export interface DatePickerProps<T extends DateValue> extends AriaDatePickerProps<T> {
  label?: React.ReactNode
  description?: React.ReactNode
  errorMessage?: string | ((v: ValidationResult) => string)
  /** Forwarded to the calendar in the popover. */
  visibleMonths?: number
}

/**
 * A date input with segments for typing plus a calendar popover for browsing.
 * Value is a CalendarDate (or CalendarDateTime with \`granularity\`). Supports minValue, maxValue, isDateUnavailable and form validation.
 */
export function DatePicker<T extends DateValue>({ label, description, errorMessage, visibleMonths = 1, className, ...props }: DatePickerProps<T>) {
  return (
    <AriaDatePicker {...props} className={composeRenderProps(className, (c) => cn("group flex flex-col gap-1.5", c))}>
      {label ? <Label>{label}</Label> : null}
      <Group className={pickerGroupStyles}>
        <DateInput bare className="flex-1" />
        <AriaButton className={pickerButtonStyles}>
          <CalendarDays />
        </AriaButton>
      </Group>
      {description ? <FieldDescription>{description}</FieldDescription> : null}
      <FieldError>{errorMessage}</FieldError>
      <PickerPopover className="p-3">
        <Calendar visibleMonths={visibleMonths} />
      </PickerPopover>
    </AriaDatePicker>
  )
}
`;export{e as default};