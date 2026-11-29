// SPDX-License-Identifier: MIT
// Copyright (c) 2026 Senova Systems LLC and contributors
//
// Field Notes ink kit: hand-drawn marks (loops, arrows, checks, sparklines) and provenance stamps.
import * as React from "react"
import { motion, useReducedMotion } from "motion/react"
import { initials } from "../data"

/** Small deterministic PRNG so every hand-drawn mark looks the same on every render. */
export function rng(seed: number) {
  let s = seed >>> 0 || 1
  return () => ((s = (s * 1664525 + 1013904223) >>> 0) / 4294967296)
}
export function hash(str: string) {
  let h = 2166136261
  for (let i = 0; i < str.length; i++) h = Math.imul(h ^ str.charCodeAt(i), 16777619)
  return h >>> 0
}

/** Catmull-Rom through points, written as cubic Béziers: a smooth line that still wobbles like a pen. */
export function smooth(pts: [number, number][]) {
  if (pts.length < 2) return ""
  let d = `M${pts[0][0].toFixed(1)} ${pts[0][1].toFixed(1)}`
  for (let i = 0; i < pts.length - 1; i++) {
    const p0 = pts[i - 1] ?? pts[i], p1 = pts[i], p2 = pts[i + 1], p3 = pts[i + 2] ?? p2
    const c1 = [p1[0] + (p2[0] - p0[0]) / 6, p1[1] + (p2[1] - p0[1]) / 6]
    const c2 = [p2[0] - (p3[0] - p1[0]) / 6, p2[1] - (p3[1] - p1[1]) / 6]
    d += ` C${c1[0].toFixed(1)} ${c1[1].toFixed(1)} ${c2[0].toFixed(1)} ${c2[1].toFixed(1)} ${p2[0].toFixed(1)} ${p2[1].toFixed(1)}`
  }
  return d
}

/** A loop drawn around a w×h box, the way an editor circles something: starts top-left, overshoots, never quite closes. */
export function loopPath(w: number, h: number, seed = 7, pad = 12, square = 1) {
  const r = rng(seed)
  const cx = w / 2, cy = h / 2, rx = w / 2 + pad, ry = h / 2 + pad
  const pts: [number, number][] = []
  const start = Math.PI * 1.08, turns = Math.PI * 2 + 0.55, n = 30
  for (let i = 0; i <= n; i++) {
    const t = i / n, a = start + t * turns
    const grow = 1 + t * 0.045 + (r() - 0.5) * 0.03
    // square < 1 makes a squarish loop (superellipse) so a card's corners stay inside the line.
    const c = Math.cos(a), sn = Math.sin(a)
    const sx = Math.sign(c) * Math.abs(c) ** square, sy = Math.sign(sn) * Math.abs(sn) ** square
    pts.push([cx + sx * rx * grow, cy + sy * ry * (grow + (r() - 0.5) * 0.04) - t * 3])
  }
  return smooth(pts)
}

type DrawProps = { delay?: number; duration?: number; className?: string }

/** A path that draws itself in, unless the reader prefers no motion. */
export function InkPath({ d, delay = 0, duration = 0.9, stroke, strokeWidth = 2, opacity = 1, className }: { d: string; stroke: string; strokeWidth?: number; opacity?: number } & DrawProps) {
  const still = useReducedMotion()
  return (
    <motion.path
      d={d}
      fill="none"
      stroke={stroke}
      strokeWidth={strokeWidth}
      strokeLinecap="round"
      strokeLinejoin="round"
      className={className}
      initial={still ? false : { pathLength: 0, opacity: 0 }}
      animate={{ pathLength: 1, opacity }}
      exit={still ? undefined : { opacity: 0, transition: { duration: 0.25 } }}
      transition={{ pathLength: { delay, duration, ease: [0.45, 0.05, 0.25, 1] }, opacity: { delay, duration: 0.05 } }}
    />
  )
}

