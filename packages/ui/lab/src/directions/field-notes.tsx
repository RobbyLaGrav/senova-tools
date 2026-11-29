// SPDX-License-Identifier: MIT
// Copyright (c) 2026 Senova Systems LLC and contributors
//
// Direction: Field Notes. Software that feels handmade again: now that polish is free, warmth and visible craft signal
// care. The agent works like a thoughtful editor marking up your notebook: it circles, explains and waits for your OK.
import * as React from "react"
import { motion, AnimatePresence, LayoutGroup, useReducedMotion } from "motion/react"
import { STAGES, DEALS, PROPOSAL, NOTES, METRICS, INTENT_SUGGESTION, money, moveDeal, type Deal, type Note, type Stage } from "../data"
import { AgentMark, HandCheck, InkPath, PersonStamp, Sketchline, Who, hash, loopPath } from "./field-notes-ink"
import { HeroIllustration } from "./field-notes-hero"
import "./field-notes.css"

const WORDS = ["no", "one", "two", "three", "four", "five", "six", "seven", "eight", "nine"]
const cap = (s: string) => s[0].toUpperCase() + s.slice(1)
const tiltOf = (id: string) => ((hash(id) % 13) - 6) / 10 // ±0.6°

function useWide(q = "(min-width: 1024px)") {
  const [wide, setWide] = React.useState(() => typeof matchMedia !== "undefined" && matchMedia(q).matches)
  React.useEffect(() => {
    const m = matchMedia(q)
    const on = () => setWide(m.matches)
    m.addEventListener("change", on)
    return () => m.removeEventListener("change", on)
  }, [q])
  return wide
}

function useSize<T extends HTMLElement>() {
  const ref = React.useRef<T>(null)
  const [size, setSize] = React.useState({ w: 0, h: 0 })
  React.useLayoutEffect(() => {
    const el = ref.current
    if (!el) return
    const ro = new ResizeObserver(() => setSize({ w: el.offsetWidth, h: el.offsetHeight }))
    ro.observe(el)
    return () => ro.disconnect()
  }, [])
  return [ref, size] as const
}

const scrollToId = (id: string) => document.getElementById(id)?.scrollIntoView({ behavior: matchMedia("(prefers-reduced-motion: reduce)").matches ? "auto" : "smooth", block: "start" })

/** A highlighter swipe behind a value; it re-swipes whenever the value changes. */
function Hl({ children, delay = 0 }: { children: React.ReactNode; delay?: number }) {
  return <span key={String(children)} className="fn-hl text-[var(--fn-ink)]" style={{ "--fn-delay": `${delay}ms` } as React.CSSProperties}>{children}</span>
}

/* ───────────────────────────── Site header & hero ───────────────────────────── */

function Wordmark() {
  return (
    <span className="flex items-center gap-2.5">
      <svg width="30" height="30" viewBox="0 0 32 32" aria-hidden="true">
        <path d="M16 3.5 C23.6 3.2 28.6 8.6 28.4 16.2 C28.2 23.4 23 28.6 15.8 28.4 C8.6 28.2 3.4 23 3.6 15.6 C3.8 9.2 8.4 4.4 14.6 3.7" fill="none" stroke="var(--fn-ink)" strokeWidth="1.6" strokeLinecap="round" />
        <path d="M16 7.5 L19.2 16 L16 24.5 L12.8 16 Z" fill="var(--fn-ink)" />
        <path d="M16 7.5 L19.2 16 L16 16 Z" fill="var(--fn-clay)" />
      </svg>
      <span className="fn-serif text-[25px] leading-none">Northwind</span>
    </span>
  )
}

function SiteHeader() {
  return (
    <header className="relative z-10 mx-auto flex max-w-[1320px] items-center justify-between gap-4 px-4 pt-5 sm:px-8">
      <Wordmark />
      <nav aria-label="Site" className="flex items-center gap-1 sm:gap-2">
        <button onClick={() => scrollToId("fn-today")} className="hidden rounded-full px-3 py-2 text-[14px] text-[var(--fn-ink-2)] hover:text-[var(--fn-ink)] sm:block">The notebook</button>
        <button onClick={() => scrollToId("fn-stationery")} className="hidden rounded-full px-3 py-2 text-[14px] text-[var(--fn-ink-2)] hover:text-[var(--fn-ink)] sm:block">Stationery</button>
        <button className="rounded-full px-3 py-2 text-[14px] font-medium">Sign in</button>
      </nav>
    </header>
  )
}

