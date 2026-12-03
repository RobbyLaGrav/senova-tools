var e=`// SPDX-License-Identifier: MIT
// Copyright (c) 2026 Senova Systems LLC and contributors
import * as React from "react"
import { cn } from "@/lib/utils"

export interface BorderBeamProps extends React.ComponentProps<"div"> {
  /** Length of the beam in px. Default 90. */
  size?: number
  /** Seconds per lap. Default 7. */
  duration?: number
  /** Delay in seconds (negative starts mid-lap; use to offset two beams). */
  delay?: number
  /** Border thickness in px. Default 1.5. */
  borderWidth?: number
  /** Beam head and tail colours. Default the brand gradient. */
  colorFrom?: string
  colorTo?: string
  /** Travel counter-clockwise. */
  reverse?: boolean
}

const KEYFRAMES = "@keyframes senova-border-beam{to{offset-distance:100%}}"

/**
 * A light that travels around its parent's border. Drop it inside any \`relative\` element with rounded corners
 * (it inherits the radius). Stack two with different \`delay\`/colours for a richer effect. Hidden with reduced motion.
 */
export function BorderBeam({
  size = 90, duration = 7, delay = 0, borderWidth = 1.5, colorFrom = "var(--brand-from)", colorTo = "var(--brand-to)",
  reverse, className, style, ...props
}: BorderBeamProps) {
  return (
    <div
      aria-hidden
      data-slot="border-beam"
      className={cn("pointer-events-none absolute inset-0 rounded-[inherit] border-solid border-transparent motion-reduce:hidden", className)}
      style={{
        borderWidth,
        maskImage: "linear-gradient(transparent, transparent), linear-gradient(black, black)",
        WebkitMaskImage: "linear-gradient(transparent, transparent), linear-gradient(black, black)",
        maskClip: "padding-box, border-box",
        WebkitMaskClip: "padding-box, border-box",
        maskComposite: "intersect",
        WebkitMaskComposite: "source-in",
        ...style,
      } as React.CSSProperties}
      {...props}
    >
      <style href="senova-border-beam" precedence="senova">{KEYFRAMES}</style>
      <div
        className="absolute aspect-square"
        style={{
          width: size,
          background: \`linear-gradient(to left, \${colorFrom}, \${colorTo}, transparent)\`,
          offsetPath: \`rect(0 auto auto 0 round \${size}px)\`,
          animation: \`senova-border-beam \${duration}s linear \${delay}s infinite\${reverse ? " reverse" : ""}\`,
        } as React.CSSProperties}
      />
    </div>
  )
}
`;export{e as default};