var e=`// SPDX-License-Identifier: MIT
// Copyright (c) 2026 Senova Systems LLC and contributors
"use client"
import * as React from "react"
import { cn } from "@/lib/utils"

export interface CursorGlowProps extends React.ComponentProps<"div"> {
  /** Diameter of the glow in px. Default 460. */
  size?: number
  /** Inner glow colour; any CSS colour or token var. Default \`var(--primary)\`. */
  color?: string
  /** Outer halo colour. Default \`var(--brand-to)\`. */
  secondaryColor?: string
  /** Strength, 0-1. Default 0.5. */
  intensity?: number
  /** Where the glow sits: behind the content, above it (blended with soft-light), or both. Default "both". */
  layer?: "behind" | "above" | "both"
  /** How quickly the glow catches up with the cursor, 0-1 (1 is instant). Default 0.16. */
  smoothing?: number
  /** Class for the content wrapper. */
  contentClassName?: string
}

/**
 * A soft radial glow that follows the cursor inside a region and blends with what's there (behind the content and,
 * with \`layer="both"\`, a soft-light pass on top). Fades out on leave. Touch shows the plain region; reduced motion
 * snaps without easing.
 */
export function CursorGlow({
  size = 460, color = "var(--primary)", secondaryColor = "var(--brand-to)", intensity = 0.5, layer = "both",
  smoothing = 0.16, className, contentClassName, children, ...props
}: CursorGlowProps) {
  const ref = React.useRef<HTMLDivElement>(null)

  React.useEffect(() => {
    const el = ref.current
    if (!el) return
    const reduce = window.matchMedia("(prefers-reduced-motion: reduce)")
    let x = 0, y = 0, tx = 0, ty = 0, frame = 0, first = true
    const paint = () => {
      el.style.setProperty("--glow-x", \`\${x.toFixed(1)}px\`)
      el.style.setProperty("--glow-y", \`\${y.toFixed(1)}px\`)
    }
    const step = () => {
      frame = 0
      const k = reduce.matches ? 1 : smoothing
      x += (tx - x) * k
      y += (ty - y) * k
      paint()
      if (Math.abs(tx - x) > 0.3 || Math.abs(ty - y) > 0.3) frame = requestAnimationFrame(step)
    }
    const onMove = (e: PointerEvent) => {
      if (e.pointerType === "touch") return
      const r = el.getBoundingClientRect()
      tx = e.clientX - r.left
      ty = e.clientY - r.top
      if (first) { x = tx; y = ty; first = false; paint() }
      el.style.setProperty("--glow-o", "1")
      if (!frame) frame = requestAnimationFrame(step)
    }
    const onLeave = () => { el.style.setProperty("--glow-o", "0"); first = true }
    el.addEventListener("pointermove", onMove)
    el.addEventListener("pointerleave", onLeave)
    return () => {
      cancelAnimationFrame(frame)
      el.removeEventListener("pointermove", onMove)
      el.removeEventListener("pointerleave", onLeave)
    }
  }, [smoothing])

  const mix = (c: string, p: number) => \`color-mix(in oklch, \${c} \${Math.round(p)}%, transparent)\`
  const glow = \`radial-gradient(\${size / 2}px circle at var(--glow-x, 50%) var(--glow-y, 50%), \${mix(color, 60 * intensity)}, \${mix(secondaryColor, 30 * intensity)} 45%, transparent 72%)\`
  const veil = \`radial-gradient(\${size / 3}px circle at var(--glow-x, 50%) var(--glow-y, 50%), \${mix(color, 90 * intensity)}, transparent 70%)\`
  const fadeCls = "pointer-events-none absolute inset-0 rounded-[inherit] opacity-[var(--glow-o,0)] transition-opacity duration-500"

  return (
    <div ref={ref} data-slot="cursor-glow" className={cn("relative isolate overflow-hidden", className)} {...props}>
      {layer !== "above" ? <div aria-hidden className={cn(fadeCls, "-z-10")} style={{ background: glow }} /> : null}
      <div className={cn("relative", contentClassName)}>{children}</div>
      {layer !== "behind" ? <div aria-hidden className={cn(fadeCls, "z-10 mix-blend-soft-light")} style={{ background: veil }} /> : null}
    </div>
  )
}
`;export{e as default};