// SPDX-License-Identifier: MIT
// Copyright (c) 2026 Senova Systems LLC and contributors
//
// Direction: Instrument. Your business as a precision instrument: an aluminium panel of honest controls, numbers on a
// dot-matrix face you can read across the room, a pipeline racked as four channel modules, and a co-pilot that sits
// in its own screen channel and waits for your key press before it moves anything. Local lab prototype, not deployed.
import * as React from "react"
import { motion, AnimatePresence, LayoutGroup, MotionConfig } from "motion/react"
import { STAGES, DEALS, PROPOSAL, NOTES, METRICS, INTENT_SUGGESTION, money, initials, moveDeal, type Stage, type Deal, type Note } from "../data"
import { DotDigits, compactMoney } from "./instrument-dots"
import { BarMeter, Fader, Key, Knob, Led, Module, Screw, Segmented, Toggle, cx } from "./instrument-controls"
import "./instrument.css"

const STAGE_CODE: Record<Stage, string> = { Talking: "TLK", Proposal: "PRP", Negotiating: "NEG", Won: "WON" }
const METER_FULL = 100000
const scrollToId = (id: string) => document.getElementById(id)?.scrollIntoView({ behavior: matchMedia("(prefers-reduced-motion: reduce)").matches ? "auto" : "smooth", block: "start" })

/* ───────────── Small drawn icons (rail) ───────────── */
const ICONS: Record<string, React.ReactNode> = {
  today: <><circle cx="9" cy="9" r="6.5" /><path d="M9 5v4l2.6 1.6" /></>,
  pipeline: <><path d="M3 15V9M7 15V5M11 15V8M15 15V3" /></>,
  contacts: <><circle cx="9" cy="6.5" r="3" /><path d="M3.5 15.5c.8-3 3-4.4 5.5-4.4s4.7 1.4 5.5 4.4" /></>,
  inbox: <><path d="M2.5 10.5 4.6 4h8.8l2.1 6.5V14H2.5z" /><path d="M2.5 10.5h4l1 1.8h3l1-1.8h4" /></>,
  reports: <><path d="M3 3v12h12" /><path d="m5.5 11 3-3 2.2 2.2L15 6" /></>,
  settings: <><path d="M4 3v12M9 3v12M14 3v12" /><rect x="2.5" y="10" width="3" height="2.4" rx=".6" /><rect x="7.5" y="5" width="3" height="2.4" rx=".6" /><rect x="12.5" y="8.5" width="3" height="2.4" rx=".6" /></>,
}
function Icon({ name }: { name: string }) {
  return <svg aria-hidden="true" width="18" height="18" viewBox="0 0 18 18" fill="none" stroke="currentColor" strokeWidth="1.5" strokeLinecap="round" strokeLinejoin="round">{ICONS[name]}</svg>
}

/* Northwind mark: a calibrated dial with its needle pointing north-west. */
function Mark({ size = 28 }: { size?: number }) {
  return (
    <svg aria-hidden="true" width={size} height={size} viewBox="0 0 28 28">
      <rect x="1" y="1" width="26" height="26" rx="6" fill="var(--ins-graphite)" />
      {Array.from({ length: 9 }, (_, i) => {
        const a = ((-120 + i * 30) * Math.PI) / 180
        return <line key={i} x1={14 + Math.sin(a) * 9.5} y1={15 - Math.cos(a) * 9.5} x2={14 + Math.sin(a) * 7.5} y2={15 - Math.cos(a) * 7.5} stroke="var(--ins-alu)" strokeWidth="1.2" strokeLinecap="round" />
      })}
      <line x1="14" y1="15" x2="8.6" y2="9.6" stroke="var(--ins-signal)" strokeWidth="2" strokeLinecap="round" />
      <circle cx="14" cy="15" r="2" fill="var(--ins-alu)" />
    </svg>
  )
}

