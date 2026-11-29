// SPDX-License-Identifier: MIT
// Copyright (c) 2026 Senova Systems LLC and contributors
//
// Direction: Fluid. One surface that reshapes itself around what you're doing. Spatial, soft and calm: status is the
// ambient colour behind the app, and the agent is a living capsule at the top that grows when it needs you and
// settles back once you've decided. Local lab prototype, not deployed.
import * as React from "react"
import { AnimatePresence, LayoutGroup, MotionConfig, motion, useReducedMotion } from "motion/react"
import "./fluid.css"
import { DEALS, INTENT_SUGGESTION, METRICS, NOTES, PROPOSAL, STAGES, moveDeal, money, type Deal, type Note, type Stage } from "../data"
import { Avatar, DealCard, Icon, Orb, Ring, cx, softSpring, spring } from "./fluid-parts"
import { Hero } from "./fluid-hero"
import { Specimens } from "./fluid-specimens"

type Phase = "pending" | "lift" | "done" | "dismissed" | "idle"
type Mood = "calm" | "waiting" | "working"
const NOW = "09:12"

/* ───────────────────────── Ambient field ───────────────────────── */
function Field() {
  return (
    <div className="fl-field" aria-hidden="true">
      <div className="fl-blob a" />
      <div className="fl-blob b" />
      <div className="fl-blob c" />
    </div>
  )
}

/* ───────────────────────── Page ───────────────────────── */
export default function Fluid() {
  const [appMood, setAppMood] = React.useState<Mood>("waiting")
  const [heroWaiting, setHeroWaiting] = React.useState(false)
  const [appInView, setAppInView] = React.useState(false)
  const todayRef = React.useRef<HTMLElement>(null)

  React.useEffect(() => {
    const el = todayRef.current
    if (!el) return
    const io = new IntersectionObserver(([e]) => setAppInView(e.isIntersecting), { rootMargin: "-45% 0px -45% 0px" })
    io.observe(el)
    return () => io.disconnect()
  }, [])

  const mood: Mood = appInView ? appMood : heroWaiting ? "waiting" : "calm"
  const onHero = React.useCallback((w: boolean) => setHeroWaiting(w), [])

  return (
    <MotionConfig reducedMotion="user">
      <div id="fl-top" className="dir-fluid" data-mood={mood}>
        <Field />
        <Hero onPhase={onHero} />
        <Today ref={todayRef} onMood={setAppMood} />
        <Specimens />
        <footer className="mx-auto flex max-w-[1360px] flex-wrap items-center justify-between gap-3 px-4 pb-10 text-[13px] text-[var(--fl-ink-3)] sm:px-8">
          <span>Northwind CRM · a Senova lab direction</span>
          <span className="fl-mono">Fluid · Bricolage Grotesque, Instrument Sans, Geist Mono</span>
        </footer>
      </div>
    </MotionConfig>
  )
}

/* ───────────────────────── Today screen ───────────────────────── */
const RAIL = [["today", "Today"], ["pipeline", "Pipeline"], ["people", "People"], ["inbox", "Inbox"], ["reports", "Reports"], ["settings", "Settings"]] as const

