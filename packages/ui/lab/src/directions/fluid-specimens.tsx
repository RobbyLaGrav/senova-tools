// SPDX-License-Identifier: MIT
// Copyright (c) 2026 Senova Systems LLC and contributors
//
// Fluid direction: the component specimen strip. Every part works.
import * as React from "react"
import { AnimatePresence, LayoutGroup, motion } from "motion/react"
import { DEALS, money } from "../data"
import { Avatar, Icon, Ring, Segmented, Toggle, spring } from "./fluid-parts"

function Cell({ n, name, children, wide }: { n: string; name: string; children: React.ReactNode; wide?: boolean }) {
  return (
    <div className={"flex min-h-[188px] flex-col gap-5 rounded-[26px] bg-white/55 p-5 shadow-[inset_0_0_0_1px_rgb(255_255_255/0.75)]" + (wide ? " sm:col-span-2" : "")}>
      <div className="flex items-baseline gap-2">
        <span className="fl-mono text-[var(--fl-ink-3)]">{n}</span>
        <span className="text-[13.5px] font-semibold">{name}</span>
      </div>
      <div className="flex flex-1 flex-col justify-center">{children}</div>
    </div>
  )
}

const STATUSES = [
  { label: "All quiet", tone: "calm" },
  { label: "Needs you", tone: "warm" },
  { label: "Working", tone: "calm" },
] as const