/* ───────────── Co-pilot scope: a small live level trace ───────────── */
const WAVE = Array.from({ length: 36 }, (_, i) => ({ h: 0.25 + 0.75 * Math.abs(Math.sin(i * 1.7) * Math.cos(i * 0.6)), d: (i * 97) % 900 }))
function Scope({ busy, bars = WAVE }: { busy?: boolean; bars?: typeof WAVE }) {
  return (
    <div className={cx("ins-scope", busy && "is-busy")} aria-hidden="true">
      {bars.map((b, i) => <span key={i} style={{ ["--h" as string]: b.h, animationDelay: `-${b.d}ms` }} />)}
    </div>
  )
}

/* ───────────── 1. Hero ───────────── */
function HeroDevice() {
  const levels = [0.28, 0.77, 0.44, 0.53]
  return (
    <div className="ins-device" aria-hidden="true">
      <Screw at="tl" angle={20} /><Screw at="tr" angle={80} /><Screw at="bl" angle={-30} /><Screw at="br" angle={120} />
      <div className="ins-device__top">
        <span className="ins-eng">NORTHWIND · NW-01</span>
        <span className="ins-eng ins-device__pwr"><Led tone="green" /> PWR</span>
      </div>
      <div className="ins-device__main">
        <div className="ins-screen ins-device__screen">
          <div className="ins-screen__row"><span>PIPELINE · OPEN + WON</span><span>09:12</span></div>
          <div className="ins-device__big"><DotDigits text="$312k" pitch={11} ghost={0.1} /></div>
          <div className="ins-screen__row ins-screen__row--dim"><span>WIN RATE 34%</span><span>CYCLE 21D</span></div>
          <Scope />
        </div>
        <div className="ins-device__dial">
          <div className="ins-deco-knob"><span className="ins-knob__cap" style={{ transform: "rotate(58deg)" }}><span className="ins-knob__mark" /></span></div>
          <span className="ins-eng">CONFIDENCE</span>
        </div>
      </div>
      <div className="ins-device__deck">
        <div className="ins-device__meters">
          {STAGES.map((s, i) => (
            <div key={s} className="ins-device__ch">
              <Led tone={s === "Negotiating" ? "amber" : "green"} blink={s === "Negotiating"} />
              <div className="ins-vmeter"><BarMeter level={levels[i]} segments={14} /></div>
              <span className="ins-eng">{STAGE_CODE[s]}</span>
            </div>
          ))}
        </div>
        <div className="ins-device__keys">
          <div className="ins-device__pending"><Led tone="amber" blink /><span className="ins-eng">PENDING · NEG → WON</span></div>
          <div className="ins-device__keyrow">
            <span className="ins-key ins-key--signal ins-key--md"><span className="ins-key__cap"><span className="ins-key__label">Accept</span></span></span>
            <span className="ins-key ins-key--alu ins-key--md"><span className="ins-key__cap"><span className="ins-key__label">Dismiss</span></span></span>
          </div>
          <div className="ins-device__fader"><span className="ins-fader__slot"><span className="ins-fader__fill" style={{ width: "38%" }} /></span><span className="ins-fader__cap" style={{ left: "calc(38% - 12px)" }}><i /></span></div>
        </div>
      </div>
    </div>
  )
}