const Today = React.forwardRef<HTMLElement, { onMood: (m: Mood) => void }>(function Today({ onMood }, ref) {
  const reduce = useReducedMotion()
  const [deals, setDeals] = React.useState(DEALS)
  const [notes, setNotes] = React.useState<Note[]>(NOTES)
  const [phase, setPhase] = React.useState<Phase>("pending")
  const [working, setWorking] = React.useState<string | null>(null)
  const [tasks, setTasks] = React.useState<string[]>([])
  const [openId, setOpenId] = React.useState<string | null>(null)
  const [dealNotes, setDealNotes] = React.useState<Record<string, string[]>>({})
  const [nav, setNav] = React.useState("today")
  const [live, setLive] = React.useState("")
  const capsuleRef = React.useRef<HTMLDivElement>(null)
  const timers = React.useRef<number[]>([])
  const nextId = React.useRef(100)
  React.useEffect(() => () => timers.current.forEach(clearTimeout), [])
  const later = (fn: () => void, ms: number) => { timers.current.push(window.setTimeout(fn, ms)) }

  const proposing = phase === "pending" || phase === "lift"
  React.useEffect(() => { onMood(proposing ? "waiting" : working ? "working" : "calm") }, [proposing, working, onMood])

  const addNote = (n: Omit<Note, "id" | "time">) => setNotes((ns) => [{ id: nextId.current++, time: NOW, ...n }, ...ns])
  const stageOf = (id: string) => STAGES.find((s) => deals[s].some((d) => d.id === id))!
  const findDeal = (id: string) => STAGES.flatMap((s) => deals[s]).find((d) => d.id === id)!
  const oak = findDeal(PROPOSAL.dealId)
  const short = oak.name.split(" ")[0]

  const accept = () => {
    if (phase !== "pending") return
    setPhase("lift")
    later(() => {
      setDeals((d) => moveDeal(d, PROPOSAL.dealId, PROPOSAL.to))
      setPhase("done")
      addNote({ who: "Agent", agent: true, text: `Moved ${oak.name} from ${PROPOSAL.from} to ${PROPOSAL.to}. Dana accepted.` })
      setLive(`Moved ${short} to Won`)
      capsuleRef.current?.focus({ preventScroll: true })
      later(() => setPhase((p) => (p === "done" ? "idle" : p)), 5200)
    }, reduce ? 0 : 340)
  }
  const dismiss = () => {
    if (phase !== "pending") return
    setPhase("dismissed")
    addNote({ who: "Dana Ortiz", text: `Dismissed the agent's proposal. ${short} stays in ${PROPOSAL.from}.` })
    setLive("Proposal dismissed")
    capsuleRef.current?.focus({ preventScroll: true })
    later(() => setPhase((p) => (p === "dismissed" ? "idle" : p)), 3600)
  }
  const runIntent = (text: string) => {
    addNote({ who: "Agent", agent: true, text: `Agent is working on: ${text}` })
    setTasks((t) => [text, ...t].slice(0, 3))
    setWorking(text)
    setLive(`Agent is working on: ${text}`)
    later(() => setWorking((w) => (w === text ? null : w)), 4200)
  }
  const advance = (id: string) => {
    const from = stageOf(id)
    const to = STAGES[STAGES.indexOf(from) + 1]
    if (!to) return
    setDeals((d) => moveDeal(d, id, to))
    if (id === PROPOSAL.dealId && proposing) setPhase("idle")
    addNote({ who: "Dana Ortiz", text: `Moved ${findDeal(id).name} from ${from} to ${to}.` })
  }

  // Live numbers for the summary and the stage totals.
  const sum = (s: Stage) => deals[s].reduce((a, d) => a + d.amount, 0)
  const open = STAGES.filter((s) => s !== "Won").reduce((a, s) => a + sum(s), 0)
  const openCount = STAGES.filter((s) => s !== "Won").reduce((a, s) => a + deals[s].length, 0)
  const lid = (id: string) => (id === PROPOSAL.dealId && proposing ? `col-${id}` : `deal-${id}`)

  return (
    <section ref={ref} id="fl-today" aria-labelledby="fl-today-h" className="relative mx-auto mt-24 max-w-[1360px] px-3 sm:mt-28 sm:px-8">
      <div className="mb-6 flex flex-wrap items-end justify-between gap-3 px-2">
        <div>
          <div className="fl-eyebrow">The product</div>
          <h2 className="fl-display mt-2 text-[clamp(34px,4.4vw,56px)] font-[560]">Today, <span className="fl-narrow font-[700]">at a glance.</span></h2>
        </div>
        <p className="max-w-[420px] text-[15px] text-[var(--fl-ink-2)]">A working screen. The colour behind it is the agent's mood: cool when all is quiet, warm while it waits for you.</p>
      </div>
      <div className="sr-only" role="status" aria-live="polite">{live}</div>

      <LayoutGroup id="app">
        <div className="fl-surface relative flex flex-col gap-4 p-3 sm:p-4 lg:flex-row lg:gap-2" style={{ borderRadius: 40 }}>
          {/* Rail */}
          <nav aria-label="Main" className="lg:self-start">
            <ul className="flex justify-between gap-1 rounded-[24px] bg-white/55 p-1.5 shadow-[inset_0_0_0_1px_rgb(255_255_255/0.7)] lg:flex-col lg:justify-start">
              {RAIL.map(([icon, label]) => (
                <li key={icon}>
                  <button type="button" className="fl-rail-btn" aria-label={label} aria-current={nav === icon ? "page" : undefined} onClick={() => setNav(icon)}>
                    {nav === icon && <motion.span layoutId="rail-pill" className="absolute inset-0 rounded-[16px] bg-white" style={{ boxShadow: "0 1px 2px rgb(17 19 24/.08), 0 8px 18px -10px rgb(17 19 24/.35)" }} transition={spring} />}
                    <span className="relative"><Icon name={icon} size={19} /></span>
                    <span className="fl-rail-tip">{label}</span>
                  </button>
                </li>
              ))}
            </ul>
          </nav>

          <div className="min-w-0 flex-1 px-1 pb-4 sm:px-4 lg:pl-6">
            {/* Top bar with the capsule at top centre */}
            <div className="grid grid-cols-[1fr_auto] items-start gap-3 pt-2 md:grid-cols-[1fr_auto_1fr]">
              <div className="flex h-11 items-center gap-2">
                <span id="fl-today-h" className="text-[15px] font-semibold">Today</span>
                <span className="fl-mono text-[var(--fl-ink-3)]">Sat 29 Nov · {NOW}</span>
              </div>
              <div className="order-3 col-span-2 flex justify-center md:order-none md:col-span-1">
                <Capsule ref={capsuleRef} phase={phase} working={working} oak={oak} onAccept={accept} onDismiss={dismiss} />
              </div>
              <div className="flex h-11 items-center justify-end gap-2">
                <button type="button" className="fl-btn quiet sm" style={{ width: 40, padding: 0 }} aria-label="Search"><Icon name="search" size={18} /></button>
                <span className="flex items-center gap-2 rounded-full bg-white/70 py-1 pr-3 pl-1 shadow-[inset_0_0_0_1px_rgb(17_19_24/0.07)]">
                  <Avatar name="Dana Ortiz" size={30} />
                  <span className="hidden text-[13.5px] font-semibold sm:inline">Dana</span>
                </span>
              </div>
            </div>

            <motion.div layout="position" transition={softSpring}>
              {/* Greeting + metrics */}
              <div className="mt-10 grid gap-8 xl:grid-cols-[minmax(0,1.25fr)_minmax(0,1fr)] xl:items-center">
                <div>
                  <h3 className="fl-display text-[clamp(38px,4.6vw,60px)] font-[480]">Good morning, <span className="fl-narrow font-[700]">Dana.</span></h3>
                  <p className="mt-4 max-w-[640px] text-[clamp(16px,1.45vw,19px)] leading-[1.6] text-[var(--fl-ink-2)]">
                    You have <Live v={money(open)} /> open across <Live v={String(openCount)} /> deals, and <Live v={money(sum("Won"))} /> won
                    across <Live v={String(deals.Won.length)} /> this week.{" "}
                    {proposing
                      ? <>One thing is waiting for you: the agent wants to move <b className="font-semibold text-[var(--fl-ink)]">{short}</b> to Won.</>
                      : working
                        ? <>The agent is working on something you asked for.</>
                        : <>Nothing needs you right now.</>}
                  </p>
                </div>
                <div className="grid grid-cols-3 gap-2 rounded-[30px] bg-white/50 p-4 shadow-[inset_0_0_0_1px_rgb(255_255_255/0.7)] sm:gap-4 sm:p-5">
                  <Metric m={METRICS[0]} pct={149 / 250} caption="of $250k goal" />
                  <Metric m={METRICS[1]} pct={0.34} caption="+4 pts in 7 wks" />
                  <Metric m={METRICS[2]} pct={21 / 30} caption="9 days faster" />
                </div>
              </div>

              {/* Pipeline */}
              <div className="mt-10 flex items-baseline justify-between">
                <h3 className="text-[15px] font-semibold">Pipeline</h3>
                <span className="fl-mono text-[var(--fl-ink-3)]">{STAGES.reduce((a, s) => a + deals[s].length, 0)} deals · click one to open</span>
              </div>
              <div className="mt-3 grid gap-3 md:grid-cols-2 xl:grid-cols-4">
                {STAGES.map((s) => (
                  <section key={s} aria-label={`${s}: ${deals[s].length} deals, ${money(sum(s))}`} className="fl-tray p-2.5">
                    <div className="flex items-center justify-between px-2 pt-1.5 pb-3">
                      <span className="flex items-center gap-2">
                        <span className="text-[13.5px] font-semibold">{s}</span>
                        <span className="fl-mono text-[var(--fl-ink-3)]">{deals[s].length}</span>
                      </span>
                      <Live v={money(sum(s))} className={cx("fl-num text-[15px]", s === "Won" && "text-[var(--fl-accent)]")} />
                    </div>
                    <div className="flex flex-col gap-2">
                      <AnimatePresence initial={false} mode="popLayout">
                        {deals[s].map((d) => (
                          <motion.div key={lid(d.id)} layout="position" exit={{ opacity: 0, scale: 0.94 }} transition={spring}>
                            {openId === d.id
                              ? <div className="h-[84px] rounded-[20px] border border-dashed border-[var(--fl-hair-2)]" />
                              : <DealCard deal={d} layoutId={lid(d.id)} proposed={d.id === PROPOSAL.dealId && proposing} onOpen={() => setOpenId(d.id)} />}
                          </motion.div>
                        ))}
                      </AnimatePresence>
                    </div>
                  </section>
                ))}
              </div>

              {/* Activity + agent */}
              <div className="mt-10 grid gap-4 xl:grid-cols-[minmax(0,1.7fr)_minmax(0,1fr)]">
                <Activity notes={notes} onReview={() => setOpenId("d3")} />
                <AgentPanel proposing={proposing} working={working} tasks={tasks} />
              </div>
            </motion.div>
          </div>
        </div>

        <CommandPill onRun={runIntent} />

        <AnimatePresence>
          {openId && (
            <DealSheet
              key={openId} deal={findDeal(openId)} stage={stageOf(openId)} layoutId={lid(openId)} notes={dealNotes[openId] ?? []}
              onClose={() => {
                const id = openId
                setOpenId(null)
                requestAnimationFrame(() => requestAnimationFrame(() => (document.querySelector(`.dir-fluid [data-deal="${id}"]`) as HTMLElement | null)?.focus()))
              }}
              onAdvance={() => advance(openId)}
              onNote={(t) => { setDealNotes((m) => ({ ...m, [openId]: [...(m[openId] ?? []), t] })); addNote({ who: "Dana Ortiz", text: `Note on ${findDeal(openId).name}: ${t}` }) }}
              onAsk={() => runIntent(`Follow up with ${findDeal(openId).name}`)}
            />
          )}
        </AnimatePresence>
      </LayoutGroup>
    </section>
  )
})

