// SPDX-License-Identifier: MIT
// Copyright (c) 2026 Senova Systems LLC and contributors
//
// Direction D, Storybook: every business is a journey, so show it like one. A dusk-sky hero over an illustrated
// landscape, the pipeline as a journey map (camp, bridge, mountain pass, harbour), a paper-bird guide who proposes in
// a speech bubble, a logbook for activity and metric stamps. Local prototype over the shared scenario in data.ts.
import * as React from "react"
import { AnimatePresence, motion, useMotionValue, useReducedMotion, useSpring } from "motion/react"
import "./storybook.css"
import { DEALS, INTENT_SUGGESTION, METRICS, NOTES, PROPOSAL, STAGES, initials, money, moveDeal, type Deal, type Note, type Stage } from "../data"
import { Bird, HeroLandscape, HeroSky, Icon, INK, Mark, StopGlyph, Wagon } from "./storybook-art"
import { BH, BW, JourneyMap, ProposalBubble, STOPS, TravellerTag, stageTotal, type ProposalState } from "./storybook-map"

type LogNote = Note & { approvedBy?: string }

const scrollToId = (id: string) => document.getElementById(id)?.scrollIntoView({ behavior: matchMedia("(prefers-reduced-motion: reduce)").matches ? "auto" : "smooth", block: "start" })

/* ───────────────────────────── Hero ───────────────────────────── */

function Hero() {
  const reduced = useReducedMotion()
  const mx = useMotionValue(0)
  const my = useMotionValue(0)
  const sx = useSpring(mx, { stiffness: 50, damping: 18 })
  const sy = useSpring(my, { stiffness: 50, damping: 18 })
  const onMove = (e: React.PointerEvent<HTMLElement>) => {
    if (reduced || e.pointerType !== "mouse") return
    const r = e.currentTarget.getBoundingClientRect()
    mx.set(((e.clientX - r.left) / r.width) * 2 - 1)
    my.set(((e.clientY - r.top) / r.height) * 2 - 1)
  }
  return (
    <header
      className="sb-night relative isolate overflow-hidden text-[#F6EBDD]"
      style={{ background: "radial-gradient(90% 60% at 82% 78%, rgba(242,107,79,.32), transparent 60%), radial-gradient(60% 40% at 70% 86%, rgba(255,200,87,.22), transparent 70%), linear-gradient(180deg, #141D29 0%, #1E2A3A 42%, #2B4250 78%, #3D5A5E 100%)" }}
      onPointerMove={onMove}
      onPointerLeave={() => { mx.set(0); my.set(0) }}
    >
      <div className="absolute inset-x-0 top-0 h-[300px]"><HeroSky mx={sx} my={sy} /></div>

      <nav className="relative z-10 mx-auto flex max-w-[1360px] items-center justify-between gap-4 px-4 pt-5 sm:px-8" aria-label="Northwind">
        <div className="flex items-center gap-2.5">
          <Mark size={32} />
          <span className="sb-display text-[22px] font-bold">Northwind</span>
        </div>
        <div className="hidden items-center gap-1 text-[15px] font-medium text-[#F6EBDD]/85 md:flex">
          {["Product", "Journey map", "Pricing", "Stories"].map((l) => (
            <button key={l} type="button" onClick={() => scrollToId(l === "Journey map" ? "today" : "kit")} className="rounded-lg px-3 py-2 transition hover:bg-white/10 hover:text-[#F6EBDD]">{l}</button>
          ))}
        </div>
        <div className="flex items-center gap-2">
          <button type="button" className="hidden rounded-lg px-3 py-2 text-[15px] font-medium hover:bg-white/10 sm:block">Sign in</button>
          <button type="button" onClick={() => scrollToId("today")} className="sb-btn sb-btn--coral sb-btn--sm" style={{ boxShadow: "0 3px 0 #0E151F" }}>Start free</button>
        </div>
      </nav>

      <div className="relative z-10 mx-auto max-w-[1360px] px-4 pb-[min(56vw,330px)] pt-12 sm:px-8 md:pt-16 lg:pb-[330px]">
        <p className="inline-flex flex-wrap items-center gap-x-2 gap-y-1 rounded-full border border-[#F6EBDD]/25 bg-[#0E151F]/40 px-3.5 py-1.5 text-[12.5px] text-[#F6EBDD]/85">
          <span className="font-semibold text-[#FFC857]">Direction D · Storybook</span>
          <span aria-hidden="true" className="hidden text-[#F6EBDD]/40 sm:inline">/</span>
          <span>Every business is a journey, so show it like one.</span>
        </p>
        <h1 className="sb-display mt-7 max-w-[1000px] text-[clamp(2.6rem,6vw,4.9rem)] font-[760] leading-[0.98]">
          Every deal is a journey.{" "}
          <span className="relative inline-block text-[#FFC857] sm:whitespace-nowrap">
            See the whole road.
            <svg aria-hidden="true" viewBox="0 0 400 18" preserveAspectRatio="none" className="absolute -bottom-2 left-0 h-3 w-full">
              <path d="M4 12 C80 4, 160 16, 240 8 S360 6, 396 10" fill="none" stroke="#F26B4F" strokeWidth="5" strokeLinecap="round" />
            </svg>
          </span>
        </h1>
        <p className="mt-7 max-w-[540px] text-[18px] leading-relaxed text-[#F6EBDD]/85 sm:text-[19px]">
          Northwind CRM draws your pipeline as a map you can read in one glance, from first hello to signed and sailed.
          A small guide watches the road and tells you when someone is ready for the next stop.
        </p>
        <div className="mt-9 flex flex-wrap gap-3">
          <button type="button" className="sb-btn sb-btn--coral" style={{ boxShadow: "0 4px 0 #0E151F" }} onClick={() => scrollToId("today")}>
            Start your map <span aria-hidden="true">→</span>
          </button>
          <button type="button" className="sb-btn sb-btn--night" onClick={() => scrollToId("today")}>Watch a deal travel</button>
        </div>
      </div>

      <div className="pointer-events-none absolute inset-x-0 bottom-0 h-[min(60vw,520px)] min-h-[260px]">
        <HeroLandscape mx={sx} my={sy} />
        <span aria-hidden="true" className="sb-hand absolute right-[clamp(150px,15vw,240px)] top-[24%] hidden -rotate-6 text-[26px] text-[#FFE3A0] lg:block">the harbour is Won</span>
        <span aria-hidden="true" className="sb-hand absolute left-[34%] top-[44%] hidden rotate-[-4deg] text-[24px] text-[#F6EBDD]/85 lg:block">your customers, on their way</span>
      </div>
    </header>
  )
}

