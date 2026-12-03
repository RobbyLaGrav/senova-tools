var e=`// SPDX-License-Identifier: MIT
// Copyright (c) 2026 Senova Systems LLC and contributors
"use client"
import * as React from "react"
import { cn } from "@/lib/utils"

export type CursorTone = "chart-1" | "chart-2" | "chart-3" | "chart-4" | "chart-5" | "primary" | "success" | "warning" | "info" | "destructive"

const toneText: Record<CursorTone, string> = {
  "chart-1": "text-chart-1", "chart-2": "text-chart-2", "chart-3": "text-chart-3", "chart-4": "text-chart-4", "chart-5": "text-chart-5",
  primary: "text-primary", success: "text-success", warning: "text-warning", info: "text-info", destructive: "text-destructive",
}
const toneBg: Record<CursorTone, string> = {
  "chart-1": "bg-chart-1 text-white", "chart-2": "bg-chart-2 text-white", "chart-3": "bg-chart-3 text-white", "chart-4": "bg-chart-4 text-warning-foreground", "chart-5": "bg-chart-5 text-white",
  primary: "bg-primary text-primary-foreground", success: "bg-success text-success-foreground", warning: "bg-warning text-warning-foreground", info: "bg-info text-info-foreground", destructive: "bg-destructive text-destructive-foreground",
}

const TONES: CursorTone[] = ["chart-1", "chart-2", "chart-3", "chart-4", "chart-5"]
/** A stable tone per id, so each collaborator keeps their colour across sessions. */
export function toneFor(id: string): CursorTone {
  let h = 0
  for (const c of id) h = (h * 31 + c.charCodeAt(0)) >>> 0
  return TONES[h % TONES.length]!
}

export interface CursorProps extends Omit<React.ComponentProps<"div">, "children"> {
  name: string
  tone?: CursorTone
  /** Optional chat bubble shown instead of the plain name label. */
  message?: string
  /** Fade the cursor (the person has stopped moving). */
  idle?: boolean
  /** Hide the name label and show only the arrow. */
  hideLabel?: boolean
  /** Put the label to the left of the pointer (near a region's right edge). */
  flip?: boolean
}

/**
 * A presentational multiplayer cursor: a pointer arrow with a coloured name pill (or a chat bubble when \`message\` is set).
 * The arrow tip is the element's top-left corner. No hooks and no positioning: place it yourself with \`style\` or a
 * wrapper. LiveCursors renders these for you and flips labels near the right edge.
 */
export function Cursor({ name, tone = "primary", message, idle, hideLabel, flip, className, ...props }: CursorProps) {
  return (
    <div aria-hidden className={cn("pointer-events-none relative size-[18px] transition-opacity duration-500", idle && "opacity-45", className)} {...props}>
      <svg width="18" height="20" viewBox="0 0 18 20" className={cn("-ml-px -mt-px drop-shadow-sm", toneText[tone])}>
        <path d="M1.5 1.5 L16 9.2 L9.4 10.6 L6.2 17.2 Z" fill="currentColor" stroke="var(--color-background)" strokeWidth="1.5" strokeLinejoin="round" />
      </svg>
      {hideLabel ? null : (
        <span
          className={cn(
            "absolute top-4 w-max max-w-48 rounded-full px-2 py-0.5 text-[11px] font-semibold leading-4 shadow-md ring-1 ring-black/5 transition-[left,right]",
            flip ? "right-3" : "left-3",
            message && "rounded-xl px-2.5 py-1.5 text-xs font-medium leading-snug animate-zoom-in",
            message && (flip ? "rounded-tr-sm" : "rounded-tl-sm"),
            toneBg[tone],
          )}
        >
          {message ? (<><span className="block text-[10px] font-semibold opacity-80">{name}</span>{message}</>) : name}
        </span>
      )}
    </div>
  )
}

export interface LiveCursor {
  id: string
  name: string
  /** Horizontal position, 0 to 1 across the region. */
  x: number
  /** Vertical position, 0 to 1 down the region. */
  y: number
  tone?: CursorTone
  message?: string
  idle?: boolean
}

export interface LiveCursorsProps extends Omit<React.ComponentProps<"div">, "onPointerMove"> {
  cursors: LiveCursor[]
  /** Called with the local pointer as 0 to 1 fractions while it moves over the region (broadcast this to peers). */
  onCursorMove?: (point: { x: number; y: number } | null) => void
  /** Glide speed: fraction of the remaining distance covered per frame (0.05 slow, 0.35 snappy). Default 0.18. */
  smoothing?: number
}

/**
 * A region that renders other people's cursors over its children. Positions are fractions (0 to 1) so they survive
 * different screen sizes, and each cursor glides to its latest position with frame-rate independent easing
 * (it snaps when reduced motion is on). Report your own pointer with \`onCursorMove\`.
 */
export function LiveCursors({ cursors, onCursorMove, smoothing = 0.18, className, children, ...props }: LiveCursorsProps) {
  const rootRef = React.useRef<HTMLDivElement>(null)
  const nodes = React.useRef(new Map<string, HTMLDivElement>())
  const pos = React.useRef(new Map<string, { x: number; y: number }>())
  const targets = React.useRef(cursors)
  targets.current = cursors

  React.useEffect(() => {
    let raf = 0
    let last = performance.now()
    const reduce = window.matchMedia("(prefers-reduced-motion: reduce)").matches
    const frame = (now: number) => {
      const dt = Math.min(64, now - last)
      last = now
      const root = rootRef.current
      if (root) {
        const w = root.clientWidth
        const h = root.clientHeight
        const k = reduce ? 1 : 1 - Math.pow(1 - smoothing, dt / 16.67)
        for (const c of targets.current) {
          const el = nodes.current.get(c.id)
          if (!el) continue
          const p = pos.current.get(c.id) ?? { x: c.x, y: c.y }
          p.x += (c.x - p.x) * k
          p.y += (c.y - p.y) * k
          pos.current.set(c.id, p)
          el.style.transform = \`translate3d(\${(p.x * w).toFixed(1)}px, \${(p.y * h).toFixed(1)}px, 0)\`
        }
      }
      raf = requestAnimationFrame(frame)
    }
    raf = requestAnimationFrame(frame)
    return () => cancelAnimationFrame(raf)
  }, [smoothing])

  const report = (e: React.PointerEvent<HTMLDivElement>) => {
    if (!onCursorMove) return
    const r = e.currentTarget.getBoundingClientRect()
    onCursorMove({ x: (e.clientX - r.left) / r.width, y: (e.clientY - r.top) / r.height })
  }

  return (
    <div
      ref={rootRef}
      onPointerMove={report}
      onPointerLeave={onCursorMove ? () => onCursorMove(null) : undefined}
      className={cn("relative overflow-hidden", className)}
      {...props}
    >
      {children}
      {cursors.map((c) => (
        <div
          key={c.id}
          ref={(el) => {
            if (el) nodes.current.set(c.id, el)
            else { nodes.current.delete(c.id); pos.current.delete(c.id) }
          }}
          className="pointer-events-none absolute left-0 top-0 z-20 will-change-transform"
        >
          <Cursor name={c.name} tone={c.tone ?? toneFor(c.id)} message={c.message} idle={c.idle} flip={c.x > 0.72} />
        </div>
      ))}
      <span className="sr-only" role="status" aria-live="polite">
        {cursors.length ? \`\${cursors.length} \${cursors.length === 1 ? "person" : "people"} here: \${cursors.map((c) => c.name).join(", ")}\` : ""}
      </span>
    </div>
  )
}
`;export{e as default};