/* A number that softly re-settles when it changes. */
function Live({ v, className }: { v: string; className?: string }) {
  return (
    <span className={cx("relative inline-block", className ?? "fl-num font-medium text-[var(--fl-ink)]")}>
      <motion.span key={v} className="inline-block" initial={{ opacity: 0, y: "0.35em", filter: "blur(3px)" }} animate={{ opacity: 1, y: 0, filter: "blur(0px)" }} transition={softSpring}>{v}</motion.span>
    </span>
  )
}

function Metric({ m, pct, caption }: { m: (typeof METRICS)[number]; pct: number; caption: string }) {
  const [num, unit] = m.display.split(" ")
  return (
    <div className="flex flex-col items-center text-center">
      <div className="hidden sm:block"><Ring pct={pct} size={124} stroke={9}><Val num={num} unit={unit} /></Ring></div>
      <div className="sm:hidden"><Ring pct={pct} size={92} stroke={7}><Val num={num} unit={unit} small /></Ring></div>
      <div className="mt-1 text-[13px] font-semibold">{m.label}</div>
      <div className="text-[12px] text-[var(--fl-ink-3)]">{caption}</div>
    </div>
  )
}
function Val({ num, unit, small }: { num: string; unit?: string; small?: boolean }) {
  return (
    <div className="leading-none">
      <div className={cx("fl-num font-medium", small ? "text-[21px]" : "text-[28px]")}>{num}</div>
      {unit && <div className="mt-1 text-[11px] text-[var(--fl-ink-3)]">{unit}</div>}
    </div>
  )
}

