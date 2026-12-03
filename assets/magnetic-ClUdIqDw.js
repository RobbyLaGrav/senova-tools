var e=`// SPDX-License-Identifier: MIT
// Copyright (c) 2026 Senova Systems LLC and contributors
"use client"
import * as React from "react"
import { cn } from "@/lib/utils"

export interface MagneticProps extends React.ComponentProps<"span"> {
  /** How far the child follows the cursor, 0-1. Default 0.35. */
  strength?: number
  /** Extra px around the element where the pull starts. Default 60. */
  radius?: number
}

/**
 * Wraps a child (usually a button or icon) and pulls it toward the cursor when nearby, springing back on leave.
 * Purely visual: focus and clicks are untouched. Ignored for touch input and reduced motion.
 */
export function Magnetic({ strength = 0.35, radius = 60, className, children, ...props }: MagneticProps) {
  const ref = React.useRef<HTMLSpanElement>(null)

  React.useEffect(() => {
    const el = ref.current
    if (!el) return
    const fine = window.matchMedia("(pointer: fine)")
    const reduce = window.matchMedia("(prefers-reduced-motion: reduce)")
    let frame = 0
    let active = false
    const onMove = (e: PointerEvent) => {
      if (!fine.matches || reduce.matches || e.pointerType === "touch") return
      cancelAnimationFrame(frame)
      frame = requestAnimationFrame(() => {
        const r = el.getBoundingClientRect()
        const cx = r.left + r.width / 2
        const cy = r.top + r.height / 2
        const dx = e.clientX - cx
        const dy = e.clientY - cy
        const inside = Math.abs(dx) < r.width / 2 + radius && Math.abs(dy) < r.height / 2 + radius
        if (inside) {
          active = true
          el.style.transition = "transform 160ms cubic-bezier(0.16, 1, 0.3, 1)"
          el.style.transform = \`translate3d(\${dx * strength}px, \${dy * strength}px, 0)\`
        } else if (active) {
          active = false
          el.style.transition = "transform 650ms cubic-bezier(0.34, 1.56, 0.64, 1)"
          el.style.transform = ""
        }
      })
    }
    window.addEventListener("pointermove", onMove, { passive: true })
    return () => { cancelAnimationFrame(frame); window.removeEventListener("pointermove", onMove) }
  }, [strength, radius])

  return (
    <span ref={ref} data-slot="magnetic" className={cn("inline-block will-change-transform", className)} {...props}>
      {children}
    </span>
  )
}
`;export{e as default};