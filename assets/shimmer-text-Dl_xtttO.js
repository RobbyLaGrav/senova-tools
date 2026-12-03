var e=`// SPDX-License-Identifier: MIT
// Copyright (c) 2026 Senova Systems LLC and contributors
import * as React from "react"
import { cn } from "@/lib/utils"

const KEYFRAMES = "@keyframes senova-shimmer-text{from{background-position:100% 0}to{background-position:0% 0}}"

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
export function ShimmerText({ duration = 2.2, spread = 18, paused, className, style, children, ...props }: ShimmerTextProps) {
  const a = 50 - spread / 2
  const b = 50 + spread / 2
  return (
    <span
      data-slot="shimmer-text"
      className={cn("inline-block bg-clip-text bg-no-repeat text-transparent [-webkit-background-clip:text] [background-size:250%_100%] motion-reduce:[animation:none!important] motion-reduce:text-muted-foreground", className)}
      style={{
        backgroundImage: \`linear-gradient(100deg, var(--muted-foreground) \${a}%, var(--foreground) 50%, var(--muted-foreground) \${b}%)\`,
        backgroundPosition: "100% 0",
        animation: paused ? "none" : \`senova-shimmer-text \${duration}s cubic-bezier(0.4, 0, 0.6, 1) infinite\`,
        ...style,
      }}
      {...props}
    >
      <style href="senova-shimmer-text" precedence="senova">{KEYFRAMES}</style>
      {children}
    </span>
  )
}
`;export{e as default};