/* ───────────────────────── Agent capsule ───────────────────────── */
const Capsule = React.forwardRef<HTMLDivElement, { phase: Phase; working: string | null; oak: Deal; onAccept: () => void; onDismiss: () => void }>(
  function Capsule({ phase, working, oak, onAccept, onDismiss }, ref) {
    const card = phase === "pending"
    const lift = phase === "lift"
    const onKey = (e: React.KeyboardEvent) => {
      if (!card) return
      if (e.key === "Escape") { e.preventDefault(); onDismiss(); return }
      if (e.target !== e.currentTarget) return
      if ((e.key === "Tab" && !e.shiftKey) || e.key === "Enter") { e.preventDefault(); onAccept() }
    }
    const pill = working
      ? { icon: <span className="fl-breath" />, text: `Working on: ${working}` }
      : phase === "done" ? { icon: <Icon name="check" size={16} className="text-[var(--fl-accent)]" />, text: `Moved ${oak.name.split(" ")[0]} to Won` }
      : phase === "dismissed" ? { icon: <Icon name="close" size={15} className="text-[var(--fl-ink-3)]" />, text: "Proposal dismissed" }
      : { icon: <span className="fl-breath" />, text: "All quiet" }

    return (
      <motion.div
        ref={ref} layout transition={spring}
        tabIndex={card ? 0 : -1} onKeyDown={onKey}
        role={card ? "group" : undefined} aria-label={card ? `Agent proposal: move ${oak.name} to Won. ${PROPOSAL.reason} Press Tab or Enter to accept, Escape to dismiss.` : undefined}
        data-tone={card || lift ? "warm" : undefined}
        className="fl-capsule relative"
        style={{ borderRadius: card ? 30 : lift ? 26 : 999, width: card ? "min(468px, calc(100vw - 56px))" : "auto", maxWidth: "calc(100vw - 56px)" }}
      >
        {card && (
          <motion.div key="card" layout="position" initial={{ opacity: 0 }} animate={{ opacity: 1 }} transition={{ duration: 0.25, delay: 0.05 }} className="p-5 sm:p-6">
            <div className="flex items-center justify-between gap-2">
              <span className="flex items-center gap-2">
                <Orb size={18} warm />
                <span className="fl-eyebrow" style={{ color: "var(--fl-warm)" }}>Agent · needs you</span>
              </span>
              <span className="fl-mono text-[var(--fl-ink-3)]">found 08:12</span>
            </div>
            <div className="fl-display mt-3.5 text-[25px] font-[620]" style={{ lineHeight: 1.08, letterSpacing: "-0.025em" }}>Move {oak.name} to Won?</div>
            <p className="mt-2 text-[14px] leading-relaxed text-[var(--fl-ink-2)]">{PROPOSAL.reason} It matches the revised pricing Jonah sent yesterday.</p>
            <div className="mt-4 flex items-center gap-3">
              <div className="w-[min(280px,100%)]"><DealCard deal={oak} layoutId={`deal-${oak.id}`} static /></div>
              <span className="hidden items-center gap-1.5 text-[12.5px] font-semibold text-[var(--fl-ink-2)] sm:flex">{PROPOSAL.from} <Icon name="arrow" size={14} /> <span className="text-[var(--fl-accent)]">{PROPOSAL.to}</span></span>
            </div>
            <div className="mt-5 flex flex-wrap items-center gap-2">
              <button type="button" className="fl-btn primary sm" onClick={onAccept}><Icon name="check" size={15} /> Accept</button>
              <button type="button" className="fl-btn secondary sm" onClick={onDismiss}>Dismiss</button>
              <span className="fl-mono ml-auto hidden text-[var(--fl-ink-3)] sm:inline"><kbd>Tab</kbd> accept · <kbd>Esc</kbd> dismiss</span>
            </div>
          </motion.div>
        )}
        {lift && (
          <motion.div key="lift" layout="position" className="w-[280px] max-w-full p-2">
            <DealCard deal={oak} layoutId={`deal-${oak.id}`} static />
          </motion.div>
        )}
        {!card && !lift && (
          <motion.div key="pill" layout="position" className="flex h-11 min-w-0 items-center gap-2.5 px-5" aria-live="off">
            <AnimatePresence mode="popLayout" initial={false}>
              <motion.span key={pill.text} initial={{ opacity: 0, y: 8 }} animate={{ opacity: 1, y: 0 }} exit={{ opacity: 0, y: -8 }} transition={spring} className="flex min-w-0 items-center gap-2.5">
                {pill.icon}
                <span className="max-w-[min(340px,60vw)] truncate text-[14px] font-semibold">{pill.text}</span>
              </motion.span>
            </AnimatePresence>
            <span className="fl-mono text-[var(--fl-ink-3)]">{NOW}</span>
          </motion.div>
        )}
      </motion.div>
    )
  },
)