/* ───────────────────────────── Metric stamps ───────────────────────────── */

function Spark({ data, color = INK, w = 96, h = 26 }: { data: number[]; color?: string; w?: number; h?: number }) {
  const min = Math.min(...data), max = Math.max(...data)
  const pts = data.map((v, i) => [(i / (data.length - 1)) * w, h - 3 - ((v - min) / (max - min || 1)) * (h - 6)])
  const d = pts.map(([x, y], i) => `${i ? "L" : "M"}${x.toFixed(1)} ${y.toFixed(1)}`).join(" ")
  const [lx, ly] = pts[pts.length - 1]
  return (
    <svg aria-hidden="true" viewBox={`0 0 ${w} ${h}`} width={w} height={h} className="overflow-visible">
      <path d={d} fill="none" stroke={color} strokeWidth="1.8" strokeLinecap="round" strokeLinejoin="round" />
      <circle cx={lx} cy={ly} r="3" fill={color} />
    </svg>
  )
}

const STAMP_STYLE = [
  { bg: "#DDF3EC", icon: "coins" as const, rot: -2.2, note: "+$41k this week" },
  { bg: "#FFF0C9", icon: "flag" as const, rot: 1.6, note: "Best in 6 months" },
  { bg: "#FDE1D8", icon: "hourglass" as const, rot: -1, note: "9 days quicker" },
]

function Stamp({ i, className = "", display }: { i: number; className?: string; display?: string }) {
  const m = METRICS[i]
  const st = STAMP_STYLE[i]
  return (
    <div className={`sb-stamp group w-full hover:!rotate-0 ${className}`} style={{ rotate: `${st.rot}deg` }}>
      <div className="sb-stamp__in flex flex-col justify-between p-2.5 sm:p-3" style={{ background: st.bg }}>
        <div className="flex items-start justify-between gap-1">
          <span className="text-[10px] font-bold uppercase leading-tight tracking-[0.08em] text-[#3B4A5A] sm:text-[11.5px] sm:tracking-[0.1em]">{m.label}</span>
          <span className="max-sm:hidden -mr-1 -mt-1 grid size-9 shrink-0 rotate-[-12deg] place-items-center rounded-full border-[1.5px] border-dashed border-[#1E2A3A]/60"><Icon name={st.icon} size={17} className="text-[#1E2A3A]" /></span>
        </div>
        <div className="sb-num mt-1 text-[22px] leading-none sm:text-[34px]">{display ?? m.display}</div>
        <div className="mt-2 flex items-end justify-between gap-2">
          <span className="text-[12px] font-medium leading-tight text-[#3B4A5A] max-sm:hidden">{st.note}</span>
          <Spark data={m.trend} w={64} h={22} />
        </div>
      </div>
    </div>
  )
}

/* ───────────────────────────── Rail ───────────────────────────── */

