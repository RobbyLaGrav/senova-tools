// SPDX-License-Identifier: MIT
// Copyright (c) 2026 Senova Systems LLC and contributors
//
// Living Ink primitives: the first pieces of the next Senova design language.
//   Lit         a surface lit by a soft light that follows the pointer (depth from light, not stacked shadows)
//   Numeral     editorial numbers that roll into place digit by digit
//   Spark       a sparkline small enough to sit inside a sentence
//   Who         provenance: who did this, a person (filled) or an agent (outlined)
//   GhostRow    an agent's proposal drawn in place; Tab accepts, Esc dismisses
//   InkButton   quiet button whose ink thickens on hover (variable grade axis) and settles on press
import * as React from "react"
import { motion, AnimatePresence } from "motion/react"

export const cx = (...c: (string | false | null | undefined)[]) => c.filter(Boolean).join(" ")

/** A surface with a pointer-following light and a rim that catches the signal colour near the cursor. */
export function Lit({ as: Tag = "div", className, children, ...rest }: React.HTMLAttributes<HTMLElement> & { as?: React.ElementType }) {
  const ref = React.useRef<HTMLElement>(null)
  const move = (e: React.PointerEvent) => {
    const el = ref.current
    if (!el) return
    const r = el.getBoundingClientRect()
    el.style.setProperty("--mx", `${e.clientX - r.left}px`)
    el.style.setProperty("--my", `${e.clientY - r.top}px`)
  }
  const leave = () => { ref.current?.style.setProperty("--my", "-40%") }
  return <Tag ref={ref} onPointerMove={move} onPointerLeave={leave} className={cx("lit", className)} {...rest}>{children}</Tag>
}

/** Digits roll from 0 to their value with a settle curve. Formatting stays the caller's (pass the string). */
export function Numeral({ value, className }: { value: string; className?: string }) {
  const [on, setOn] = React.useState(false)
  const [done, setDone] = React.useState(false)
  React.useEffect(() => {
    const t = requestAnimationFrame(() => setOn(true))
    const d = setTimeout(() => setDone(true), 900 + value.length * 45 + 50)
    return () => { cancelAnimationFrame(t); clearTimeout(d) }
  }, [value])
  // Once the digits have rolled in, swap to plain text so the numeral's own spacing (not the roll columns) shows.
  if (done) return <span className={cx("numeral", className)}>{value}</span>
  return (
    <span className={cx("numeral inline-flex items-baseline", className)} aria-label={value}>
      {[...value].map((ch, i) => /\d/.test(ch) ? (
        <span key={i} aria-hidden className="roll">
          <span style={{ transform: `translateY(-${on ? Number(ch) : 0}em)`, transitionDelay: `${i * 45}ms` }}>
            {Array.from({ length: 10 }, (_, d) => <span key={d} className="block h-[1em]">{d}</span>)}
          </span>
        </span>
      ) : <span key={i} aria-hidden>{ch}</span>)}
    </span>
  )
}

/** A word-sized sparkline that sits on the text baseline. */
export function Spark({ data, className, tone = "signal" }: { data: number[]; className?: string; tone?: "signal" | "ink" | "calm" }) {
  const w = 56, h = 16, min = Math.min(...data), max = Math.max(...data)
  const pts = data.map((v, i) => [(i / (data.length - 1)) * w, h - 2 - ((v - min) / (max - min || 1)) * (h - 4)] as const)
  const d = pts.map(([x, y], i) => `${i ? "L" : "M"}${x.toFixed(1)} ${y.toFixed(1)}`).join(" ")
  const color = tone === "signal" ? "var(--color-signal)" : tone === "calm" ? "var(--color-calm)" : "var(--color-ink-2)"
  const last = pts[pts.length - 1]!
  return (
    <svg viewBox={`0 0 ${w} ${h}`} width={w} height={h} aria-hidden className={cx("inline-block align-[-2px]", className)}>
      <motion.path d={d} fill="none" stroke={color} strokeWidth={1.6} strokeLinecap="round" strokeLinejoin="round"
        initial={{ pathLength: 0 }} animate={{ pathLength: 1 }} transition={{ duration: 1.1, ease: [0.2, 0.9, 0.1, 1] }} />
      <circle cx={last[0]} cy={last[1]} r={2.2} fill={color} />
    </svg>
  )
}

