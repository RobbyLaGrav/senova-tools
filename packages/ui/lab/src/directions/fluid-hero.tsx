// SPDX-License-Identifier: MIT
// Copyright (c) 2026 Senova Systems LLC and contributors
//
// Fluid direction: the product-site hero. Its signature visual is the agent capsule demoing itself on a miniature board.
import * as React from "react"
import { AnimatePresence, LayoutGroup, motion, useReducedMotion } from "motion/react"
import { DEALS, STAGES, money, type Stage } from "../data"
import { Icon, Mark, Orb, spring } from "./fluid-parts"

type Phase = "idle" | "pending" | "press" | "done"
const SCRIPT: [Phase, number][] = [["idle", 2200], ["pending", 3600], ["press", 520], ["done", 2600]]

function useDemo(): Phase {
  const reduce = useReducedMotion()
  const [i, setI] = React.useState(0)
  React.useEffect(() => {
    if (reduce) return
    const t = setTimeout(() => setI((n) => (n + 1) % SCRIPT.length), SCRIPT[i][1])
    return () => clearTimeout(t)
  }, [i, reduce])
  return reduce ? "pending" : SCRIPT[i][0]
}

function MiniDeal({ name, amount, layoutId, warm }: { name: string; amount: number; layoutId?: string; warm?: boolean }) {
  return (
    <motion.div
      layoutId={layoutId} transition={spring}
      initial={layoutId ? false : { opacity: 0, scale: 0.96 }} animate={{ opacity: 1, scale: 1 }} exit={{ opacity: 0, scale: 0.96 }}
      className="rounded-[16px] bg-white/90 px-3 py-2.5"
      style={{ borderRadius: 16, boxShadow: warm ? "0 0 0 1.5px #f2b68f, 0 10px 24px -14px rgb(214 110 50 / .55)" : "0 0 0 1px rgb(17 19 24 / .07), 0 6px 14px -12px rgb(17 19 24 / .3)" }}
    >
      <div className="truncate text-[12.5px] font-semibold">{name}</div>
      <div className="fl-num text-[13px] text-[var(--fl-ink-2)]">{money(amount)}</div>
    </motion.div>
  )
}

function HeroCapsule({ phase }: { phase: Phase }) {
  const expanded = phase === "pending" || phase === "press"
  const oak = DEALS.Negotiating[0]
  return (
    <motion.div
      layout transition={spring} data-tone={expanded ? "warm" : undefined}
      className="fl-capsule mx-auto"
      style={{ borderRadius: expanded ? 30 : 999, width: expanded ? "min(420px, 100%)" : "auto" }}
    >
      <AnimatePresence mode="popLayout" initial={false}>
        {expanded ? (
          <motion.div key="card" layout="position" initial={{ opacity: 0, filter: "blur(4px)" }} animate={{ opacity: 1, filter: "blur(0px)" }} exit={{ opacity: 0 }} transition={{ duration: 0.28 }} className="p-5 text-left">
            <div className="flex items-center gap-2">
              <Orb size={16} warm />
              <span className="fl-eyebrow" style={{ color: "var(--fl-warm)" }}>Agent · needs you</span>
            </div>
            <div className="fl-display mt-3 text-[22px] font-semibold" style={{ lineHeight: 1.1, letterSpacing: "-0.02em" }}>Move Oakridge to Won?</div>
            <p className="mt-1.5 text-[13px] text-[var(--fl-ink-2)]">A signed PDF arrived in the shared inbox at 08:12.</p>
            <div className="mt-3 w-[180px]"><MiniDeal name={oak.name} amount={oak.amount} layoutId="oak" warm /></div>
            <div className="mt-4 flex gap-2">
              <motion.span animate={{ scale: phase === "press" ? 0.94 : 1 }} transition={spring} className="fl-btn primary sm">Accept</motion.span>
              <span className="fl-btn secondary sm">Dismiss</span>
            </div>
          </motion.div>
        ) : (
          <motion.div key={phase} layout="position" initial={{ opacity: 0 }} animate={{ opacity: 1 }} exit={{ opacity: 0 }} transition={{ duration: 0.22 }} className="flex h-11 items-center gap-2.5 px-5 whitespace-nowrap">
            {phase === "done" ? <Icon name="check" size={16} className="text-[var(--fl-accent)]" /> : <span className="fl-breath" />}
            <span className="text-[14px] font-semibold">{phase === "done" ? "Moved Oakridge to Won" : "All quiet"}</span>
            <span className="fl-mono text-[var(--fl-ink-3)]">09:12</span>
          </motion.div>
        )}
      </AnimatePresence>
    </motion.div>
  )
}

