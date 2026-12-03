var e=`// SPDX-License-Identifier: MIT
// Copyright (c) 2026 Senova Systems LLC and contributors
"use client"
import * as React from "react"
import { cn } from "@/lib/utils"

export interface SpotlightCardProps extends React.ComponentProps<"div"> {
  /** Radius of the glow in px. Default 360. */
  size?: number
  /** Glow colour; any CSS colour or token var. Default the theme primary. */
  color?: string
  /** Also light up the border under the cursor. Default true. */
  border?: boolean
}

const BORDER_MASK = "linear-gradient(black, black) content-box exclude, linear-gradient(black, black)"

/**
 * A card with a soft radial glow (and border highlight) that follows the pointer. Pure CSS variables, no re-renders.
 * Use in feature grids; content goes in children. Touch devices simply show the card.
 */
export function SpotlightCard({ size = 360, color = "var(--primary)", border = true, className, style, children, onPointerMove, ...props }: SpotlightCardProps) {
  const ref = React.useRef<HTMLDivElement>(null)
  const move = (e: React.PointerEvent<HTMLDivElement>) => {
    onPointerMove?.(e)
    const el = ref.current
    if (!el || e.pointerType === "touch") return
    const r = el.getBoundingClientRect()
    el.style.setProperty("--spot-x", \`\${e.clientX - r.left}px\`)
    el.style.setProperty("--spot-y", \`\${e.clientY - r.top}px\`)
  }
  const glow = (strength: number) => \`radial-gradient(\${size}px circle at var(--spot-x, 50%) var(--spot-y, -20%), color-mix(in oklch, \${color} \${strength}%, transparent), transparent 70%)\`
  return (
    <div
      ref={ref}
      data-slot="spotlight-card"
      onPointerMove={move}
      className={cn("group/spot relative isolate overflow-hidden rounded-2xl border bg-card text-card-foreground shadow-xs", className)}
      style={style}
      {...props}
    >
      <div aria-hidden className="pointer-events-none absolute inset-0 -z-10 opacity-0 transition-opacity duration-500 group-hover/spot:opacity-100" style={{ background: glow(16) }} />
      {border ? (
        <div
          aria-hidden
          className="pointer-events-none absolute inset-0 rounded-[inherit] p-px opacity-0 transition-opacity duration-500 group-hover/spot:opacity-100"
          style={{ background: glow(70), mask: BORDER_MASK, WebkitMask: BORDER_MASK, WebkitMaskComposite: "xor" } as React.CSSProperties}
        />
      ) : null}
      {children}
    </div>
  )
}
`;export{e as default};