function Hero() {
  return (
    <section aria-labelledby="fn-hero-title" className="relative mx-auto max-w-[1320px] px-4 pt-10 pb-16 sm:px-8 lg:pt-16 lg:pb-24">
      <p className="fn-mono flex flex-wrap items-center gap-x-3 gap-y-1 uppercase text-[var(--fn-ink-3)]">
        <span className="rounded-full border border-[var(--fn-hair)] px-2.5 py-1 text-[var(--fn-ink)]">Direction · Field Notes</span>
        <span>Software that feels handmade again.</span>
      </p>
      <div className="mt-8 grid items-center gap-10 lg:grid-cols-[1.08fr_1fr] lg:gap-6">
        <div>
          <h1 id="fn-hero-title" className="fn-serif text-[clamp(50px,7.4vw,112px)] leading-[0.93] tracking-[-0.025em]">
            Your pipeline, kept like a <em className="italic">good&nbsp;<span className="relative inline-block">notebook.<svg className="fn-draw absolute -bottom-[0.06em] left-0 h-[0.18em] w-full overflow-visible" viewBox="0 0 300 20" preserveAspectRatio="none" aria-hidden="true"><path className="d" pathLength={1} style={{ "--fn-d": "0.6s" } as React.CSSProperties} d="M4 12 C70 5 150 4 296 9 M30 17 C110 12 190 12 250 15" fill="none" stroke="var(--fn-clay)" strokeWidth="3" strokeLinecap="round" vectorEffect="non-scaling-stroke" /></svg></span></em>
          </h1>
          <p className="mt-7 max-w-[540px] text-[19px] leading-[1.55] text-[var(--fn-ink-2)]">
            Northwind reads the shared inbox, watches every deal and marks up your day like a careful editor. It circles what changed, says why, and moves nothing until you say so.
          </p>
          <div className="mt-9 flex flex-wrap items-center gap-3">
            <button className="fn-btn fn-btn-ink" onClick={() => scrollToId("fn-today")}>
              Open today's page
              <svg width="18" height="12" viewBox="0 0 18 12" aria-hidden="true"><path d="M1 6.4 C6 5.6 11 5.8 16 6 M11.5 1.5 L16.4 6 L11.8 10.6" fill="none" stroke="currentColor" strokeWidth="1.7" strokeLinecap="round" strokeLinejoin="round" /></svg>
            </button>
            <button className="fn-btn fn-btn-line">Book a walkthrough</button>
          </div>
          <ul className="mt-12 grid max-w-[560px] gap-4 border-t border-[var(--fn-hair)] pt-6 text-[14px] text-[var(--fn-ink-2)] sm:grid-cols-3">
            <li className="flex items-start gap-2.5"><PersonStamp name="Dana Ortiz" size={24} /><span>Every change is <b className="font-semibold text-[var(--fn-ink)]">signed</b> by the hand that made it.</span></li>
            <li className="flex items-start gap-2.5"><AgentMark size={24} /><span>The agent <b className="font-semibold text-[var(--fn-ink)]">suggests</b>; you decide.</span></li>
            <li className="flex items-start gap-2.5"><span className="mt-0.5"><HandCheck size={20} delay={1.2} /></span><span>Done is <b className="font-semibold text-[var(--fn-ink)]">checked off</b>, not hidden.</span></li>
          </ul>
        </div>
        <div className="relative mx-auto w-full max-w-[640px]">
          <HeroIllustration />
        </div>
      </div>
    </section>
  )
}

/* ───────────────────────────── Today notebook ───────────────────────────── */

const TABS = [
  { id: "today", label: "Today", tint: "var(--fn-paper)" },
  { id: "deals", label: "Deals", tint: "#e4d9c4" },
  { id: "people", label: "People", tint: "#dccfb6" },
  { id: "inbox", label: "Inbox", tint: "#d6c8ac", count: 3 },
  { id: "reports", label: "Reports", tint: "#cfc0a2" },
]

function DividerTabs({ tab, setTab }: { tab: string; setTab: (t: string) => void }) {
  return (
    <nav aria-label="Notebook" className="relative z-[2] flex gap-1.5 overflow-x-auto px-2 pt-2 lg:flex-col lg:gap-2 lg:overflow-visible lg:px-0 lg:pt-14">
      {TABS.map((t) => (
        <button key={t.id} className="fn-tab" aria-current={tab === t.id ? "page" : undefined} onClick={() => setTab(t.id)} style={{ "--fn-tab": t.tint } as React.CSSProperties}>
          <span className="flex-1">{t.label}</span>
          {t.count ? <span className="fn-mono rounded-full bg-[var(--fn-paper-hi)] px-1.5 py-px text-[10.5px] text-[var(--fn-ink-2)]">{t.count}</span> : null}
        </button>
      ))}
    </nav>
  )
}

function Metrics() {
  return (
    <dl className="grid grid-cols-3 border-y border-[var(--fn-hair)] lg:border-y-0">
      {METRICS.map((m, i) => (
        <div key={m.label} className={`py-4 pr-3 lg:py-1 ${i > 0 ? "border-l border-[var(--fn-hair)] pl-3 sm:pl-5" : ""}`}>
          <dt className="text-[11.5px] font-semibold uppercase tracking-[0.12em] text-[var(--fn-ink-3)]">{m.label}</dt>
          <dd className="fn-serif fn-num mt-1 whitespace-nowrap text-[clamp(28px,3.1vw,46px)] leading-none">{m.display}</dd>
          <dd className="mt-2 hidden sm:block"><Sketchline data={m.trend} w={110} h={26} color={i === 2 ? "var(--fn-sage)" : "var(--fn-ink)"} /></dd>
        </div>
      ))}
    </dl>
  )
}

