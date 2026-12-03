var e=`// SPDX-License-Identifier: MIT
// Copyright (c) 2026 Senova Systems LLC and contributors
import * as React from "react"
import { cn } from "@/lib/utils"

/** Page title. One per page. \`display\` switches to the editorial serif face. */
export function H1({ className, display, ...props }: React.ComponentProps<"h1"> & { display?: boolean }) {
  return (
    <h1
      data-slot="h1"
      className={cn(
        "scroll-m-20 text-balance text-4xl font-semibold leading-[1.08] tracking-tight text-foreground sm:text-5xl",
        display && "font-display font-normal tracking-[-0.01em] sm:text-6xl",
        className,
      )}
      {...props}
    />
  )
}

/** Section heading. */
export function H2({ className, ...props }: React.ComponentProps<"h2">) {
  return <h2 data-slot="h2" className={cn("scroll-m-20 text-balance text-3xl font-semibold leading-tight tracking-tight text-foreground", className)} {...props} />
}

/** Sub-section heading. */
export function H3({ className, ...props }: React.ComponentProps<"h3">) {
  return <h3 data-slot="h3" className={cn("scroll-m-20 text-2xl font-semibold leading-snug tracking-tight text-foreground", className)} {...props} />
}

/** Minor heading. */
export function H4({ className, ...props }: React.ComponentProps<"h4">) {
  return <h4 data-slot="h4" className={cn("scroll-m-20 text-lg font-semibold leading-snug tracking-tight text-foreground", className)} {...props} />
}

/** Body paragraph with a comfortable measure and spacing between siblings. */
export function P({ className, ...props }: React.ComponentProps<"p">) {
  return <p data-slot="p" className={cn("text-pretty text-[15px] leading-7 text-foreground/90 [&:not(:first-child)]:mt-5", className)} {...props} />
}

/** Intro paragraph under a title. Larger and quieter than body text. */
export function Lead({ className, ...props }: React.ComponentProps<"p">) {
  return <p data-slot="lead" className={cn("text-pretty text-xl leading-relaxed text-muted-foreground", className)} {...props} />
}

/** Emphasised, slightly larger text for callouts and key figures. */
export function Large({ className, ...props }: React.ComponentProps<"div">) {
  return <div data-slot="large" className={cn("text-lg font-semibold tracking-tight text-foreground", className)} {...props} />
}

/** Fine print: captions, labels, metadata. */
export function Small({ className, ...props }: React.ComponentProps<"small">) {
  return <small data-slot="small" className={cn("text-sm font-medium leading-none", className)} {...props} />
}

/** De-emphasised supporting text. */
export function Muted({ className, ...props }: React.ComponentProps<"p">) {
  return <p data-slot="muted" className={cn("text-sm text-muted-foreground", className)} {...props} />
}

/** Inline code span for identifiers, paths and commands inside running text. */
export function InlineCode({ className, ...props }: React.ComponentProps<"code">) {
  return (
    <code
      data-slot="inline-code"
      className={cn("relative rounded-md border border-border/70 bg-muted px-[0.35em] py-[0.12em] font-mono text-[0.86em] font-medium text-foreground", className)}
      {...props}
    />
  )
}

export interface ListProps extends React.ComponentProps<"ul"> {
  /** Render an ordered (numbered) list. */
  ordered?: boolean
}

/** Bulleted or numbered list with tidy markers and rhythm. */
export function List({ className, ordered, ...props }: ListProps) {
  const Comp = (ordered ? "ol" : "ul") as "ul"
  return (
    <Comp
      data-slot="list"
      className={cn(
        "my-5 ml-6 space-y-2 text-[15px] leading-7 text-foreground/90 marker:text-muted-foreground",
        ordered ? "list-decimal marker:font-medium marker:tabular-nums" : "list-disc",
        className,
      )}
      {...props}
    />
  )
}

/** A small uppercase label that sits above a heading. */
export function Eyebrow({ className, ...props }: React.ComponentProps<"p">) {
  return <p data-slot="eyebrow" className={cn("text-xs font-semibold uppercase tracking-[0.14em] text-primary", className)} {...props} />
}
`;export{e as default};