/* ───────────────────────── Activity ───────────────────────── */
function Activity({ notes, onReview }: { notes: Note[]; onReview: () => void }) {
  return (
    <section aria-labelledby="fl-act-h" className="fl-tray p-3 sm:p-4">
      <div className="flex items-center justify-between px-2 pt-1 pb-3">
        <h3 id="fl-act-h" className="text-[15px] font-semibold">Activity</h3>
        <span className="flex items-center gap-3 text-[12px] text-[var(--fl-ink-3)]">
          <span className="flex items-center gap-1.5"><span className="fl-avatar" style={{ width: 14, height: 14, fontSize: 0 }} /> person</span>
          <span className="flex items-center gap-1.5"><Orb size={12} /> agent</span>
        </span>
      </div>
      <ol className="flex flex-col gap-1">
        <AnimatePresence initial={false}>
          {notes.map((n) => (
            <motion.li key={n.id} layout="position" initial={{ opacity: 0, y: -10 }} animate={{ opacity: 1, y: 0 }} transition={spring}
              className={cx("relative flex gap-3 rounded-[18px] px-3 py-3", n.agent && "fl-note-agent")}>
              <span className="mt-0.5"><Avatar name={n.agent ? "Agent" : n.who} size={26} /></span>
              <div className="min-w-0 flex-1">
                <div className="flex flex-wrap items-center gap-x-2 gap-y-1">
                  <span className={cx("text-[13.5px] font-semibold", n.agent && "text-[var(--fl-accent)]")}>{n.agent ? "Agent" : n.who}</span>
                  {n.agent && <span className="fl-mono text-[10.5px] text-[var(--fl-ink-3)]">automated</span>}
                  {n.needs && <span className="fl-chip warm" style={{ height: 20, fontSize: 11 }}>Needs you</span>}
                  <span className="fl-mono ml-auto text-[var(--fl-ink-3)]">{n.time}</span>
                </div>
                <p className="mt-0.5 text-[14px] text-[var(--fl-ink-2)]">{n.text}</p>
                {n.needs && <button type="button" onClick={onReview} className="fl-btn secondary sm mt-2" style={{ height: 32 }}>Review terms</button>}
              </div>
            </motion.li>
          ))}
        </AnimatePresence>
      </ol>
    </section>
  )
}