function DealCard({ deal, stage, circled, justWon, cardRef }: { deal: Deal; stage: Stage; circled?: boolean; justWon?: boolean; cardRef?: React.Ref<HTMLDivElement> }) {
  const still = useReducedMotion()
  const [boxRef, box] = useSize<HTMLDivElement>()
  const tilt = tiltOf(deal.id)
  const loop = React.useMemo(() => (box.w ? loopPath(box.w, box.h, 23, 13, 0.45) : ""), [box.w, box.h])
  return (
    <motion.li
      layout={!still}
      layoutId={still ? undefined : deal.id}
      initial={false}
      animate={{ rotate: tilt }}
      whileHover={still ? undefined : { rotate: 0, y: -2 }}
      transition={{ layout: { type: "spring", stiffness: 140, damping: 22, mass: 1 }, default: { duration: 0.3 } }}
      className="relative list-none"
      style={{ zIndex: circled || justWon ? 2 : 1 }}
    >
      <div ref={(el) => { (boxRef as React.MutableRefObject<HTMLDivElement | null>).current = el; if (typeof cardRef === "function") cardRef(el); else if (cardRef) (cardRef as React.MutableRefObject<HTMLDivElement | null>).current = el }} className="fn-card px-4 pt-2.5 pb-3.5">
        <div className="flex h-[26px] items-center justify-between gap-2">
          <h4 className="truncate text-[14.5px] font-semibold tracking-[-0.005em]">{deal.name}</h4>
          <span className="fn-mono shrink-0 text-[var(--fn-ink-3)]"><span className="sr-only">Age </span>{deal.age}</span>
        </div>
        <div className="mt-3 flex items-center gap-2">
          <span className="fn-serif fn-num text-[30px] leading-none">{money(deal.amount)}</span>
          {justWon && <HandCheck size={24} delay={0.75} />}
        </div>
        {deal.note && <p className="mt-1.5 text-[13px] leading-snug text-[var(--fn-ink-2)]">{deal.note}</p>}
        <div className="mt-3 flex items-center gap-2 text-[12.5px] text-[var(--fn-ink-2)]">
          <Who name={deal.owner} agent={deal.agent} size={24} />
          <span className={deal.agent ? "font-medium text-[var(--fn-clay)]" : ""}>{deal.agent ? "Found by the agent" : deal.owner}</span>
        </div>
      </div>
      <AnimatePresence>
        {circled && loop && (
          <motion.svg key="loop" aria-hidden="true" className="pointer-events-none absolute -inset-[16px] overflow-visible" width={box.w + 32} height={box.h + 32} viewBox={`-16 -16 ${box.w + 32} ${box.h + 32}`} exit={{ opacity: 0 }}>
            <InkPath d={loop} stroke="var(--fn-clay)" strokeWidth={2.2} delay={0.35} duration={1.05} />
          </motion.svg>
        )}
      </AnimatePresence>
      <span className="sr-only">{stage === "Won" ? "Won deal" : `${stage} deal`}</span>
    </motion.li>
  )
}

function ProposalNote({ onAccept, onDismiss, noteRef }: { onAccept: () => void; onDismiss: () => void; noteRef?: React.Ref<HTMLDivElement> }) {
  const still = useReducedMotion()
  const onKey = (e: React.KeyboardEvent) => {
    if (e.key === "Escape") { e.preventDefault(); onDismiss(); return }
    if (e.target !== e.currentTarget) return
    if (e.key === "Enter" || (e.key === "Tab" && !e.shiftKey)) { e.preventDefault(); onAccept() }
  }
  return (
    <motion.div
      ref={noteRef}
      role="group"
      tabIndex={0}
      aria-label="Agent suggestion: move Oakridge Apartments from Negotiating to Won. Press Enter or Tab to accept, Escape for not yet."
      onKeyDown={onKey}
      initial={still ? false : { opacity: 0, y: 6 }}
      animate={{ opacity: 1, y: 0, transition: { delay: 0.9, duration: 0.5 } }}
      exit={{ opacity: 0, transition: { duration: 0.2 } }}
      className="relative -mx-2 rounded-lg px-2 py-2"
    >
      <div className="flex items-start gap-2">
        <span className="mt-1"><AgentMark size={22} /></span>
        <p className="fn-hand text-[25px] leading-[1.02] text-[var(--fn-clay)]">signed PDF came in at 08:12, move it to Won?</p>
      </div>
      <p className="mt-2 pl-[30px] text-[13px] leading-snug text-[var(--fn-ink-2)]">{PROPOSAL.reason}</p>
      <div className="mt-3 flex flex-wrap gap-2.5 pl-[30px]">
        <button className="fn-stamp fn-stamp-solid" style={{ transform: "rotate(-2deg)" }} onClick={onAccept}>
          <svg width="12" height="12" viewBox="0 0 24 24" aria-hidden="true"><path d="M3.5 13 C6 14.5 7.6 16.6 9.2 19.2 C11.8 12.6 15.6 7.6 21 3.8" fill="none" stroke="currentColor" strokeWidth="3.2" strokeLinecap="round" /></svg>
          Accept
        </button>
        <button className="fn-stamp text-[var(--fn-clay)]" style={{ transform: "rotate(1.5deg)" }} onClick={onDismiss}>Not yet</button>
      </div>
      <p className="fn-mono mt-2.5 pl-[30px] text-[var(--fn-ink-3)]">Tab / ↵ accept · Esc not yet</p>
    </motion.div>
  )
}