function HeroStage({ onPhase }: { onPhase?: (waiting: boolean) => void }) {
  const phase = useDemo()
  // Report the demo's mood so the page's ambient field can follow it while the hero is in view.
  React.useEffect(() => { onPhase?.(phase === "pending" || phase === "press") }, [phase, onPhase])
  const oak = DEALS.Negotiating[0]
  const won = phase === "done"
  const col = (s: Stage) => DEALS[s].filter((d) => d.id !== oak.id).slice(0, 2)
  return (
    <LayoutGroup id="hero">
      <div className="fl-stage mx-auto mt-14 w-full max-w-[1100px] px-4 pt-6 pb-5 sm:px-8 sm:pt-8 sm:pb-8" role="img"
        aria-label="Demo: the agent capsule rests as a small pill reading All quiet, expands into a card proposing to move Oakridge Apartments to Won, and after Accept the deal flies into the Won column.">
        <div aria-hidden="true">
          <div className="relative flex min-h-[262px] flex-col items-center justify-start">
            <HeroCapsule phase={phase} />
            {/* While the capsule rests, the surface shows the day in one calm line, so the stage is never empty. */}
            <AnimatePresence>
              {phase !== "pending" && phase !== "press" ? (
                <motion.div key="calm" initial={{ opacity: 0, y: 8 }} animate={{ opacity: 1, y: 0 }} exit={{ opacity: 0, y: -6 }} transition={{ duration: 0.35 }}
                  className="absolute inset-x-0 top-[78px] text-center">
                  <div className="fl-display text-[clamp(1.6rem,3.4vw,2.6rem)] leading-tight tracking-[-0.03em]">Good morning, Dana.</div>
                  <div className="mx-auto mt-2 max-w-md text-[15px] leading-relaxed text-[#111318]/60">
                    {won ? <>Oakridge is in. <b className="text-[#111318]">{money(84300)}</b> won this month, nothing waiting.</> : <>Six deals moving, <b className="text-[#111318]">{money(148650)}</b> open. Nothing needs you yet.</>}
                  </div>
                </motion.div>
              ) : null}
            </AnimatePresence>
          </div>
          <div className="mt-4 grid grid-cols-2 gap-2.5 sm:grid-cols-4 sm:gap-4">
            {STAGES.map((s) => (
              <div key={s} className="fl-mini-col p-2.5 sm:p-3">
                <div className="mb-2.5 flex items-center justify-between px-1">
                  <span className="text-[12px] font-semibold text-[var(--fl-ink-2)]">{s}</span>
                  <span className="fl-mono text-[10.5px] text-[var(--fl-ink-3)]">{DEALS[s].length + (s === "Won" && won ? 1 : 0) - (s === "Negotiating" && won ? 1 : 0)}</span>
                </div>
                <div className="flex flex-col gap-2">
                  <AnimatePresence initial={false}>
                    {s === "Won" && won && <MiniDeal key="oak-won" name={oak.name} amount={oak.amount} layoutId="oak" />}
                    {s === "Negotiating" && phase === "idle" && <MiniDeal key="oak-col" name={oak.name} amount={oak.amount} />}
                    {s === "Negotiating" && (phase === "pending" || phase === "press") && (
                      <motion.div key="oak-ghost" initial={{ opacity: 0 }} animate={{ opacity: 1 }} exit={{ opacity: 0 }} className="h-[52px] rounded-[16px] border border-dashed border-[#f2b68f] bg-[#fde7d7]/50" />
                    )}
                    {col(s).map((d) => <MiniDeal key={d.id} name={d.name} amount={d.amount} />)}
                  </AnimatePresence>
                </div>
              </div>
            ))}
          </div>
        </div>
      </div>
    </LayoutGroup>
  )
}

export function Hero({ onPhase }: { onPhase?: (waiting: boolean) => void }) {
  return (
    <header className="relative px-4 pt-5 sm:px-8">
      <nav aria-label="Northwind" className="mx-auto flex max-w-[1240px] items-center justify-between gap-4">
        <a href="#fl-top" className="flex items-center gap-2.5 rounded-xl" aria-label="Northwind home">
          <Mark />
          <span className="fl-display text-[21px] font-semibold" style={{ letterSpacing: "-0.03em" }}>Northwind</span>
        </a>
        <div className="hidden items-center gap-7 text-[14.5px] md:flex">
          <a className="fl-link" href="#fl-today">Product</a>
          <a className="fl-link" href="#fl-today">The agent</a>
          <a className="fl-link" href="#fl-parts">Design</a>
          <a className="fl-link" href="#fl-top">Pricing</a>
        </div>
        <div className="flex items-center gap-1.5">
          <a href="#fl-top" className="fl-btn quiet sm hidden sm:inline-flex">Sign in</a>
          <a href="#fl-today" className="fl-btn primary sm">Start free</a>
        </div>
      </nav>

      <div className="mx-auto mt-16 max-w-[1240px] text-center sm:mt-20">
        <div className="inline-flex max-w-full flex-wrap items-center justify-center gap-x-2.5 gap-y-1 rounded-full bg-white/60 px-4 py-1.5 text-[12.5px] shadow-[inset_0_0_0_1px_rgb(17_19_24/0.07)]">
          <span className="fl-breath" />
          <span className="fl-mono font-medium text-[var(--fl-ink)]">Direction · Fluid</span>
          <span className="text-balance text-[var(--fl-ink-2)]">One surface that reshapes itself around what you're doing.</span>
        </div>
        <h1 className="fl-display mx-auto mt-7 max-w-[980px] text-[clamp(52px,9.2vw,128px)] font-[380]">
          Calm, <span className="fl-narrow font-[720]">until it matters.</span>
        </h1>
        <p className="mx-auto mt-6 max-w-[600px] text-[clamp(16px,1.5vw,19px)] leading-[1.55] text-[var(--fl-ink-2)]">
          Northwind is one quiet surface for your pipeline. When something needs you, it rises to meet you, explains itself,
          and settles back the moment you decide.
        </p>
        <div className="mt-8 flex flex-wrap items-center justify-center gap-3">
          <a href="#fl-today" className="fl-btn primary">Start free <Icon name="arrow" size={16} /></a>
          <a href="#fl-today" className="fl-btn secondary">See it work</a>
        </div>
      </div>
      <HeroStage onPhase={onPhase} />
    </header>
  )
}
