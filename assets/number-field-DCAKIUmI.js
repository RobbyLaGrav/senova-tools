var e=`// SPDX-License-Identifier: MIT
// Copyright (c) 2026 Senova Systems LLC and contributors
"use client"
import * as React from "react"
import { Button as AriaButton, Input, NumberField as AriaNumberField, composeRenderProps, type NumberFieldProps as AriaNumberFieldProps, type ValidationResult } from "react-aria-components"
import { ChevronDown, ChevronUp, Minus, Plus } from "@/components/ui/icons"
import { cn } from "@/lib/utils"
import { FieldDescription, FieldError, FieldGroup, Label } from "@/components/ui/field"

const stepButton = cn(
  "flex cursor-default items-center justify-center text-muted-foreground outline-none transition-[background-color,color]",
  "data-[hovered]:bg-accent data-[hovered]:text-foreground data-[pressed]:bg-accent/70 data-[focus-visible]:bg-accent",
  "data-[disabled]:pointer-events-none data-[disabled]:opacity-40",
)

export interface NumberFieldProps extends AriaNumberFieldProps {
  label?: React.ReactNode
  description?: React.ReactNode
  errorMessage?: string | ((v: ValidationResult) => string)
  placeholder?: string
  /** "split": − input + with buttons on both sides. "stacked": up/down chevrons on the right. */
  variant?: "split" | "stacked"
  /** Static text or icon before the number (e.g. a unit label). */
  prefix?: React.ReactNode
  size?: "sm" | "md" | "lg"
}

/**
 * A numeric input with stepper buttons, locale formatting (currency, percent, units) and arrow-key / wheel stepping.
 * Use \`formatOptions\` for currency or units, \`minValue\`/\`maxValue\`/\`step\` for bounds.
 */
export function NumberField({ label, description, errorMessage, placeholder, variant = "split", prefix, size = "md", className, ...props }: NumberFieldProps) {
  const h = size === "sm" ? "h-8" : size === "lg" ? "h-11" : "h-9"
  return (
    <AriaNumberField {...props} className={composeRenderProps(className, (c) => cn("group flex flex-col gap-1.5", c))}>
      {label ? <Label>{label}</Label> : null}
      <FieldGroup className={cn(h, "w-full")}>
        {variant === "split" ? (
          <AriaButton slot="decrement" className={cn(stepButton, "h-full aspect-square border-r [&_svg]:size-3.5")}>
            <Minus aria-hidden />
          </AriaButton>
        ) : null}
        {prefix ? <span className="pl-3 text-sm text-muted-foreground [&_svg]:size-4">{prefix}</span> : null}
        <Input
          placeholder={placeholder}
          className={cn(
            "w-full min-w-0 flex-1 bg-transparent px-3 tabular-nums outline-none placeholder:text-muted-foreground/70",
            variant === "split" && "text-center",
            prefix && "pl-2",
            size === "lg" ? "text-base" : "text-sm",
          )}
        />
        {variant === "split" ? (
          <AriaButton slot="increment" className={cn(stepButton, "h-full aspect-square border-l [&_svg]:size-3.5")}>
            <Plus aria-hidden />
          </AriaButton>
        ) : (
          <div className="flex h-full flex-col border-l">
            <AriaButton slot="increment" className={cn(stepButton, "w-7 flex-1 [&_svg]:size-3")}>
              <ChevronUp aria-hidden />
            </AriaButton>
            <AriaButton slot="decrement" className={cn(stepButton, "w-7 flex-1 border-t [&_svg]:size-3")}>
              <ChevronDown aria-hidden />
            </AriaButton>
          </div>
        )}
      </FieldGroup>
      {description ? <FieldDescription>{description}</FieldDescription> : null}
      <FieldError>{errorMessage}</FieldError>
    </AriaNumberField>
  )
}
`;export{e as default};