type Geo = { d: string; head: string } | null

function Pipeline({ deals, proposal, wonId, onAccept, onDismiss, wide }: { deals: Record<Stage, Deal[]>; proposal: boolean; wonId: string | null; onAccept: () => void; onDismiss: () => void; wide: boolean }) {
  const pipeRef = React.useRef<HTMLDivElement>(null)
  const oakRef = React.useRef<HTMLDivElement>(null)
  const ghostRef = React.useRef<HTMLDivElement>(null)
  const [geo, setGeo] = React.useState<Geo>(null)
  const [oakH, setOakH] = React.useState(150)

  React.useLayoutEffect(() => {
    if (!wide || !proposal) { setGeo(null); return }
    const measure = () => {
      const p = pipeRef.current, o = oakRef.current, g = ghostRef.current
      if (!p || !o || !g) return
      const P = p.getBoundingClientRect(), O = o.getBoundingClientRect(), G = g.getBoundingClientRect()
      setOakH(o.offsetHeight)
      const sx = O.right - P.left + 16, sy = O.top - P.top + O.height * 0.42
      const ex = G.left - P.left + 46, ey = G.top - P.top + G.height * 0.5
      const c1 = [sx + 26, sy - 62], c2 = [ex - 34, ey - 58]
      const d = `M${sx} ${sy} C${c1[0]} ${c1[1]} ${c2[0]} ${c2[1]} ${ex} ${ey}`
      const ang = Math.atan2(ey - c2[1], ex - c2[0]), L = 13, sp = 0.5
      const h1 = [ex - L * Math.cos(ang - sp), ey - L * Math.sin(ang - sp)], h2 = [ex - L * Math.cos(ang + sp), ey - L * Math.sin(ang + sp)]
      setGeo({ d, head: `M${h1[0].toFixed(1)} ${h1[1].toFixed(1)} L${ex} ${ey} L${h2[0].toFixed(1)} ${h2[1].toFixed(1)}` })
    }
    measure()
    const ro = new ResizeObserver(measure)
    if (pipeRef.current) ro.observe(pipeRef.current)
    document.fonts?.ready.then(measure)
    return () => ro.disconnect()
  }, [wide, proposal, deals])

  const note = <ProposalNote onAccept={onAccept} onDismiss={onDismiss} />
  return (
    <LayoutGroup>
      <div ref={pipeRef} className="relative grid gap-x-7 gap-y-10 sm:grid-cols-2 lg:grid-cols-4">
        {STAGES.map((stage) => {
          const list = deals[stage]
          const total = list.reduce((s, d) => s + d.amount, 0)
          const won = stage === "Won"
          return (
            <section key={stage} aria-label={`${stage}: ${list.length} deals, ${money(total)}`} className="min-w-0">
              <header className="mb-4 flex items-end justify-between gap-2 border-b border-[var(--fn-ink)] pb-2">
                <h3 className={`fn-serif text-[27px] leading-none ${won ? "italic text-[var(--fn-sage)]" : ""}`}>{stage}</h3>
                <p className="fn-num pb-0.5 text-right text-[13px] text-[var(--fn-ink-2)]">
                  <span className="font-semibold text-[var(--fn-ink)]">{money(total)}</span>
                  <span className="fn-mono ml-2 text-[var(--fn-ink-3)]">{list.length}&nbsp;{list.length === 1 ? "deal" : "deals"}</span>
                </p>
              </header>
              <ul className="flex flex-col gap-4">
                {won && wide && (
                  <AnimatePresence initial={false}>
                    {proposal && (
                      <motion.li key="ghost" className="list-none" exit={{ opacity: 0, height: 0, marginBottom: -16 }} transition={{ duration: 0.25 }}>
                        <div ref={ghostRef} className="grid place-items-center rounded-[3px] border-[1.5px] border-dashed border-[rgba(156,68,38,0.45)]" style={{ height: oakH }}>
                          <span className="fn-mono pl-14 uppercase tracking-[0.12em] text-[var(--fn-clay)]">Lands here</span>
                        </div>
                      </motion.li>
                    )}
                  </AnimatePresence>
                )}
                {won && wide && (
                  <AnimatePresence>{proposal && <li key="note" className="mt-2 list-none">{note}</li>}</AnimatePresence>
                )}
                {list.map((d) => (
                  <React.Fragment key={d.id}>
                    <DealCard deal={d} stage={stage} circled={proposal && d.id === PROPOSAL.dealId} justWon={d.id === wonId} cardRef={d.id === PROPOSAL.dealId ? oakRef : undefined} />
                    {!wide && proposal && d.id === PROPOSAL.dealId && <li className="list-none pt-3">{note}</li>}
                  </React.Fragment>
                ))}
              </ul>
            </section>
          )
        })}
        <AnimatePresence>
          {geo && (
            <motion.svg key="arrow" aria-hidden="true" className="pointer-events-none absolute inset-0 z-[3] h-full w-full overflow-visible" exit={{ opacity: 0 }}>
              <InkPath d={geo.d} stroke="var(--fn-clay)" strokeWidth={2} delay={1.25} duration={0.7} />
              <InkPath d={geo.head} stroke="var(--fn-clay)" strokeWidth={2} delay={1.9} duration={0.25} />
            </motion.svg>
          )}
        </AnimatePresence>
      </div>
    </LayoutGroup>
  )
}

