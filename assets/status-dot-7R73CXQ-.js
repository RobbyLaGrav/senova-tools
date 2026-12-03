var e=`// SPDX-License-Identifier: MIT
// Copyright (c) 2026 Senova Systems LLC and contributors
import * as React from "react"
import { cva, type VariantProps } from "class-variance-authority"
import { cn } from "@/lib/utils"

const tones = {
  success: "bg-success",
  warning: "bg-warning",
  destructive: "bg-destructive",
  info: "bg-info",
  primary: "bg-primary",
  neutral: "bg-muted-foreground/60",
}

export const statusDotVariants = cva("relative inline-flex shrink-0 rounded-full", {
  variants: {
    tone: tones,
    size: { sm: "size-1.5", md: "size-2", lg: "size-2.5" },
  },
  defaultVariants: { tone: "success", size: "md" },
})

export type StatusDotTone = keyof typeof tones

export interface StatusDotProps extends Omit<React.ComponentProps<"span">, "children">, VariantProps<typeof statusDotVariants> {
  /** Animated halo for live / in-progress states. */
  pulse?: boolean
  /** Visible text next to the dot. Without it, pass \`aria-label\` so the status is announced. */
  label?: React.ReactNode
  /** Render the label inside a soft pill. */
  pill?: boolean
}

/** A small coloured status indicator with optional pulsing halo and label. Never rely on colour alone: give it a label. */
export function StatusDot({ tone = "success", size, pulse, label, pill, className, ...props }: StatusDotProps) {
  const t = tone ?? "success"
  const dot = (
    <span className="relative inline-flex">
      {pulse ? <span aria-hidden className={cn("absolute inset-0 animate-ping-slow rounded-full opacity-70", tones[t])} /> : null}
      <span aria-hidden className={cn(statusDotVariants({ tone: t, size }))} />
    </span>
  )
  if (!label) {
    return (
      <span role="img" data-slot="status-dot" className={cn("inline-flex items-center", className)} {...props}>
        {dot}
      </span>
    )
  }
  return (
    <span
      data-slot="status-dot"
      className={cn(
        "inline-flex items-center gap-2 text-sm",
        pill && "rounded-full border bg-background py-0.5 pl-2 pr-2.5 text-xs font-medium shadow-xs",
        className,
      )}
      {...props}
    >
      {dot}
      <span>{label}</span>
    </span>
  )
}
`;export{e as default};