var e=`// SPDX-License-Identifier: MIT
// Copyright (c) 2026 Senova Systems LLC and contributors
import * as React from "react"
import { cva, type VariantProps } from "class-variance-authority"
import { Check, Info, LoaderCircle as Loader2, AlertTriangle as TriangleAlert, X } from "@/components/ui/icons"
import { cn } from "@/lib/utils"

const tone = {
  success: { ring: "bg-success/10 [&>span]:bg-success/15", icon: "bg-success text-success-foreground shadow-success/30", Icon: Check },
  error: { ring: "bg-destructive/10 [&>span]:bg-destructive/15", icon: "bg-destructive text-destructive-foreground shadow-destructive/30", Icon: X },
  warning: { ring: "bg-warning/15 [&>span]:bg-warning/25", icon: "bg-warning text-warning-foreground shadow-warning/30", Icon: TriangleAlert },
  info: { ring: "bg-info/10 [&>span]:bg-info/15", icon: "bg-info text-info-foreground shadow-info/30", Icon: Info },
  pending: { ring: "bg-muted [&>span]:bg-muted-foreground/10", icon: "bg-foreground text-background shadow-foreground/20", Icon: Loader2 },
}

export const resultVariants = cva("flex flex-col items-center text-center", {
  variants: {
    variant: {
      plain: "",
      card: "rounded-2xl border bg-card px-8 py-10 text-card-foreground shadow-sm",
    },
    size: { md: "gap-5", lg: "gap-6" },
  },
  defaultVariants: { variant: "plain", size: "md" },
})

export interface ResultProps extends Omit<React.ComponentProps<"div">, "title">, VariantProps<typeof resultVariants> {
  status: keyof typeof tone
  title: React.ReactNode
  description?: React.ReactNode
  /** Replace the status icon. */
  icon?: React.ReactNode
  /** Primary and secondary buttons. */
  actions?: React.ReactNode
  /** Extra details: a receipt, an error list, a DescriptionList. */
  children?: React.ReactNode
}

/** Outcome screen after a flow (payment, import, deploy): big status icon, title, description, details and next actions. */
export function Result({ status, title, description, icon, actions, children, variant, size, className, ...props }: ResultProps) {
  const t = tone[status]
  const Icon = t.Icon
  return (
    <div role={status === "error" ? "alert" : "status"} data-slot="result" className={cn(resultVariants({ variant, size }), className)} {...props}>
      <div aria-hidden className={cn("flex items-center justify-center rounded-full p-3", t.ring)}>
        <span className="flex items-center justify-center rounded-full p-2.5">
          <span className={cn("flex size-12 items-center justify-center rounded-full shadow-lg [&_svg]:size-6", t.icon)}>
            {icon ?? <Icon strokeWidth={2.5} className={status === "pending" ? "animate-spin" : undefined} />}
          </span>
        </span>
      </div>
      <div className="flex max-w-md flex-col gap-2">
        <h2 className="text-xl font-semibold tracking-tight text-balance">{title}</h2>
        {description ? <p className="text-sm text-muted-foreground text-pretty">{description}</p> : null}
      </div>
      {children ? <div className="w-full max-w-md text-left">{children}</div> : null}
      {actions ? <div className="flex flex-wrap items-center justify-center gap-2">{actions}</div> : null}
    </div>
  )
}
`;export{e as default};