var e=`// SPDX-License-Identifier: MIT
// Copyright (c) 2026 Senova Systems LLC and contributors
"use client"
import * as React from "react"
import { cva, type VariantProps } from "class-variance-authority"
import { cn } from "@/lib/utils"

export const fieldsetVariants = cva("group/fieldset m-0 min-w-0 disabled:opacity-60", {
  variants: {
    variant: {
      plain: "border-0 p-0",
      card: "rounded-xl border bg-card p-5 shadow-xs",
      inset: "rounded-xl bg-muted/50 p-5",
    },
  },
  defaultVariants: { variant: "plain" },
})

export interface FieldsetProps extends Omit<React.ComponentProps<"fieldset">, "title">, VariantProps<typeof fieldsetVariants> {
  /** The group's name, rendered as a real <legend> so screen readers announce it with every control inside. */
  legend: React.ReactNode
  /** Helper text under the legend, linked via aria-describedby. */
  description?: React.ReactNode
  /** Optional element at the right of the legend row (a badge, a link). */
  action?: React.ReactNode
}

/**
 * Groups related controls under a legend and description using a native fieldset.
 * \`disabled\` disables every native control inside. Variants: plain, card, inset.
 */
export function Fieldset({ legend, description, action, variant, className, children, ...props }: FieldsetProps) {
  const descId = React.useId()
  return (
    <fieldset aria-describedby={description ? descId : undefined} {...props} className={cn(fieldsetVariants({ variant }), className)}>
      <legend className="float-left mb-4 w-full p-0">
        <span className="flex items-start justify-between gap-4">
          <span className="text-sm font-semibold tracking-tight text-foreground">{legend}</span>
          {action ? <span className="shrink-0 text-sm font-normal">{action}</span> : null}
        </span>
        {description ? <span id={descId} className="mt-1 block text-sm font-normal text-muted-foreground">{description}</span> : null}
      </legend>
      <div className="clear-left flex flex-col gap-3">{children}</div>
    </fieldset>
  )
}
`;export{e as default};