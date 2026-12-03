var e=`// SPDX-License-Identifier: MIT
// Copyright (c) 2026 Senova Systems LLC and contributors
"use client"
import * as React from "react"
import { cn } from "@/lib/utils"

export type AnnotationPlacement = "top" | "top-start" | "top-end" | "bottom" | "bottom-start" | "bottom-end" | "left" | "right"

export interface AnnotationProps extends React.ComponentProps<"span"> {
  /** The handwritten note. */
  label: React.ReactNode
  /** Where the note sits relative to the target (children). Default "top-end". */
  placement?: AnnotationPlacement
  /** Ink colour; any CSS colour or token var. Default \`var(--primary)\`. */
  color?: string
  /** Flip which way the arrow bows. */
  flip?: boolean
  /** Extra space between the arrow tip and the target, in px. Default 4. */
  offset?: number
  /** Draw the arrow when it scrolls into view ("view"), on mount ("mount"), or show it finished (false). Default "view". */
  animate?: "view" | "mount" | false
  /** Seconds before drawing starts. Default 0.2. */
  delay?: number
  /** Tilt of the note in degrees. Default -3. */
  tilt?: number
  /** Class for the label. */
  labelClassName?: string
}

type Geo = { w: number; h: number; s: [number, number]; e: [number, number]; box: string; dir: string; align: string }

// Each placement: the svg size, the arrow's start (near the label) and end (at the target), and where the note sits.
const GEO: Record<AnnotationPlacement, Geo> = {
  top: { w: 56, h: 52, s: [24, 4], e: [30, 48], box: "bottom-full left-1/2 -translate-x-1/2", dir: "flex-col", align: "items-center" },
  "top-start": { w: 64, h: 52, s: [8, 6], e: [56, 48], box: "bottom-full right-full translate-x-8", dir: "flex-col", align: "items-end" },
  "top-end": { w: 64, h: 52, s: [56, 6], e: [8, 48], box: "bottom-full left-full -translate-x-8", dir: "flex-col", align: "items-start" },
  bottom: { w: 56, h: 52, s: [24, 48], e: [30, 4], box: "top-full left-1/2 -translate-x-1/2", dir: "flex-col-reverse", align: "items-center" },
  "bottom-start": { w: 64, h: 52, s: [8, 46], e: [56, 4], box: "top-full right-full translate-x-8", dir: "flex-col-reverse", align: "items-end" },
  "bottom-end": { w: 64, h: 52, s: [56, 46], e: [8, 4], box: "top-full left-full -translate-x-8", dir: "flex-col-reverse", align: "items-start" },
  left: { w: 64, h: 44, s: [4, 14], e: [60, 28], box: "right-full top-1/2 -translate-y-1/2", dir: "flex-row", align: "items-center" },
  right: { w: 64, h: 44, s: [60, 14], e: [4, 28], box: "left-full top-1/2 -translate-y-1/2", dir: "flex-row-reverse", align: "items-center" },
}

const PAD: Record<AnnotationPlacement, string> = {
  top: "pb-[var(--ann-gap)]", "top-start": "pb-[var(--ann-gap)]", "top-end": "pb-[var(--ann-gap)]",
  bottom: "pt-[var(--ann-gap)]", "bottom-start": "pt-[var(--ann-gap)]", "bottom-end": "pt-[var(--ann-gap)]",
  left: "pr-[var(--ann-gap)]", right: "pl-[var(--ann-gap)]",
}

const KEYFRAMES =
  "@keyframes senova-ann-draw{from{stroke-dashoffset:1}to{stroke-dashoffset:0}}" +
  "@keyframes senova-ann-in{from{opacity:0;transform:translateY(4px) rotate(var(--ann-tilt))}to{opacity:1;transform:rotate(var(--ann-tilt))}}"

/** Builds a curvy hand-drawn arrow: a quadratic stroke that bows sideways, plus a two-stroke arrowhead. */
function arrowPaths({ s, e }: Geo, flip: boolean) {
  const [sx, sy] = s
  const [ex, ey] = e
  const mx = (sx + ex) / 2, my = (sy + ey) / 2
  const dx = ex - sx, dy = ey - sy
  const len = Math.hypot(dx, dy) || 1
  const bow = (flip ? -1 : 1) * len * 0.42
  const cx = mx - (dy / len) * bow, cy = my + (dx / len) * bow
  const body = \`M\${sx},\${sy} Q\${cx.toFixed(1)},\${cy.toFixed(1)} \${ex},\${ey}\`
  const ang = Math.atan2(ey - cy, ex - cx)
  const head = (da: number) => {
    const a = ang + Math.PI + da
    return \`\${(ex + Math.cos(a) * 9).toFixed(1)},\${(ey + Math.sin(a) * 9).toFixed(1)}\`
  }
  return { body, head: \`M\${head(0.5)} L\${ex},\${ey} L\${head(-0.45)}\` }
}

/**
 * A handwritten note with a hand-drawn arrow pointing at its children (the target). The arrow draws itself with a
 * stroke-dash animation when it scrolls into view. The label uses \`--font-hand\` (Caveat) with a handwriting
 * fallback stack. Decorative arrow is hidden from screen readers; the label is real text.
 */
export function Annotation({
  label, placement = "top-end", color = "var(--primary)", flip = false, offset = 4, animate = "view", delay = 0.2,
  tilt = -3, labelClassName, className, children, style, ...props
}: AnnotationProps) {
  const ref = React.useRef<HTMLSpanElement>(null)
  const [shown, setShown] = React.useState(animate !== "view")
  const geo = GEO[placement]
  const { body, head } = arrowPaths(geo, flip)

  React.useEffect(() => {
    if (animate !== "view" || shown) return
    const el = ref.current
    if (!el) return
    const io = new IntersectionObserver(([e]) => { if (e?.isIntersecting) { setShown(true); io.disconnect() } }, { threshold: 0.4 })
    io.observe(el)
    return () => io.disconnect()
  }, [animate, shown])

  const run = animate !== false
  const draw = (d: number, dur: number): React.CSSProperties =>
    run
      ? shown
        ? { strokeDasharray: 1, animation: \`senova-ann-draw \${dur}s cubic-bezier(0.65,0,0.35,1) \${d}s both\` }
        : { strokeDasharray: 1, strokeDashoffset: 1 }
      : {}

  return (
    <span
      ref={ref}
      data-slot="annotation"
      className={cn("relative inline-block", className)}
      style={{ "--ann-gap": \`\${offset}px\`, "--ann-tilt": \`\${tilt}deg\`, ...style } as React.CSSProperties}
      {...props}
    >
      <style href="senova-annotation" precedence="senova">{KEYFRAMES}</style>
      {children}
      <span className={cn("pointer-events-none absolute z-10 flex w-max gap-0.5", geo.box, geo.dir, geo.align, PAD[placement])} style={{ color }}>
        <span
          role="note"
          className={cn("max-w-[14rem] text-xl leading-[1.05] whitespace-pre-line", labelClassName)}
          style={{
            fontFamily: "var(--font-hand, 'Caveat', 'Segoe Print', 'Bradley Hand', 'Comic Sans MS', cursive)",
            transform: \`rotate(\${tilt}deg)\`,
            ...(run ? (shown ? { animation: \`senova-ann-in 0.5s cubic-bezier(0.16,1,0.3,1) \${delay}s both\` } : { opacity: 0 }) : {}),
          }}
        >
          {label}
        </span>
        <svg aria-hidden width={geo.w} height={geo.h} viewBox={\`0 0 \${geo.w} \${geo.h}\`} fill="none" stroke="currentColor" strokeWidth={2} strokeLinecap="round" strokeLinejoin="round" className="shrink-0 overflow-visible">
          <path d={body} pathLength={1} style={draw(delay + 0.15, 0.6)} />
          <path d={head} pathLength={1} style={draw(delay + 0.7, 0.25)} />
        </svg>
      </span>
    </span>
  )
}
`;export{e as default};