/** Provenance: people are filled discs, agents are outlined diamonds. Always say who did what. */
export function Who({ name, agent, className }: { name: string; agent?: boolean; className?: string }) {
  const initials = name.split(" ").map((p) => p[0]).join("").slice(0, 2)
  return (
    <span className={cx("inline-flex items-center gap-1.5 align-middle", className)}>
      {agent ? (
        <span aria-hidden className="grid size-[18px] rotate-45 place-items-center rounded-[4px] border-[1.5px] border-ink-2/60">
          <span className="-rotate-45 font-mono text-[8px] font-semibold text-ink-2">AI</span>
        </span>
      ) : (
        <span aria-hidden className="grid size-[20px] place-items-center rounded-full bg-ink text-[9px] font-semibold tracking-wide text-paper">{initials}</span>
      )}
      <span className="font-medium">{name}</span>
    </span>
  )
}

/** A proposal from an agent, drawn where it would land. Tab (or the button) accepts; Esc dismisses. */
export function GhostRow({ children, reason, onAccept, onDismiss, autoFocus }: {
  children: React.ReactNode; reason: string; onAccept: () => void; onDismiss: () => void; autoFocus?: boolean
}) {
  const ref = React.useRef<HTMLDivElement>(null)
  React.useEffect(() => { if (autoFocus) ref.current?.focus({ preventScroll: true }) }, [autoFocus])
  return (
    <motion.div ref={ref} tabIndex={0} role="group" aria-label={`Suggestion: ${reason}. Tab to accept, Escape to dismiss.`}
      onKeyDown={(e) => { if (e.key === "Tab") { e.preventDefault(); onAccept() } if (e.key === "Escape") onDismiss() }}
      layout initial={{ opacity: 0, y: -6 }} animate={{ opacity: 1, y: 0 }} exit={{ opacity: 0, scale: 0.98 }}
      className="ghost group rounded-2xl p-3 outline-none focus-visible:ring-2 focus-visible:ring-signal/40">
      <div className="text-ink-2/80">{children}</div>
      <div className="mt-2 flex items-start gap-1.5 text-[11px] leading-snug text-ink-3">
        <Who name="Agent" agent className="shrink-0 text-ink-2" />
      </div>
      <p className="mt-1 text-[11.5px] leading-snug text-ink-2">{reason}</p>
      <div className="mt-2.5 flex flex-wrap items-center gap-1.5 text-[11px]">
        <button onClick={onAccept} className="rounded-full bg-ink px-2.5 py-1 font-medium text-paper transition active:scale-95">Accept <kbd className="ml-1 font-mono opacity-60">Tab</kbd></button>
        <button onClick={onDismiss} className="rounded-full px-2 py-1 text-ink-3 transition hover:bg-paper-3">Dismiss</button>
      </div>
    </motion.div>
  )
}

/** Quiet button. Ink thickens on hover via the grade axis (no layout shift); press settles with a spring. */
export function InkButton({ children, tone = "ink", className, ...rest }: React.ButtonHTMLAttributes<HTMLButtonElement> & { tone?: "ink" | "signal" | "quiet" }) {
  const tones = {
    ink: "bg-ink text-paper",
    signal: "bg-signal text-white shadow-[0_0_0_4px_var(--color-signal-soft)]",
    quiet: "bg-transparent text-ink ring-1 ring-hair hover:ring-ink-3",
  }
  return (
    <motion.button whileTap={{ scale: 0.96 }} transition={{ type: "spring", stiffness: 600, damping: 30 }}
      className={cx("breathe inline-flex h-9 items-center gap-2 rounded-full px-4 text-sm font-medium outline-none focus-visible:ring-2 focus-visible:ring-signal/50", tones[tone], className)} {...(rest as object)}>
      {children}
    </motion.button>
  )
}

export { AnimatePresence, motion }
