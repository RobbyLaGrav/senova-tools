var e=`// SPDX-License-Identifier: MIT
// Copyright (c) 2026 Senova Systems LLC and contributors
"use client"
import * as React from "react"
import { cn } from "@/lib/utils"

export interface MeteorsProps extends React.ComponentProps<"div"> {
  /** How many meteors. Default 16. */
  count?: number
  /** Travel angle in degrees (215 falls down-left). Default 215. */
  angle?: number
  /** Min / max seconds per fall. Default [3, 9]. */
  speed?: [number, number]
  /** Tail length in px. Default 70. */
  tail?: number
}

const KEYFRAMES = "@keyframes senova-meteor{0%{transform:rotate(var(--meteor-angle)) translateX(0);opacity:0}6%{opacity:1}70%{opacity:1}100%{transform:rotate(var(--meteor-angle)) translateX(-720px);opacity:0}}"

interface Meteor { left: number; top: number; delay: number; duration: number; scale: number }

/**
 * Falling meteor streaks for dark hero sections and empty states. Fills its nearest \`relative\` parent (add
 * \`overflow-hidden\` there). Positions are randomised after mount so server and client markup match. Hidden with reduced motion.
 */
export function Meteors({ count = 16, angle = 215, speed = [3, 9], tail = 70, className, style, ...props }: MeteorsProps) {
  const [meteors, setMeteors] = React.useState<Meteor[]>([])
  React.useEffect(() => {
    setMeteors(
      Array.from({ length: count }, () => {
        const duration = speed[0] + Math.random() * (speed[1] - speed[0])
        // Negative delays start each meteor mid-flight, so the sky is never empty on mount.
        return { left: Math.random() * 120 - 5, top: Math.random() * 50 - 25, delay: -Math.random() * duration * 1.5, duration, scale: 0.6 + Math.random() * 0.6 }
      }),
    )
  }, [count, speed[0], speed[1]]) // eslint-disable-line react-hooks/exhaustive-deps

  return (
    <div aria-hidden data-slot="meteors" className={cn("pointer-events-none absolute inset-0 overflow-hidden motion-reduce:hidden", className)} style={{ "--meteor-angle": \`\${angle}deg\`, ...style } as React.CSSProperties} {...props}>
      <style href="senova-meteors" precedence="senova">{KEYFRAMES}</style>
      {meteors.map((m, i) => (
        <span
          key={i}
          className="absolute size-[3px] rounded-full bg-foreground/80 shadow-[0_0_0_1px_color-mix(in_oklch,var(--foreground)_8%,transparent),0_0_10px_1px_color-mix(in_oklch,var(--foreground)_35%,transparent)]"
          style={{ left: \`\${m.left}%\`, top: \`\${m.top}%\`, opacity: 0, animation: \`senova-meteor \${m.duration}s linear \${m.delay}s infinite\`, scale: m.scale } as React.CSSProperties}
        >
          <span className="absolute left-1/2 top-1/2 h-px -translate-y-1/2 bg-gradient-to-r from-foreground/60 to-transparent" style={{ width: tail }} />
        </span>
      ))}
    </div>
  )
}
`;export{e as default};