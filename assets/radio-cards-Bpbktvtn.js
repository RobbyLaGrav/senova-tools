var e=`// SPDX-License-Identifier: MIT
// Copyright (c) 2026 Senova Systems LLC and contributors
"use client"
import * as React from "react"
import { RadioButton, RadioField, RadioGroup, Text, composeRenderProps, type RadioFieldProps, type RadioGroupProps, type ValidationResult } from "react-aria-components"
import { cn } from "@/lib/utils"
import { FieldDescription, FieldError, Label } from "@/components/ui/field"
import { RadioIndicator } from "@/components/ui/radio-group"

export interface RadioCardsProps extends Omit<RadioGroupProps, "children"> {
  label?: React.ReactNode
  description?: React.ReactNode
  errorMessage?: string | ((v: ValidationResult) => string)
  /** Grid columns at the \`sm\` breakpoint and up. One column on phones. */
  columns?: 1 | 2 | 3 | 4
  children: React.ReactNode
}

// Columns follow the width the group actually gets (container queries), not the viewport, so a narrow
// card or sidebar never squeezes three columns into a few hundred pixels.
const cols = { 1: "", 2: "@sm:grid-cols-2", 3: "@lg:grid-cols-3", 4: "@md:grid-cols-2 @2xl:grid-cols-4" }

/**
 * A single-choice group rendered as cards (plan pickers, delivery options). Arrow keys move the selection.
 * Children are RadioCard elements with a \`value\`; control with \`value\` / \`onChange\`.
 */
export function RadioCards({ label, description, errorMessage, columns = 3, className, children, ...props }: RadioCardsProps) {
  return (
    <RadioGroup {...props} className={composeRenderProps(className, (c) => cn("@container flex w-full flex-col gap-2", c))}>
      {label ? <Label>{label}</Label> : null}
      {description ? <FieldDescription>{description}</FieldDescription> : null}
      <div className={cn("mt-1 grid grid-cols-1 gap-3", cols[columns])}>{children}</div>
      <FieldError>{errorMessage}</FieldError>
    </RadioGroup>
  )
}

export interface RadioCardProps extends Omit<RadioFieldProps, "children"> {
  title: React.ReactNode
  description?: React.ReactNode
  /** Prominent value such as a price: "$24". */
  price?: React.ReactNode
  /** Small text after the price, e.g. "/ month". */
  priceSuffix?: React.ReactNode
  /** A badge in the top row, e.g. "Popular". */
  badge?: React.ReactNode
  icon?: React.ReactNode
  /** Extra content such as a feature list. */
  children?: React.ReactNode
}

/** One option card in RadioCards. Pass a \`value\`; the whole card selects it. */
export function RadioCard({ title, description, price, priceSuffix, badge, icon, children, className, ...props }: RadioCardProps) {
  return (
    <RadioField {...props} className={composeRenderProps(className, (c) => cn("flex", c))}>
      <RadioButton
        className={cn(
          "group/radio relative flex w-full cursor-default flex-col gap-3 rounded-xl border bg-card p-4 text-left shadow-xs outline-none",
          "transition-[border-color,background-color,box-shadow,transform] duration-200",
          "data-[hovered]:border-foreground/20 data-[pressed]:scale-[0.985]",
          "data-[selected]:border-primary data-[selected]:bg-primary/[0.04] data-[selected]:shadow-[0_0_0_1px_var(--color-primary)]",
          "data-[focus-visible]:ring-[3px] data-[focus-visible]:ring-ring/50",
          "data-[disabled]:cursor-not-allowed data-[disabled]:opacity-50",
        )}
      >
        <div className="flex items-center gap-2.5">
          {icon ? (
            <span className="flex size-8 items-center justify-center rounded-lg border bg-background text-muted-foreground transition-colors group-data-[selected]/radio:border-primary/30 group-data-[selected]/radio:bg-primary/10 group-data-[selected]/radio:text-primary [&_svg]:size-4">{icon}</span>
          ) : null}
          <span className="text-sm font-semibold tracking-tight">{title}</span>
          {badge ? <span className="rounded-full bg-primary/10 px-2 py-0.5 text-[10.5px] font-medium text-primary">{badge}</span> : null}
          <RadioIndicator className="ml-auto" />
        </div>
        {price != null ? (
          <div className="flex items-baseline gap-1">
            <span className="text-2xl font-semibold tracking-tight tabular-nums">{price}</span>
            {priceSuffix ? <span className="text-xs text-muted-foreground">{priceSuffix}</span> : null}
          </div>
        ) : null}
        {description ? <Text slot="description" className="text-xs leading-snug text-muted-foreground">{description}</Text> : null}
        {children ? <div className="text-xs text-muted-foreground">{children}</div> : null}
      </RadioButton>
    </RadioField>
  )
}
`;export{e as default};