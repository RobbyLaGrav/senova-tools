var e=`// SPDX-License-Identifier: MIT
// Copyright (c) 2026 Senova Systems LLC and contributors
import * as React from "react"
import { cn } from "@/lib/utils"

export interface AutoGridProps extends React.ComponentProps<"div"> {
  /** Minimum item width before wrapping to a new row. Number = px. Default 240. */
  minItemWidth?: number | string
  /** Gap between items, number = px. Default 16. */
  gap?: number | string
  /** "fill" keeps empty tracks so items stay the same width; "fit" stretches items to fill the row. Default "fill". */
  mode?: "fill" | "fit"
  /** Optional cap on columns, e.g. 4. */
  maxColumns?: number
}

const px = (v: number | string) => (typeof v === "number" ? \`\${v}px\` : v)

/**
 * A responsive grid with no breakpoints: as many columns as fit at \`minItemWidth\`, never overflowing on small screens.
 * Ideal for card collections, stat tiles and galleries.
 */
export function AutoGrid({ minItemWidth = 240, gap = 16, mode = "fill", maxColumns, className, style, ...props }: AutoGridProps) {
  const min = px(minItemWidth)
  const g = px(gap)
  // With maxColumns, each track is at least (100% - gaps) / maxColumns so no more than that fit.
  const track = maxColumns ? \`max(\${min}, calc((100% - \${maxColumns - 1} * \${g}) / \${maxColumns}))\` : min
  return (
    <div
      data-slot="auto-grid"
      className={cn("grid", className)}
      style={{ gridTemplateColumns: \`repeat(auto-\${mode}, minmax(min(\${track}, 100%), 1fr))\`, gap: g, ...style }}
      {...props}
    />
  )
}
`;export{e as default};