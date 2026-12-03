var e=`// SPDX-License-Identifier: MIT
// Copyright (c) 2026 Senova Systems LLC and contributors
"use client"
import * as React from "react"
import { CheckboxButton, CheckboxField, composeRenderProps, type CheckboxFieldProps } from "react-aria-components"
import { Check, Minus } from "@/components/ui/icons"
import { cn } from "@/lib/utils"
import { FieldDescription, FieldError } from "@/components/ui/field"

/**
 * The square check indicator. Place inside any element with the \`group/checkbox\` class that carries
 * data-selected / data-indeterminate / data-focus-visible / data-invalid (a CheckboxButton does).
 */
export function CheckboxIndicator({ className, size = "md" }: { className?: string; size?: "sm" | "md" | "lg" }) {
  return (
    <span
      aria-hidden
      className={cn(
        "relative flex shrink-0 items-center justify-center rounded-[5px] border border-input bg-background text-primary-foreground shadow-xs",
        "transition-[background-color,border-color,box-shadow,transform] duration-150",
        "group-data-[hovered]/checkbox:border-foreground/35 group-data-[pressed]/checkbox:scale-90",
        "group-data-[selected]/checkbox:border-primary group-data-[selected]/checkbox:bg-primary group-data-[indeterminate]/checkbox:border-primary group-data-[indeterminate]/checkbox:bg-primary",
        "group-data-[focus-visible]/checkbox:ring-[3px] group-data-[focus-visible]/checkbox:ring-ring/50",
        "group-data-[invalid]/checkbox:border-destructive group-data-[invalid]/checkbox:group-data-[selected]/checkbox:bg-destructive",
        "group-data-[disabled]/checkbox:opacity-50",
        size === "sm" ? "size-3.5 [&_svg]:size-2.5" : size === "lg" ? "size-5 rounded-md [&_svg]:size-3.5" : "size-4 [&_svg]:size-3",
        className,
      )}
    >
      <Check strokeWidth={3.5} className="absolute scale-50 opacity-0 transition-all duration-200 ease-spring group-data-[selected]/checkbox:scale-100 group-data-[selected]/checkbox:opacity-100 group-data-[indeterminate]/checkbox:!scale-50 group-data-[indeterminate]/checkbox:!opacity-0" />
      <Minus strokeWidth={3.5} className="absolute scale-50 opacity-0 transition-all duration-200 ease-spring group-data-[indeterminate]/checkbox:scale-100 group-data-[indeterminate]/checkbox:opacity-100" />
    </span>
  )
}

export interface CheckboxProps extends Omit<CheckboxFieldProps, "children"> {
  /** The label. */
  children?: React.ReactNode
  /** Helper text under the label, linked with aria-describedby. */
  description?: React.ReactNode
  /** Shown when invalid (outside a CheckboxGroup). */
  errorMessage?: React.ReactNode
  size?: "sm" | "md" | "lg"
}

/**
 * A checkbox with label, optional description and indeterminate state. Inside a CheckboxGroup pass a \`value\`.
 * Use \`isIndeterminate\` for "some selected" parent rows.
 */
export function Checkbox({ children, description, errorMessage, size = "md", className, ...props }: CheckboxProps) {
  return (
    <CheckboxField {...props} className={composeRenderProps(className, (c) => cn("group/field flex flex-col gap-1", c))}>
      <CheckboxButton
        className={cn(
          "group/checkbox flex w-fit cursor-default items-start gap-2.5 text-sm font-medium leading-tight text-foreground outline-none",
          "data-[disabled]:cursor-not-allowed data-[disabled]:text-muted-foreground",
          size === "sm" && "gap-2 text-xs",
          size === "lg" && "gap-3 text-base",
        )}
      >
        <CheckboxIndicator size={size} className={size === "lg" ? "mt-0.5" : size === "sm" ? "mt-px" : "mt-px"} />
        {children}
      </CheckboxButton>
      {description ? (
        <FieldDescription className={cn("leading-snug", size === "sm" ? "pl-5.5" : size === "lg" ? "pl-8" : "pl-6.5")}>{description}</FieldDescription>
      ) : null}
      {errorMessage ? <FieldError className="pl-6.5">{errorMessage}</FieldError> : null}
    </CheckboxField>
  )
}
`;export{e as default};