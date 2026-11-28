// SPDX-License-Identifier: AGPL-3.0-or-later
// Copyright (c) 2026 Senova Systems LLC and contributors
"use client"
import * as React from "react"
import { cva, type VariantProps } from "class-variance-authority"
import { useInView } from "@/hooks/use-in-view"
import { cn } from "@/lib/utils"

export const highlightVariants = cva(
  "rounded-[0.2em] bg-no-repeat px-[0.12em] text-inherit transition-[background-size] ease-out-expo",
  {
    variants: {
      color: {
        primary: "[--hl:color-mix(in_oklch,var(--color-primary)_24%,transparent)]",
        yellow: "[--hl:color-mix(in_oklch,var(--color-warning)_42%,transparent)]",
        green: "[--hl:color-mix(in_oklch,var(--color-success)_26%,transparent)]",
        blue: "[--hl:color-mix(in_oklch,var(--color-info)_24%,transparent)]",
        pink: "[--hl:color-mix(in_oklch,var(--color-brand-to)_24%,transparent)]",
      },
      variant: {
        marker: "bg-[linear-gradient(102deg,transparent_0.15em,var(--hl)_0.3em,var(--hl)_calc(100%-0.4em),transparent_100%)] [background-position:0_80%] [background-size:var(--hl-w)_76%]",
        underline: "bg-[linear-gradient(var(--hl),var(--hl))] [background-position:0_100%] [background-size:var(--hl-w)_0.42em]",
      },
    },
    defaultVariants: { color: "yellow", variant: "marker" },
  },
)

export interface HighlightProps extends Omit<React.ComponentProps<"mark">, "color">, VariantProps<typeof highlightVariants> {
  /** Draw the highlight when scrolled into view (true) or show it immediately (false). Default true. */
  animate?: boolean
  /** Delay before drawing, in ms. Use to stagger several highlights. */
  delay?: number
  /** Draw duration in ms. Default 1100. */
  duration?: number
}

/**
 * Marker-pen highlighted text that draws itself left to right (across line breaks) when it scrolls into view.
 * Use sparingly, one or two phrases per paragraph. `variant="underline"` for a thick underline.
 */
export function Highlight({ className, color, variant, animate = true, delay = 0, duration = 1100, style, ...props }: HighlightProps) {
  const [ref, inView] = useInView<HTMLElement>({ once: true, amount: 0.6 })
  const drawn = !animate || inView
  return (
    <mark
      ref={ref}
      data-slot="highlight"
      data-drawn={drawn || undefined}
      className={cn(highlightVariants({ color, variant }), className)}
      style={{ "--hl-w": drawn ? "100%" : "0%", transitionDuration: `${duration}ms`, transitionDelay: `${delay}ms`, ...style } as React.CSSProperties}
      {...props}
    />
  )
}