function Hero() {
  return (
    <header className="ins-hero">
      <nav className="ins-topbar" aria-label="Site">
        <span className="ins-brand"><Mark /> <span>Northwind <b>CRM</b></span></span>
        <span className="ins-topbar__links">
          <button type="button" className="ins-link" onClick={() => scrollToId("ins-today")}>Today panel</button>
          <button type="button" className="ins-link" onClick={() => scrollToId("ins-parts")}>Parts</button>
          <Key size="sm" tone="graphite" onClick={() => scrollToId("ins-today")}>Sign in</Key>
        </span>
      </nav>
      <div className="ins-hero__grid">
        <div className="ins-hero__copy">
          <p className="ins-eng ins-direction"><Led tone="signal" /> Direction · Instrument — your business as a precision instrument</p>
          <h1 className="ins-h1">Every deal,<br />on the meter.</h1>
          <p className="ins-sub">
            Northwind CRM turns your pipeline into an instrument panel: honest controls, numbers you can read from across the room,
            and a co-pilot that waits for your key press before it moves anything.
          </p>
          <div className="ins-cta">
            <Key tone="graphite" size="lg" onClick={() => scrollToId("ins-today")}>Start a free trial</Key>
            <Key tone="alu" size="lg" onClick={() => scrollToId("ins-today")}>See the Today panel</Key>
          </div>
          <dl className="ins-spec">
            <div><dt className="ins-eng">Stages</dt><dd><DotDigits text="4" pitch={5} /></dd></div>
            <div><dt className="ins-eng">Co-pilot</dt><dd><DotDigits text="1" pitch={5} /></dd></div>
            <div><dt className="ins-eng">Silent changes</dt><dd><DotDigits text="0" pitch={5} /></dd></div>
          </dl>
        </div>
        <div className="ins-hero__visual"><HeroDevice /></div>
      </div>
    </header>
  )
}

/* ───────────── 2. Today ───────────── */
function OwnerBadge({ name, agent }: { name: string; agent?: boolean }) {
  if (agent) return <span className="ins-who ins-who--agent" title="Co-pilot"><DotDigits text="AI" pitch={1.6} ghost={0.18} label="Co-pilot" /></span>
  return <span className="ins-who" aria-hidden="true">{initials(name)}</span>
}

function Cartridge({ deal, showNote, pending, children }: { deal: Deal; showNote: boolean; pending?: boolean; children?: React.ReactNode }) {
  return (
    <motion.li layout layoutId={`cart-${deal.id}`} className={cx("ins-cart", pending && "is-pending", deal.agent && "is-agent")}
      transition={{ type: "spring", stiffness: 380, damping: 36 }}>
      <div className="ins-cart__body">
        <span className="ins-cart__grip" aria-hidden="true" />
        <div className="ins-cart__main">
          <div className="ins-cart__row">
            <span className="ins-cart__name">{deal.name}</span>
            <span className="ins-cart__amt">{money(deal.amount)}</span>
          </div>
          <div className="ins-cart__row ins-cart__meta">
            <span className="ins-cart__owner"><OwnerBadge name={deal.owner} agent={deal.agent} />{deal.agent ? "Co-pilot" : deal.owner}</span>
            <span className="ins-eng" aria-label={`Age ${deal.age}`}>AGE {deal.age}</span>
          </div>
          {showNote && deal.note && <p className="ins-cart__note">{deal.note}</p>}
        </div>
      </div>
      {children}
    </motion.li>
  )
}

function ProposalTray({ onAccept, onDismiss, pressing }: { onAccept: () => void; onDismiss: () => void; pressing: "accept" | "dismiss" | null }) {
  const onKey = (e: React.KeyboardEvent) => {
    if (e.key === "Escape") { e.preventDefault(); onDismiss(); return }
    if (e.target !== e.currentTarget) return
    if (e.key === "Enter" || (e.key === "Tab" && !e.shiftKey)) { e.preventDefault(); onAccept() }
  }
  return (
    <motion.div className="ins-tray" tabIndex={0} role="group" onKeyDown={onKey}
      aria-label={`Co-pilot proposal: move Oakridge Apartments from ${PROPOSAL.from} to ${PROPOSAL.to}. ${PROPOSAL.reason} Press Enter or Tab to accept, Escape to dismiss.`}
      initial={false} exit={{ opacity: 0, height: 0, marginTop: 0 }} transition={{ duration: 0.22 }}>
      <div className="ins-tray__head">
        <span className="ins-tray__pending"><Led tone="amber" blink /> PENDING</span>
        <span className="ins-eng">CH 03 → CH 04 · {PROPOSAL.to.toUpperCase()}</span>
      </div>
      <p className="ins-tray__reason"><span className="ins-eng">Co-pilot · reason</span> {PROPOSAL.reason}</p>
      <div className="ins-tray__keys">
        <Key tone="signal" size="sm" kbd="↵" pressed={pressing === "accept"} onClick={onAccept}>Accept</Key>
        <Key tone="alu" size="sm" kbd="Esc" pressed={pressing === "dismiss"} onClick={onDismiss}>Dismiss</Key>
      </div>
    </motion.div>
  )
}

