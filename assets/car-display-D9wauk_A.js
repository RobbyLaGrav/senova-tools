var e=`// SPDX-License-Identifier: MIT
// Copyright (c) 2026 Senova Systems LLC and contributors
"use client"
import * as React from "react"
import { cn } from "@/lib/utils"

export interface CarDisplayProps extends Omit<React.ComponentProps<"div">, "title"> {
  /** "wide" (about 2.3:1, a dashboard strip) or "standard" (about 16:9). Default "standard". */
  shape?: "standard" | "wide"
  /** Frame width in px. Height follows the shape. Default 720; in a narrower parent the whole frame scales down rather than reflowing. */
  width?: number
  /** Screen colour scheme. In-car screens are dark by default so they don't glare at night. */
  appearance?: "dark" | "light" | "inherit"
  /** Show the top status strip (time, connection, outside temperature). Default true. */
  statusStrip?: boolean
  /** Clock text in the status strip. Default "9:41". */
  time?: string
  /** Outside temperature text, e.g. "18°". Omit to hide. */
  temperature?: string
  /** Left of the strip: the app name or screen title. */
  title?: React.ReactNode
  /** Class for the screen area that wraps children. */
  screenClassName?: string
}

/**
 * A landscape in-car screen mockup for drive-mode designs: a dark glass bezel, a slim status strip and a screen that
 * sizes its type from its own width (use cqw units or the Drive components inside). Pure CSS; children fill the screen.
 */
export function CarDisplay({ shape = "standard", width = 720, appearance = "dark", statusStrip = true, time = "9:41", temperature, title, screenClassName, className, children, style, ...props }: CarDisplayProps) {
  // The frame keeps its designed width and scales down as a whole in a narrower parent, the way a picture would:
  // a real in-car screen never reflows to phone width, so its rows and targets shouldn't either.
  const outer = React.useRef<HTMLDivElement>(null)
  const [scale, setScale] = React.useState(1)
  React.useLayoutEffect(() => {
    const el = outer.current
    if (!el) return
    const ro = new ResizeObserver(() => setScale(Math.min(1, el.clientWidth / width)))
    ro.observe(el)
    return () => ro.disconnect()
  }, [width])
  return (
    <div ref={outer} className="w-full" style={{ maxWidth: width, marginInline: "auto" }}>
    <div
      {...props}
      className={cn("relative mx-auto shrink-0 bg-[oklch(0.14_0.005_60)] shadow-xl ring-1 ring-black/20", shape === "wide" ? "aspect-[2.3/1]" : "aspect-[16/9]", className)}
      style={{ width, zoom: scale, padding: Math.max(6, width * 0.014), borderRadius: Math.max(12, width * 0.03), ...style }}
    >
      <div
        className={cn(
          "relative flex size-full flex-col overflow-hidden bg-background text-foreground [container-type:inline-size] [container-name:car]",
          appearance === "dark" && "dark",
          appearance === "light" && "light",
          screenClassName,
        )}
        style={{ borderRadius: Math.max(8, width * 0.018) }}
      >
        {statusStrip ? (
          <div className="flex h-[max(22px,4.4cqw)] shrink-0 items-center gap-[1.6cqw] px-[2.6cqw] text-[max(10px,1.7cqw)] font-medium text-muted-foreground">
            <span className="truncate font-semibold text-foreground">{title}</span>
            <span aria-hidden className="ml-auto flex items-center gap-[1.2cqw]">
              {temperature ? <span className="tabular-nums">{temperature}</span> : null}
              <svg viewBox="0 0 18 12" className="h-[0.85em] fill-current">
                <rect x="0" y="8" width="3" height="4" rx="1" />
                <rect x="5" y="5.5" width="3" height="6.5" rx="1" />
                <rect x="10" y="3" width="3" height="9" rx="1" />
                <rect x="15" y="0" width="3" height="12" rx="1" opacity=".35" />
              </svg>
            </span>
            <time className="font-semibold tabular-nums text-foreground">{time}</time>
          </div>
        ) : null}
        <div className="relative min-h-0 flex-1">{children}</div>
      </div>
    </div>
    </div>
  )
}
`;export{e as default};