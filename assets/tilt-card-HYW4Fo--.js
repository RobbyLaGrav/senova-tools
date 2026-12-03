var e=`// SPDX-License-Identifier: MIT
// Copyright (c) 2026 Senova Systems LLC and contributors
"use client"
import * as React from "react"
import { cn } from "@/lib/utils"

export interface TiltCardProps extends React.ComponentProps<"div"> {
  /** Maximum tilt in degrees. Default 12. */
  maxTilt?: number
  /** Scale while hovered. Default 1.03. */
  scale?: number
  /** Show a moving glare highlight. Default true. */
  glare?: boolean
  /** CSS perspective in px; lower is more dramatic. Default 900. */
  perspective?: number
  /** Class for the inner tilting surface. */
  innerClassName?: string
}

/**
 * A 3D card that tilts toward the pointer with a glare highlight and springs back on leave.
 * Children can pop forward with \`[transform:translateZ(40px)]\` (preserve-3d is on). Disabled for touch and reduced motion.
 */
export function TiltCard({ maxTilt = 12, scale = 1.03, glare = true, perspective = 900, className, innerClassName, children, style, ...props }: TiltCardProps) {
  const inner = React.useRef<HTMLDivElement>(null)
  const frame = React.useRef(0)

  React.useEffect(() => () => cancelAnimationFrame(frame.current), [])

  const onMove = (e: React.PointerEvent<HTMLDivElement>) => {
    const el = inner.current
    if (!el || e.pointerType === "touch" || window.matchMedia("(prefers-reduced-motion: reduce)").matches) return
    const { clientX, clientY } = e
    cancelAnimationFrame(frame.current)
    frame.current = requestAnimationFrame(() => {
      const r = el.getBoundingClientRect()
      const px = (clientX - r.left) / r.width
      const py = (clientY - r.top) / r.height
      el.style.transition = "transform 120ms ease-out"
      el.style.transform = \`rotateX(\${(0.5 - py) * maxTilt * 2}deg) rotateY(\${(px - 0.5) * maxTilt * 2}deg) scale3d(\${scale}, \${scale}, \${scale})\`
      el.style.setProperty("--glare-x", \`\${px * 100}%\`)
      el.style.setProperty("--glare-y", \`\${py * 100}%\`)
      el.style.setProperty("--glare-o", "1")
    })
  }
  const onLeave = () => {
    const el = inner.current
    if (!el) return
    cancelAnimationFrame(frame.current)
    el.style.transition = "transform 700ms cubic-bezier(0.34, 1.56, 0.64, 1)"
    el.style.transform = ""
    el.style.setProperty("--glare-o", "0")
  }

  return (
    <div
      data-slot="tilt-card"
      className={cn("relative", className)}
      style={{ perspective: \`\${perspective}px\`, ...style }}
      onPointerMove={onMove}
      onPointerLeave={onLeave}
      {...props}
    >
      <div
        ref={inner}
        className={cn("relative size-full overflow-hidden rounded-2xl border bg-card text-card-foreground shadow-lg [transform-style:preserve-3d] will-change-transform", innerClassName)}
      >
        {children}
        {glare ? (
          <div
            aria-hidden
            className="pointer-events-none absolute inset-0 rounded-[inherit] mix-blend-soft-light transition-opacity duration-500"
            style={{
              opacity: "var(--glare-o, 0)",
              background: "radial-gradient(circle at var(--glare-x, 50%) var(--glare-y, 0%), color-mix(in oklch, white 70%, transparent), transparent 55%)",
            }}
          />
        ) : null}
      </div>
    </div>
  )
}
`;export{e as default};