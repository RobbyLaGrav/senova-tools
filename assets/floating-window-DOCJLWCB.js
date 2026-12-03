var e=`// SPDX-License-Identifier: MIT
// Copyright (c) 2026 Senova Systems LLC and contributors
"use client"
import * as React from "react"
import { mergeProps, useFocusRing, useMove } from "react-aria"
import { cn } from "@/lib/utils"

export interface FloatingWindowProps extends Omit<React.ComponentProps<"div">, "title"> {
  /** Handwritten title in the window bar; also names the move handle for screen readers. */
  title: string
  /** Resting tilt in degrees; straightens on hover and while dragging. Default 0. */
  rotate?: number
  /** Gentle idle bob. Default true. */
  float?: boolean
  /** Px the window shifts against the cursor for depth; 0 turns parallax off. Default 14. */
  parallax?: number
  /** Allow dragging (pointer) and moving with arrow keys on the focused title bar. Default true. */
  draggable?: boolean
  /** Keep the window inside its offset parent while dragging. Default true. */
  constrain?: boolean
  /** Starting offset in px from where it is laid out. */
  defaultOffset?: { x: number; y: number }
  /** Called after each move with the new offset. */
  onOffsetChange?: (offset: { x: number; y: number }) => void
  /** Class for the content area under the window bar. */
  contentClassName?: string
}

const KEYFRAMES = "@keyframes senova-window-float{50%{transform:translateY(-7px) rotate(var(--fw-sway,0.6deg))}}"

// The most recently moved window stacks on top. Module state, not a side effect.
let topZ = 1

/**
 * A card with window chrome (three dots and a handwritten title) that floats idly, shifts with the cursor for depth
 * and can be dragged. The title bar is a focusable handle: arrow keys move it 10px (Shift for 40px). Put working
 * widgets inside; place several in a \`relative\` stage for a hero collage.
 */
export function FloatingWindow({
  title, rotate = 0, float = true, parallax = 14, draggable = true, constrain = true, defaultOffset,
  onOffsetChange, className, contentClassName, children, style, ...props
}: FloatingWindowProps) {
  const rootRef = React.useRef<HTMLDivElement>(null)
  const parallaxRef = React.useRef<HTMLDivElement>(null)
  const [offset, setOffset] = React.useState(defaultOffset ?? { x: 0, y: 0 })
  const [dragging, setDragging] = React.useState(false)
  const [z, setZ] = React.useState(0)
  const bounds = React.useRef<{ minX: number; maxX: number; minY: number; maxY: number } | null>(null)
  const live = React.useRef(offset)
  live.current = offset

  const measureBounds = () => {
    const el = rootRef.current
    const parent = el?.offsetParent as HTMLElement | null
    if (!el || !parent || !constrain) return (bounds.current = null)
    const p = parent.getBoundingClientRect()
    const r = el.getBoundingClientRect()
    const { x, y } = live.current
    bounds.current = { minX: x - (r.left - p.left), maxX: x + (p.right - r.right), minY: y - (r.top - p.top), maxY: y + (p.bottom - r.bottom) }
  }
  const clamp = (v: number, lo: number, hi: number) => (lo > hi ? v : Math.min(hi, Math.max(lo, v)))

  const { moveProps } = useMove({
    onMoveStart() {
      measureBounds()
      setDragging(true)
      setZ(++topZ)
    },
    onMove(e) {
      const k = e.pointerType === "keyboard" ? (e.shiftKey ? 40 : 10) : 1
      const b = bounds.current
      const nx = live.current.x + e.deltaX * k
      const ny = live.current.y + e.deltaY * k
      const next = b ? { x: clamp(nx, b.minX, b.maxX), y: clamp(ny, b.minY, b.maxY) } : { x: nx, y: ny }
      live.current = next
      setOffset(next)
      onOffsetChange?.(next)
    },
    onMoveEnd() {
      setDragging(false)
    },
  })
  const { focusProps, isFocusVisible } = useFocusRing()

  // Cursor parallax: eases toward the pointer's position inside the offset parent.
  React.useEffect(() => {
    const el = parallaxRef.current
    if (!el || !parallax) return
    const reduce = window.matchMedia("(prefers-reduced-motion: reduce)")
    let tx = 0, ty = 0, x = 0, y = 0, frame = 0
    const step = () => {
      frame = 0
      x += (tx - x) * 0.08
      y += (ty - y) * 0.08
      el.style.transform = \`translate3d(\${x.toFixed(2)}px, \${y.toFixed(2)}px, 0)\`
      if (Math.abs(tx - x) > 0.05 || Math.abs(ty - y) > 0.05) frame = requestAnimationFrame(step)
    }
    const onMove = (e: PointerEvent) => {
      if (e.pointerType === "touch" || reduce.matches) return
      const stage = (rootRef.current?.offsetParent as HTMLElement | null) ?? document.body
      const r = stage.getBoundingClientRect()
      const nx = (e.clientX - r.left) / r.width - 0.5
      const ny = (e.clientY - r.top) / r.height - 0.5
      const inside = Math.abs(nx) <= 0.6 && Math.abs(ny) <= 0.6
      tx = inside ? -nx * parallax * 2 : 0
      ty = inside ? -ny * parallax * 2 : 0
      if (!frame) frame = requestAnimationFrame(step)
    }
    window.addEventListener("pointermove", onMove, { passive: true })
    return () => { cancelAnimationFrame(frame); window.removeEventListener("pointermove", onMove) }
  }, [parallax])

  const handleProps = draggable
    ? mergeProps(moveProps, focusProps, {
        tabIndex: 0,
        role: "button",
        "aria-label": \`Move \${title} window\`,
        "aria-roledescription": "draggable window",
        onPointerDown: () => setZ(++topZ),
      })
    : {}

  return (
    <div
      ref={rootRef}
      data-slot="floating-window"
      className={cn("relative w-fit", className)}
      style={{ transform: \`translate3d(\${offset.x}px, \${offset.y}px, 0)\`, zIndex: z || undefined, ...style }}
      {...props}
    >
      <style href="senova-floating-window" precedence="senova">{KEYFRAMES}</style>
      <div ref={parallaxRef} className="will-change-transform">
        <div
          className={cn(float && !dragging && "motion-safe:animate-[senova-window-float_6.5s_ease-in-out_infinite]")}
          style={{ "--fw-sway": \`\${rotate >= 0 ? 0.6 : -0.6}deg\`, animationDelay: \`\${-Math.abs(rotate) * 1.3}s\` } as React.CSSProperties}
        >
          <div
            data-dragging={dragging || undefined}
            className={cn(
              "group/window overflow-hidden rounded-xl border bg-card/90 text-card-foreground shadow-lg backdrop-blur-md",
              "transition-[transform,box-shadow] duration-500 ease-[cubic-bezier(0.34,1.56,0.64,1)]",
              "hover:![transform:rotate(0deg)_scale(1.02)] data-[dragging]:![transform:rotate(0deg)_scale(1.05)] data-[dragging]:shadow-xl",
              isFocusVisible && "ring-[3px] ring-ring",
            )}
            style={{ transform: \`rotate(\${rotate}deg)\` }}
          >
            <div
              {...handleProps}
              className={cn(
                "flex items-center gap-1.5 border-b bg-muted/60 px-3 py-2 outline-none select-none",
                draggable && "cursor-grab touch-none active:cursor-grabbing",
              )}
            >
              <span className="size-2.5 rounded-full bg-destructive/70" />
              <span className="size-2.5 rounded-full bg-warning/80" />
              <span className="size-2.5 rounded-full bg-success/70" />
              <span
                className="ml-2 truncate text-[15px] leading-none text-muted-foreground"
                style={{ fontFamily: "var(--font-hand, 'Caveat', 'Segoe Print', 'Bradley Hand', cursive)" }}
              >
                {title}
              </span>
            </div>
            <div className={cn("p-4", contentClassName)}>{children}</div>
          </div>
        </div>
      </div>
    </div>
  )
}
`;export{e as default};