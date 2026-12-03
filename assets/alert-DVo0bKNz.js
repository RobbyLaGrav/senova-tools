var e=`// SPDX-License-Identifier: MIT
// Copyright (c) 2026 Senova Systems LLC and contributors
"use client"
import * as React from "react"
import { Button as AriaButton } from "react-aria-components"
import { cva, type VariantProps } from "class-variance-authority"
import { AlertTriangle, CheckCircle2, Info, OctagonAlert, X, CircleDot } from "@/components/ui/icons"
import { cn } from "@/lib/utils"

export const alertVariants = cva("relative flex w-full items-start gap-3 rounded-xl border px-4 py-3.5 text-sm", {
  variants: {
    variant: {
      neutral: "bg-card text-card-foreground [&_[data-slot=alert-icon]]:text-muted-foreground",
      info: "border-info/25 bg-info/[0.07] [&_[data-slot=alert-icon]]:text-info",
      success: "border-success/25 bg-success/[0.07] [&_[data-slot=alert-icon]]:text-success",
      warning: "border-warning/40 bg-warning/[0.1] [&_[data-slot=alert-icon]]:text-warning-foreground dark:[&_[data-slot=alert-icon]]:text-warning",
      destructive: "border-destructive/25 bg-destructive/[0.06] [&_[data-slot=alert-icon]]:text-destructive [&_[data-slot=alert-title]]:text-destructive",
    },
  },
  defaultVariants: { variant: "neutral" },
})

const icons = { neutral: CircleDot, info: Info, success: CheckCircle2, warning: AlertTriangle, destructive: OctagonAlert }

export interface AlertProps extends Omit<React.ComponentProps<"div">, "title">, VariantProps<typeof alertVariants> {
  title?: React.ReactNode
  /** Replace the default icon, or pass \`null\` to hide it. */
  icon?: React.ReactNode | null
  /** Button(s) or link on the right (or under the text on narrow layouts). */
  action?: React.ReactNode
  /** Show a close button. Uncontrolled unless \`onDismiss\` hides it for you. */
  dismissible?: boolean
  onDismiss?: () => void
}

/**
 * Inline message inside page content: info, success, warning or destructive, with title, description, action and dismiss.
 * Warnings and errors use role="alert"; others role="status". For page-wide announcements use Banner.
 */
export function Alert({ variant = "neutral", title, icon, action, dismissible, onDismiss, className, children, ...props }: AlertProps) {
  const [open, setOpen] = React.useState(true)
  if (!open) return null
  const v = variant ?? "neutral"
  const Icon = icons[v]
  const urgent = v === "destructive" || v === "warning"
  return (
    <div role={urgent ? "alert" : "status"} data-slot="alert" className={cn(alertVariants({ variant: v }), className)} {...props}>
      {icon !== null ? (
        <span data-slot="alert-icon" className="mt-px shrink-0 [&_svg]:size-[18px]">
          {icon ?? <Icon aria-hidden />}
        </span>
      ) : null}
      <div className="flex min-w-0 flex-1 flex-col gap-3 sm:flex-row sm:items-start">
        <div className="flex min-w-0 flex-1 flex-col gap-1">
          {title ? <p data-slot="alert-title" className="font-semibold leading-5 tracking-tight">{title}</p> : null}
          {children ? <div className={cn("leading-5 text-pretty", title ? "text-foreground/75" : "text-foreground/90")}>{children}</div> : null}
        </div>
        {action ? <div className="flex shrink-0 items-center gap-2 sm:-my-1">{action}</div> : null}
      </div>
      {dismissible ? (
        <AriaButton
          aria-label="Dismiss"
          onPress={() => (onDismiss ? onDismiss() : setOpen(false))}
          className="-mr-1.5 -mt-1 flex size-7 shrink-0 items-center justify-center rounded-md text-foreground/50 outline-none transition-colors data-[hovered]:bg-foreground/5 data-[hovered]:text-foreground data-[focus-visible]:ring-2 data-[focus-visible]:ring-ring"
        >
          <X className="size-4" />
        </AriaButton>
      ) : null}
    </div>
  )
}
`;export{e as default};