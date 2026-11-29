// SPDX-License-Identifier: MIT
// Copyright (c) 2026 Senova Systems LLC and contributors
//
// Instrument direction: the hardware parts. Keys with physical travel, a slide toggle, a rotary knob and a fader
// (both real ARIA sliders, by pointer or keyboard), LEDs, fasteners and the module frame they sit in.
import * as React from "react"

export const cx = (...c: (string | false | null | undefined)[]) => c.filter(Boolean).join(" ")
const clamp = (v: number, lo: number, hi: number) => Math.min(hi, Math.max(lo, v))

/* ── LED ── */
export type LedTone = "green" | "amber" | "signal" | "off" | "phosphor"
export function Led({ tone, blink, className }: { tone: LedTone; blink?: boolean; className?: string }) {
  return <span aria-hidden="true" className={cx("ins-led", `ins-led--${tone}`, blink && "ins-led--blink", className)} />
}

/* ── Fastener: a flat slotted screw head, each at its own angle so the panel reads as assembled by hand. ── */
export function Screw({ at, angle = 30 }: { at: "tl" | "tr" | "bl" | "br"; angle?: number }) {
  return (
    <svg aria-hidden="true" className={cx("ins-screw", `ins-screw--${at}`)} width="8" height="8" viewBox="0 0 8 8">
      <circle cx="4" cy="4" r="3.6" fill="var(--ins-alu-lo)" stroke="var(--ins-edge-2)" strokeWidth="0.6" />
      <line x1="1.6" y1="4" x2="6.4" y2="4" stroke="var(--ins-ink-3)" strokeWidth="0.9" strokeLinecap="round" transform={`rotate(${angle} 4 4)`} />
    </svg>
  )
}

/* ── Module: the panel every part is mounted on, with an engraved ID and four fasteners. ── */
export function Module({ id, title, right, className, children, tone, as = "section", ...rest }: {
  id?: string; title?: React.ReactNode; right?: React.ReactNode; className?: string; children?: React.ReactNode
  tone?: "hi" | "lo"; as?: "section" | "div" | "article"
} & Omit<React.HTMLAttributes<HTMLElement>, "title" | "id">) {
  const Tag = as as "section"
  return (
    <Tag className={cx("ins-mod", tone === "lo" && "ins-mod--lo", className)} {...rest}>
      <Screw at="tl" angle={18} /><Screw at="tr" angle={72} /><Screw at="bl" angle={-40} /><Screw at="br" angle={110} />
      {(id || title || right) && (
        <header className="ins-mod__head">
          {id && <span className="ins-eng ins-mod__id">{id}</span>}
          {title && <span className="ins-eng ins-mod__title">{title}</span>}
          {right && <span className="ins-mod__right">{right}</span>}
        </header>
      )}
      {children}
    </Tag>
  )
}

/* ── Key: a button with real travel. `pressed` holds it down (used when Accept is triggered by keyboard). ── */
export function Key({ tone = "alu", size = "md", pressed, className, children, kbd, ...rest }: {
  tone?: "alu" | "graphite" | "signal"; size?: "sm" | "md" | "lg"; pressed?: boolean; kbd?: string
} & React.ButtonHTMLAttributes<HTMLButtonElement>) {
  return (
    <button type="button" className={cx("ins-key", `ins-key--${tone}`, `ins-key--${size}`, pressed && "is-down", className)} {...rest}>
      <span className="ins-key__cap">
        <span className="ins-key__label">{children}</span>
        {kbd && <span className="ins-key__kbd" aria-hidden="true">{kbd}</span>}
      </span>
    </button>
  )
}

/* ── Toggle: a slide switch in a recessed slot, with its LED. ── */
export function Toggle({ checked, onChange, label, id }: { checked: boolean; onChange: (v: boolean) => void; label: string; id?: string }) {
  return (
    <button type="button" role="switch" aria-checked={checked} id={id} className={cx("ins-toggle", checked && "is-on")} onClick={() => onChange(!checked)}>
      <span className="ins-toggle__slot" aria-hidden="true">
        <span className="ins-toggle__cap"><i /><i /><i /></span>
      </span>
      <span className="ins-eng ins-toggle__label">{label}</span>
      <span className="ins-toggle__state" aria-hidden="true"><Led tone={checked ? "green" : "off"} />{checked ? "ON" : "OFF"}</span>
    </button>
  )
}

