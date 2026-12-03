var e=`// SPDX-License-Identifier: MIT
// Copyright (c) 2026 Senova Systems LLC and contributors
"use client"
import * as React from "react"
import { CheckboxGroup as AriaCheckboxGroup, composeRenderProps, type CheckboxGroupProps as AriaCheckboxGroupProps, type ValidationResult } from "react-aria-components"
import { cn } from "@/lib/utils"
import { FieldDescription, FieldError, Label } from "@/components/ui/field"

export { Checkbox, type CheckboxProps } from "@/components/ui/checkbox"

export interface CheckboxGroupProps extends Omit<AriaCheckboxGroupProps, "children"> {
  label?: React.ReactNode
  description?: React.ReactNode
  errorMessage?: string | ((v: ValidationResult) => string)
  orientation?: "vertical" | "horizontal"
  children: React.ReactNode
}

/**
 * A labelled set of checkboxes sharing one value array. Children are Checkbox elements with a \`value\`.
 * Control with \`value\` / \`onChange\`; \`isRequired\` or \`validate\` for group-level validation.
 */
export function CheckboxGroup({ label, description, errorMessage, orientation = "vertical", className, children, ...props }: CheckboxGroupProps) {
  return (
    <AriaCheckboxGroup {...props} className={composeRenderProps(className, (c) => cn("flex flex-col gap-2.5", c))}>
      {label ? <Label className="mb-0.5">{label}</Label> : null}
      {description ? <FieldDescription className="-mt-1.5 mb-0.5">{description}</FieldDescription> : null}
      <div className={cn("flex", orientation === "vertical" ? "flex-col gap-3" : "flex-wrap gap-x-6 gap-y-3")}>{children}</div>
      <FieldError>{errorMessage}</FieldError>
    </AriaCheckboxGroup>
  )
}
`;export{e as default};