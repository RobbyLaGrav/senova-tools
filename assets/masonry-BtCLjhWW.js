var e=`// SPDX-License-Identifier: MIT
// Copyright (c) 2026 Senova Systems LLC and contributors
import * as React from "react"
import { cn } from "@/lib/utils"

type Cols = 1 | 2 | 3 | 4 | 5 | 6
const base: Record<Cols, string> = { 1: "columns-1", 2: "columns-2", 3: "columns-3", 4: "columns-4", 5: "columns-5", 6: "columns-6" }
const sm: Record<Cols, string> = { 1: "sm:columns-1", 2: "sm:columns-2", 3: "sm:columns-3", 4: "sm:columns-4", 5: "sm:columns-5", 6: "sm:columns-6" }
const md: Record<Cols, string> = { 1: "md:columns-1", 2: "md:columns-2", 3: "md:columns-3", 4: "md:columns-4", 5: "md:columns-5", 6: "md:columns-6" }
const lg: Record<Cols, string> = { 1: "lg:columns-1", 2: "lg:columns-2", 3: "lg:columns-3", 4: "lg:columns-4", 5: "lg:columns-5", 6: "lg:columns-6" }
const gaps = { 2: "gap-2 [&>*]:mb-2", 3: "gap-3 [&>*]:mb-3", 4: "gap-4 [&>*]:mb-4", 6: "gap-6 [&>*]:mb-6", 8: "gap-8 [&>*]:mb-8" } as const

export interface MasonryProps extends React.ComponentProps<"div"> {
  /** Column count, fixed or per breakpoint. Default { base: 1, sm: 2, lg: 3 }. */
  columns?: Cols | { base?: Cols; sm?: Cols; md?: Cols; lg?: Cols }
  /** Spacing on the 4px scale. Default 4 (16px). */
  gap?: keyof typeof gaps
}

/**
 * Pinterest-style layout using CSS columns: items of varying height flow top-to-bottom, then into the next column.
 * Pure CSS, SSR-safe, no measuring. Reading order is by column, so use it for galleries and testimonials, not ordered lists.
 */
export function Masonry({ columns = { base: 1, sm: 2, lg: 3 }, gap = 4, className, ...props }: MasonryProps) {
  const c = typeof columns === "number" ? { base: columns } : columns
  return (
    <div
      data-slot="masonry"
      className={cn(
        c.base && base[c.base],
        c.sm && sm[c.sm],
        c.md && md[c.md],
        c.lg && lg[c.lg],
        gaps[gap],
        "[&>*]:break-inside-avoid",
        className,
      )}
      {...props}
    />
  )
}
`;export{e as default};