function Journal({ notes }: { notes: Note[] }) {
  const still = useReducedMotion()
  return (
    <ol className="relative" style={{ "--fn-margin": "0px" } as React.CSSProperties}>
      <AnimatePresence initial={false}>
        {notes.map((n) => (
          <motion.li
            key={n.id}
            layout={!still}
            initial={still ? false : { opacity: 0, y: -8 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.4 }}
            className="grid grid-cols-[60px_30px_1fr] items-start gap-x-3 border-b border-[var(--fn-rule)] py-3.5 sm:grid-cols-[76px_30px_1fr]"
          >
            <time className="fn-mono pt-1.5 text-right text-[var(--fn-ink-3)]">{n.time}</time>
            <span className="pt-0.5"><Who name={n.who} agent={n.agent} size={26} /></span>
            <div className="min-w-0">
              <p className="flex flex-wrap items-center gap-x-2 text-[12px] font-semibold uppercase tracking-[0.1em]">
                <span className={n.agent ? "text-[var(--fn-clay)]" : "text-[var(--fn-ink-2)]"}>{n.agent ? "Agent" : n.who}</span>
                {n.needs && <span className="rounded-[3px] border border-[var(--fn-clay)] px-1.5 py-px text-[10px] tracking-[0.14em] text-[var(--fn-clay)]">Needs you</span>}
              </p>
              <p className="mt-0.5 text-[15px] leading-[1.5]">{n.text}</p>
            </div>
          </motion.li>
        ))}
      </AnimatePresence>
    </ol>
  )
}

function AgentNotePad({ onSubmit }: { onSubmit: (v: string) => void }) {
  const [v, setV] = React.useState("")
  return (
    <div>
      <label htmlFor="fn-intent" className="fn-serif block text-[28px] leading-none">Note to the agent</label>
      <p id="fn-intent-hint" className="mt-2 text-[13.5px] text-[var(--fn-ink-2)]">Write what you want done. On an empty line, <kbd className="fn-mono rounded border border-[var(--fn-hair)] bg-[var(--fn-paper-hi)] px-1">Tab</kbd> fills in a suggestion; <kbd className="fn-mono rounded border border-[var(--fn-hair)] bg-[var(--fn-paper-hi)] px-1">↵</kbd> hands it over.</p>
      <div className="relative mt-4">
        <input
          id="fn-intent"
          className="fn-line-input"
          style={{ paddingRight: 40, textOverflow: "ellipsis" }}
          value={v}
          aria-describedby="fn-intent-hint"
          placeholder={INTENT_SUGGESTION}
          onChange={(e) => setV(e.target.value)}
          onKeyDown={(e) => {
            if (e.key === "Tab" && !e.shiftKey && !v) { e.preventDefault(); setV(INTENT_SUGGESTION) }
            if (e.key === "Enter" && v.trim()) { e.preventDefault(); onSubmit(v.trim()); setV("") }
          }}
        />
        <button aria-label="Hand it to the agent" disabled={!v.trim()} onClick={() => { if (v.trim()) { onSubmit(v.trim()); setV("") } }} className="absolute top-1/2 right-0 grid size-8 -translate-y-1/2 place-items-center rounded-full text-[var(--fn-ink)] disabled:text-[var(--fn-ink-3)] disabled:opacity-60">
          <svg width="18" height="12" viewBox="0 0 18 12" aria-hidden="true"><path d="M1 6.4 C6 5.6 11 5.8 16 6 M11.5 1.5 L16.4 6 L11.8 10.6" fill="none" stroke="currentColor" strokeWidth="1.7" strokeLinecap="round" strokeLinejoin="round" /></svg>
        </button>
      </div>
    </div>
  )
}

function Legend() {
  const rows: [React.ReactNode, string, string][] = [
    [<PersonStamp name="Dana Ortiz" size={26} />, "A person", "Their initials, stamped in a circle."],
    [<AgentMark size={26} />, "The agent", "An inked asterisk. Never a circle."],
    [<svg width="30" height="22" viewBox="0 0 30 22" aria-hidden="true"><path d={loopPath(20, 10, 5, 4)} transform="translate(5 6)" fill="none" stroke="var(--fn-clay)" strokeWidth="1.8" strokeLinecap="round" /></svg>, "Circled in clay", "Waiting for your OK."],
    [<HandCheck size={22} delay={0} />, "Checked in sage", "Done, and it stays visible."],
  ]
  return (
    <div className="mt-10">
      <h4 className="text-[11.5px] font-semibold uppercase tracking-[0.12em] text-[var(--fn-ink-3)]">How to read this page</h4>
      <ul className="mt-3 grid gap-3">
        {rows.map(([icon, t, d]) => (
          <li key={t} className="flex items-center gap-3 text-[14px]">
            <span className="grid w-8 place-items-center">{icon}</span>
            <span><b className="font-semibold">{t}.</b> <span className="text-[var(--fn-ink-2)]">{d}</span></span>
          </li>
        ))}
      </ul>
    </div>
  )
}