const RAIL = [
  { id: "today", label: "Today", icon: "today" as const },
  { id: "map", label: "Map", icon: "map" as const },
  { id: "people", label: "People", icon: "people" as const },
  { id: "log", label: "Logbook", icon: "log" as const },
]

function Rail({ active, setActive }: { active: string; setActive: (id: string) => void }) {
  return (
    <nav aria-label="App" className="flex shrink-0 items-center gap-1 bg-[#1E2A3A] p-2 text-[#F6EBDD] md:w-[88px] md:flex-col md:gap-1.5 md:rounded-l-[26px] md:px-2.5 md:py-5">
      <div className="mr-2 grid size-11 place-items-center md:mb-4 md:mr-0"><Mark size={34} /></div>
      {RAIL.map((r) => (
        <button key={r.id} type="button" aria-current={active === r.id ? "page" : undefined} onClick={() => setActive(r.id)} className="sb-rail-btn max-md:!w-auto max-md:px-3">
          <Icon name={r.icon} />
          <span className="max-[420px]:sr-only">{r.label}</span>
        </button>
      ))}
      <div className="ml-auto md:ml-0 md:mt-auto">
        <button type="button" aria-current={active === "settings" ? "page" : undefined} onClick={() => setActive("settings")} className="sb-rail-btn max-md:!w-auto max-md:px-3">
          <Icon name="settings" />
          <span className="sr-only">Settings</span>
        </button>
        <div className="mt-2 hidden place-items-center md:grid">
          <span className="grid size-10 place-items-center rounded-full border-2 border-[#F6EBDD]/80 bg-[#F26B4F] text-[13px] font-bold text-[#1E2A3A]" title="Dana Ortiz">DO</span>
        </div>
      </div>
    </nav>
  )
}

/* ───────────────────────────── List view ───────────────────────────── */

function PipelineList({ deals, proposal, onAccept, onDismiss }: { deals: Record<Stage, Deal[]>; proposal: ProposalState; onAccept: () => void; onDismiss: () => void }) {
  return (
    <div className="grid gap-4 lg:grid-cols-2">
      {STAGES.map((s) => (
        <section key={s} aria-label={`${s}, ${STOPS[s].place}`} className="rounded-[18px] border-[1.5px] border-[#1E2A3A] bg-[#FFFAF3] p-3 shadow-[0_3px_0_rgba(30,42,58,.9)] sm:p-4">
          <header className="flex items-center gap-3 border-b border-dashed border-[#1E2A3A]/25 pb-3">
            <span className="grid size-11 place-items-center rounded-xl bg-[#F6EBDD]"><StopGlyph stage={s} size={30} /></span>
            <span className="min-w-0 flex-1">
              <span className="block text-[16px] font-bold leading-tight">{s}</span>
              <span className="sb-hand block text-[19px] leading-none text-[#3B4A5A]">{STOPS[s].place}</span>
            </span>
            <span className="text-right">
              <span className="sb-num block text-[18px]">{money(stageTotal(deals[s]))}</span>
              <span className="text-[12px] text-[#4A5868]">{deals[s].length} {deals[s].length === 1 ? "deal" : "deals"}</span>
            </span>
          </header>
          <ul className="mt-2">
            <AnimatePresence initial={false}>
              {deals[s].map((d) => (
                <motion.li key={d.id} layout initial={{ opacity: 0, y: -6 }} animate={{ opacity: 1, y: 0 }} exit={{ opacity: 0 }} transition={{ duration: 0.3 }}>
                  <div className={`flex items-center gap-3 rounded-xl px-2 py-2.5 ${proposal === "open" && d.id === PROPOSAL.dealId ? "bg-[#FFF3D4]" : ""}`}>
                    <span className={`grid size-9 shrink-0 place-items-center rounded-lg ${d.agent ? "bg-[#DDF3EC]" : "bg-[#FCEBD9]"}`}>{d.agent ? <Bird size={22} /> : <Wagon size={22} />}</span>
                    <span className="min-w-0 flex-1">
                      <span className="block truncate text-[14.5px] font-semibold">{d.name}</span>
                      <span className="flex items-center gap-1.5 text-[12.5px] text-[#4A5868]">
                        <span className={`sb-ava ${d.agent ? "sb-ava--agent" : ""}`}>{d.agent ? "S" : initials(d.owner)}</span>
                        <span className="truncate">{d.agent ? "Scout (agent)" : d.owner}</span>
                        <span aria-hidden="true">·</span><span className="shrink-0">{d.age}</span>
                      </span>
                    </span>
                    <span className="sb-num text-[15px]">{money(d.amount)}</span>
                  </div>
                  {proposal === "open" && d.id === PROPOSAL.dealId && (
                    <div className="relative mb-1 mt-1 flex items-start gap-2 pl-1">
                      <span className="mt-1 shrink-0"><Bird size={38} flap /></span>
                      <div className="min-w-0 flex-1"><ProposalBubble deal={d} onAccept={onAccept} onDismiss={onDismiss} tail="up" compact /></div>
                    </div>
                  )}
                </motion.li>
              ))}
            </AnimatePresence>
          </ul>
        </section>
      ))}
    </div>
  )
}

