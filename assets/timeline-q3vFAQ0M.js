var e=`// SPDX-License-Identifier: MIT
// Copyright (c) 2026 Senova Systems LLC and contributors
import * as React from "react"
import { cva, type VariantProps } from "class-variance-authority"
import { cn } from "@/lib/utils"

export const timelineMarkerVariants = cva("relative z-[1] flex shrink-0 items-center justify-center rounded-full ring-4 ring-background", {
  variants: {
    tone: {
      neutral: "bg-muted text-muted-foreground",
      primary: "bg-primary text-primary-foreground",
      success: "bg-success text-success-foreground",
      warning: "bg-warning text-warning-foreground",
      destructive: "bg-destructive text-destructive-foreground",
      info: "bg-info text-info-foreground",
      outline: "border bg-card text-muted-foreground",
    },
  },
  defaultVariants: { tone: "neutral" },
})

/** Vertical timeline (\`<ol>\`). Children are TimelineItem; the connector line is drawn for you and stops at the last item. */
export function Timeline({ className, ...props }: React.ComponentProps<"ol">) {
  return <ol data-slot="timeline" className={cn("relative flex flex-col", className)} {...props} />
}

export interface TimelineItemProps extends Omit<React.ComponentProps<"li">, "title">, VariantProps<typeof timelineMarkerVariants> {
  /** Icon in the marker. Without it a small dot is drawn. */
  icon?: React.ReactNode
  title: React.ReactNode
  /** Timestamp text, shown on the right of the title. */
  time?: React.ReactNode
  /** Machine-readable time for the \`<time>\` element. */
  dateTime?: string
  /** Rich content under the title: text, a quote card, attachments. */
  children?: React.ReactNode
  /** Draw the connector below as dashed (pending / future steps). */
  pending?: boolean
}

/** One event: marker (icon or dot), title, timestamp and optional rich content. */
export function TimelineItem({ icon, title, time, dateTime, tone, pending, className, children, ...props }: TimelineItemProps) {
  return (
    <li data-slot="timeline-item" className={cn("group/tl relative flex gap-4 pb-7 last:pb-0", className)} {...props}>
      <span
        aria-hidden
        className={cn(
          "absolute left-[15px] top-8 -bottom-0 w-px group-last/tl:hidden",
          pending ? "border-l border-dashed border-border bg-transparent" : "bg-border",
        )}
      />
      <div className="flex w-8 shrink-0 justify-center">
        {icon ? (
          <span className={cn(timelineMarkerVariants({ tone }), "size-8 [&_svg]:size-4")}>{icon}</span>
        ) : (
          <span className="flex size-8 items-center justify-center">
            <span className={cn(timelineMarkerVariants({ tone: tone ?? "primary" }), "size-2.5 ring-[5px]")} />
          </span>
        )}
      </div>
      <div className="min-w-0 flex-1 pt-1.5">
        <div className="flex flex-wrap items-baseline justify-between gap-x-3 gap-y-0.5">
          <div className="text-sm font-medium leading-5 text-foreground">{title}</div>
          {time ? (
            <time dateTime={dateTime} className="shrink-0 text-xs tabular-nums text-muted-foreground">
              {time}
            </time>
          ) : null}
        </div>
        {children ? <div className="mt-1.5 text-sm text-muted-foreground">{children}</div> : null}
      </div>
    </li>
  )
}
`;export{e as default};