function Channel({ stage, index, deals, minValue, showNotes, proposalOpen, flash, tray }: {
  stage: Stage; index: number; deals: Deal[]; minValue: number; showNotes: boolean; proposalOpen: boolean; flash: boolean; tray: React.ReactNode
}) {
  const total = deals.reduce((a, d) => a + d.amount, 0)
  const shown = deals.filter((d) => d.amount >= minValue || (proposalOpen && d.id === PROPOSAL.dealId))
  const hidden = deals.length - shown.length
  const hasPending = proposalOpen && deals.some((d) => d.id === PROPOSAL.dealId)
  return (
    <Module as="section" id={`CH 0${index + 1}`} title={STAGE_CODE[stage]} className={cx("ins-ch", flash && "is-flash")}
      aria-labelledby={`ins-ch-${stage}`}
      right={<Led tone={hasPending ? "amber" : flash ? "signal" : "green"} blink={hasPending} />}>
      <div className="ins-ch__head">
        <h3 id={`ins-ch-${stage}`} tabIndex={-1} className="ins-ch__name">{stage}</h3>
        <span className="ins-eng">{deals.length} {deals.length === 1 ? "deal" : "deals"}</span>
      </div>
      <div className="ins-ch__total"><DotDigits text={compactMoney(total)} pitch={4} label={`${stage} total ${money(total)}`} /></div>
      <BarMeter level={total / METER_FULL} label={`${stage} level, ${money(total)} of ${money(METER_FULL)} scale`} />
      <div className="ins-ch__scale" aria-hidden="true"><span>0</span><span>25k</span><span>50k</span><span>75k</span><span>100k</span></div>
      <ul className="ins-ch__slots" aria-label={`${stage} deals`}>
        <AnimatePresence initial={false}>
          {shown.map((d) => (
            <Cartridge key={d.id} deal={d} showNote={showNotes} pending={proposalOpen && d.id === PROPOSAL.dealId}>
              {proposalOpen && d.id === PROPOSAL.dealId ? tray : null}
            </Cartridge>
          ))}
        </AnimatePresence>
        <li className="ins-slot-empty" aria-hidden="true"><span className="ins-eng">{shown.length === 0 && deals.length ? "All below filter" : "Open slot"}</span></li>
      </ul>
      {hidden > 0 && <p className="ins-ch__hidden ins-eng">{hidden} below filter</p>}
    </Module>
  )
}

function FeedRow({ n }: { n: Note }) {
  return (
    <motion.li layout="position" initial={{ opacity: 0, y: -6 }} animate={{ opacity: 1, y: 0 }} className={cx("ins-feed__row", n.agent ? "is-agent" : "is-person")}>
      <span className="ins-feed__time">{n.time}</span>
      {n.agent
        ? <span className="ins-feed__mark ins-feed__mark--agent" aria-hidden="true"><DotDigits text="AI" pitch={2} ghost={0.2} /></span>
        : <span className="ins-feed__mark" aria-hidden="true">{initials(n.who)}</span>}
      <div className="ins-feed__body">
        <div className="ins-feed__who">
          {n.agent ? <span className="ins-feed__tag">Co-pilot</span> : <span className="ins-feed__name">{n.who}</span>}
          {n.needs && <span className="ins-needs"><Led tone="signal" /> Needs you</span>}
        </div>
        <p className="ins-feed__text">{n.text}</p>
      </div>
    </motion.li>
  )
}

