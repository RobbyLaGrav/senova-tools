var e=`// SPDX-License-Identifier: MIT
// Copyright (c) 2026 Senova Systems LLC and contributors
"use client"
import * as React from "react"
import { CheckboxButton, CheckboxField, CheckboxGroup, Text, composeRenderProps, type CheckboxFieldProps, type CheckboxGroupProps, type ValidationResult } from "react-aria-components"
import { cn } from "@/lib/utils"
import { FieldDescription, FieldError, Label } from "@/components/ui/field"
import { CheckboxIndicator } from "@/components/ui/checkbox"

export interface CheckboxCardsProps extends Omit<CheckboxGroupProps, "children"> {
  label?: React.ReactNode
  description?: React.ReactNode
  errorMessage?: string | ((v: ValidationResult) => string)
  /** Grid columns at the \`sm\` breakpoint and up. One column on phones. */
  columns?: 1 | 2 | 3 | 4
  children: React.ReactNode
}

// Columns follow the width the group actually gets (container queries), not the viewport, so a narrow
// card or sidebar never squeezes three columns into a few hundred pixels.
const cols = { 1: "", 2: "@sm:grid-cols-2", 3: "@2xs:grid-cols-2 @lg:grid-cols-3", 4: "@md:grid-cols-2 @2xl:grid-cols-4" }

/**
 * A grid of selectable cards backed by a checkbox group (multi-select with icons and descriptions).
 * Children are CheckboxCard elements with a \`value\`; control with \`value\` / \`onChange\`.
 */
export function CheckboxCards({ label, description, errorMessage, columns = 3, className, children, ...props }: CheckboxCardsProps) {
  return (
    <CheckboxGroup {...props} className={composeRenderProps(className, (c) => cn("@container flex w-full flex-col gap-2", c))}>
      {label ? <Label>{label}</Label> : null}
      {description ? <FieldDescription>{description}</FieldDescription> : null}
      <div className={cn("mt-1 grid grid-cols-1 gap-3", cols[columns])}>{children}</div>
      <FieldError>{errorMessage}</FieldError>
    </CheckboxGroup>
  )
}

export interface CheckboxCardProps extends Omit<CheckboxFieldProps, "children"> {
  /** Card title (the accessible label). */
  title: React.ReactNode
  description?: React.ReactNode
  /** Leading icon or illustration. */
  icon?: React.ReactNode
  /** Extra content at the bottom, e.g. a price or badge. */
  footer?: React.ReactNode
}

/** One selectable card in CheckboxCards. Pass \`value\`; the whole card toggles the checkbox. */
export function CheckboxCard({ title, description, icon, footer, className, ...props }: CheckboxCardProps) {
  return (
    <CheckboxField {...props} className={composeRenderProps(className, (c) => cn("flex", c))}>
      <CheckboxButton
        className={cn(
          "group/checkbox relative flex w-full cursor-default flex-col gap-3 rounded-xl border bg-card p-4 text-left shadow-xs outline-none",
          "transition-[border-color,background-color,box-shadow,transform] duration-200",
          "data-[hovered]:border-foreground/20 data-[pressed]:scale-[0.985]",
          "data-[selected]:border-primary data-[selected]:bg-primary/[0.04] data-[selected]:shadow-[0_0_0_1px_var(--color-primary)]",
          "data-[focus-visible]:ring-[3px] data-[focus-visible]:ring-ring/50",
          "data-[disabled]:cursor-not-allowed data-[disabled]:opacity-50",
        )}
      >
        <div className="flex items-start justify-between gap-3">
          {icon ? (
            <span className="flex size-9 items-center justify-center rounded-lg border bg-background text-muted-foreground transition-colors group-data-[selected]/checkbox:border-primary/30 group-data-[selected]/checkbox:bg-primary/10 group-data-[selected]/checkbox:text-primary [&_svg]:size-[18px]">
              {icon}
            </span>
          ) : <span />}
          <CheckboxIndicator className="rounded-full" />
        </div>
        <div className="flex flex-col gap-1">
          <span className="text-sm font-medium leading-tight">{title}</span>
          {description ? <Text slot="description" className="text-xs leading-snug text-muted-foreground">{description}</Text> : null}
        </div>
        {footer ? <div className="mt-auto text-sm">{footer}</div> : null}
      </CheckboxButton>
    </CheckboxField>
  )
}
`;export{e as default};