function AgentPanel({ proposing, working, tasks }: { proposing: boolean; working: string | null; tasks: string[] }) {
  return (
    <section aria-labelledby="fl-agent-h" className="fl-tray relative overflow-hidden p-5">
      <div className="flex items-center gap-4">
        <Orb size={46} warm={proposing} />
        <div>
          <h3 id="fl-agent-h" className="text-[15px] font-semibold">The agent</h3>
          <p className="text-[13.5px] text-[var(--fl-ink-2)]">{proposing ? "Waiting on you for one decision" : working ? "Working on your request" : "Watching quietly"}</p>
        </div>
      </div>
      <dl className="mt-5 grid gap-3 text-[13.5px]">
        <div className="flex justify-between gap-3 border-t border-[var(--fl-hair)] pt-3"><dt className="text-[var(--fl-ink-3)]">Reads</dt><dd className="text-right">Shared inbox, 3 calendars</dd></div>
        <div className="flex justify-between gap-3 border-t border-[var(--fl-hair)] pt-3"><dt className="text-[var(--fl-ink-3)]">Asks before</dt><dd className="text-right">Moving deals, sending email</dd></div>
        <div className="border-t border-[var(--fl-hair)] pt-3">
          <dt className="text-[var(--fl-ink-3)]">Working on</dt>
          <dd className="mt-2">
            {tasks.length === 0
              ? <span className="text-[var(--fl-ink-3)]">Nothing yet. Ask below.</span>
              : <ul className="flex flex-col gap-1.5">{tasks.map((t, i) => (
                <motion.li key={t + i} initial={{ opacity: 0, x: -6 }} animate={{ opacity: 1, x: 0 }} className="flex items-start gap-2">
                  {working === t ? <span className="fl-breath mt-1.5" /> : <Icon name="check" size={15} className="mt-0.5 flex-none text-[var(--fl-accent)]" />}
                  <span>{t}</span>
                </motion.li>
              ))}</ul>}
          </dd>
        </div>
      </dl>
    </section>
  )
}