function Today() {
  const [deals, setDeals] = React.useState(DEALS)
  const [proposal, setProposal] = React.useState<"pending" | "accepted" | "dismissed">("pending")
  const [notes, setNotes] = React.useState<Note[]>(NOTES)
  const [intent, setIntent] = React.useState("")
  const [confidence, setConfidence] = React.useState(70)
  const [minValue, setMinValue] = React.useState(0)
  const [showNotes, setShowNotes] = React.useState(true)
  const [pressing, setPressing] = React.useState<"accept" | "dismiss" | null>(null)
  const [flash, setFlash] = React.useState<Stage | null>(null)
  const [busy, setBusy] = React.useState(false)
  const [nav, setNav] = React.useState("today")
  const tick = React.useRef(0)
  const nextId = React.useRef(100)

  const stamp = () => { const m = 12 + Math.min(47, tick.current++); return `09:${String(m).padStart(2, "0")}` }
  const addNotes = (...ns: Omit<Note, "id" | "time">[]) => {
    const t = stamp()
    setNotes((cur) => [...ns.map((n) => ({ ...n, id: nextId.current++, time: t })), ...cur])
  }

  const open = STAGES.filter((s) => s !== "Won").reduce((a, s) => a + deals[s].reduce((b, d) => b + d.amount, 0), 0)
  const openCount = STAGES.filter((s) => s !== "Won").reduce((a, s) => a + deals[s].length, 0)
  const won = deals.Won.reduce((a, d) => a + d.amount, 0)
  const weighted = Math.round((open * confidence) / 100)
  const pending = proposal === "pending"
  const needs = (pending ? 1 : 0) + notes.filter((n) => n.needs).length

  const accept = () => {
    if (!pending || pressing) return
    setPressing("accept")
    window.setTimeout(() => {
      setDeals((d) => moveDeal(d, PROPOSAL.dealId, PROPOSAL.to))
      setProposal("accepted")
      setPressing(null)
      setFlash(PROPOSAL.to)
      addNotes({ who: "Agent", agent: true, text: `Moved Oakridge Apartments from Negotiating to Won (${money(31500)}). Approved by Dana.` })
      window.setTimeout(() => setFlash(null), 1600)
      requestAnimationFrame(() => document.getElementById(`ins-ch-${PROPOSAL.to}`)?.focus({ preventScroll: true }))
    }, 160)
  }
  const dismiss = () => {
    if (!pending || pressing) return
    setPressing("dismiss")
    window.setTimeout(() => {
      setProposal("dismissed"); setPressing(null)
      addNotes({ who: "Dana Ortiz", text: "Dismissed the co-pilot's move for Oakridge Apartments. It stays in Negotiating." })
      requestAnimationFrame(() => document.getElementById(`ins-ch-${PROPOSAL.from}`)?.focus({ preventScroll: true }))
    }, 140)
  }

  const onIntentKey = (e: React.KeyboardEvent<HTMLInputElement>) => {
    if (e.key === "Tab" && !e.shiftKey && intent === "") { e.preventDefault(); setIntent(INTENT_SUGGESTION) }
    else if (e.key === "Enter" && intent.trim()) {
      e.preventDefault()
      addNotes({ who: "Agent", agent: true, text: `Agent is working on: ${intent.trim()}` })
      setIntent(""); setBusy(true); window.setTimeout(() => setBusy(false), 4000)
    }
  }

  const tray = <ProposalTray onAccept={accept} onDismiss={dismiss} pressing={pressing} />
  const navItems = [["today", "Today"], ["pipeline", "Pipeline"], ["contacts", "Contacts"], ["inbox", "Inbox"], ["reports", "Reports"], ["settings", "Setup"]] as const

  return (
    <section id="ins-today" className="ins-section" aria-labelledby="ins-today-title">
      <div className="ins-section__label">
        <span className="ins-eng">Unit 01</span>
        <h2 id="ins-today-title" className="ins-h2">The Today panel</h2>
        <span className="ins-eng ins-section__hint">Live · try the knob, the fader and the keys</span>
      </div>

      <div className="ins-chassis">
        <nav className="ins-rail" aria-label="Main">
          <span className="ins-rail__brand"><Mark size={32} /></span>
          <ul>
            {navItems.map(([k, label]) => (
              <li key={k}>
                <button type="button" className={cx("ins-rail__key", nav === k && "is-on")} aria-current={nav === k ? "page" : undefined} onClick={() => setNav(k)}>
                  <Led tone={nav === k ? "signal" : "off"} className="ins-rail__led" />
                  <Icon name={k} />
                  <span className="ins-rail__label">{label}</span>
                </button>
              </li>
            ))}
          </ul>
          <span className="ins-rail__me" title="Dana Ortiz">DO</span>
        </nav>

        <div className="ins-panel">
          <div className="ins-panel__bar">
            <span className="ins-eng">Northwind CRM · NW-01 · Today</span>
            <span className="ins-clock" aria-label="Saturday 29 November, 09:12"><DotDigits text="SAT 29 NOV 09:12" pitch={2} ghost={0.16} label="Saturday 29 November, 09:12" /></span>
          </div>

          <div className="ins-top">
            <div className="ins-top__left">
              <Module id="M-01" title="Status" className="ins-greet" right={<span className="ins-eng ins-greet__needs"><Led tone={needs ? "signal" : "green"} /> {needs ? `${needs} ${needs === 1 ? "needs" : "need"} you` : "All clear"}</span>}>
                <h3 className="ins-greet__h">Good morning, Dana.</h3>
                <p className="ins-greet__p" aria-live="polite">
                  Open pipeline reads <b>{money(open)}</b> across <b>{openCount} deals</b>, or <b>{money(weighted)}</b> at your {confidence}% forecast setting.
                  Won so far: <b>{money(won)}</b>.{" "}
                  {pending
                    ? <>The co-pilot is holding <b>one move</b> for you: Oakridge Apartments to Won.</>
                    : proposal === "accepted" ? <>Oakridge Apartments is in Won, and the co-pilot has logged it.</> : <>Oakridge stays in Negotiating; nothing has moved.</>}
                </p>
              </Module>
              <div className="ins-metrics">
                {METRICS.map((m, i) => {
                  const days = m.label === "Sales cycle"
                  const max = Math.max(...m.trend)
                  return (
                    <Module key={m.label} as="div" id={`M-0${i + 2}`} title={m.label} className="ins-metric">
                      <div className="ins-metric__face">
                        <DotDigits text={days ? String(m.value) : m.display} pitch={5} label={`${m.label}: ${m.display}`} />
                        {days && <span className="ins-eng ins-metric__unit">days</span>}
                      </div>
                      <div className="ins-metric__trend" aria-hidden="true">
                        {m.trend.map((v, j) => <span key={j} className={j === m.trend.length - 1 ? "is-last" : ""} style={{ height: `${(v / max) * 100}%` }} />)}
                        <span className="ins-eng ins-metric__wk">7 wk</span>
                      </div>
                    </Module>
                  )
                })}
              </div>
            </div>

            <Module id="M-05" title="Controls" className="ins-controls" tone="lo">
              <div className="ins-controls__knob">
                <Knob value={confidence} onChange={setConfidence} min={0} max={100} step={5} label="Forecast confidence" valueText={`${confidence} percent, weighted forecast ${money(weighted)}`} />
                <div className="ins-controls__read">
                  <span className="ins-eng">Forecast confidence</span>
                  <DotDigits text={`${confidence}%`} pitch={4} />
                  <span className="ins-eng ins-controls__sub">Weighted</span>
                  <span className="ins-controls__num">{money(weighted)}</span>
                </div>
              </div>
              <div className="ins-controls__fader">
                <div className="ins-controls__fhead"><span className="ins-eng" id="ins-fader-label">Min deal value</span><span className="ins-controls__num">{minValue ? `≥ ${money(minValue)}` : "All deals"}</span></div>
                <Fader value={minValue} onChange={setMinValue} min={0} max={50000} step={2500} label="Minimum deal value shown" valueText={minValue ? `${money(minValue)} and up` : "All deals"}
                  marks={["0", "10k", "20k", "30k", "40k", "50k"]} />
              </div>
              <Toggle checked={showNotes} onChange={setShowNotes} label="Deal notes" />
            </Module>
          </div>

          <LayoutGroup>
            <div className="ins-rack" role="group" aria-label="Pipeline rack">
              {STAGES.map((s, i) => (
                <Channel key={s} stage={s} index={i} deals={deals[s]} minValue={minValue} showNotes={showNotes} proposalOpen={pending} flash={flash === s} tray={tray} />
              ))}
            </div>
          </LayoutGroup>

          <div className="ins-bottom">
            <Module id="CH 05" title="Co-pilot channel" className="ins-copilot" right={<span className="ins-eng ins-copilot__live"><Led tone={pending ? "amber" : "green"} blink={pending} /> {pending ? "Holding 1" : busy ? "Working" : "Listening"}</span>}>
              <div className="ins-screen ins-copilot__screen" aria-live="polite">
                <div className="ins-screen__row ins-screen__row--dim"><span>SRC · SHARED INBOX · CALENDAR · DEALS</span><span>LVL</span></div>
                <Scope busy={busy || pending} />
                <ol className="ins-copilot__log">
                  <li><span className="ins-dim">07:58</span> Inbox sweep · 14 threads read · 0 changes</li>
                  <li><span className="ins-dim">08:12</span> Signed PDF found · Oakridge Apartments</li>
                  <li><span className="ins-dim">09:04</span> Brightline renewal drafted · <span className="ins-amber">review needed</span></li>
                  {pending && <li className="ins-copilot__pend"><span className="ins-amber ins-blink">● PENDING</span> Move Oakridge · NEG → WON · awaiting your key</li>}
                  {proposal === "accepted" && <li><span className="ins-ok">● DONE</span> Oakridge moved to Won · +{money(31500)} · logged</li>}
                  {proposal === "dismissed" && <li><span className="ins-dim">● CLEARED</span> Move dismissed · nothing changed</li>}
                  {busy && <li><span className="ins-amber">● WORKING</span> {notes[0]?.text.replace("Agent is working on: ", "")}</li>}
                </ol>
              </div>
              <label className="ins-eng ins-intent__label" htmlFor="ins-intent">Instruct the co-pilot</label>
              <div className="ins-intent">
                <span className="ins-intent__prompt" aria-hidden="true">›</span>
                <input id="ins-intent" className="ins-intent__input" value={intent} onChange={(e) => setIntent(e.target.value)} onKeyDown={onIntentKey}
                  placeholder={INTENT_SUGGESTION} autoComplete="off" aria-describedby="ins-intent-hint" />
                <span id="ins-intent-hint" className="ins-intent__hint">{intent ? <><kbd>↵</kbd> send</> : <><kbd>Tab</kbd> fill</>}</span>
              </div>
            </Module>

            <Module id="M-06" title="Activity log" className="ins-feed" right={<span className="ins-feed__legend"><span><i className="ins-feed__k ins-feed__k--p" />Person</span><span><i className="ins-feed__k ins-feed__k--a" />Co-pilot</span></span>}>
              <ol className="ins-feed__list" aria-live="polite">
                <AnimatePresence initial={false}>{notes.map((n) => <FeedRow key={n.id} n={n} />)}</AnimatePresence>
              </ol>
            </Module>
          </div>
        </div>
      </div>
    </section>
  )
}

