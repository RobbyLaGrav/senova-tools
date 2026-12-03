var e=`// SPDX-License-Identifier: MIT
// Copyright (c) 2026 Senova Systems LLC and contributors
import * as React from "react"
import { cva, type VariantProps } from "class-variance-authority"
import { cn } from "@/lib/utils"

export const gradientTextVariants = cva("inline-block bg-clip-text text-transparent [-webkit-background-clip:text] [-webkit-text-fill-color:transparent] bg-[length:200%_auto] [background-position:0%_50%]", {
  variants: {
    gradient: {
      brand: "bg-[linear-gradient(90deg,var(--brand-from),var(--brand-to),var(--brand-from))]",
      aurora: "bg-[linear-gradient(90deg,var(--chart-2),var(--chart-5),var(--chart-1),var(--chart-3),var(--chart-2))]",
      sunset: "bg-[linear-gradient(90deg,var(--warning),var(--primary),var(--brand-to),var(--warning))]",
      ocean: "bg-[linear-gradient(90deg,var(--info),var(--chart-3),var(--chart-5),var(--info))]",
      mono: "bg-[linear-gradient(90deg,var(--foreground),var(--muted-foreground),var(--foreground))]",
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
 * Inherits font size and weight from its parent; choose a \`gradient\` preset built from theme tokens.
 */
export function GradientText({ className, gradient, animate, speed, style, ...props }: GradientTextProps) {
  return (
    <span
      data-slot="gradient-text"
      className={cn(gradientTextVariants({ gradient, animate }), className)}
      style={speed ? { animationDuration: \`\${speed}s\`, ...style } : style}
      {...props}
    />
  )
}
`;export{e as default};