/* ───────────────────────── Command pill ───────────────────────── */
function CommandPill({ onRun }: { onRun: (t: string) => void }) {
  const [v, setV] = React.useState("")
  const [focus, setFocus] = React.useState(false)
  const inputRef = React.useRef<HTMLInputElement>(null)
  const submit = () => { const t = v.trim(); if (!t) return; onRun(t); setV("") }
  return (
    <div className="pointer-events-none sticky bottom-5 z-20 mt-6 flex justify-center px-1">
      <motion.form
        onSubmit={(e) => { e.preventDefault(); submit() }}
        animate={{ width: focus || v ? 680 : 440 }} transition={spring}
        className="fl-command pointer-events-auto flex h-14 max-w-[calc(100vw-24px)] items-center gap-3 rounded-full pr-2 pl-4"
        onClick={() => inputRef.current?.focus()}
      >
        <Orb size={18} />
        <label htmlFor="fl-cmd" className="sr-only">Tell the agent what to do. Press Tab to use the suggestion.</label>
        <input
          ref={inputRef} id="fl-cmd" value={v} onChange={(e) => setV(e.target.value)} autoComplete="off"
          onFocus={() => setFocus(true)} onBlur={() => setFocus(false)}
          onKeyDown={(e) => { if (e.key === "Tab" && !e.shiftKey && !v) { e.preventDefault(); setV(INTENT_SUGGESTION) } }}
          placeholder={focus ? INTENT_SUGGESTION : "Tell the agent what to do"}
          className="min-w-0 flex-1 bg-transparent text-[15px]"
        />
        {!v && <kbd className="hidden sm:inline">Tab</kbd>}
        <button type="submit" disabled={!v.trim()} aria-label="Send to the agent" className="grid h-10 w-10 flex-none place-items-center rounded-full bg-[var(--fl-ink)] text-white transition-opacity disabled:opacity-25">
          <Icon name="return" size={17} />
        </button>
      </motion.form>
    </div>
  )
}