/* ───────────── 3. Parts specimen ───────────── */
function Parts() {
  const [presses, setPresses] = React.useState(0)
  const [exported, setExported] = React.useState(false)
  const [name, setName] = React.useState("Oakridge Apartments")
  const [autolog, setAutolog] = React.useState(true)
  const [range, setRange] = React.useState<"Day" | "Week" | "Qtr">("Week")
  const [rate, setRate] = React.useState(34)
  const [picked, setPicked] = React.useState(false)
  return (
    <section id="ins-parts" className="ins-section" aria-labelledby="ins-parts-title">
      <div className="ins-section__label">
        <span className="ins-eng">Unit 02</span>
        <h2 id="ins-parts-title" className="ins-h2">Parts list</h2>
        <span className="ins-eng ins-section__hint">Every part works · 4 px grid</span>
      </div>
      <div className="ins-parts">
        <Module id="P-01" title="Key · primary" className="ins-part">
          <Key tone="graphite" onClick={() => setPresses((p) => p + 1)}>Save deal</Key>
          <span className="ins-part__read"><span className="ins-eng">Presses</span><DotDigits text={String(presses).padStart(3, "0")} pitch={3} /></span>
        </Module>
        <Module id="P-02" title="Key · secondary" className="ins-part">
          <Key tone="alu" onClick={() => setExported((v) => !v)} aria-pressed={exported}>Export CSV</Key>
          <span className="ins-part__read"><Led tone={exported ? "green" : "off"} /><span className="ins-eng">{exported ? "Queued" : "Idle"}</span></span>
        </Module>
        <Module id="P-03" title="Text field" className="ins-part">
          <label className="ins-field">
            <span className="ins-eng">Account name</span>
            <input value={name} onChange={(e) => setName(e.target.value)} className="ins-field__input" />
          </label>
          <span className="ins-part__read"><span className="ins-eng">{name.length} / 60 chars</span></span>
        </Module>
        <Module id="P-04" title="Toggle" className="ins-part">
          <Toggle checked={autolog} onChange={setAutolog} label="Auto-log calls" />
        </Module>
        <Module id="P-05" title="Selector" className="ins-part">
          <Segmented options={["Day", "Week", "Qtr"] as const} value={range} onChange={setRange} label="Report range" />
          <span className="ins-part__read"><span className="ins-eng">Range · {range}</span></span>
        </Module>
        <Module id="P-06" title="Status badges" className="ins-part">
          <div className="ins-badges">
            <span className="ins-badge"><Led tone="green" /> Healthy</span>
            <span className="ins-badge"><Led tone="amber" /> Attention</span>
            <span className="ins-badge ins-badge--signal"><Led tone="signal" blink /> Needs you</span>
          </div>
        </Module>
        <Module id="P-07" title="Metric" className="ins-part">
          <div className="ins-part__metric">
            <DotDigits text={`${rate}%`} pitch={5} label={`Win rate ${rate} percent`} />
            <span className="ins-part__steps">
              <Key size="sm" aria-label="Decrease win rate" onClick={() => setRate((r) => Math.max(0, r - 1))}>−</Key>
              <Key size="sm" aria-label="Increase win rate" onClick={() => setRate((r) => Math.min(100, r + 1))}>+</Key>
            </span>
          </div>
          <span className="ins-part__read"><span className="ins-eng">Win rate · 7 wk</span></span>
        </Module>
        <Module id="P-08" title="Card · cartridge" className="ins-part">
          <button type="button" className={cx("ins-cart ins-cart--btn", picked && "is-picked")} aria-pressed={picked} onClick={() => setPicked((p) => !p)}>
            <span className="ins-cart__body">
              <span className="ins-cart__grip" aria-hidden="true" />
              <span className="ins-cart__main">
                <span className="ins-cart__row"><span className="ins-cart__name">Harbor Labs</span><span className="ins-cart__amt">{money(24000)}</span></span>
                <span className="ins-cart__row ins-cart__meta"><span className="ins-cart__owner"><span className="ins-who" aria-hidden="true">DO</span>Dana Ortiz</span><span className="ins-eng">{picked ? "Selected" : "AGE 4d"}</span></span>
              </span>
            </span>
          </button>
        </Module>
      </div>
    </section>
  )
}

export default function InstrumentPage() {
  return (
    <MotionConfig reducedMotion="user">
      <div className="dir-instrument">
        <Hero />
        <main>
          <Today />
          <Parts />
        </main>
        <footer className="ins-foot">
          <span className="ins-brand ins-brand--sm"><Mark size={20} /> Northwind CRM</span>
          <span className="ins-eng">Model NW-01 · Serial 2026-1129 · Assembled with care</span>
        </footer>
      </div>
    </MotionConfig>
  )
}
