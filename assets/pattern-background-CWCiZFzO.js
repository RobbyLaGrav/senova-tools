var e=`// SPDX-License-Identifier: MIT
// Copyright (c) 2026 Senova Systems LLC and contributors
"use client"
import * as React from "react"
import { cn } from "@/lib/utils"

export type PatternVariant = "grid" | "dots" | "lines" | "cross" | "diagonal"
export type PatternFade = "radial" | "top" | "bottom" | "edges" | "none"

export interface PatternBackgroundProps extends React.ComponentProps<"div"> {
  /** Pattern shape. Default "grid". */
  variant?: PatternVariant
  /** Tile size in px. Default 24. */
  size?: number
  /** Line width or dot radius in px. Default 1. */
  strokeWidth?: number
  /** Fade the pattern out with a mask. Default "radial". */
  fade?: PatternFade
  /** Slowly pan the pattern diagonally. */
  animated?: boolean
}

const MASKS: Record<PatternFade, string | undefined> = {
  radial: "radial-gradient(ellipse at center, black 25%, transparent 78%)",
  top: "linear-gradient(to bottom, black, transparent 85%)",
  bottom: "linear-gradient(to top, black, transparent 85%)",
  edges: "radial-gradient(ellipse at center, black 55%, transparent 100%)",
  none: undefined,
}

/**
 * A decorative grid, dot, line, cross or diagonal pattern with a fade mask. Absolutely fills its nearest \`relative\`
 * parent behind content. Colour follows \`currentColor\`: set it with a text class (default \`text-foreground/15\`).
 */
export function PatternBackground({ variant = "grid", size = 24, strokeWidth = 1, fade = "radial", animated, className, style, ...props }: PatternBackgroundProps) {
  const id = React.useId().replace(/:/g, "")
  const s = size
  const half = s / 2
  const mask = MASKS[fade]
  let shape: React.ReactNode
  switch (variant) {
    case "dots":
      shape = <circle cx={half} cy={half} r={strokeWidth} fill="currentColor" />
      break
    case "lines":
      shape = <path d={\`M0 \${s - strokeWidth / 2}H\${s}\`} stroke="currentColor" strokeWidth={strokeWidth} fill="none" />
      break
    case "diagonal":
      shape = <path d={\`M0 \${s}L\${s} 0M\${-half} \${half}L\${half} \${-half}M\${half} \${s + half}L\${s + half} \${half}\`} stroke="currentColor" strokeWidth={strokeWidth} fill="none" />
      break
    case "cross": {
      const arm = Math.max(3, s / 6)
      shape = <path d={\`M\${half - arm} \${half}H\${half + arm}M\${half} \${half - arm}V\${half + arm}\`} stroke="currentColor" strokeWidth={strokeWidth} strokeLinecap="round" fill="none" />
      break
    }
    default:
      shape = <path d={\`M\${s} 0V\${s}H0\`} stroke="currentColor" strokeWidth={strokeWidth} fill="none" />
  }
  return (
    <div
      aria-hidden
      data-slot="pattern-background"
      className={cn("pointer-events-none absolute inset-0 overflow-hidden text-foreground/15", variant === "dots" && "text-foreground/30", className)}
      style={{ maskImage: mask, WebkitMaskImage: mask, ...style }}
      {...props}
    >
      <svg className="absolute inset-0 size-full">
        <defs>
          <pattern id={\`p\${id}\`} width={s} height={s} patternUnits="userSpaceOnUse" x={variant === "grid" ? -0.5 : 0} y={variant === "grid" ? -0.5 : 0}>
            {shape}
            {animated ? <animateTransform attributeName="patternTransform" type="translate" from="0 0" to={\`\${s} \${s}\`} dur="3s" repeatCount="indefinite" /> : null}
          </pattern>
        </defs>
        <rect width="100%" height="100%" fill={\`url(#p\${id})\`} />
      </svg>
    </div>
  )
}
`;export{e as default};