/* ───────────────────────── Deal sheet ───────────────────────── */
function DealSheet({ deal, stage, layoutId, notes, onClose, onAdvance, onNote, onAsk }: {
  deal: Deal; stage: Stage; layoutId: string; notes: string[]; onClose: () => void; onAdvance: () => void; onNote: (t: string) => void; onAsk: () => void
}) {
  const closeRef = React.useRef<HTMLButtonElement>(null)
  const sheetRef = React.useRef<HTMLDivElement>(null)
  const [draft, setDraft] = React.useState("")
  const next = STAGES[STAGES.indexOf(stage) + 1]
  React.useEffect(() => { closeRef.current?.focus({ preventScroll: true }) }, [])
  const onKey = (e: React.KeyboardEvent) => {
    if (e.key === "Escape") { e.preventDefault(); e.stopPropagation(); onClose(); return }
    if (e.key !== "Tab") return
    const f = sheetRef.current?.querySelectorAll<HTMLElement>("button:not([disabled]), textarea, input")
    if (!f || !f.length) return
    const first = f[0], last = f[f.length - 1]
    if (e.shiftKey && document.activeElement === first) { e.preventDefault(); last.focus() }
    else if (!e.shiftKey && document.activeElement === last) { e.preventDefault(); first.focus() }
  }
  return (
    <div className="fixed inset-0 z-50 grid place-items-center p-3 sm:p-6" onKeyDown={onKey}>
      <motion.div className="absolute inset-0 bg-[rgb(243_244_247/0.62)] backdrop-blur-[6px]" initial={{ opacity: 0 }} animate={{ opacity: 1 }} exit={{ opacity: 0 }} onClick={onClose} aria-hidden="true" />
      <motion.div
        ref={sheetRef} layoutId={layoutId} transition={spring} role="dialog" aria-modal="true" aria-labelledby="fl-sheet-h"
        className="relative max-h-[calc(100vh-24px)] w-full max-w-[580px] overflow-y-auto bg-[var(--fl-solid)] p-6 sm:p-8"
        style={{ borderRadius: 32, boxShadow: "inset 0 1px 0 #fff, 0 0 0 1px rgb(17 19 24/.08), 0 40px 90px -40px rgb(17 19 24/.45)" }}
      >
        <motion.div initial={{ opacity: 0 }} animate={{ opacity: 1 }} transition={{ delay: 0.08 }}>
          <div className="flex items-start justify-between gap-4">
            <div className="min-w-0">
              <span className="fl-chip calm">{stage}</span>
              <h2 id="fl-sheet-h" className="fl-display mt-3 text-[clamp(28px,5vw,38px)] font-[620]" style={{ lineHeight: 1.02 }}>{deal.name}</h2>
            </div>
            <button ref={closeRef} type="button" onClick={onClose} aria-label="Close" className="fl-btn secondary sm flex-none" style={{ width: 40, padding: 0 }}><Icon name="close" size={17} /></button>
          </div>
          <div className="fl-num mt-4 text-[44px] font-[520] leading-none">{money(deal.amount)}</div>
          <dl className="mt-6 grid grid-cols-3 gap-3 rounded-[22px] bg-[rgb(17_19_24/0.035)] p-4 text-[13px]">
            <div><dt className="text-[var(--fl-ink-3)]">Owner</dt><dd className="mt-1 flex items-center gap-1.5 font-semibold"><Avatar name={deal.owner} size={18} /><span className="truncate">{deal.agent ? "Agent" : deal.owner.split(" ")[0]}</span></dd></div>
            <div><dt className="text-[var(--fl-ink-3)]">In stage</dt><dd className="fl-mono mt-1 text-[13px] font-semibold">{deal.age}</dd></div>
            <div><dt className="text-[var(--fl-ink-3)]">Next</dt><dd className="mt-1 font-semibold">{next ?? "Closed"}</dd></div>
          </dl>
          <h3 className="mt-6 text-[13.5px] font-semibold">Notes</h3>
          <ul className="mt-2 flex flex-col gap-2 text-[14px] text-[var(--fl-ink-2)]">
            {deal.note && <li className="rounded-[16px] bg-white px-3.5 py-2.5 shadow-[inset_0_0_0_1px_rgb(17_19_24/0.07)]">{deal.note}</li>}
            {notes.map((n, i) => <li key={i} className="rounded-[16px] bg-white px-3.5 py-2.5 shadow-[inset_0_0_0_1px_rgb(17_19_24/0.07)]"><span className="font-semibold text-[var(--fl-ink)]">Dana:</span> {n}</li>)}
          </ul>
          <form className="mt-3 flex gap-2" onSubmit={(e) => { e.preventDefault(); if (draft.trim()) { onNote(draft.trim()); setDraft("") } }}>
            <label htmlFor="fl-sheet-note" className="sr-only">Add a note</label>
            <input id="fl-sheet-note" className="fl-input" placeholder="Add a note" value={draft} onChange={(e) => setDraft(e.target.value)} />
            <button type="submit" className="fl-btn secondary" disabled={!draft.trim()}>Add</button>
          </form>
          <div className="mt-6 flex flex-wrap gap-2">
            {next && <button type="button" className="fl-btn primary" onClick={onAdvance}>Move to {next} <Icon name="arrow" size={16} /></button>}
            <button type="button" className="fl-btn secondary" onClick={onAsk}><Orb size={14} /> Ask the agent to follow up</button>
          </div>
          <p className="fl-mono mt-5 text-[var(--fl-ink-3)]"><kbd>Esc</kbd> to close</p>
        </motion.div>
      </motion.div>
    </div>
  )
}
