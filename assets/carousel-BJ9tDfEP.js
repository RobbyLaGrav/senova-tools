var e=`// SPDX-License-Identifier: MIT
// Copyright (c) 2026 Senova Systems LLC and contributors
"use client"
import * as React from "react"
import { Button as AriaButton } from "react-aria-components"
import { ChevronLeft, ChevronRight, Pause, Play } from "@/components/ui/icons"
import { cn } from "@/lib/utils"

export interface CarouselProps extends Omit<React.ComponentProps<"section">, "children"> {
  /** Slides. Each child becomes one slide. */
  children: React.ReactNode
  /** Accessible name for the carousel, e.g. "Customer stories". */
  "aria-label": string
  /** Slides visible at once. Default 1. */
  slidesPerView?: number
  /** Gap between slides in px. Default 16. */
  gap?: number
  /** Wrap from last to first. Default false (true when autoplaying). */
  loop?: boolean
  /** Advance automatically; pass ms for a custom interval (default 5000). Pauses on hover and focus. */
  autoplay?: boolean | number
  showArrows?: boolean
  showDots?: boolean
  /** Controlled slide index. */
  index?: number
  defaultIndex?: number
  onIndexChange?: (index: number) => void
  /** Class for the visible viewport. */
  viewportClassName?: string
}

const navBtn = cn(
  "inline-flex size-8 items-center justify-center rounded-full border bg-background/90 text-foreground shadow-sm outline-none backdrop-blur transition-[background-color,opacity,transform]",
  "data-[hovered]:bg-accent data-[pressed]:scale-95 data-[focus-visible]:ring-[3px] data-[focus-visible]:ring-ring data-[disabled]:pointer-events-none data-[disabled]:opacity-40",
)

/**
 * Accessible slider: prev/next buttons, dots, pointer swipe/drag with snap, arrow keys, and autoplay that pauses on hover/focus with a pause button.
 * Each child is a slide. Prefer a static grid when every item matters; carousels hide content.
 */
export function Carousel({
  children,
  slidesPerView = 1,
  gap = 16,
  loop,
  autoplay = false,
  showArrows = true,
  showDots = true,
  index: indexProp,
  defaultIndex = 0,
  onIndexChange,
  className,
  viewportClassName,
  ...props
}: CarouselProps) {
  const slides = React.Children.toArray(children)
  const count = slides.length
  const spv = Math.max(1, Math.min(slidesPerView, count))
  const maxIndex = Math.max(0, count - spv)
  const wraps = loop ?? Boolean(autoplay)
  const [inner, setInner] = React.useState(defaultIndex)
  const index = Math.min(indexProp ?? inner, maxIndex)
  const go = React.useCallback(
    (i: number) => {
      const next = wraps ? (i > maxIndex ? 0 : i < 0 ? maxIndex : i) : Math.max(0, Math.min(maxIndex, i))
      setInner(next)
      onIndexChange?.(next)
    },
    [wraps, maxIndex, onIndexChange],
  )

  // autoplay
  const interval = typeof autoplay === "number" ? autoplay : 5000
  const [playing, setPlaying] = React.useState(Boolean(autoplay))
  const [hovered, setHovered] = React.useState(false)
  const [focused, setFocused] = React.useState(false)
  const paused = !playing || hovered || focused
  React.useEffect(() => {
    if (!autoplay || paused || count <= spv) return
    const id = window.setTimeout(() => go(index + 1), interval)
    return () => window.clearTimeout(id)
  }, [autoplay, paused, index, interval, go, count, spv])

  // drag
  const viewport = React.useRef<HTMLDivElement>(null)
  const drag = React.useRef<{ x: number; y: number; id: number; t: number; locked: boolean | null } | null>(null)
  const [dx, setDx] = React.useState(0)
  const [dragging, setDragging] = React.useState(false)
  const moved = React.useRef(false)

  const onPointerDown = (e: React.PointerEvent) => {
    if (e.button !== 0 || count <= spv) return
    drag.current = { x: e.clientX, y: e.clientY, id: e.pointerId, t: performance.now(), locked: null }
    moved.current = false
  }
  const onPointerMove = (e: React.PointerEvent) => {
    const d = drag.current
    if (!d || d.id !== e.pointerId) return
    const mx = e.clientX - d.x
    const my = e.clientY - d.y
    if (d.locked == null && Math.hypot(mx, my) > 6) {
      d.locked = Math.abs(mx) > Math.abs(my)
      if (d.locked) {
        ;(e.currentTarget as HTMLElement).setPointerCapture(e.pointerId)
        setDragging(true)
      } else drag.current = null
    }
    if (d.locked) {
      moved.current = true
      // rubber band at the edges
      const atEdge = (index === 0 && mx > 0) || (index === maxIndex && mx < 0)
      setDx(atEdge && !wraps ? mx / 3 : mx)
    }
  }
  const endDrag = (e: React.PointerEvent) => {
    const d = drag.current
    drag.current = null
    if (!d || !d.locked) return
    const width = viewport.current?.clientWidth ?? 1
    const slideW = (width - gap * (spv - 1)) / spv + gap
    const mx = e.clientX - d.x
    const velocity = mx / Math.max(1, performance.now() - d.t)
    let steps = Math.round(-mx / slideW)
    if (steps === 0 && (Math.abs(mx) > slideW * 0.15 || Math.abs(velocity) > 0.4)) steps = mx < 0 ? 1 : -1
    setDragging(false)
    setDx(0)
    if (steps) go(index + steps)
  }

  const onKeyDown = (e: React.KeyboardEvent) => {
    if ((e.target as HTMLElement).closest("input,textarea,select,[contenteditable=true]")) return
    if (e.key === "ArrowRight") go(index + 1)
    else if (e.key === "ArrowLeft") go(index - 1)
    else if (e.key === "Home") go(0)
    else if (e.key === "End") go(maxIndex)
    else return
    e.preventDefault()
  }

  const basis = \`calc((100% - \${gap * (spv - 1)}px) / \${spv})\`
  const pages = maxIndex + 1

  return (
    <section
      aria-roledescription="carousel"
      {...props}
      className={cn("group/carousel relative flex w-full min-w-0 flex-col gap-4 [contain:inline-size]", className)}
      onKeyDown={onKeyDown}
      onPointerEnter={(e) => e.pointerType === "mouse" && setHovered(true)}
      onPointerLeave={() => setHovered(false)}
      onFocus={() => setFocused(true)}
      onBlur={(e) => !e.currentTarget.contains(e.relatedTarget as Node) && setFocused(false)}
    >
      <div className="relative">
        <div
          ref={viewport}
          // Paint containment clips the off-screen slides like overflow: hidden, without making the viewport a scroll box.
          className={cn("rounded-xl [contain:paint]", dragging ? "cursor-grabbing" : count > spv && "cursor-grab", viewportClassName)}
          onPointerDown={onPointerDown}
          onPointerMove={onPointerMove}
          onPointerUp={endDrag}
          onPointerCancel={endDrag}
          onClickCapture={(e) => {
            if (moved.current) {
              e.preventDefault()
              e.stopPropagation()
              moved.current = false
            }
          }}
          style={{ touchAction: "pan-y" }}
        >
          <div
            aria-live={autoplay && !paused ? "off" : "polite"}
            className={cn("flex select-none", !dragging && "transition-transform duration-500 ease-out-expo")}
            style={{ gap, transform: \`translate3d(calc(\${-index} * (\${basis} + \${gap}px) + \${dx}px), 0, 0)\` }}
          >
            {slides.map((slide, i) => {
              const visible = i >= index && i < index + spv
              return (
                <div
                  key={i}
                  role="group"
                  aria-roledescription="slide"
                  aria-label={\`\${i + 1} of \${count}\`}
                  aria-hidden={!visible || undefined}
                  inert={!visible || undefined}
                  className={cn("min-w-0 shrink-0 transition-opacity duration-500", !visible && spv > 1 && "opacity-60")}
                  style={{ flexBasis: basis }}
                >
                  {slide}
                </div>
              )
            })}
          </div>
        </div>
        {showArrows && count > spv ? (
          <>
            <AriaButton aria-label="Previous slide" onPress={() => go(index - 1)} isDisabled={!wraps && index === 0} className={cn(navBtn, "absolute left-3 top-1/2 -translate-y-1/2")}>
              <ChevronLeft aria-hidden className="size-4" />
            </AriaButton>
            <AriaButton aria-label="Next slide" onPress={() => go(index + 1)} isDisabled={!wraps && index === maxIndex} className={cn(navBtn, "absolute right-3 top-1/2 -translate-y-1/2")}>
              <ChevronRight aria-hidden className="size-4" />
            </AriaButton>
          </>
        ) : null}
      </div>
      {(showDots || autoplay) && pages > 1 ? (
        <div className="flex items-center justify-center gap-3">
          {autoplay ? (
            <AriaButton
              aria-label={playing ? "Pause autoplay" : "Start autoplay"}
              onPress={() => setPlaying((p) => !p)}
              className="inline-flex size-6 items-center justify-center rounded-full text-muted-foreground outline-none transition-colors data-[hovered]:bg-accent data-[hovered]:text-foreground data-[focus-visible]:ring-2 data-[focus-visible]:ring-ring"
            >
              {playing ? <Pause aria-hidden className="size-3.5" /> : <Play aria-hidden className="size-3.5" />}
            </AriaButton>
          ) : null}
          {showDots ? (
            <div className="flex items-center gap-1.5">
              {Array.from({ length: pages }, (_, i) => (
                <AriaButton
                  key={i}
                  aria-label={\`Go to slide \${i + 1}\`}
                  aria-current={i === index ? "true" : undefined}
                  onPress={() => go(i)}
                  className="group/dot flex h-4 items-center rounded-full px-0.5 outline-none data-[focus-visible]:ring-2 data-[focus-visible]:ring-ring"
                >
                  <span
                    className={cn(
                      "relative block h-1.5 overflow-hidden rounded-full transition-[width,background-color] duration-300 ease-out-expo",
                      i === index ? "w-6 bg-foreground/20" : "w-1.5 bg-foreground/20 group-data-[hovered]/dot:bg-foreground/40",
                    )}
                  >
                    {i === index ? (
                      <span
                        key={\`\${index}-\${paused}\`}
                        className="absolute inset-y-0 left-0 rounded-full bg-foreground"
                        style={
                          autoplay && !paused
                            ? { width: "100%", animation: \`carousel-progress \${interval}ms linear both\` }
                            : { width: "100%" }
                        }
                      />
                    ) : null}
                  </span>
                </AriaButton>
              ))}
            </div>
          ) : null}
        </div>
      ) : null}
      {autoplay ? <style>{\`@keyframes carousel-progress{from{transform:translateX(-100%)}to{transform:none}}\`}</style> : null}
    </section>
  )
}
`;export{e as default};