/** A checkmark drawn by hand. */
export function HandCheck({ size = 22, delay = 0.45, color = "var(--fn-sage)" }: { size?: number; delay?: number; color?: string }) {
  return (
    <svg width={size} height={size} viewBox="0 0 24 24" aria-hidden="true" className="overflow-visible">
      <InkPath d="M3.5 13.2 C5.5 14.4 7.4 16.6 9.1 19.4 C11.6 12.8 15.6 7.6 21.2 3.6" stroke={color} strokeWidth={2.6} delay={delay} duration={0.55} />
    </svg>
  )
}

/** A person's provenance: their initials in an inked circle, like a rubber stamp. */
export function PersonStamp({ name, size = 26, tilt = 0 }: { name: string; size?: number; tilt?: number }) {
  const seed = hash(name)
  const d = React.useMemo(() => loopPath(size - 8, size - 8, seed % 97, 2.4), [size, seed])
  return (
    <span className="relative inline-grid shrink-0 place-items-center text-[var(--fn-ink)]" style={{ width: size, height: size, transform: `rotate(${tilt || ((seed % 9) - 4)}deg)` }} title={name}>
      <svg width={size} height={size} viewBox={`-4 -4 ${size} ${size}`} aria-hidden="true" className="absolute inset-0 overflow-visible">
        <path d={d} fill="none" stroke="currentColor" strokeWidth={1.4} strokeLinecap="round" opacity={0.85} />
      </svg>
      <span className="relative font-semibold tracking-[0.04em]" style={{ fontSize: size * 0.36 }} aria-hidden="true">{initials(name)}</span>
      <span className="sr-only">{name}</span>
    </span>
  )
}

/** The agent's provenance: a five-stroke inked asterisk with a seed at its heart. No circle, so it never reads as a person. */
export function AgentMark({ size = 26, label = true }: { size?: number; label?: boolean }) {
  return (
    <span className="relative inline-grid shrink-0 place-items-center text-[var(--fn-clay)]" style={{ width: size, height: size }} title="Agent">
      <svg width={size} height={size} viewBox="0 0 24 24" aria-hidden="true">
        <g stroke="currentColor" strokeWidth={2.1} strokeLinecap="round" fill="none">
          <path d="M12 3.2 C12.2 6.4 12.1 8.6 12 10.3" />
          <path d="M20.3 9.3 C17.6 10.2 15.4 10.9 13.7 11.5" />
          <path d="M17.3 19.6 C15.6 17.2 14.4 15.4 13.2 13.6" />
          <path d="M6.6 19.7 C8.3 17.3 9.5 15.4 10.7 13.7" />
          <path d="M3.6 9.4 C6.4 10.2 8.5 10.9 10.3 11.6" />
        </g>
        <circle cx="12" cy="12" r="1.7" fill="currentColor" />
      </svg>
      {label && <span className="sr-only">Agent</span>}
    </span>
  )
}

export function Who({ name, agent, size }: { name: string; agent?: boolean; size?: number }) {
  return agent ? <AgentMark size={size} /> : <PersonStamp name={name} size={size} />
}

/** A sketched sparkline: a pencil line with a dot on today's value. */
export function Sketchline({ data, w = 120, h = 34, color = "var(--fn-ink)", invert }: { data: number[]; w?: number; h?: number; color?: string; invert?: boolean }) {
  const min = Math.min(...data), max = Math.max(...data)
  const pts = data.map((v, i) => {
    const y = (v - min) / (max - min || 1)
    return [4 + (i / (data.length - 1)) * (w - 8), 4 + (invert ? y : 1 - y) * (h - 8)] as [number, number]
  })
  const last = pts[pts.length - 1]
  return (
    <svg width={w} height={h} viewBox={`0 0 ${w} ${h}`} aria-hidden="true" className="overflow-visible">
      <line x1={2} x2={w - 2} y1={h - 1} y2={h - 1.6} stroke="var(--fn-hair)" strokeWidth={1} />
      <InkPath d={smooth(pts)} stroke={color} strokeWidth={1.6} delay={0.3} duration={1.1} />
      <circle cx={last[0]} cy={last[1]} r={2.6} fill={color} />
    </svg>
  )
}
