// SPDX-License-Identifier: MIT
// Copyright (c) 2026 Senova Systems LLC and contributors
import * as React from "react"
import { cn } from "@/lib/utils"

export interface AuroraProps extends React.ComponentProps<"div"> {
  /** Colour set. "brand" uses the theme brand gradient; "aurora" the chart palette. Default "aurora". */
  palette?: "aurora" | "brand" | "mono"
  /** Overall strength, 0-1. Default 0.8. */
  intensity?: number
  /** Seconds per drift cycle; higher is calmer. Default 22. */
  speed?: number
  /** Fade the aurora out toward the bottom. Default true. */
  fade?: boolean
  /** Class for the content wrapper. */
  contentClassName?: string
}

const PALETTES = {
  aurora: ["var(--color-chart-2)", "var(--color-chart-5)", "var(--color-chart-3)", "var(--color-chart-1)"],
  brand: ["var(--color-brand-from)", "var(--color-brand-to)", "var(--color-primary)", "var(--color-brand-from)"],
  mono: ["var(--color-muted-foreground)", "var(--color-foreground)", "var(--color-muted-foreground)", "var(--color-border)"],
}

const KEYFRAMES = `
@keyframes senova-aurora-a{0%,100%{transform:translate3d(-10%,-6%,0) rotate(0deg) scale(1)}50%{transform:translate3d(14%,8%,0) rotate(30deg) scale(1.18)}}
@keyframes senova-aurora-b{0%,100%{transform:translate3d(12%,4%,0) rotate(0deg) scale(1.1)}50%{transform:translate3d(-14%,-8%,0) rotate(-24deg) scale(0.9)}}
@keyframes senova-aurora-c{0%,100%{transform:translate3d(0,10%,0) scale(0.95)}33%{transform:translate3d(-12%,-4%,0) scale(1.15)}66%{transform:translate3d(10%,-10%,0) scale(1)}}`

const BLOBS = [
  { cls: "left-[-10%] top-[-30%] h-[80%] w-[60%]", anim: "senova-aurora-a", k: 1 },
  { cls: "right-[-10%] top-[-20%] h-[75%] w-[55%]", anim: "senova-aurora-b", k: 1.3 },
  { cls: "left-[20%] top-[10%] h-[70%] w-[50%]", anim: "senova-aurora-c", k: 0.8 },
  { cls: "left-[45%] top-[-35%] h-[60%] w-[40%]", anim: "senova-aurora-a", k: 1.6 },
]

/**
 * A section with a slow, soft aurora of blurred colour drifting behind its content. Owns its background;
 * put hero copy in children. Colours come from theme tokens so it adapts to every theme and dark mode.
 */
export function Aurora({ palette = "aurora", intensity = 0.8, speed = 22, fade = true, className, contentClassName, children, ...props }: AuroraProps) {
  const colors = PALETTES[palette]
  const mask = fade ? "linear-gradient(to bottom, black 30%, transparent 95%)" : undefined
  return (
    <div data-slot="aurora" className={cn("relative isolate overflow-hidden bg-background", className)} {...props}>
      <style href="senova-aurora" precedence="senova">{KEYFRAMES}</style>
      <div aria-hidden className="pointer-events-none absolute inset-0 -z-10" style={{ opacity: intensity, maskImage: mask, WebkitMaskImage: mask }}>
        {BLOBS.map((b, i) => (
          <div
            key={i}
            className={cn("absolute rounded-full blur-3xl will-change-transform dark:opacity-70", b.cls)}
            style={{
              background: `radial-gradient(closest-side, color-mix(in oklch, ${colors[i]} 55%, transparent), transparent)`,
              animation: `${b.anim} ${speed * b.k}s ease-in-out ${-i * 3}s infinite`,
            }}
          />
        ))}
        <div className="absolute inset-0 bg-[radial-gradient(ellipse_at_center,transparent_40%,var(--color-background)_100%)] opacity-60" />
      </div>
      <div className={cn("relative", contentClassName)}>{children}</div>
    </div>
  )
}
