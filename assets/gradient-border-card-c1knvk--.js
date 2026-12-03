var e=`// SPDX-License-Identifier: MIT
// Copyright (c) 2026 Senova Systems LLC and contributors
import * as React from "react"
import { cn } from "@/lib/utils"

export interface GradientBorderCardProps extends React.ComponentProps<"div"> {
  /** Gradient stops for the border, looped around the card. Default the brand gradient. */
  colors?: string[]
  /** Seconds per full turn of the border; 0 stops it. Default 8. */
  duration?: number
  /** Border thickness in px. Default 2. */
  borderWidth?: number
  /** Soft outer halo and inner glow when hovered or focused within. Default true. */
  glow?: boolean
  /** Show the border only on hover (it stays a quiet hairline otherwise). Default false. */
  hoverOnly?: boolean
}

const STYLES =
  "@property --senova-gb-angle{syntax:'<angle>';inherits:false;initial-value:0deg}" +
  "@keyframes senova-gb-spin{to{--senova-gb-angle:360deg}}"

const BORDER_MASK = "linear-gradient(black, black) content-box exclude, linear-gradient(black, black)"
const DEFAULT_COLORS = ["var(--brand-from)", "var(--brand-to)", "var(--chart-5)", "var(--brand-from)"]

/**
 * A card whose border is a slowly rotating conic brand gradient, with a soft halo and inner glow on hover. Pure CSS
 * (registered custom property), so it costs nothing in JS. Use for the one highlighted plan or feature in a row.
 * Reduced motion keeps a still gradient.
 */
export function GradientBorderCard({
  colors = DEFAULT_COLORS, duration = 8, borderWidth = 2, glow = true, hoverOnly = false, className, style, children, ...props
}: GradientBorderCardProps) {
  const loop = colors[0] === colors[colors.length - 1] ? colors : [...colors, colors[0]]
  const conic = \`conic-gradient(from var(--senova-gb-angle), \${loop.join(", ")})\`
  const spin = duration > 0 ? \`senova-gb-spin \${duration}s linear infinite\` : undefined
  return (
    <div
      data-slot="gradient-border-card"
      className={cn("group/gb relative isolate rounded-2xl bg-card text-card-foreground", hoverOnly && "border", className)}
      style={style}
      {...props}
    >
      <style href="senova-gradient-border" precedence="senova">{STYLES}</style>
      {glow ? (
        <div
          aria-hidden
          className="pointer-events-none absolute -inset-px -z-10 rounded-[inherit] opacity-0 blur-xl transition-opacity duration-700 group-hover/gb:opacity-45 group-focus-within/gb:opacity-45"
          style={{ background: conic, animation: spin }}
        />
      ) : null}
      <div aria-hidden className="pointer-events-none absolute inset-0 -z-10 rounded-[inherit] bg-card" />
      <div
        aria-hidden
        className={cn(
          "pointer-events-none absolute inset-0 rounded-[inherit] transition-opacity duration-500 motion-reduce:[animation:none]",
          hoverOnly && "opacity-0 group-hover/gb:opacity-100 group-focus-within/gb:opacity-100",
        )}
        style={{ padding: borderWidth, background: conic, animation: spin, mask: BORDER_MASK, WebkitMask: BORDER_MASK, WebkitMaskComposite: "xor" } as React.CSSProperties}
      />
      {glow ? (
        <div
          aria-hidden
          className="pointer-events-none absolute inset-0 rounded-[inherit] opacity-0 transition-opacity duration-500 group-hover/gb:opacity-100"
          style={{ background: "radial-gradient(120% 60% at 50% 0%, color-mix(in oklch, var(--brand-to) 12%, transparent), transparent 70%)" }}
        />
      ) : null}
      <div className="relative">{children}</div>
    </div>
  )
}
`;export{e as default};