/* ── Segmented selector: a radiogroup whose cap slides between detents. ── */
export function Segmented<T extends string>({ options, value, onChange, label }: { options: readonly T[]; value: T; onChange: (v: T) => void; label: string }) {
  const refs = React.useRef<(HTMLButtonElement | null)[]>([])
  const idx = options.indexOf(value)
  const onKey = (e: React.KeyboardEvent) => {
    const d = e.key === "ArrowRight" || e.key === "ArrowDown" ? 1 : e.key === "ArrowLeft" || e.key === "ArrowUp" ? -1 : 0
    if (!d) return
    e.preventDefault()
    const n = (idx + d + options.length) % options.length
    onChange(options[n])
    refs.current[n]?.focus()
  }
  return (
    <div role="radiogroup" aria-label={label} className="ins-seg" onKeyDown={onKey} style={{ ["--n" as string]: options.length, ["--i" as string]: idx }}>
      <span className="ins-seg__cap" aria-hidden="true" />
      {options.map((o, i) => (
        <button key={o} ref={(el) => { refs.current[i] = el }} type="button" role="radio" aria-checked={o === value} tabIndex={o === value ? 0 : -1}
          className={cx("ins-seg__opt", o === value && "is-on")} onClick={() => onChange(o)}>{o}</button>
      ))}
    </div>
  )
}

/* Shared slider keyboard handling (arrows, page keys, home/end). */
function sliderKeys(e: React.KeyboardEvent, v: number, min: number, max: number, step: number, big: number, set: (n: number) => void) {
  let n: number | null = null
  if (e.key === "ArrowUp" || e.key === "ArrowRight") n = v + step
  else if (e.key === "ArrowDown" || e.key === "ArrowLeft") n = v - step
  else if (e.key === "PageUp") n = v + big
  else if (e.key === "PageDown") n = v - big
  else if (e.key === "Home") n = min
  else if (e.key === "End") n = max
  if (n === null) return
  e.preventDefault()
  set(clamp(n, min, max))
}

/* ── Rotary knob: drag up/down (or around), arrow keys, 270 degrees of travel with a detent ring. ── */
export function Knob({ value, onChange, min = 0, max = 100, step = 1, label, valueText, size = 104 }: {
  value: number; onChange: (v: number) => void; min?: number; max?: number; step?: number; label: string; valueText?: string; size?: number
}) {
  const drag = React.useRef<{ y: number; v: number } | null>(null)
  const t = (value - min) / (max - min)
  const angle = -135 + t * 270
  const ticks = 27
  const onDown = (e: React.PointerEvent) => {
    (e.currentTarget as HTMLElement).setPointerCapture(e.pointerId)
    drag.current = { y: e.clientY, v: value }
    ;(e.currentTarget as HTMLElement).focus()
  }
  const onMove = (e: React.PointerEvent) => {
    if (!drag.current) return
    const dy = drag.current.y - e.clientY
    const n = Math.round((drag.current.v + (dy / 160) * (max - min)) / step) * step
    onChange(clamp(n, min, max))
  }
  const onUp = () => { drag.current = null }
  const r = size / 2
  return (
    <div className="ins-knob" style={{ width: size, height: size }}>
      <svg aria-hidden="true" width={size} height={size} viewBox={`0 0 ${size} ${size}`} className="ins-knob__scale">
        {Array.from({ length: ticks }, (_, i) => {
          const a = ((-135 + (i / (ticks - 1)) * 270) * Math.PI) / 180
          const lit = i / (ticks - 1) <= t + 0.0001
          const major = i % 13 === 0
          const r1 = r - 2, r2 = r - (major ? 9 : 6)
          return <line key={i} x1={r + Math.sin(a) * r1} y1={r - Math.cos(a) * r1} x2={r + Math.sin(a) * r2} y2={r - Math.cos(a) * r2}
            stroke={lit ? "var(--ins-signal)" : "var(--ins-ink-3)"} strokeOpacity={lit ? 1 : 0.55} strokeWidth={major ? 1.6 : 1.1} strokeLinecap="round" />
        })}
      </svg>
      <div role="slider" tabIndex={0} aria-label={label} aria-valuemin={min} aria-valuemax={max} aria-valuenow={value} aria-valuetext={valueText}
        aria-orientation="vertical"
        className="ins-knob__body" style={{ inset: size * 0.14 }}
        onPointerDown={onDown} onPointerMove={onMove} onPointerUp={onUp} onPointerCancel={onUp}
        onKeyDown={(e) => sliderKeys(e, value, min, max, step, step * 10, onChange)}>
        <span className="ins-knob__cap" style={{ transform: `rotate(${angle}deg)` }}><span className="ins-knob__mark" /></span>
      </div>
    </div>
  )
}

