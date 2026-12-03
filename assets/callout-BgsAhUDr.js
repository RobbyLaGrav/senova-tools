var e=`// SPDX-License-Identifier: MIT
// Copyright (c) 2026 Senova Systems LLC and contributors
import * as React from "react"
import { cva, type VariantProps } from "class-variance-authority"
import { AlertTriangle, Info, Lightbulb, ShieldAlert, Star } from "@/components/ui/icons"
import { cn } from "@/lib/utils"

export const calloutVariants = cva(
  "relative flex gap-3 overflow-hidden rounded-lg border border-l-[3px] py-3.5 pl-4 pr-5 text-sm leading-relaxed [&_a]:font-medium [&_a]:underline [&_a]:underline-offset-4 [&_code]:rounded [&_code]:bg-foreground/[0.06] [&_code]:px-1 [&_code]:py-px [&_code]:font-mono [&_code]:text-[0.85em]",
  {
    variants: {
      type: {
        note: "border-info/20 border-l-info bg-info/[0.05] [&_[data-slot=callout-icon]]:text-info",
        tip: "border-success/20 border-l-success bg-success/[0.05] [&_[data-slot=callout-icon]]:text-success",
        important: "border-chart-5/20 border-l-chart-5 bg-chart-5/[0.05] [&_[data-slot=callout-icon]]:text-chart-5",
        warning: "border-warning/30 border-l-warning bg-warning/[0.08] [&_[data-slot=callout-icon]]:text-warning-foreground dark:[&_[data-slot=callout-icon]]:text-warning",
        danger: "border-destructive/20 border-l-destructive bg-destructive/[0.05] [&_[data-slot=callout-icon]]:text-destructive",
      },
    },
    defaultVariants: { type: "note" },
  },
)

const meta = {
  note: { icon: Info, title: "Note" },
  tip: { icon: Lightbulb, title: "Tip" },
  important: { icon: Star, title: "Important" },
  warning: { icon: AlertTriangle, title: "Warning" },
  danger: { icon: ShieldAlert, title: "Danger" },
}

export interface CalloutProps extends Omit<React.ComponentProps<"aside">, "title">, VariantProps<typeof calloutVariants> {
  /** Heading. Defaults to the type name ("Note", "Tip"…); pass \`false\` to hide. */
  title?: React.ReactNode | false
  /** Replace the default icon. */
  icon?: React.ReactNode
}

/** Documentation callout (note, tip, important, warning, danger) for highlighting asides in long-form content. Supports inline code and links. */
export function Callout({ type = "note", title, icon, className, children, ...props }: CalloutProps) {
  const m = meta[type ?? "note"]
  const Icon = m.icon
  return (
    <aside data-slot="callout" className={cn(calloutVariants({ type }), className)} {...props}>
      <span data-slot="callout-icon" className="mt-0.5 shrink-0 [&_svg]:size-4">{icon ?? <Icon aria-hidden />}</span>
      <div className="min-w-0 flex-1">
        {title !== false ? <p className="mb-0.5 font-semibold tracking-tight text-foreground">{title ?? m.title}</p> : null}
        <div className="text-foreground/80 [&>p+p]:mt-2">{children}</div>
      </div>
    </aside>
  )
}
`;export{e as default};