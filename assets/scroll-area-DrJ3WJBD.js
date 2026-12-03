var e=`// SPDX-License-Identifier: MIT
// Copyright (c) 2026 Senova Systems LLC and contributors
"use client"
import * as React from "react"
import { cn } from "@/lib/utils"

export interface ScrollAreaProps extends React.ComponentProps<"div"> {
  /** Scroll direction. Default "vertical". */
  orientation?: "vertical" | "horizontal" | "both"
  /** Fade the edges where more content is hidden. Default true. */
  fade?: boolean
  /** Fade length in px. Default 32. */
  fadeSize?: number
  /** Scrollbar style: thin native, hidden (still scrollable), or the platform default. */
  scrollbar?: "thin" | "hidden" | "auto"
  /** Accessible name. When set the region becomes a focusable, labelled landmark so keyboard users can scroll it. */
  "aria-label"?: string
}

type Edges = { start: boolean; end: boolean; top: boolean; bottom: boolean }

/**
 * A styled scroll container with thin scrollbars and soft fade edges that appear only where content is clipped.
 * Give it a height (or width for horizontal) via className. Native scrolling, so wheel, touch and keyboard all just work.
 */
export function ScrollArea({ orientation = "vertical", fade = true, fadeSize = 32, scrollbar = "thin", className, style, children, onScroll, ref, ...props }: ScrollAreaProps) {
  const local = React.useRef<HTMLDivElement>(null)
  const [edges, setEdges] = React.useState<Edges>({ start: false, end: false, top: false, bottom: false })

  const measure = React.useCallback(() => {
    const el = local.current
    if (!el) return
    const next: Edges = {
      top: el.scrollTop > 1,
      bottom: el.scrollTop + el.clientHeight < el.scrollHeight - 1,
      start: el.scrollLeft > 1,
      end: el.scrollLeft + el.clientWidth < el.scrollWidth - 1,
    }
    setEdges((prev) => (prev.top === next.top && prev.bottom === next.bottom && prev.start === next.start && prev.end === next.end ? prev : next))
  }, [])

  React.useEffect(() => {
    const el = local.current
    if (!el || !fade) return
    measure()
    const ro = new ResizeObserver(measure)
    ro.observe(el)
    for (const child of Array.from(el.children)) ro.observe(child)
    return () => ro.disconnect()
  }, [fade, measure])

  const setRef = (node: HTMLDivElement | null) => {
    local.current = node
    if (typeof ref === "function") ref(node)
    else if (ref) (ref as React.RefObject<HTMLDivElement | null>).current = node
  }

  const masks: string[] = []
  if (fade) {
    const f = \`\${fadeSize}px\`
    if (orientation !== "horizontal") masks.push(\`linear-gradient(to bottom, \${edges.top ? "transparent" : "black"}, black \${f}, black calc(100% - \${f}), \${edges.bottom ? "transparent" : "black"})\`)
    if (orientation !== "vertical") masks.push(\`linear-gradient(to right, \${edges.start ? "transparent" : "black"}, black \${f}, black calc(100% - \${f}), \${edges.end ? "transparent" : "black"})\`)
  }
  const mask = masks.join(", ")

  return (
    <div
      ref={setRef}
      data-slot="scroll-area"
      tabIndex={props["aria-label"] ? 0 : undefined}
      role={props["aria-label"] ? "region" : undefined}
      onScroll={(e) => {
        if (fade) measure()
        onScroll?.(e)
      }}
      className={cn(
        "relative overscroll-contain rounded-[inherit] outline-none focus-visible:ring-[3px] focus-visible:ring-ring",
        orientation === "vertical" && "overflow-y-auto overflow-x-hidden",
        orientation === "horizontal" && "overflow-x-auto overflow-y-hidden",
        orientation === "both" && "overflow-auto",
        scrollbar === "thin" && "[scrollbar-color:color-mix(in_oklch,var(--color-foreground)_22%,transparent)_transparent] [scrollbar-width:thin]",
        scrollbar === "hidden" && "[scrollbar-width:none] [&::-webkit-scrollbar]:hidden",
        className,
      )}
      style={{ maskImage: mask || undefined, WebkitMaskImage: mask || undefined, maskComposite: masks.length > 1 ? "intersect" : undefined, ...style }}
      {...props}
    >
      {children}
    </div>
  )
}
`;export{e as default};