export function Specimens() {
  const [accepted, setAccepted] = React.useState(false)
  const [snoozed, setSnoozed] = React.useState(false)
  const [name, setName] = React.useState("Oakridge Apartments")
  const [draft, setDraft] = React.useState(true)
  const [range, setRange] = React.useState<"Day" | "Week" | "Quarter">("Week")
  const [status, setStatus] = React.useState(0)
  const [rate, setRate] = React.useState(34)
  const [open, setOpen] = React.useState(false)
  const deal = DEALS.Proposal[0]
  const s = STATUSES[status]

  React.useEffect(() => {
    if (!accepted) return
    const t = setTimeout(() => setAccepted(false), 1800)
    return () => clearTimeout(t)
  }, [accepted])

  return (
    <section id="fl-parts" aria-labelledby="fl-parts-h" className="mx-auto max-w-[1360px] px-4 pt-24 pb-28 sm:px-8">
      <div className="flex flex-wrap items-end justify-between gap-4">
        <div>
          <div className="fl-eyebrow">Parts</div>
          <h2 id="fl-parts-h" className="fl-display mt-2 text-[clamp(34px,4.4vw,56px)] font-[560]">Soft parts, <span className="fl-narrow font-[700]">firm answers.</span></h2>
        </div>
        <p className="max-w-[420px] text-[15px] text-[var(--fl-ink-2)]">Large radii, springs and light instead of heavy shadow. Every part below works with a pointer and a keyboard.</p>
      </div>

      <div className="fl-surface mt-8 grid gap-3 p-3 sm:grid-cols-2 lg:grid-cols-4">
        <Cell n="01" name="Primary button">
          <div className="flex flex-wrap gap-2">
            <button type="button" className="fl-btn primary" onClick={() => setAccepted(true)} aria-live="polite">
              <AnimatePresence mode="popLayout" initial={false}>
                <motion.span key={String(accepted)} initial={{ opacity: 0, y: 8 }} animate={{ opacity: 1, y: 0 }} exit={{ opacity: 0, y: -8 }} transition={spring} className="inline-flex items-center gap-2">
                  {accepted ? <><Icon name="check" size={16} /> Accepted</> : "Accept proposal"}
                </motion.span>
              </AnimatePresence>
            </button>
          </div>
        </Cell>

        <Cell n="02" name="Secondary button">
          <div className="flex flex-wrap items-center gap-2">
            <button type="button" className="fl-btn secondary" aria-pressed={snoozed} onClick={() => setSnoozed((v) => !v)}>
              {snoozed ? "Snoozed until 13:00" : "Snooze for 4 hours"}
            </button>
            {snoozed && <button type="button" className="fl-btn quiet sm" onClick={() => setSnoozed(false)}>Undo</button>}
          </div>
        </Cell>

        <Cell n="03" name="Text input">
          <label className="block">
            <span className="mb-1.5 block text-[12.5px] font-medium text-[var(--fl-ink-2)]">Deal name</span>
            <input className="fl-input" value={name} onChange={(e) => setName(e.target.value)} maxLength={40} />
          </label>
          <span className="fl-mono mt-2 text-[var(--fl-ink-3)]" aria-live="polite">{name.length}/40</span>
        </Cell>

        <Cell n="04" name="Toggle">
          <div className="flex items-center justify-between gap-4">
            <span id="fl-tg-l" className="text-[14px] leading-snug">Let the agent draft replies</span>
            <Toggle on={draft} onChange={setDraft} label="Let the agent draft replies" />
          </div>
          <span className="fl-mono mt-3 text-[var(--fl-ink-3)]">{draft ? "On · it asks before sending" : "Off · it only watches"}</span>
        </Cell>

        <Cell n="05" name="Segmented control">
          <Segmented id="spec" label="Time range" options={["Day", "Week", "Quarter"] as const} value={range} onChange={setRange} />
          <span className="fl-mono mt-3 text-[var(--fl-ink-3)]">Showing this {range.toLowerCase()}</span>
        </Cell>

        <Cell n="06" name="Status badge">
          <button type="button" onClick={() => setStatus((i) => (i + 1) % STATUSES.length)} className={"fl-chip self-start " + s.tone} style={{ height: 34, padding: "0 14px", fontSize: 13.5 }} aria-label={`Status: ${s.label}. Click to change.`}>
            <span className={"fl-breath" + (s.tone === "warm" ? " warm" : "")} />
            <AnimatePresence mode="popLayout" initial={false}>
              <motion.span key={s.label} initial={{ opacity: 0, y: 6 }} animate={{ opacity: 1, y: 0 }} exit={{ opacity: 0, y: -6 }} transition={spring}>{s.label}</motion.span>
            </AnimatePresence>
          </button>
          <span className="fl-mono mt-3 text-[var(--fl-ink-3)]">Click to cycle</span>
        </Cell>

        <Cell n="07" name="Metric">
          <div className="flex items-center gap-4">
            <Ring pct={rate / 100} size={96} stroke={8}>
              <div className="fl-num text-[24px] font-medium">{rate}%</div>
            </Ring>
            <div className="flex flex-col gap-1.5">
              <span className="text-[13px] text-[var(--fl-ink-2)]">Win rate</span>
              <div className="flex gap-1.5">
                <button type="button" className="fl-btn secondary sm" style={{ width: 36, padding: 0 }} aria-label="Decrease win rate" onClick={() => setRate((r) => Math.max(0, r - 5))}>−</button>
                <button type="button" className="fl-btn secondary sm" style={{ width: 36, padding: 0 }} aria-label="Increase win rate" onClick={() => setRate((r) => Math.min(100, r + 5))}>+</button>
              </div>
            </div>
          </div>
        </Cell>

        <Cell n="08" name="Card">
          <LayoutGroup id="spec-card">
            <motion.button type="button" layout onClick={() => setOpen((v) => !v)} aria-expanded={open} className="fl-deal" style={{ borderRadius: 20 }} transition={spring}>
              <motion.div layout="position" className="flex items-start justify-between gap-3">
                <span className="text-[14px] font-semibold">{deal.name}</span>
                <span className="fl-num text-[16px]">{money(deal.amount)}</span>
              </motion.div>
              <motion.div layout="position" className="mt-2 flex items-center gap-2 text-[12.5px] text-[var(--fl-ink-2)]"><Avatar name={deal.owner} size={20} /> {deal.owner}</motion.div>
              <AnimatePresence initial={false}>
                {open && (
                  <motion.p initial={{ opacity: 0, height: 0 }} animate={{ opacity: 1, height: "auto" }} exit={{ opacity: 0, height: 0 }} transition={spring} className="overflow-hidden text-[13px] text-[var(--fl-ink-2)]">
                    <span className="block pt-3">{deal.note}. Proposal stage for {deal.age}.</span>
                  </motion.p>
                )}
              </AnimatePresence>
            </motion.button>
          </LayoutGroup>
        </Cell>
      </div>
    </section>
  )
}
