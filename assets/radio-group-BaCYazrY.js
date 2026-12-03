var e=`// SPDX-License-Identifier: MIT
// Copyright (c) 2026 Senova Systems LLC and contributors
"use client"
import * as React from "react"
import { RadioButton, RadioField, RadioGroup as AriaRadioGroup, composeRenderProps, type RadioFieldProps, type RadioGroupProps as AriaRadioGroupProps, type ValidationResult } from "react-aria-components"
import { cn } from "@/lib/utils"
import { FieldDescription, FieldError, Label } from "@/components/ui/field"

/**
 * The circular radio indicator. Place inside an element with the \`group/radio\` class that carries
 * data-selected / data-focus-visible / data-invalid (a RadioButton does).
 */
export function RadioIndicator({ className }: { className?: string }) {
  return (
    <span
      aria-hidden
      className={cn(
        "relative flex size-4 shrink-0 items-center justify-center rounded-full border border-input bg-background shadow-xs",
        "transition-[border-color,box-shadow,background-color,transform] duration-150",
        "group-data-[hovered]/radio:border-foreground/35 group-data-[pressed]/radio:scale-90",
        "group-data-[selected]/radio:border-primary group-data-[selected]/radio:bg-primary",
        "group-data-[focus-visible]/radio:ring-[3px] group-data-[focus-visible]/radio:ring-ring/50",
        "group-data-[invalid]/radio:border-destructive",
        className,
      )}
    >
      <span className="size-1.5 scale-0 rounded-full bg-primary-foreground transition-transform duration-200 ease-spring group-data-[selected]/radio:scale-100" />
    </span>
  )
}

export interface RadioGroupProps extends Omit<AriaRadioGroupProps, "children"> {
  label?: React.ReactNode
  description?: React.ReactNode
  errorMessage?: string | ((v: ValidationResult) => string)
  children: React.ReactNode
}

/**
 * Pick exactly one option from a short list. Arrow keys move and select; children are Radio elements with a \`value\`.
 * \`orientation="horizontal"\` lays options in a row. Control with \`value\` / \`onChange\`.
 */
export function RadioGroup({ label, description, errorMessage, className, children, orientation = "vertical", ...props }: RadioGroupProps) {
  return (
    <AriaRadioGroup {...props} orientation={orientation} className={composeRenderProps(className, (c) => cn("flex flex-col gap-2.5", c))}>
      {label ? <Label className="mb-0.5">{label}</Label> : null}
      {description ? <FieldDescription className="-mt-1.5 mb-0.5">{description}</FieldDescription> : null}
      <div className={cn("flex", orientation === "vertical" ? "flex-col gap-3" : "flex-wrap gap-x-6 gap-y-3")}>{children}</div>
      <FieldError>{errorMessage}</FieldError>
    </AriaRadioGroup>
  )
}

export interface RadioProps extends Omit<RadioFieldProps, "children"> {
  children?: React.ReactNode
  /** Helper text under the label, linked with aria-describedby. */
  description?: React.ReactNode
}

/** One option in a RadioGroup. Requires a unique \`value\`. */
export function Radio({ children, description, className, ...props }: RadioProps) {
  return (
    <RadioField {...props} className={composeRenderProps(className, (c) => cn("flex flex-col gap-1", c))}>
      <RadioButton
        className={cn(
          "group/radio flex w-fit cursor-default items-start gap-2.5 text-sm font-medium leading-tight text-foreground outline-none",
          "data-[disabled]:cursor-not-allowed data-[disabled]:opacity-50",
        )}
      >
        <RadioIndicator className="mt-px" />
        {children}
      </RadioButton>
      {description ? <FieldDescription className="pl-6.5 leading-snug">{description}</FieldDescription> : null}
    </RadioField>
  )
}
`;export{e as default};