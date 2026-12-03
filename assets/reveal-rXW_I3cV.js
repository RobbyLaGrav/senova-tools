var e=`// SPDX-License-Identifier: MIT
// Copyright (c) 2026 Senova Systems LLC and contributors
"use client"
import * as React from "react"
import { useInView } from "@/hooks/use-in-view"
import { cn } from "@/lib/utils"

export type RevealDirection = "up" | "down" | "left" | "right" | "none"

export interface RevealProps extends React.ComponentProps<"div"> {
  /** Direction the content travels in from. Default "up". */
  direction?: RevealDirection
  /** Travel distance in px. Default 18. */
  distance?: number
  /** Add a blur-in. Default true. */
  blur?: boolean
  /** Also scale up from 0.96. */
  zoom?: boolean
  /** Ms before starting. */
  delay?: number
  /** Ms for the transition. Default 700. */
  duration?: number
  /** Animate each direct child in turn, this many ms apart. Wraps each child in a div. */
  stagger?: number
  /** Class for each stagger wrapper (e.g. to keep grid sizing). */
  itemClassName?: string
  /** Only reveal once (default) or every time it re-enters view. */
  once?: boolean
  /** Fraction visible before revealing, 0-1. Default 0.2. */
  amount?: number
}

const offset = (d: RevealDirection, px: number) =>
  d === "up" ? \`translate3d(0, \${px}px, 0)\` : d === "down" ? \`translate3d(0, \${-px}px, 0)\` : d === "left" ? \`translate3d(\${px}px, 0, 0)\` : d === "right" ? \`translate3d(\${-px}px, 0, 0)\` : "none"

/**
 * Fades and slides content in when it scrolls into view, optionally one child at a time (\`stagger\`).
 * Uses IntersectionObserver and CSS transitions; reduced motion shows content without movement.
 */
export function Reveal({
  direction = "up", distance = 18, blur = true, zoom, delay = 0, duration = 700, stagger, itemClassName, once = true, amount = 0.2,
  className, children, style, ...props
}: RevealProps) {
  const [ref, inView] = useInView<HTMLDivElement>({ once, amount })

  const styleFor = (i: number): React.CSSProperties => ({
    opacity: inView ? 1 : 0,
    transform: inView ? "none" : \`\${offset(direction, distance)}\${zoom ? " scale(0.96)" : ""}\`,
    filter: blur ? (inView ? "blur(0)" : "blur(8px)") : undefined,
    transitionProperty: "opacity, transform, filter",
    transitionDuration: \`\${duration}ms\`,
    transitionTimingFunction: "cubic-bezier(0.16, 1, 0.3, 1)",
    transitionDelay: \`\${delay + i * (stagger ?? 0)}ms\`,
  })

  if (stagger !== undefined) {
    return (
      <div ref={ref} data-slot="reveal" data-revealed={inView || undefined} className={className} style={style} {...props}>
        {React.Children.toArray(children).map((child, i) => (
          <div key={React.isValidElement(child) && child.key != null ? child.key : i} className={itemClassName} style={styleFor(i)}>
            {child}
          </div>
        ))}
      </div>
    )
  }
  return (
    <div ref={ref} data-slot="reveal" data-revealed={inView || undefined} className={cn(className)} style={{ ...styleFor(0), ...style }} {...props}>
      {children}
    </div>
  )
}
`;export{e as default};