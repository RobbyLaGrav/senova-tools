// SPDX-License-Identifier: MIT
// Copyright (c) 2026 Senova Systems LLC and contributors
//
// Fluid direction: shared parts (icons, orb, rings, deal card, toggle, segments).
import * as React from "react"
import { motion } from "motion/react"
import { initials, money, type Deal } from "../data"

export const spring = { type: "spring", stiffness: 380, damping: 34, mass: 0.9 } as const
export const softSpring = { type: "spring", stiffness: 220, damping: 30 } as const

export const cx = (...c: (string | false | null | undefined)[]) => c.filter(Boolean).join(" ")

/* ── Icons: drawn on a 20px grid, 1.6 stroke, round caps. ── */
type IconName = "today" | "pipeline" | "people" | "inbox" | "reports" | "settings" | "check" | "close" | "arrow" | "spark" | "search" | "return"
const PATHS: Record<IconName, React.ReactNode> = {
  today: <><circle cx="10" cy="10" r="3.4" /><path d="M10 2.5v1.6M10 15.9v1.6M2.5 10h1.6M15.9 10h1.6M4.7 4.7l1.1 1.1M14.2 14.2l1.1 1.1M4.7 15.3l1.1-1.1M14.2 5.8l1.1-1.1" /></>,
  pipeline: <><rect x="2.8" y="3.5" width="4" height="13" rx="2" /><rect x="8.2" y="3.5" width="4" height="9" rx="2" /><rect x="13.6" y="3.5" width="3.6" height="6" rx="1.8" /></>,
  people: <><circle cx="8" cy="7" r="3" /><path d="M2.8 16.2c.7-2.7 2.7-4.2 5.2-4.2s4.5 1.5 5.2 4.2" /><path d="M13.4 4.4a2.7 2.7 0 0 1 0 5.2M15 12.4c1.2.6 2 1.8 2.3 3.6" /></>,
  inbox: <><path d="M3 11.5 5 4.5h10l2 7v3.2a1.8 1.8 0 0 1-1.8 1.8H4.8A1.8 1.8 0 0 1 3 14.7z" /><path d="M3 11.5h4l1 2h4l1-2h4" /></>,
  reports: <><path d="M3.5 15a6.5 6.5 0 1 1 13 0" /><path d="m10 15 3-4.5" /></>,
  settings: <><path d="M4 5.5h7M15 5.5h1M4 14.5h1M9 14.5h7" /><circle cx="13" cy="5.5" r="2" /><circle cx="7" cy="14.5" r="2" /></>,
  check: <path d="m4.5 10.5 3.5 3.5 7.5-8" />,
  close: <path d="m5.5 5.5 9 9M14.5 5.5l-9 9" />,
  arrow: <path d="M4 10h11.5M11 5.5l4.5 4.5-4.5 4.5" />,
  spark: <path d="M10 3c.6 3.6 1.9 5.2 5.5 6-3.6.8-4.9 2.4-5.5 6-.6-3.6-1.9-5.2-5.5-6 3.6-.8 4.9-2.4 5.5-6Z" />,
  search: <><circle cx="9" cy="9" r="5" /><path d="m13 13 3.5 3.5" /></>,
  return: <path d="M15.5 4.5v5a2 2 0 0 1-2 2h-9M8 8l-3.5 3.5L8 15" />,
}
export function Icon({ name, size = 18, className }: { name: IconName; size?: number; className?: string }) {
  return (
    <svg aria-hidden="true" width={size} height={size} viewBox="0 0 20 20" fill="none" stroke="currentColor" strokeWidth={1.6} strokeLinecap="round" strokeLinejoin="round" className={className}>
      {PATHS[name]}
    </svg>
  )
}

export function Mark({ size = 28 }: { size?: number }) {
  return (
    <svg aria-hidden="true" width={size} height={size} viewBox="0 0 32 32">
      <defs>
        <linearGradient id="fl-mark" x1="0" y1="0" x2="1" y2="1">
          <stop offset="0" stopColor="#2fa39b" />
          <stop offset="1" stopColor="#0e4f5c" />
        </linearGradient>
      </defs>
      <rect width="32" height="32" rx="11" fill="url(#fl-mark)" />
      <path d="M8 21c3.2-1.2 4.4-9 8-9s4.8 7.8 8 9" fill="none" stroke="#fff" strokeWidth="2.4" strokeLinecap="round" />
    </svg>
  )
}

export function Orb({ size = 22, warm }: { size?: number; warm?: boolean }) {
  return <span aria-hidden="true" className={cx("fl-orb", warm && "warm")} style={{ width: size, height: size }} />
}

export function Avatar({ name, size = 22 }: { name: string; size?: number }) {
  if (name === "Agent") return <Orb size={size - 4} />
  return <span aria-hidden="true" className="fl-avatar" style={{ width: size, height: size, fontSize: size * 0.44 }}>{initials(name)}</span>
}

