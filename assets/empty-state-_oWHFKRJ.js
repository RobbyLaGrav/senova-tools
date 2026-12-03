var e=`// SPDX-License-Identifier: MIT
// Copyright (c) 2026 Senova Systems LLC and contributors
import * as React from "react"
import { cva, type VariantProps } from "class-variance-authority"
import { cn } from "@/lib/utils"

export const emptyStateVariants = cva("flex flex-col items-center justify-center text-center", {
  variants: {
    variant: {
      default: "",
      dashed: "rounded-xl border border-dashed bg-muted/30",
      card: "rounded-xl border bg-card shadow-xs",
      subtle: "rounded-xl bg-muted/40",
    },
    size: {
      sm: "gap-3 px-4 py-6",
      md: "gap-4 px-6 py-10",
      lg: "gap-5 px-8 py-16",
    },
  },
  defaultVariants: { variant: "default", size: "md" },
})

export interface EmptyStateProps extends Omit<React.ComponentProps<"div">, "title">, VariantProps<typeof emptyStateVariants> {
  /** A lucide icon element or a small illustration. */
  icon?: React.ReactNode
  title: React.ReactNode
  description?: React.ReactNode
  /** Buttons or links. The first should be the primary next step. */
  actions?: React.ReactNode
}

/** Placeholder for an empty list, search with no results or a first-run screen. Always offer a next step in \`actions\`. */
export function EmptyState({ icon, title, description, actions, variant, size = "md", className, children, ...props }: EmptyStateProps) {
  return (
    <div data-slot="empty-state" className={cn(emptyStateVariants({ variant, size }), className)} {...props}>
      {icon ? (
        <div className="relative flex items-center justify-center" aria-hidden>
          {size !== "sm" ? (
            <>
              <span className="absolute size-24 rounded-full border border-dashed border-border/80" />
              <span className="absolute size-[4.5rem] rounded-full bg-muted/60" />
            </>
          ) : null}
          <span
            className={cn(
              "relative flex items-center justify-center rounded-xl border bg-card text-muted-foreground shadow-sm",
              size === "sm" ? "size-10 [&_svg]:size-5" : "size-12 [&_svg]:size-6",
            )}
          >
            {icon}
          </span>
        </div>
      ) : null}
      <div className={cn("flex max-w-sm flex-col gap-1.5", icon && size !== "sm" && "mt-4")}>
        <h3 className={cn("font-semibold tracking-tight text-foreground", size === "lg" ? "text-lg" : "text-base", size === "sm" && "text-sm")}>{title}</h3>
        {description ? <p className={cn("text-muted-foreground text-pretty", size === "sm" ? "text-xs" : "text-sm")}>{description}</p> : null}
      </div>
      {children}
      {actions ? <div className="mt-1 flex flex-wrap items-center justify-center gap-2">{actions}</div> : null}
    </div>
  )
}
`;export{e as default};