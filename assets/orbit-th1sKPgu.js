var e=`// SPDX-License-Identifier: MIT
// Copyright (c) 2026 Senova Systems LLC and contributors
import * as React from "react"
import { cn } from "@/lib/utils"

export interface OrbitProps extends React.ComponentProps<"div"> {
  /** Orbit radius in px. Default 120. */
  radius?: number
  /** Seconds per revolution. Default 24. */
  duration?: number
  /** Orbit counter-clockwise. */
  reverse?: boolean
  /** Draw the circular path. Default true. */
  path?: boolean
  /** Size of each orbiting item box in px. Default 40. */
  itemSize?: number
  /** Start angle offset in degrees. */
  offset?: number
  /** Pause the orbit while hovered. */
  pauseOnHover?: boolean
}

const KEYFRAMES =
  "@keyframes senova-orbit{from{transform:rotate(var(--orbit-angle)) translateX(var(--orbit-radius)) rotate(calc(var(--orbit-angle) * -1))}to{transform:rotate(calc(var(--orbit-angle) + 360deg)) translateX(var(--orbit-radius)) rotate(calc((var(--orbit-angle) + 360deg) * -1))}}"

/**
 * Children travel around a circular path, evenly spaced and always upright. Place one or more Orbits (different
 * radii and directions) inside a \`relative\` box with something in the centre. Items should be small icons or avatars.
 */
export function Orbit({ radius = 120, duration = 24, reverse, path = true, itemSize = 40, offset = 0, pauseOnHover, className, children, ...props }: OrbitProps) {
  const items = React.Children.toArray(children)
  return (
    <div data-slot="orbit" className={cn("group/orbit pointer-events-none absolute inset-0 flex items-center justify-center", className)} {...props}>
      <style href="senova-orbit" precedence="senova">{KEYFRAMES}</style>
      {path ? (
        <svg aria-hidden className="absolute overflow-visible" width={radius * 2} height={radius * 2}>
          <circle cx={radius} cy={radius} r={radius} fill="none" className="stroke-foreground/10" strokeWidth={1} strokeDasharray="3 5" />
        </svg>
      ) : null}
      {items.map((child, i) => (
        <div
          key={i}
          className={cn("pointer-events-auto absolute flex items-center justify-center", pauseOnHover && "group-hover/orbit:[animation-play-state:paused]")}
          style={{
            width: itemSize,
            height: itemSize,
            "--orbit-angle": \`\${offset + (360 / items.length) * i}deg\`,
            "--orbit-radius": \`\${radius}px\`,
            transform: "rotate(var(--orbit-angle)) translateX(var(--orbit-radius)) rotate(calc(var(--orbit-angle) * -1))",
            animation: \`senova-orbit \${duration}s linear infinite\${reverse ? " reverse" : ""}\`,
          } as React.CSSProperties}
        >
          {child}
        </div>
      ))}
    </div>
  )
}
`;export{e as default};