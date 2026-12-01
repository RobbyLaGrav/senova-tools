// SPDX-License-Identifier: MIT
// Copyright (c) 2026 Senova Systems LLC and contributors
import * as React from "react"
import { cva, type VariantProps } from "class-variance-authority"
import { cn } from "@/lib/utils"

export interface BentoGridProps extends React.ComponentProps<"div"> {
  /** Columns once the grid is 42rem wide. Below 32rem it is one column, between them two. Default 3. */
  columns?: 3 | 4 | 6
  /** Base row height, e.g. "11rem". Rows grow with content. Default "12rem". */
  rowHeight?: string
}

const colClass = { 3: "@2xl/bento:grid-cols-3", 4: "@2xl/bento:grid-cols-4", 6: "@2xl/bento:grid-cols-6" }

/**
 * A grid of feature tiles of different sizes. Children are BentoCard with `colSpan`/`rowSpan`.
 * Columns follow the grid's own width, not the screen's, so it also holds together in a narrow panel or card:
 * one column below 32rem, two from 32rem, `columns` from 42rem. Spans clamp automatically.
 * `className` and the rest of the props go on the root, a full-width `@container/bento` wrapper around the grid.
 */
export function BentoGrid({ columns = 3, rowHeight = "12rem", className, style, children, ...props }: BentoGridProps) {
  return (
    <div
      data-slot="bento-grid"
      className={cn("@container/bento w-full", className)}
      style={{ "--bento-row": rowHeight, ...style } as React.CSSProperties}
      {...props}
    >
      <div className={cn("grid grid-flow-dense auto-rows-[minmax(var(--bento-row),auto)] grid-cols-1 gap-4 @lg/bento:grid-cols-2", colClass[columns])}>{children}</div>
    </div>
  )
}

export const bentoCardVariants = cva(
  "group relative isolate flex flex-col overflow-hidden rounded-2xl border bg-card text-card-foreground shadow-xs transition-[box-shadow,border-color,translate] duration-300",
  {
    variants: {
      colSpan: { 1: "", 2: "@lg/bento:col-span-2", 3: "@lg/bento:col-span-2 @2xl/bento:col-span-3", 4: "@lg/bento:col-span-2 @2xl/bento:col-span-4", 6: "@lg/bento:col-span-2 @2xl/bento:col-span-6" },
      rowSpan: { 1: "", 2: "@lg/bento:row-span-2", 3: "@lg/bento:row-span-3" },
      tone: {
        default: "",
        muted: "bg-muted/40",
        primary: "border-primary/20 bg-primary/5",
        inverted: "border-transparent bg-foreground text-background",
        gradient: "border-transparent bg-gradient-to-br from-brand-from to-brand-to text-white",
      },
    },
    defaultVariants: { colSpan: 1, rowSpan: 1, tone: "default" },
  },
)

export interface BentoCardProps extends Omit<React.ComponentProps<"div">, "title">, VariantProps<typeof bentoCardVariants> {
  title?: React.ReactNode
  description?: React.ReactNode
  /** Small icon tile shown above the title. */
  icon?: React.ReactNode
  /** Illustration area (CSS mockup, chart, gradient). Fills the space above the text. */
  visual?: React.ReactNode
  /** Makes the whole card a link with a hover lift. */
  href?: string
}

/** One tile of a BentoGrid: optional visual on top, icon, title and description at the bottom. */
export function BentoCard({ title, description, icon, visual, href, colSpan, rowSpan, tone, className, children, ...props }: BentoCardProps) {
  const onDark = tone === "inverted" || tone === "gradient"
  return (
    <div data-slot="bento-card" className={cn(bentoCardVariants({ colSpan, rowSpan, tone }), href && "[@media(hover:hover)]:has-[a:hover]:-translate-y-0.5 [@media(hover:hover)]:has-[a:hover]:shadow-lg", className)} {...props}>
      {visual ? <div className="relative min-h-24 flex-1 overflow-hidden">{visual}</div> : null}
      {children}
      {title || description || icon ? (
        <div className={cn("relative flex flex-col gap-1.5 p-5", !visual && !children && "mt-auto")}>
          {icon ? (
            <div className={cn("mb-2 flex size-9 items-center justify-center rounded-lg [&_svg]:size-[18px]", onDark ? "bg-white/15 text-current" : "bg-primary/10 text-primary")}>{icon}</div>
          ) : null}
          {title ? (
            <h3 className="text-base font-semibold tracking-tight">
              {href ? (
                <a href={href} className="outline-none after:absolute after:inset-0 after:rounded-2xl focus-visible:after:ring-[3px] focus-visible:after:ring-ring">{title}</a>
              ) : (
                title
              )}
            </h3>
          ) : null}
          {description ? <p className={cn("text-sm", onDark ? "opacity-80" : "text-muted-foreground")}>{description}</p> : null}
        </div>
      ) : null}
    </div>
  )
}
