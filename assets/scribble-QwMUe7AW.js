var e=`// SPDX-License-Identifier: MIT
// Copyright (c) 2026 Senova Systems LLC and contributors
"use client"
import * as React from "react"
import { cn } from "@/lib/utils"

export type ScribbleType = "underline" | "circle" | "highlight" | "strike" | "box"

export interface ScribbleProps extends React.ComponentProps<"span"> {
  /** What to draw around the text. Default "underline". */
  type?: ScribbleType
  /** Ink colour; any CSS colour or token var. Default \`var(--primary)\` (highlight: \`var(--warning)\`). */
  color?: string
  /** Stroke width in px. Default 2.5 (box 2). */
  strokeWidth?: number
  /** How wobbly the line is, 0-2. Default 1. */
  roughness?: number
  /** Seed for the random wobble; same seed, same drawing. Default a stable per-instance id. */
  seed?: number | string
  /** Draw when scrolled into view ("view"), on mount ("mount"), or show it finished (false). Default "view". */
  animate?: "view" | "mount" | false
  /** Seconds before drawing starts. Default 0.1. */
  delay?: number
  /** Seconds the drawing takes. Default 0.8. */
  duration?: number
}

function hashSeed(s: string) {
  let h = 2166136261
  for (let i = 0; i < s.length; i++) h = Math.imul(h ^ s.charCodeAt(i), 16777619)
  return h >>> 0
}

function rng(seed: number) {
  let a = seed || 1
  return () => {
    a = (a + 0x6d2b79f5) | 0
    let t = Math.imul(a ^ (a >>> 15), 1 | a)
    t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t
    return ((t ^ (t >>> 14)) >>> 0) / 4294967296
  }
}

const f = (n: number) => n.toFixed(1)

/** Paths in a 0-100 box (stretched to the text with non-scaling strokes), seeded so each instance is its own drawing. */
function buildPaths(type: ScribbleType, seed: number, rough: number): string[] {
  const r = rng(seed)
  const j = (amt: number) => (r() - 0.5) * 2 * amt * rough
  switch (type) {
    case "underline": {
      const y = 90 + j(2)
      return [
        \`M\${f(-1 + j(1))},\${f(y + j(2))} C\${f(30)},\${f(y - 4 + j(3))} \${f(65)},\${f(y + 4 + j(3))} \${f(101 + j(1))},\${f(y - 2 + j(2))}\`,
        \`M\${f(6 + j(3))},\${f(y + 7 + j(2))} C\${f(38)},\${f(y + 3 + j(3))} \${f(70)},\${f(y + 9 + j(3))} \${f(93 + j(3))},\${f(y + 5 + j(2))}\`,
      ]
    }
    case "strike": {
      const y = 54 + j(3)
      return [\`M\${f(-2 + j(1))},\${f(y + j(4))} C\${f(35)},\${f(y - 6 + j(4))} \${f(65)},\${f(y + 6 + j(4))} \${f(102 + j(1))},\${f(y - 3 + j(4))}\`]
    }
    case "box": {
      const p = (x: number, y: number) => \`\${f(x + j(1.5))},\${f(y + j(3))}\`
      return [
        \`M\${p(-2, 2)} L\${p(102, -1)} L\${p(101, 101)} L\${p(-1, 99)} L\${p(1, -4)}\`,
      ]
    }
    case "circle": {
      // A loop a little past 360 degrees with wobbling radii, so the ends overlap like a real pen circle.
      const pts: string[] = []
      const turns = 1.12 + r() * 0.1
      const start = -2.2 + j(0.3)
      const steps = 28
      for (let i = 0; i <= steps; i++) {
        const t = start + (i / steps) * turns * Math.PI * 2
        const rx = 52 + j(3) + i * 0.12
        const ry = 50 + j(4) - i * 0.08
        pts.push(\`\${f(50 + Math.cos(t) * rx)},\${f(50 + Math.sin(t) * ry)}\`)
      }
      // Smooth through the points with a Catmull-Rom style spline written as cubic Beziers.
      const P = pts.map((s) => s.split(",").map(Number) as [number, number])
      let d = \`M\${f(P[0]![0])},\${f(P[0]![1])}\`
      for (let i = 0; i < P.length - 1; i++) {
        const p0 = P[i - 1] ?? P[i]!, p1 = P[i]!, p2 = P[i + 1]!, p3 = P[i + 2] ?? p2
        d += \` C\${f(p1[0] + (p2[0] - p0[0]) / 6)},\${f(p1[1] + (p2[1] - p0[1]) / 6)} \${f(p2[0] - (p3[0] - p1[0]) / 6)},\${f(p2[1] - (p3[1] - p1[1]) / 6)} \${f(p2[0])},\${f(p2[1])}\`
      }
      return [d]
    }
    case "highlight": {
      // A marker band with a ragged top and bottom edge.
      const top = 22 + j(4), bot = 92 + j(4)
      const n = 6
      let d = \`M\${f(-2 + j(1))},\${f(top + j(5))}\`
      for (let i = 1; i <= n; i++) d += \` L\${f((i / n) * 104 - 2)},\${f(top + j(6))}\`
      d += \` L\${f(103 + j(1))},\${f(bot + j(5))}\`
      for (let i = n - 1; i >= 0; i--) d += \` L\${f((i / n) * 104 - 2)},\${f(bot + j(6))}\`
      return [d + " Z"]
    }
  }
}

const KEYFRAMES =
  "@keyframes senova-scribble-draw{from{stroke-dashoffset:1}to{stroke-dashoffset:0}}" +
  "@keyframes senova-scribble-wipe{from{clip-path:inset(0 100% 0 0)}to{clip-path:inset(0 0 0 0)}}"

// How far the drawing reaches outside the text box, per type.
const INSET: Record<ScribbleType, string> = {
  underline: "-inset-x-[0.15em] top-0 -bottom-[0.3em]",
  strike: "-inset-x-[0.1em] inset-y-0",
  box: "-inset-x-[0.35em] -inset-y-[0.12em]",
  circle: "-inset-x-[0.32em] -inset-y-[0.22em]",
  highlight: "-inset-x-[0.15em] inset-y-0",
}

/**
 * Hand-drawn marks around inline text: underline, circle, highlight, strike or box. Rough organic paths are seeded
 * per instance and draw themselves when scrolled into view. Wrap a word or phrase inside a heading or paragraph.
 */
export function Scribble({
  type = "underline", color, strokeWidth, roughness = 1, seed, animate = "view", delay = 0.1, duration = 0.8,
  className, children, ...props
}: ScribbleProps) {
  const ref = React.useRef<HTMLSpanElement>(null)
  const id = React.useId()
  const [shown, setShown] = React.useState(animate !== "view")
  const numericSeed = typeof seed === "number" ? seed : hashSeed(String(seed ?? id) + type)
  const paths = React.useMemo(() => buildPaths(type, numericSeed, roughness), [type, numericSeed, roughness])
  const ink = color ?? (type === "highlight" ? "var(--warning)" : "var(--primary)")
  const width = strokeWidth ?? (type === "box" ? 2 : 2.5)
  const highlight = type === "highlight"

  React.useEffect(() => {
    if (animate !== "view" || shown) return
    const el = ref.current
    if (!el) return
    const io = new IntersectionObserver(([e]) => { if (e?.isIntersecting) { setShown(true); io.disconnect() } }, { threshold: 0.6 })
    io.observe(el)
    return () => io.disconnect()
  }, [animate, shown])

  const run = animate !== false
  const per = duration / paths.length

  return (
    <span ref={ref} data-slot="scribble" className={cn("relative inline-block", highlight && "isolate", className)} {...props}>
      <style href="senova-scribble" precedence="senova">{KEYFRAMES}</style>
      <span aria-hidden className={cn("pointer-events-none absolute", INSET[type], highlight ? "-z-10" : "z-10")}>
      <svg
        viewBox="0 0 100 100"
        preserveAspectRatio="none"
        className="absolute inset-0 size-full overflow-visible"
        style={{
          color: ink,
          ...(highlight && run
            ? shown
              ? { animation: \`senova-scribble-wipe \${duration}s cubic-bezier(0.65,0,0.35,1) \${delay}s both\` }
              : { clipPath: "inset(0 100% 0 0)" }
            : null),
        }}
      >
        {paths.map((d, i) =>
          highlight ? (
            <path key={i} d={d} fill="currentColor" opacity={0.38} />
          ) : (
            <path
              key={i}
              d={d}
              pathLength={1}
              fill="none"
              stroke="currentColor"
              strokeWidth={width}
              strokeLinecap="round"
              strokeLinejoin="round"
              vectorEffect="non-scaling-stroke"
              style={
                run
                  ? shown
                    ? { strokeDasharray: 1, animation: \`senova-scribble-draw \${per}s cubic-bezier(0.55,0,0.3,1) \${delay + i * per}s both\` }
                    : { strokeDasharray: 1, strokeDashoffset: 1 }
                  : undefined
              }
            />
          ),
        )}
      </svg>
      </span>
      {children}
    </span>
  )
}
`;export{e as default};