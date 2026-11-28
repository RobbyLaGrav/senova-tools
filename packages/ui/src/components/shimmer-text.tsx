// SPDX-License-Identifier: MIT
// Copyright (c) 2026 Senova Systems LLC and contributors
import * as React from "react"
import { cn } from "@/lib/utils"

export interface ShimmerTextProps extends React.ComponentProps<"span"> {
  /** Seconds per sweep. Default 2.2. */
  duration?: number
  /** Width of the shine band as a % of the text. Default 18. */
  spread?: number
  /** Stop the shimmer (e.g. when loading finishes). */
  paused?: boolean
}

/**
 * Text with a band of light sweeping across it, the "Thinking…" or "Generating…" status pattern.
 * Inherits font size; base colour is muted and the shine uses the foreground, so it works in both themes.
 */
export function ShimmerText({ duration = 2.2, spread = 18, paused, className, style, ...props }: ShimmerTextProps) {
  const a = 50 - spread / 2
  const b = 50 + spread / 2
  return (
    <span
      data-slot="shimmer-text"
      className={cn("inline-block bg-clip-text text-transparent [-webkit-background-clip:text] [background-size:250%_100%] animate-shimmer motion-reduce:animate-none motion-reduce:text-muted-foreground", paused && "animate-none", className)}
      style={{
        backgroundImage: `linear-gradient(105deg, var(--color-muted-foreground) ${a}%, var(--color-foreground) 50%, var(--color-muted-foreground) ${b}%)`,
        animationDuration: `${duration}s`,
        ...style,
      }}
      {...props}
    />
  )
}