function Today() {
  const wide = useWide()
  const [tab, setTab] = React.useState("today")
  const [deals, setDeals] = React.useState(DEALS)
  const [proposal, setProposal] = React.useState(true)
  const [wonId, setWonId] = React.useState<string | null>(null)
  const [notes, setNotes] = React.useState<Note[]>(NOTES)
  const [status, setStatus] = React.useState("")
  const pipeHeading = React.useRef<HTMLHeadingElement>(null)
  const nextId = React.useRef(100)

  const all = STAGES.flatMap((s) => deals[s].map((d) => ({ ...d, stage: s })))
  const open = all.filter((d) => d.stage !== "Won")
  const openSum = open.reduce((s, d) => s + d.amount, 0)
  const wonSum = deals.Won.reduce((s, d) => s + d.amount, 0)
  const needs = notes.filter((n) => n.needs).length + (proposal ? 1 : 0)
  const oak = all.find((d) => d.id === PROPOSAL.dealId)!

  const accept = () => {
    if (!proposal) return
    setDeals((d) => moveDeal(d, PROPOSAL.dealId, PROPOSAL.to))
    setProposal(false)
    setWonId(PROPOSAL.dealId)
    setNotes((n) => [{ id: nextId.current++, time: "09:12", who: "Dana Ortiz", text: `Moved ${oak.name} to Won (${money(oak.amount)}), on the agent's suggestion.` }, ...n])
    setStatus(`${oak.name} moved to Won.`)
    pipeHeading.current?.focus({ preventScroll: true })
  }
  const dismiss = () => {
    if (!proposal) return
    setProposal(false)
    setStatus(`Suggestion set aside. ${oak.name} stays in Negotiating.`)
    pipeHeading.current?.focus({ preventScroll: true })
  }
  const intent = (v: string) => {
    setNotes((n) => [{ id: nextId.current++, time: "09:12", who: "Agent", agent: true, text: `Agent is working on: ${v}` }, ...n])
    setStatus(`Agent is working on: ${v}`)
  }

  return (
    <section id="fn-today" aria-labelledby="fn-today-title" className="relative mx-auto max-w-[1360px] scroll-mt-6 px-3 sm:px-6">
      <div className="mb-8 flex flex-wrap items-end justify-between gap-4 px-1 lg:pl-[150px]">
        <div>
          <p className="fn-mono uppercase text-[var(--fn-ink-3)]">02 — A page from the notebook</p>
          <h2 className="fn-serif mt-2 text-[clamp(34px,4vw,52px)] leading-[1.02]">Dana's Saturday, <em>as it stands.</em></h2>
        </div>
        <p className="max-w-[360px] text-[14.5px] text-[var(--fn-ink-2)]">This is the working product. Accept the agent's suggestion, set it aside, or leave it a note.</p>
      </div>
      <div className="relative lg:grid lg:grid-cols-[142px_1fr]">
        <DividerTabs tab={tab} setTab={setTab} />
        <div className="relative">
          {/* page stack behind */}
          <div aria-hidden="true" className="absolute inset-0 translate-x-[6px] translate-y-[6px] rounded-[6px] bg-[var(--fn-sand-2)] lg:rounded-l-none" />
          <div aria-hidden="true" className="absolute inset-0 translate-x-[3px] translate-y-[3px] rounded-[6px] bg-[var(--fn-sand)] lg:rounded-l-none" />
          <div className="fn-page relative overflow-hidden rounded-[6px] border border-[var(--fn-hair)] px-4 pt-7 pb-10 shadow-[0_30px_60px_-40px_rgba(31,26,23,0.45)] sm:px-8 lg:rounded-l-none lg:px-11 lg:pt-10" style={{ "--fn-margin": "0px" } as React.CSSProperties}>
            {tab !== "today" ? (
              <div className="grid min-h-[480px] place-content-center text-center">
                <h3 className="fn-serif text-[48px] leading-none">{TABS.find((t) => t.id === tab)?.label}</h3>
                <p className="mt-3 text-[15px] text-[var(--fn-ink-2)]">This divider is still blank in the prototype.</p>
                <button className="fn-btn fn-btn-line mx-auto mt-6" onClick={() => setTab("today")}>Back to Today</button>
              </div>
            ) : (
              <>
                <div className="grid gap-8 lg:grid-cols-[1.35fr_1fr] lg:items-end lg:gap-12">
                  <div>
                    <p className="fn-mono uppercase text-[var(--fn-ink-3)]">Saturday 29 November · <time>09:12</time></p>
                    <h3 id="fn-today-title" className="fn-serif mt-2 text-[clamp(44px,5.2vw,72px)] leading-[0.95]">Good morning, <em>Dana.</em></h3>
                    <p className="fn-serif mt-4 max-w-[680px] text-[clamp(21px,2vw,27px)] leading-[1.32] text-[var(--fn-ink-2)]" aria-live="polite">
                      {cap(WORDS[open.length] ?? String(open.length))} open deals worth <Hl delay={300}>{money(openSum)}</Hl> are on the board, <Hl delay={550}>{money(wonSum)}</Hl> is already won,
                      and {needs === 0 ? <>nothing needs you right now.</> : <><Hl delay={800}>{WORDS[needs] ?? needs} {needs === 1 ? "thing needs" : "things need"} you</Hl>.</>}
                    </p>
                  </div>
                  <Metrics />
                </div>

                <div className="mt-12 lg:mt-14">
                  <h3 ref={pipeHeading} tabIndex={-1} className="sr-only">Pipeline</h3>
                  <Pipeline deals={deals} proposal={proposal} wonId={wonId} onAccept={accept} onDismiss={dismiss} wide={wide} />
                </div>

                <div className="mt-16 grid gap-12 border-t border-[var(--fn-ink)] pt-8 lg:grid-cols-[1.5fr_1fr] lg:gap-16">
                  <div>
                    <div className="flex items-baseline justify-between">
                      <h3 className="fn-serif text-[28px] leading-none">The day so far</h3>
                      <span className="fn-mono text-[var(--fn-ink-3)]">{notes.length} entries</span>
                    </div>
                    <div className="mt-3"><Journal notes={notes} /></div>
                  </div>
                  <div>
                    <AgentNotePad onSubmit={intent} />
                    <Legend />
                  </div>
                </div>
              </>
            )}
          </div>
        </div>
      </div>
      <p className="sr-only" role="status" aria-live="polite">{status}</p>
    </section>
  )
}