/* ── Metric ring: a soft 270° arc. ── */
export function Ring({ pct, size = 112, stroke = 9, tone = "calm", children }: { pct: number; size?: number; stroke?: number; tone?: "calm" | "warm"; children?: React.ReactNode }) {
  const r = (size - stroke) / 2
  const c = 2 * Math.PI * r
  const arc = c * 0.75
  const id = React.useId().replace(/:/g, "")
  const [a, b] = tone === "warm" ? ["#f3a46f", "#d9692b"] : ["#7fd0c5", "#0e6b67"]
  return (
    <div className="relative grid place-items-center" style={{ width: size, height: size }}>
      <svg aria-hidden="true" width={size} height={size} viewBox={`0 0 ${size} ${size}`} style={{ transform: "rotate(135deg)" }} className="absolute inset-0">
        <defs>
          <linearGradient id={id} x1="0" y1="0" x2="1" y2="1"><stop offset="0" stopColor={a} /><stop offset="1" stopColor={b} /></linearGradient>
        </defs>
        <circle cx={size / 2} cy={size / 2} r={r} fill="none" stroke="rgb(17 19 24 / 0.07)" strokeWidth={stroke} strokeLinecap="round" strokeDasharray={`${arc} ${c}`} />
        <motion.circle
          cx={size / 2} cy={size / 2} r={r} fill="none" stroke={`url(#${id})`} strokeWidth={stroke} strokeLinecap="round"
          initial={{ strokeDasharray: `0 ${c}` }}
          whileInView={{ strokeDasharray: `${arc * Math.max(0.02, Math.min(1, pct))} ${c}` }}
          viewport={{ once: true }}
          transition={{ type: "spring", stiffness: 60, damping: 18 }}
        />
      </svg>
      <div className="relative text-center">{children}</div>
    </div>
  )
}

/* ── Deal card. layoutId is passed in so a deal can travel (capsule → Won, card → sheet). ── */
export function DealCard({ deal, layoutId, proposed, onOpen, stage, static: isStatic }: {
  deal: Deal; layoutId?: string; proposed?: boolean; onOpen?: () => void; stage?: string; static?: boolean
}) {
  const body = (
    <>
      <motion.div layout="position" className="flex items-start justify-between gap-3">
        <span className="text-[14.5px] font-semibold leading-snug tracking-[-0.005em]">{deal.name}</span>
        <span className="fl-num whitespace-nowrap text-[17px] font-medium">{money(deal.amount)}</span>
      </motion.div>
      <motion.div layout="position" className="mt-3 flex items-center justify-between gap-2">
        <span className="flex min-w-0 items-center gap-2 text-[12.5px] text-[var(--fl-ink-2)]">
          <Avatar name={deal.owner} size={20} />
          <span className="truncate">{deal.agent ? "Agent" : deal.owner}</span>
        </span>
        <span className="flex items-center gap-2">
          {proposed && <span className="fl-chip warm" style={{ height: 20, fontSize: 11 }}>→ Won?</span>}
          {stage && <span className="fl-chip calm" style={{ height: 20, fontSize: 11 }}>{stage}</span>}
          <span className="fl-mono text-[var(--fl-ink-3)]" aria-label={`age ${deal.age}`}>{deal.age}</span>
        </span>
      </motion.div>
    </>
  )
  const label = `${deal.name}, ${money(deal.amount)}, owner ${deal.agent ? "Agent" : deal.owner}, ${deal.age} old${proposed ? ", agent proposes moving to Won" : ""}`
  if (isStatic || !onOpen) {
    return <motion.div layoutId={layoutId} className="fl-deal" data-proposed={proposed || undefined} style={{ borderRadius: 20, cursor: "default" }} transition={spring}>{body}</motion.div>
  }
  return (
    <motion.button
      type="button" layoutId={layoutId} data-deal={deal.id} onClick={onOpen} aria-label={label} aria-haspopup="dialog"
      className="fl-deal" data-proposed={proposed || undefined} style={{ borderRadius: 20 }} transition={spring}
      whileHover={{ y: -2 }} whileTap={{ scale: 0.985 }}
    >
      {body}
    </motion.button>
  )
}

export function Toggle({ on, onChange, label }: { on: boolean; onChange: (v: boolean) => void; label: string }) {
  return (
    <button type="button" role="switch" aria-checked={on} aria-label={label} onClick={() => onChange(!on)} className="fl-toggle">
      <motion.span
        className="absolute top-1 left-1 block h-6 w-6 rounded-full bg-white"
        style={{ boxShadow: "0 2px 6px rgb(17 19 24 / 0.25)" }}
        animate={{ x: on ? 20 : 0 }} transition={spring}
      />
    </button>
  )
}

export function Segmented<T extends string>({ options, value, onChange, label, id }: { options: readonly T[]; value: T; onChange: (v: T) => void; label: string; id: string }) {
  const refs = React.useRef<(HTMLButtonElement | null)[]>([])
  const onKey = (e: React.KeyboardEvent, i: number) => {
    const d = e.key === "ArrowRight" ? 1 : e.key === "ArrowLeft" ? -1 : 0
    if (!d) return
    e.preventDefault()
    const n = (i + d + options.length) % options.length
    onChange(options[n]); refs.current[n]?.focus()
  }
  return (
    <div role="radiogroup" aria-label={label} className="fl-seg">
      {options.map((o, i) => (
        <button key={o} ref={(el) => { refs.current[i] = el }} type="button" role="radio" aria-checked={value === o} tabIndex={value === o ? 0 : -1} onClick={() => onChange(o)} onKeyDown={(e) => onKey(e, i)}>
          {value === o && <motion.span layoutId={`seg-${id}`} className="absolute inset-0 rounded-full bg-white" style={{ boxShadow: "0 1px 2px rgb(17 19 24 / 0.08), 0 6px 14px -8px rgb(17 19 24 / 0.3)" }} transition={spring} />}
          <span className="relative">{o}</span>
        </button>
      ))}
    </div>
  )
}