/* ── Fader: a long-throw slider in a slot. Click anywhere on the track to jump, drag the cap, or use the keys. ── */
export function Fader({ value, onChange, min, max, step, label, valueText, marks }: {
  value: number; onChange: (v: number) => void; min: number; max: number; step: number; label: string; valueText?: string; marks?: string[]
}) {
  const track = React.useRef<HTMLDivElement>(null)
  const dragging = React.useRef(false)
  const t = (value - min) / (max - min)
  const fromX = (x: number) => {
    const el = track.current
    if (!el) return
    const b = el.getBoundingClientRect()
    const p = clamp((x - b.left - 12) / (b.width - 24), 0, 1)
    onChange(Math.round((min + p * (max - min)) / step) * step)
  }
  return (
    <div className="ins-fader">
      <div ref={track} role="slider" tabIndex={0} aria-label={label} aria-valuemin={min} aria-valuemax={max} aria-valuenow={value} aria-valuetext={valueText}
        className="ins-fader__track"
        onPointerDown={(e) => { (e.currentTarget as HTMLElement).setPointerCapture(e.pointerId); dragging.current = true; fromX(e.clientX) }}
        onPointerMove={(e) => { if (dragging.current) fromX(e.clientX) }}
        onPointerUp={() => { dragging.current = false }} onPointerCancel={() => { dragging.current = false }}
        onKeyDown={(e) => sliderKeys(e, value, min, max, step, step * 4, onChange)}>
        <span className="ins-fader__slot" aria-hidden="true"><span className="ins-fader__fill" style={{ width: `calc(${t} * (100% - 24px) + 12px)` }} /></span>
        <span className="ins-fader__cap" aria-hidden="true" style={{ left: `calc(${t} * (100% - 24px))` }}><i /></span>
      </div>
      {marks && (
        <div className="ins-fader__marks" aria-hidden="true">
          {marks.map((m) => <span key={m}>{m}</span>)}
        </div>
      )}
    </div>
  )
}

/* ── Segment bar meter (VU style). Lit segments light in sequence when the level rises. ── */
export function BarMeter({ level, segments = 24, hot = 0.8, label }: { level: number; segments?: number; hot?: number; label?: string }) {
  const lit = Math.round(clamp(level, 0, 1) * segments)
  return (
    <div className="ins-meter" role={label ? "meter" : undefined} aria-label={label} aria-valuemin={label ? 0 : undefined} aria-valuemax={label ? 100 : undefined}
      aria-valuenow={label ? Math.round(clamp(level, 0, 1) * 100) : undefined} aria-hidden={label ? undefined : true}>
      {Array.from({ length: segments }, (_, i) => (
        <span key={i} className={cx("ins-meter__seg", i < lit && (i / segments >= hot ? "is-hot" : "is-on"))} style={{ transitionDelay: `${i * 18}ms` }} />
      ))}
    </div>
  )
}
