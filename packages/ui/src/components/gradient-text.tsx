// SPDX-License-Identifier: AGPL-3.0-or-later
// Copyright (c) 2026 Senova Systems LLC and contributors
import * as React from "react"
import { cva, type VariantProps } from "class-variance-authority"
import { cn } from "@/lib/utils"

export const gradientTextVariants = cva("inline-block bg-clip-text text-transparent [-webkit-background-clip:text] [-webkit-text-fill-color:transparent] bg-[length:200%_auto] [background-position:0%_50%]", {
  variants: {
    gradient: {
      brand: "bg-[linear-gradient(90deg,var(--color-brand-from),var(--color-brand-to),var(--color-brand-from))]",
      aurora: "bg-[linear-gradient(90deg,var(--color-chart-2),var(--color-chart-5),var(--color-chart-1),var(--color-chart-3),var(--color-chart-2))]",
      sunset: "bg-[linear-gradient(90deg,var(--color-warning),var(--color-primary),var(--color-brand-to),var(--color-warning))]",
      ocean: "bg-[linear-gradient(90deg,var(--color-info),var(--color-chart-3),var(--color-chart-5),var(--color-info))]",
      mono: "bg-[linear-gradient(90deg,var(--color-foreground),var(--color-muted-foreground),var(--color-foreground))]",
    },
    animate: {
      true: "animate-gradient",
      false: "",
    },
  },
  defaultVariants: { gradient: "brand", animate: true },
})

export interface GradientTextProps extends React.ComponentProps<"span">, VariantProps<typeof gradientTextVariants> {
  /** Seconds for one full pan of the gradient. Default 8. */
  speed?: number
}

/**
 * Text filled with a slowly panning gradient, for one or two words in a hero headline.
 * Inherits font size and weight from its parent; choose a `gradient` preset built from theme tokens.
 */
export function GradientText({ className, gradient, animate, speed, style, ...props }: GradientTextProps) {
  return (
    <span
      data-slot="gradient-text"
      className={cn(gradientTextVariants({ gradient, animate }), className)}
      style={speed ? { animationDuration: `${speed}s`, ...style } : style}
      {...props}
    />
  )
}