/* ───────────────────────────── Stationery (component specimens) ───────────────────────────── */

function Specimen({ n, name, children }: { n: number; name: string; children: React.ReactNode }) {
  return (
    <div className="relative flex min-h-[200px] flex-col rounded-[4px] border border-[var(--fn-hair)] bg-[var(--fn-paper)] p-5">
      <p className="fn-mono flex justify-between uppercase text-[var(--fn-ink-3)]"><span>No. {String(n).padStart(2, "0")}</span><span>{name}</span></p>
      <div className="flex flex-1 flex-col items-start justify-center gap-3 pt-5">{children}</div>
    </div>
  )
}

function Segmented() {
  const opts = ["Day", "Week", "Quarter"]
  const [sel, setSel] = React.useState(1)
  const refs = React.useRef<(HTMLButtonElement | null)[]>([])
  const onKey = (e: React.KeyboardEvent, i: number) => {
    const d = e.key === "ArrowRight" ? 1 : e.key === "ArrowLeft" ? -1 : 0
    if (!d) return
    e.preventDefault()
    const j = (i + d + opts.length) % opts.length
    setSel(j)
    refs.current[j]?.focus()
  }
  return (
    <div role="radiogroup" aria-label="Period" className="inline-flex items-end gap-1 border-b-[1.5px] border-[var(--fn-ink)]">
      {opts.map((o, i) => (
        <button
          key={o}
          ref={(el) => { refs.current[i] = el }}
          role="radio"
          aria-checked={sel === i}
          tabIndex={sel === i ? 0 : -1}
          onKeyDown={(e) => onKey(e, i)}
          onClick={() => setSel(i)}
          className={`rounded-t-[8px] px-3.5 text-[14px] font-medium transition-all duration-200 ${sel === i ? "bg-[var(--fn-ink)] pt-2 pb-1.5 text-[var(--fn-paper-hi)]" : "bg-[var(--fn-sand-2)] pt-1.5 pb-1 text-[var(--fn-ink-2)] hover:pt-2"}`}
        >
          {o}
        </button>
      ))}
    </div>
  )
}

const BADGES = [
  { label: "Needs you", cls: "text-[var(--fn-clay)]" },
  { label: "In progress", cls: "text-[var(--fn-ink-2)]" },
  { label: "Won", cls: "text-[var(--fn-sage)]" },
]