/* ───────────────────────────── Logbook ───────────────────────────── */

function Logbook({ notes }: { notes: LogNote[] }) {
  return (
    <section aria-labelledby="sb-log-h" className="rounded-[22px] border-[1.5px] border-[#1E2A3A] bg-[#FFFAF3] shadow-[0_4px_0_rgba(30,42,58,.9)]">
      <header className="flex items-center justify-between gap-3 border-b-[1.5px] border-[#1E2A3A] px-5 py-4">
        <h3 id="sb-log-h" className="sb-display flex items-center gap-2 text-[22px] font-bold"><Icon name="log" /> Logbook</h3>
        <span className="sb-hand text-[20px] text-[#3B4A5A]">Saturday, 29 Nov</span>
      </header>
      <ol className="divide-y divide-dashed divide-[#1E2A3A]/20" aria-live="polite">
        <AnimatePresence initial={false}>
          {notes.map((n) => (
            <motion.li key={n.id} layout initial={{ opacity: 0, height: 0 }} animate={{ opacity: 1, height: "auto" }} transition={{ duration: 0.35, ease: [0.2, 0.9, 0.1, 1] }} className={n.agent ? "sb-log-row--agent" : ""}>
              <div className="grid grid-cols-[44px_1fr] gap-3 px-5 py-3.5 sm:grid-cols-[64px_40px_1fr]">
                <span className="text-[12.5px] font-semibold tabular-nums text-[#4A5868] max-sm:col-span-2 sm:pt-2.5">{n.time}</span>
                {n.agent ? (
                  <span className="grid size-10 place-items-center rounded-xl border-[1.5px] border-dashed border-[#2A7563] bg-[#DDF3EC]"><Bird size={28} /></span>
                ) : (
                  <span className="grid size-10 place-items-center rounded-full border-[1.5px] border-[#1E2A3A] bg-[#EEDFCB] text-[13px] font-bold">{initials(n.who)}</span>
                )}
                <div className="min-w-0">
                  <div className="flex flex-wrap items-center gap-x-2 gap-y-1 text-[13px]">
                    {n.agent ? (
                      <><span className="font-bold text-[#2A7563]">Scout</span><span className="rounded-md border border-[#2A7563] px-1.5 text-[11px] font-semibold uppercase tracking-wide text-[#2A7563]">Agent</span></>
                    ) : (
                      <span className="font-bold">{n.who}</span>
                    )}
                    {n.approvedBy && <span className="text-[12.5px] text-[#4A5868]">approved by {n.approvedBy}</span>}
                    {n.needs && <span className="-rotate-2 rounded-md border-2 border-[#A83E27] px-1.5 text-[11px] font-bold uppercase tracking-wider text-[#A83E27]">Needs you</span>}
                  </div>
                  <p className="mt-0.5 text-[14.5px] leading-snug text-[#1E2A3A]">{n.text}</p>
                </div>
              </div>
            </motion.li>
          ))}
        </AnimatePresence>
      </ol>
    </section>
  )
}

function MapKey({ deals }: { deals: Record<Stage, Deal[]> }) {
  return (
    <aside aria-labelledby="sb-key-h" className="sb-grain rounded-[22px] border-[1.5px] border-[#1E2A3A] bg-[#FBF3E7] p-5 shadow-[0_4px_0_rgba(30,42,58,.9)]">
      <h3 id="sb-key-h" className="sb-display flex items-center gap-2 text-[22px] font-bold"><Icon name="compass" /> Map key</h3>
      <ul className="mt-4 space-y-2.5">
        {STAGES.map((s) => (
          <li key={s} className="flex items-center gap-3">
            <span className="grid size-10 place-items-center rounded-xl border border-[#1E2A3A]/15 bg-[#FFFAF3]"><StopGlyph stage={s} size={26} /></span>
            <span className="min-w-0 flex-1">
              <span className="block text-[14.5px] font-semibold leading-tight">{s}</span>
              <span className="text-[12.5px] text-[#4A5868]">{STOPS[s].place} · {deals[s].length} {deals[s].length === 1 ? "traveller" : "travellers"}</span>
            </span>
            <span className="sb-num text-[16px]">{money(stageTotal(deals[s]))}</span>
          </li>
        ))}
      </ul>
      <div className="mt-5 space-y-2.5 border-t border-dashed border-[#1E2A3A]/25 pt-4 text-[13.5px]">
        <div className="flex items-center gap-3"><span className="grid size-8 place-items-center rounded-lg border-[1.5px] border-[#1E2A3A] bg-[#FCEBD9]"><Wagon size={20} /></span>Led by a person</div>
        <div className="flex items-center gap-3"><span className="grid size-8 place-items-center rounded-lg border-[1.5px] border-dashed border-[#2A7563] bg-[#DDF3EC]"><Bird size={20} /></span>Led or written by Scout, the agent</div>
        <div className="flex items-center gap-3"><span className="grid size-8 place-items-center"><span className="block h-6 w-7 rounded-md outline outline-[3px] outline-offset-0 outline-[#FFC857] border-[1.5px] border-[#1E2A3A] bg-[#FFFAF3]" /></span>Scout has a suggestion here</div>
      </div>
    </aside>
  )
}

