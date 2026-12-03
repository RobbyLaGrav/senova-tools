var e=`// SPDX-License-Identifier: MIT
// Copyright (c) 2026 Senova Systems LLC and contributors
"use client"
import * as React from "react"
import { cn } from "@/lib/utils"
import { Button, type ButtonProps } from "@/components/ui/button"

export interface MagneticOptions {
  /** How far it follows the cursor, 0-1. Default 0.3. */
  strength?: number
  /** Extra px around the element where the pull starts. Default 48. */
  radius?: number
  /** Spring stiffness; higher snaps faster. Default 260. */
  stiffness?: number
  /** Spring damping; lower wobbles more. Default 16. */
  damping?: number
}

/**
 * Spring-follows the cursor near \`ref\`'s element, writing transforms straight to the DOM (no re-renders).
 * \`inner\` (optional) moves a little further for a layered parallax. Mouse and pen only; off for reduced motion.
 */
export function useMagnetic<T extends HTMLElement, U extends HTMLElement = HTMLElement>(
  ref: React.RefObject<T | null>,
  { strength = 0.3, radius = 48, stiffness = 260, damping = 16 }: MagneticOptions = {},
  inner?: React.RefObject<U | null>,
) {
  React.useEffect(() => {
    const el = ref.current
    if (!el) return
    const reduce = window.matchMedia("(prefers-reduced-motion: reduce)")
    let x = 0, y = 0, vx = 0, vy = 0, tx = 0, ty = 0, frame = 0, last = 0
    // The element's resting box, measured without the current offset so the pull doesn't feed back on itself.
    const restRect = () => {
      const r = el.getBoundingClientRect()
      return { cx: r.left + r.width / 2 - x, cy: r.top + r.height / 2 - y, hw: r.width / 2, hh: r.height / 2 }
    }
    const paint = () => {
      el.style.transform = x || y ? \`translate3d(\${x.toFixed(2)}px, \${y.toFixed(2)}px, 0)\` : ""
      const i = inner?.current
      if (i) i.style.transform = x || y ? \`translate3d(\${(x * 0.45).toFixed(2)}px, \${(y * 0.45).toFixed(2)}px, 0)\` : ""
    }
    const step = (now: number) => {
      frame = 0
      const dt = last ? Math.min(0.032, (now - last) / 1000) : 1 / 60
      last = now
      vx += (stiffness * (tx - x) - damping * vx) * dt
      vy += (stiffness * (ty - y) - damping * vy) * dt
      x += vx * dt
      y += vy * dt
      if (Math.abs(tx - x) < 0.05 && Math.abs(ty - y) < 0.05 && Math.abs(vx) < 0.05 && Math.abs(vy) < 0.05) {
        x = tx; y = ty; vx = vy = 0; last = 0
        paint()
        return
      }
      paint()
      frame = requestAnimationFrame(step)
    }
    const kick = () => { if (!frame) frame = requestAnimationFrame(step) }
    const onMove = (e: PointerEvent) => {
      if (e.pointerType === "touch" || reduce.matches) return
      const { cx, cy, hw, hh } = restRect()
      const dx = e.clientX - cx, dy = e.clientY - cy
      const near = Math.abs(dx) < hw + radius && Math.abs(dy) < hh + radius
      const nx = near ? dx * strength : 0, ny = near ? dy * strength : 0
      if (nx !== tx || ny !== ty) { tx = nx; ty = ny; kick() }
    }
    const onLeave = (e: MouseEvent) => { if (!e.relatedTarget) { tx = ty = 0; kick() } }
    window.addEventListener("pointermove", onMove, { passive: true })
    document.addEventListener("mouseout", onLeave)
    return () => {
      cancelAnimationFrame(frame)
      window.removeEventListener("pointermove", onMove)
      document.removeEventListener("mouseout", onLeave)
      el.style.transform = ""
    }
  }, [ref, inner, strength, radius, stiffness, damping])
}

export interface MagneticWrapProps extends React.ComponentProps<"span">, MagneticOptions {}

/** Wraps any element (a link, an icon, a card) so it springs toward the cursor. Purely visual: focus and clicks are untouched. */
export function MagneticWrap({ strength, radius, stiffness, damping, className, children, ...props }: MagneticWrapProps) {
  const ref = React.useRef<HTMLSpanElement>(null)
  useMagnetic(ref, { strength, radius, stiffness, damping })
  return (
    <span ref={ref} data-slot="magnetic-wrap" className={cn("inline-block will-change-transform", className)} {...props}>
      {children}
    </span>
  )
}

export interface MagneticButtonProps extends ButtonProps, MagneticOptions {
  /** Class for the wrapper that moves (the button keeps \`className\`). */
  wrapperClassName?: string
}

/**
 * The library Button that pulls toward the cursor with spring easing; its label drifts a little further for depth.
 * Same props as Button (\`variant\`, \`size\`, \`onPress\`). Use for one or two hero calls to action, not every button.
 */
export function MagneticButton({ strength, radius, stiffness, damping, wrapperClassName, children, ...props }: MagneticButtonProps) {
  const ref = React.useRef<HTMLSpanElement>(null)
  const inner = React.useRef<HTMLSpanElement>(null)
  useMagnetic(ref, { strength, radius, stiffness, damping }, inner)
  return (
    <span ref={ref} data-slot="magnetic-button" className={cn("inline-block will-change-transform", wrapperClassName)}>
      <Button {...props}>
        {(renderProps) => (
          <span ref={inner} className="inline-flex items-center gap-2 will-change-transform">
            {typeof children === "function" ? children(renderProps) : children}
          </span>
        )}
      </Button>
    </span>
  )
}
`;export{e as default};