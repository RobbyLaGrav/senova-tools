var e=`// SPDX-License-Identifier: MIT
// Copyright (c) 2026 Senova Systems LLC and contributors
import * as React from "react"
import { cn } from "@/lib/utils"

export interface GrainProps extends React.ComponentProps<"div"> {
  /** Strength of the grain, 0-1. Default 0.12. */
  opacity?: number
  /** Noise frequency; higher is finer. Default 0.85. */
  frequency?: number
  /** Size of the repeating noise tile in px. Default 180. */
  tile?: number
  /** Jitter the grain like film (CSS steps, about 10 fps). Default true. Off for reduced motion. */
  animate?: boolean
  /** Cover the viewport (position fixed) instead of the nearest positioned parent. */
  fixed?: boolean
}

const KEYFRAMES =
  "@keyframes senova-grain{0%{transform:translate(0,0)}10%{transform:translate(-5%,-8%)}20%{transform:translate(-12%,4%)}30%{transform:translate(6%,-14%)}40%{transform:translate(-4%,18%)}50%{transform:translate(-12%,8%)}60%{transform:translate(14%,0)}70%{transform:translate(0,12%)}80%{transform:translate(3%,26%)}90%{transform:translate(-8%,8%)}100%{transform:translate(0,0)}}"

/**
 * A subtle animated film-grain overlay from an SVG feTurbulence tile. Put it last inside any \`relative\` element
 * (pointer-events none). Dark specks on light themes, light specks on dark ones. Keep \`opacity\` low (0.06-0.2).
 */
export function Grain({ opacity = 0.12, frequency = 0.85, tile = 180, animate = true, fixed, className, style, ...props }: GrainProps) {
  // Turbulence becomes the alpha channel of black specks, so the overlay never tints the content.
  const svg = \`<svg xmlns='http://www.w3.org/2000/svg' width='\${tile}' height='\${tile}'><filter id='n'><feTurbulence type='fractalNoise' baseFrequency='\${frequency}' numOctaves='3' stitchTiles='stitch'/><feColorMatrix values='0 0 0 0 0  0 0 0 0 0  0 0 0 0 0  2.6 0 0 0 -1.05'/></filter><rect width='100%' height='100%' filter='url(%23n)'/></svg>\`
  const url = \`url("data:image/svg+xml;utf8,\${svg.replace(/</g, "%3C").replace(/>/g, "%3E").replace(/"/g, "'")}")\`
  return (
    <div
      aria-hidden
      data-slot="grain"
      className={cn("pointer-events-none inset-0 overflow-hidden", fixed ? "fixed z-50" : "absolute rounded-[inherit]", className)}
      style={{ opacity, ...style }}
      {...props}
    >
      {animate ? <style href="senova-grain" precedence="senova">{KEYFRAMES}</style> : null}
      <div
        className={cn("absolute -inset-1/2 dark:invert", animate && "motion-safe:animate-[senova-grain_1s_steps(10)_infinite]")}
        style={{ backgroundImage: url, backgroundSize: \`\${tile}px \${tile}px\` }}
      />
    </div>
  )
}
`;export{e as default};