/* ───────────────────────────── Today ───────────────────────────── */

function Today() {
  const reduced = !!useReducedMotion()
  const [deals, setDeals] = React.useState(DEALS)
  const [notes, setNotes] = React.useState<LogNote[]>(NOTES)
  const [proposal, setProposal] = React.useState<ProposalState>("open")
  const [view, setView] = React.useState<"map" | "list">("map")
  const [flash, setFlash] = React.useState(0)
  const [intent, setIntent] = React.useState("")
  const [rail, setRail] = React.useState("today")
  const [announce, setAnnounce] = React.useState("")
  const nid = React.useRef(100)
  const mapRegion = React.useRef<HTMLDivElement>(null)

  /* scale the map to its container; below 760px it reads better as a list */
  const wrapRef = React.useRef<HTMLDivElement>(null)
  const [w, setW] = React.useState(BW)
  React.useLayoutEffect(() => {
    const el = wrapRef.current
    if (!el) return
    const ro = new ResizeObserver(([e]) => setW(e.contentRect.width))
    ro.observe(el)
    setW(el.getBoundingClientRect().width)
    return () => ro.disconnect()
  }, [])
  const mapFits = w >= 760
  const shown = mapFits ? view : "list"
  const scale = Math.min(1, w / BW)

  const addNote = (n: Omit<LogNote, "id" | "time">) => setNotes((ns) => [{ id: nid.current++, time: "09:12", ...n }, ...ns])

  const commitAccept = () => {
    setDeals((d) => moveDeal(d, PROPOSAL.dealId, PROPOSAL.to))
    addNote({ who: "Agent", agent: true, approvedBy: "Dana", text: "Moved Oakridge Apartments from Negotiating to Won. The signed PDF is attached to the deal." })
    setProposal("accepted")
    setFlash((f) => f + 1)
    setAnnounce("Oakridge Apartments moved to Won.")
  }
  const accept = () => {
    if (proposal !== "open") return
    if (shown === "map" && !reduced) setProposal("travelling")
    else commitAccept()
    requestAnimationFrame(() => mapRegion.current?.focus({ preventScroll: true }))
  }
  const dismiss = () => {
    if (proposal !== "open") return
    setProposal("dismissed")
    addNote({ who: "Dana Ortiz", text: "Kept Oakridge in Negotiating for now. Scout's suggestion dismissed." })
    setAnnounce("Suggestion dismissed.")
    requestAnimationFrame(() => mapRegion.current?.focus({ preventScroll: true }))
  }
  const changeView = (v: "map" | "list") => {
    if (proposal === "travelling") commitAccept()
    setView(v)
  }

  const open = STAGES.slice(0, 3).flatMap((s) => deals[s])
  const openValue = open.reduce((s, d) => s + d.amount, 0)
  const won = deals.Won
  const wonValue = stageTotal(won)

  return (
    <section id="today" aria-labelledby="sb-today-h" className="sb-grain relative scroll-mt-4 px-3 pb-20 pt-6 sm:px-6 lg:px-10">
      <div className="mx-auto mb-6 flex max-w-[1360px] flex-wrap items-end justify-between gap-3 px-1">
        <div>
          <p className="sb-hand text-[24px] leading-none text-[#A83E27]">the app, live</p>
          <h2 className="sb-display mt-1 text-[clamp(1.8rem,3.4vw,2.6rem)] font-bold leading-none">Dana’s Saturday at Northwind</h2>
        </div>
        <p className="max-w-[420px] text-[14.5px] text-[#4A5868]">Everything below works: accept Scout’s suggestion, switch to the list, or tell Scout what to do next.</p>
      </div>

      <div className="mx-auto flex max-w-[1360px] flex-col overflow-hidden rounded-[26px] border-2 border-[#1E2A3A] bg-[#FBF5EC] shadow-[0_6px_0_#1E2A3A,0_30px_60px_-30px_rgba(30,42,58,.5)] md:flex-row">
        <Rail active={rail} setActive={setRail} />

        <div className="min-w-0 flex-1 p-4 sm:p-6 lg:p-8">
          {/* greeting + stamps */}
          <div className="grid gap-6 xl:grid-cols-[1fr_auto] xl:items-center">
            <div>
              <p className="text-[13px] font-semibold uppercase tracking-[0.1em] text-[#4A5868]">Saturday 29 November · 09:12</p>
              <h3 id="sb-today-h" className="sb-display mt-2 text-[clamp(2rem,4vw,3rem)] font-[760] leading-[1]">Good morning, Dana.</h3>
              <p className="mt-3 max-w-[640px] text-[17px] leading-relaxed text-[#2A3B4F]">
                <strong className="font-semibold text-[#1E2A3A]">{open.length} travellers</strong> are on the road, worth{" "}
                <strong className="sb-num text-[#1E2A3A]">{money(openValue)}</strong>, and{" "}
                <strong className="font-semibold text-[#1E2A3A]">{won.length} {won.length === 1 ? "has" : "have"} reached the harbour</strong> for{" "}
                <strong className="sb-num text-[#1E2A3A]">{money(wonValue)}</strong>.{" "}
                {proposal === "open" && <>Scout thinks <span className="whitespace-nowrap font-semibold text-[#2A7563]">Oakridge</span> is ready to join them.</>}
                {proposal === "travelling" && <>Oakridge is on its way to the harbour.</>}
                {proposal === "accepted" && <>Oakridge just arrived, so send the welcome pack next.</>}
                {proposal === "dismissed" && <>Oakridge stays at the mountain pass for now.</>}
              </p>
            </div>
            <div className="grid grid-cols-3 gap-2.5 sm:gap-4 xl:w-[560px]">
              {[0, 1, 2].map((i) => <Stamp key={i} i={i} className="h-[118px] sm:h-[156px]" display={i === 0 ? `$${Math.round(openValue / 1000)}k` : undefined} />)}
            </div>
          </div>

          {/* intent */}
          <div className="mt-7">
            <label htmlFor="sb-intent" className="mb-2 flex items-center gap-2 text-[13.5px] font-semibold"><Bird size={22} /> Tell Scout where to go next</label>
            <div className="relative">
              <input
                id="sb-intent"
                className="sb-input !h-[54px] !pr-[92px] !text-[16px] text-ellipsis"
                value={intent}
                onChange={(e) => setIntent(e.target.value)}
                placeholder={INTENT_SUGGESTION}
                autoComplete="off"
                onKeyDown={(e) => {
                  if (e.key === "Tab" && !e.shiftKey && intent === "") { e.preventDefault(); setIntent(INTENT_SUGGESTION) }
                  if (e.key === "Enter" && intent.trim()) {
                    e.preventDefault()
                    addNote({ who: "Agent", agent: true, text: `Agent is working on: ${intent.trim()}` })
                    setIntent("")
                  }
                }}
              />
              <span aria-hidden="true" className="pointer-events-none absolute right-3 top-1/2 flex -translate-y-1/2 items-center gap-1.5 text-[12px] font-medium text-[#4A5868]">
                {intent === "" ? <><kbd className="sb-kbd !opacity-100">Tab</kbd> fill</> : <><kbd className="sb-kbd !opacity-100">Enter</kbd> send</>}
              </span>
            </div>
          </div>

          {/* journey */}
          <div className="mt-8 flex flex-wrap items-center justify-between gap-3">
            <div>
              <h3 className="sb-display text-[24px] font-bold leading-tight">The road to Won</h3>
              <p className="text-[13.5px] text-[#4A5868]">{STAGES.map((s) => `${STOPS[s].place} ${deals[s].length}`).join(" · ")}</p>
            </div>
            <div className="sb-seg" role="group" aria-label="Pipeline view">
              <button type="button" aria-pressed={shown === "map"} disabled={!mapFits} title={mapFits ? undefined : "The map opens on wider screens"} onClick={() => changeView("map")}><Icon name="map" size={16} /> Map</button>
              <button type="button" aria-pressed={shown === "list"} onClick={() => changeView("list")}><Icon name="log" size={16} /> List</button>
            </div>
          </div>

          <div ref={mapRegion} tabIndex={-1} className="mt-4 rounded-[22px] focus-visible:outline-offset-4" aria-label="Pipeline">
            <div ref={wrapRef} className="w-full">
              {shown === "map" ? (
                <div className="sb-grain relative overflow-hidden rounded-[22px] border-2 border-[#1E2A3A] bg-[#FBF3E7]" style={{ height: BH * scale + 4 }}>
                  <div style={{ transform: `scale(${scale})`, transformOrigin: "0 0", width: BW, height: BH }}>
                    <JourneyMap deals={deals} proposal={proposal} flash={flash} onAccept={accept} onDismiss={dismiss} onArrive={commitAccept} reduced={reduced} />
                  </div>
                </div>
              ) : (
                <PipelineList deals={deals} proposal={proposal} onAccept={accept} onDismiss={dismiss} />
              )}
            </div>
          </div>
          <p className="sr-only" aria-live="polite">{announce}</p>

          {/* logbook + key */}
          <div className="mt-8 grid items-start gap-6 lg:grid-cols-[1fr_340px]">
            <Logbook notes={notes} />
            <MapKey deals={deals} />
          </div>
        </div>
      </div>
    </section>
  )
}