function Stationery() {
  const [sent, setSent] = React.useState(false)
  const [saved, setSaved] = React.useState(false)
  const [on, setOn] = React.useState(true)
  const [badge, setBadge] = React.useState(0)
  const [pinned, setPinned] = React.useState(false)
  const [company, setCompany] = React.useState("Oakridge Apartments")
  const b = BADGES[badge]
  return (
    <section id="fn-stationery" aria-labelledby="fn-st-title" className="mx-auto max-w-[1320px] scroll-mt-6 px-4 py-24 sm:px-8">
      <div className="grid gap-4 lg:grid-cols-[1fr_1.4fr] lg:items-end">
        <div>
          <p className="fn-mono uppercase text-[var(--fn-ink-3)]">03 — The stationery</p>
          <h2 id="fn-st-title" className="fn-serif mt-2 text-[clamp(34px,4vw,52px)] leading-[1.02]">Every part, <em>drawn by the same hand.</em></h2>
        </div>
        <p className="max-w-[520px] text-[15px] text-[var(--fn-ink-2)] lg:justify-self-end">Eight parts from the Northwind kit. They all work: press, type, toggle and pick.</p>
      </div>
      <div className="mt-10 grid gap-4 sm:grid-cols-2 lg:grid-cols-4">
        <Specimen n={1} name="Primary">
          <button className="fn-btn fn-btn-ink" onClick={() => setSent((s) => !s)} aria-pressed={sent}>
            {sent ? <>Sent <HandCheck size={18} delay={0.05} color="var(--fn-paper-hi)" /></> : "Send proposal"}
          </button>
          <p className="text-[12.5px] text-[var(--fn-ink-3)]">{sent ? "Press again to undo." : "Ink on paper. One per view."}</p>
        </Specimen>
        <Specimen n={2} name="Secondary">
          <div className="flex flex-wrap items-center gap-2.5">
            <button className="fn-btn fn-btn-line" onClick={() => setSaved((s) => !s)} aria-pressed={saved}>{saved ? "Draft saved" : "Save draft"}</button>
            <button className="fn-stamp text-[var(--fn-clay)]" style={{ transform: "rotate(-1.5deg)" }}>Not yet</button>
          </div>
          <p className="text-[12.5px] text-[var(--fn-ink-3)]">Outline for the calm path, stamp for a decision.</p>
        </Specimen>
        <Specimen n={3} name="Text input">
          <label htmlFor="fn-company" className="text-[11.5px] font-semibold uppercase tracking-[0.12em] text-[var(--fn-ink-3)]">Company</label>
          <input id="fn-company" className="fn-line-input" value={company} onChange={(e) => setCompany(e.target.value)} />
          <p className="text-[12.5px] text-[var(--fn-ink-3)]">{company.trim() ? `${company.trim().length} letters, on the line.` : "Write a company name."}</p>
        </Specimen>
        <Specimen n={4} name="Toggle">
          <div className="flex items-center gap-3">
            <button role="switch" aria-checked={on} aria-labelledby="fn-sw-l" className="fn-toggle" onClick={() => setOn((o) => !o)}><span className="fn-toggle-knob" /></button>
            <span id="fn-sw-l" className="text-[14px] leading-snug">File signed contracts<br /><span className="text-[var(--fn-ink-3)]">{on ? "Agent asks first" : "Off"}</span></span>
          </div>
        </Specimen>
        <Specimen n={5} name="Segmented">
          <Segmented />
          <p className="text-[12.5px] text-[var(--fn-ink-3)]">Divider tabs, small. Arrow keys move.</p>
        </Specimen>
        <Specimen n={6} name="Status">
          <button className={`fn-stamp ${b.cls}`} style={{ transform: `rotate(${[-2, 1, -1][badge]}deg)` }} onClick={() => setBadge((x) => (x + 1) % BADGES.length)} aria-label={`Status: ${b.label}. Press to change.`}>
            {badge === 2 ? <HandCheck size={13} delay={0} /> : badge === 0 ? <span className="size-1.5 rounded-full bg-current" /> : null}
            {b.label}
          </button>
          <p className="text-[12.5px] text-[var(--fn-ink-3)]">Press to stamp the next status.</p>
        </Specimen>
        <Specimen n={7} name="Metric">
          <p className="text-[11.5px] font-semibold uppercase tracking-[0.12em] text-[var(--fn-ink-3)]">Win rate</p>
          <p className="fn-serif fn-num text-[64px] leading-[0.9]"><Hl delay={200}>34%</Hl></p>
          <Sketchline data={METRICS[1].trend} w={150} h={28} />
        </Specimen>
        <Specimen n={8} name="Card">
          <motion.div initial={false} animate={{ rotate: pinned ? 0 : -0.6 }} whileHover={{ rotate: 0 }} className="fn-card w-full px-4 pt-2.5 pb-3.5">
            <div className="flex h-[26px] items-center justify-between">
              <span className="text-[14.5px] font-semibold">Harbor Labs</span>
              <button onClick={() => setPinned((p) => !p)} aria-pressed={pinned} aria-label={pinned ? "Unpin card" : "Pin card"} className="grid size-7 place-items-center rounded-full">
                <svg width="16" height="16" viewBox="0 0 24 24" aria-hidden="true"><path d="M12 2.8 L14.6 9 L21.2 9.4 L16.1 13.6 L17.8 20.2 L12 16.6 L6.2 20.2 L7.9 13.6 L2.8 9.4 L9.4 9 Z" fill={pinned ? "var(--fn-clay)" : "none"} stroke={pinned ? "var(--fn-clay)" : "var(--fn-ink-2)"} strokeWidth="1.6" strokeLinejoin="round" /></svg>
              </button>
            </div>
            <p className="fn-serif fn-num mt-3 text-[28px] leading-none">{money(24000)}</p>
            <div className="mt-3 flex items-center gap-2 text-[12.5px] text-[var(--fn-ink-2)]"><PersonStamp name="Dana Ortiz" size={22} /> Dana Ortiz <span className="fn-mono ml-auto text-[var(--fn-ink-3)]">4d</span></div>
          </motion.div>
        </Specimen>
      </div>
    </section>
  )
}

export default function FieldNotes() {
  return (
    <div className="dir-field-notes">
      <SiteHeader />
      <main>
        <Hero />
        <Today />
        <Stationery />
      </main>
      <footer className="mx-auto flex max-w-[1320px] flex-wrap items-center justify-between gap-3 border-t border-[var(--fn-hair)] px-4 py-8 text-[13px] text-[var(--fn-ink-3)] sm:px-8">
        <Wordmark />
        <p>Set in Instrument Serif, Instrument Sans, Caveat and Geist Mono. Drawn by hand, in code.</p>
      </footer>
    </div>
  )
}
