var e=`// SPDX-License-Identifier: MIT
// Copyright (c) 2026 Senova Systems LLC and contributors
import * as React from "react"
import { cn } from "@/lib/utils"

export interface AspectRatioProps extends React.ComponentProps<"div"> {
  /** Width / height, e.g. 16 / 9 (default), 4 / 3, 1. */
  ratio?: number
}

/**
 * Keeps its content at a fixed width-to-height ratio at any width. Children (img, video, iframe, mockups) fill the box.
 * Images inside should use \`object-cover\` to crop instead of stretching.
 */
export function AspectRatio({ ratio = 16 / 9, className, style, ...props }: AspectRatioProps) {
  return (
    <div
      data-slot="aspect-ratio"
      className={cn("relative w-full overflow-hidden [&>img]:size-full [&>img]:object-cover [&>video]:size-full [&>video]:object-cover [&>iframe]:size-full", className)}
      style={{ aspectRatio: String(ratio), ...style }}
      {...props}
    />
  )
}
`;export{e as default};