/* ───────────────────────────── Field kit (components) ───────────────────────────── */

function KitCard({ n, label, children, className = "" }: { n: number; label: string; children: React.ReactNode; className?: string }) {
  return (
    <div className={`relative flex min-h-[200px] flex-col rounded-[20px] border-[1.5px] border-[#1E2A3A] bg-[#FFFAF3] p-5 shadow-[0_4px_0_rgba(30,42,58,.9)] ${className}`}>
      <div className="flex items-baseline gap-2">
        <span className="text-[11.5px] font-bold tabular-nums text-[#A83E27]">No. {n}</span>
        <span className="sb-hand text-[21px] leading-none text-[#3B4A5A]">{label}</span>
      </div>
      <div className="flex flex-1 flex-col items-start justify-center gap-3 pt-4">{children}</div>
    </div>
  )
}

const BADGE: Record<Stage, string> = { Talking: "#FDE1D8", Proposal: "#E4EEF5", Negotiating: "#DDEFE8", Won: "#FFF0C9" }

function Kit() {
  const [presses, setPresses] = React.useState(0)
  const [saved, setSaved] = React.useState(false)
  const [name, setName] = React.useState("Oakridge Apartments")
  const [on, setOn] = React.useState(true)
  const [range, setRange] = React.useState("Week")
  const [stageI, setStageI] = React.useState(2)
  const [metricI, setMetricI] = React.useState(1)
  const [follow, setFollow] = React.useState(false)
  const ranges = ["Day", "Week", "Month"]
  const segRefs = React.useRef<(HTMLButtonElement | null)[]>([])
  const stage = STAGES[stageI]
  const demo: Deal = { id: "k1", name: "Cedar & Stone", amount: 18400, owner: "Dana Ortiz", age: "2d" }

  return (
    <section id="kit" aria-labelledby="sb-kit-h" className="scroll-mt-4 bg-[#F6EBDD] px-4 pb-24 pt-6 sm:px-8 lg:px-10">
      <div className="mx-auto max-w-[1360px]">
        <div className="mb-8 flex flex-wrap items-end justify-between gap-3">
          <div>
            <p className="sb-hand text-[24px] leading-none text-[#A83E27]">packed for the trip</p>
            <h2 id="sb-kit-h" className="sb-display mt-1 text-[clamp(1.8rem,3.4vw,2.6rem)] font-bold leading-none">The field kit</h2>
          </div>
          <p className="max-w-[460px] text-[14.5px] text-[#4A5868]">Chunky ink outlines, a pressed-paper shadow and one warm colour per job: coral to act, mint for the guide, sun for light and focus.</p>
        </div>
        <div className="grid gap-5 sm:grid-cols-2 lg:grid-cols-4">
          <KitCard n={1} label="primary button">
            <button type="button" className="sb-btn sb-btn--coral" onClick={() => setPresses((p) => p + 1)}>Start the journey <span aria-hidden="true">→</span></button>
            <span className="text-[13px] text-[#4A5868]" aria-live="polite">{presses ? `Pressed ${presses} ${presses === 1 ? "time" : "times"}` : "Press it: it sinks like card stock"}</span>
          </KitCard>
          <KitCard n={2} label="secondary button">
            <button type="button" className="sb-btn" aria-pressed={saved} onClick={() => setSaved((s) => !s)}>
              <Icon name="flag" size={18} /> {saved ? "Route saved" : "Save this route"}
            </button>
            <span className="text-[13px] text-[#4A5868]">Paper face, same ink edge.</span>
          </KitCard>
          <KitCard n={3} label="text input">
            <label htmlFor="sb-kit-name" className="text-[13px] font-semibold">Customer name</label>
            <input id="sb-kit-name" className="sb-input" value={name} onChange={(e) => setName(e.target.value)} />
            <span className={`text-[12.5px] ${name.trim() ? "text-[#4A5868]" : "font-semibold text-[#A83E27]"}`}>{name.trim() ? `${name.length} / 60 characters` : "Every traveller needs a name"}</span>
          </KitCard>
          <KitCard n={4} label="toggle">
            <div className="flex w-full items-center justify-between gap-3">
              <span id="sb-kit-tg" className="text-[15px] font-semibold leading-snug">Let Scout draft replies</span>
              <button type="button" role="switch" aria-checked={on} aria-labelledby="sb-kit-tg" className="sb-switch" onClick={() => setOn((v) => !v)}>
                <span className="sb-switch__knob">{on && <svg aria-hidden="true" viewBox="0 0 12 12" width="12" height="12"><path d="M2.5 6.5 5 9l4.5-6" fill="none" stroke={INK} strokeWidth="1.8" strokeLinecap="round" strokeLinejoin="round" /></svg>}</span>
              </button>
            </div>
            <span className="text-[13px] text-[#4A5868]">{on ? "On: drafts wait for your OK." : "Off: Scout only takes notes."}</span>
          </KitCard>
          <KitCard n={5} label="segmented control">
            <div className="sb-seg" role="radiogroup" aria-label="Date range">
              {ranges.map((r, i) => (
                <button
                  key={r}
                  ref={(el) => { segRefs.current[i] = el }}
                  type="button"
                  role="radio"
                  aria-checked={range === r}
                  tabIndex={range === r ? 0 : -1}
                  onClick={() => setRange(r)}
                  onKeyDown={(e) => {
                    const d = e.key === "ArrowRight" || e.key === "ArrowDown" ? 1 : e.key === "ArrowLeft" || e.key === "ArrowUp" ? -1 : 0
                    if (!d) return
                    e.preventDefault()
                    const j = (i + d + ranges.length) % ranges.length
                    setRange(ranges[j]); segRefs.current[j]?.focus()
                  }}
                >{r}</button>
              ))}
            </div>
            <span className="text-[13px] text-[#4A5868]">Showing this {range.toLowerCase()}. Arrow keys move.</span>
          </KitCard>
          <KitCard n={6} label="status badge">
            <button type="button" onClick={() => setStageI((i) => (i + 1) % STAGES.length)} className="inline-flex items-center gap-2 rounded-full border-[1.5px] border-[#1E2A3A] py-1 pl-1.5 pr-3.5 text-[14px] font-semibold transition hover:-translate-y-px" style={{ background: BADGE[stage] }} aria-label={`Stage: ${stage}. Click for the next stage.`}>
              <span className="grid size-7 place-items-center rounded-full bg-[#FFFAF3]"><StopGlyph stage={stage} size={20} /></span>{stage}
            </button>
            <span className="inline-flex items-center gap-1.5 rounded-full border-[1.5px] border-dashed border-[#2A7563] bg-[#DDF3EC] py-1 pl-1.5 pr-3 text-[13px] font-semibold text-[#1E4F43]"><Bird size={18} /> Suggested by Scout</span>
            <span className="text-[13px] text-[#4A5868]">Click the stage to move it along.</span>
          </KitCard>
          <KitCard n={7} label="metric stamp">
            <button type="button" className="w-[170px] text-left" onClick={() => setMetricI((i) => (i + 1) % METRICS.length)} aria-label={`${METRICS[metricI].label} ${METRICS[metricI].display}. Click for the next metric.`}>
              <Stamp i={metricI} className="h-[150px]" />
            </button>
            <span className="text-[13px] text-[#4A5868]">Click to flip through the stamps.</span>
          </KitCard>
          <KitCard n={8} label="traveller card">
            <div className="w-full max-w-[240px]"><TravellerTag deal={demo} highlight={follow} /></div>
            <button type="button" aria-pressed={follow} onClick={() => setFollow((f) => !f)} className="sb-btn sb-btn--sm">{follow ? "Following" : "Follow this traveller"}</button>
          </KitCard>
        </div>
      </div>
    </section>
  )
}

/* ───────────────────────────── Page ───────────────────────────── */

export default function Storybook() {
  return (
    <div className="dir-storybook">
      <Hero />
      <main>
        <Today />
        <Kit />
      </main>
      <footer className="border-t-2 border-[#1E2A3A] bg-[#1E2A3A] px-4 py-8 text-[#F6EBDD]/80 sm:px-8">
        <div className="mx-auto flex max-w-[1360px] flex-wrap items-center justify-between gap-4 text-[13.5px]">
          <span className="flex items-center gap-2.5"><Mark size={24} /><span className="font-semibold text-[#F6EBDD]">Northwind CRM</span> · a Storybook direction for Senova lab</span>
          <span className="sb-hand text-[20px] text-[#FFE3A0]">every business is a journey</span>
        </div>
      </footer>
    </div>
  )
}
