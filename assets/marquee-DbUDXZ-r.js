var e=`// SPDX-License-Identifier: MIT
// Copyright (c) 2026 Senova Systems LLC and contributors
import * as React from "react"
import { cn } from "@/lib/utils"

export interface MarqueeProps extends React.ComponentProps<"div"> {
  /** Scroll vertically instead of horizontally. Give the marquee a height. */
  vertical?: boolean
  /** Scroll right-to-left (or bottom-to-top when vertical) the other way. */
  reverse?: boolean
  /** Pause while hovered or while something inside has focus. Default true. */
  pauseOnHover?: boolean
  /** Fade the leading and trailing edges with a mask. Default true. */
  fade?: boolean
  /** Seconds for one full loop. Lower is faster. Default 40. */
  duration?: number
  /** Space between items, any CSS length. Default "1rem". */
  gap?: string
  /** Repeat the children inside each half when the content is narrower than the container. Default 1. */
  repeat?: number
}

/**
 * Infinitely scrolling row (or column) of children: logos, testimonials, tags. Seamless loop, pause on hover,
 * faded edges, reverse and vertical modes. Duplicates are aria-hidden; with reduced motion it becomes a scrollable strip.
 */
export function Marquee({
  vertical, reverse, pauseOnHover = true, fade = true, duration = 40, gap = "1rem", repeat = 1,
  className, style, children, ...props
}: MarqueeProps) {
  const half = (hidden: boolean) => (
    <div aria-hidden={hidden || undefined} className={cn("flex shrink-0 gap-(--marquee-gap)", vertical ? "flex-col" : "flex-row")} {...(hidden ? { inert: true } : {})}>
      {Array.from({ length: Math.max(1, repeat) }, (_, i) => (
        <React.Fragment key={i}>{children}</React.Fragment>
      ))}
    </div>
  )
  const mask = vertical
    ? "linear-gradient(to bottom, transparent, black 12%, black 88%, transparent)"
    : "linear-gradient(to right, transparent, black 10%, black 90%, transparent)"
  return (
    <div
      data-slot="marquee"
      className={cn("group flex [contain:paint] motion-reduce:overflow-auto", vertical ? "flex-col" : "flex-row", className)}
      style={{ "--marquee-duration": \`\${duration}s\`, "--marquee-gap": gap, ...(fade ? { maskImage: mask, WebkitMaskImage: mask } : {}), ...style } as React.CSSProperties}
      {...props}
    >
      <div
        className={cn(
          "flex shrink-0 gap-(--marquee-gap) motion-reduce:animate-none",
          vertical ? "h-max flex-col animate-marquee-vertical" : "w-max flex-row animate-marquee",
          reverse && "[animation-direction:reverse]",
          pauseOnHover && "group-hover:[animation-play-state:paused] group-focus-within:[animation-play-state:paused]",
        )}
      >
        {half(false)}
        {half(true)}
      </div>
    </div>
  )
}
`;export{e as default};