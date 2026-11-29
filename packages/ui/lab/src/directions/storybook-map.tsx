// SPDX-License-Identifier: MIT
// Copyright (c) 2026 Senova Systems LLC and contributors
//
// Storybook direction: the pipeline as a journey map. Four stops on one winding road (camp, bridge, mountain pass,
// harbour). Deals are travellers tagged at their stop. Accepting the guide's proposal drives the traveller along the
// real road path (getPointAtLength) to the harbour, and the lighthouse flashes on arrival.
import * as React from "react"
import { AnimatePresence, motion } from "motion/react"
import { STAGES, PROPOSAL, money, initials, type Deal, type Stage } from "../data"
import { Bird, INK, Icon, StopGlyph, Wagon, WagonShape } from "./storybook-art"

export const BW = 1200
export const BH = 560
const TAG_W = 232
const TAG_H = 60
const TAG_STEP = 68

type StopDef = { x: number; y: number; place: string; tags: { x: number; y: number; grow: "up" | "down" }; label: { x: number; y: number; anchor: "start" | "middle" | "end" } }
export const STOPS: Record<Stage, StopDef> = {
  Talking: { x: 196, y: 410, place: "Camp", tags: { x: 48, y: 346, grow: "up" }, label: { x: 236, y: 462, anchor: "middle" } },
  Proposal: { x: 480, y: 352, place: "The bridge", tags: { x: 520, y: 396, grow: "down" }, label: { x: 452, y: 306, anchor: "end" } },
  Negotiating: { x: 800, y: 252, place: "Mountain pass", tags: { x: 600, y: 206, grow: "up" }, label: { x: 790, y: 318, anchor: "end" } },
  Won: { x: 990, y: 440, place: "Harbour", tags: { x: 948, y: 404, grow: "up" }, label: { x: 1000, y: 488, anchor: "middle" } },
}

const ROAD = "M-20 516 C50 504, 116 432, 196 410 C276 388, 380 404, 480 352 C570 304, 680 302, 800 252 C880 218, 908 296, 908 352 C908 412, 942 440, 990 440"

export const stageTotal = (ds: Deal[]) => ds.reduce((s, d) => s + d.amount, 0)

function tagPos(stage: Stage, i: number, n: number) {
  const t = STOPS[stage].tags
  return { left: t.x, top: t.grow === "up" ? t.y - (n - i) * TAG_STEP + (TAG_STEP - TAG_H) : t.y + i * TAG_STEP }
}

/* ───────────── traveller tag ───────────── */

export function TravellerTag({ deal, highlight = false }: { deal: Deal; highlight?: boolean }) {
  return (
    <div title={deal.name} className={`sb-tag ${highlight ? "sb-tag--hi" : ""} ${deal.agent ? "sb-tag--agent" : ""}`}>
      <span className={`sb-tag__tile ${deal.agent ? "bg-[#DDF3EC]" : "bg-[#FCEBD9]"}`}>{deal.agent ? <Bird size={24} /> : <Wagon size={24} />}</span>
      <span className="min-w-0 flex-1">
        <span className="flex items-baseline justify-between gap-2">
          <span className="truncate text-[13.5px] font-semibold leading-tight">{deal.name}</span>
          <span className="sb-num shrink-0 text-[14px]">{money(deal.amount)}</span>
        </span>
        <span className="mt-1 flex items-center gap-1.5 text-[12px] text-[#4A5868]">
          <span className={`sb-ava ${deal.agent ? "sb-ava--agent" : ""}`}>{deal.agent ? "S" : initials(deal.owner)}</span>
          <span className="truncate">{deal.agent ? "Scout (agent)" : deal.owner}</span>
          <span aria-hidden="true">·</span>
          <span className="shrink-0">{deal.age}</span>
        </span>
      </span>
    </div>
  )
}

/* ───────────── the guide's speech bubble ───────────── */

export function ProposalBubble({ deal, onAccept, onDismiss, tail = "right", compact = false }: {
  deal: Deal; onAccept: () => void; onDismiss: () => void; tail?: "right" | "up"; compact?: boolean
}) {
  const ref = React.useRef<HTMLDivElement>(null)
  return (
    <div
      ref={ref}
      tabIndex={0}
      role="group"
      aria-label={`Scout suggests moving ${deal.name} from ${PROPOSAL.from} to ${PROPOSAL.to}. Press Enter or Tab to accept, Escape to dismiss.`}
      className={`sb-bubble sb-bubble--${tail} ${compact ? "sb-bubble--compact" : ""}`}
      onKeyDown={(e) => {
        if (e.key === "Escape") { e.preventDefault(); onDismiss(); return }
        if (e.target === e.currentTarget && (e.key === "Enter" || (e.key === "Tab" && !e.shiftKey))) { e.preventDefault(); onAccept() }
      }}
    >
      <div className="flex items-center gap-2 text-[11.5px] font-semibold uppercase tracking-[0.08em] text-[#2A7563]">
        <span className="sb-dot" aria-hidden="true" /> Scout, your guide
      </div>
      <p className="mt-1.5 text-[15px] font-semibold leading-snug text-[#1E2A3A]">
        {deal.name.split(" ")[0]} looks ready for the harbour. Move it from {PROPOSAL.from} to {PROPOSAL.to}?
      </p>
      <p className="mt-2 flex gap-1.5 text-[13px] leading-snug text-[#4A5868]">
        <Icon name="clip" size={15} className="mt-0.5 shrink-0 text-[#2A7563]" />
        <span>{PROPOSAL.reason}</span>
      </p>
      <div className="mt-3 flex flex-wrap items-center gap-2">
        <button type="button" className="sb-btn sb-btn--coral sb-btn--sm" onClick={onAccept}>
          Accept <kbd className="sb-kbd">Enter</kbd>
        </button>
        <button type="button" className="sb-btn sb-btn--ghost sb-btn--sm" onClick={onDismiss}>
          Dismiss <kbd className="sb-kbd">Esc</kbd>
        </button>
      </div>
    </div>
  )
}

/* ───────────── the map ───────────── */

export type ProposalState = "open" | "travelling" | "accepted" | "dismissed"

export function JourneyMap({ deals, proposal, flash, onAccept, onDismiss, onArrive, reduced }: {
  deals: Record<Stage, Deal[]>
  proposal: ProposalState
  flash: number
  onAccept: () => void
  onDismiss: () => void
  onArrive: () => void
  reduced: boolean
}) {
  const roadRef = React.useRef<SVGPathElement>(null)
  const wagonRef = React.useRef<SVGGElement>(null)
  const [lens, setLens] = React.useState<Record<Stage, number> | null>(null)
  const [flashing, setFlashing] = React.useState(false)

  /* find where each stop sits along the road, by sampling the real path */
  React.useLayoutEffect(() => {
    const p = roadRef.current
    if (!p) return
    const total = p.getTotalLength()
    const out = {} as Record<Stage, number>
    for (const s of STAGES) {
      let best = 0, bestD = Infinity
      for (let l = 0; l <= total; l += 2) {
        const pt = p.getPointAtLength(l)
        const d = (pt.x - STOPS[s].x) ** 2 + (pt.y - STOPS[s].y) ** 2
        if (d < bestD) { bestD = d; best = l }
      }
      out[s] = best
    }
    setLens(out)
  }, [])

  /* drive the traveller along the road */
  React.useEffect(() => {
    if (proposal !== "travelling" || !lens) return
    const p = roadRef.current, g = wagonRef.current
    if (!p || !g) { onArrive(); return }
    const a = lens[PROPOSAL.from], b = lens[PROPOSAL.to]
    const dur = 2600
    let raf = 0
    const t0 = performance.now()
    const ease = (t: number) => (t < 0.5 ? 4 * t * t * t : 1 - (-2 * t + 2) ** 3 / 2)
    const step = (now: number) => {
      const t = Math.min(1, (now - t0) / dur)
      const l = a + (b - a) * ease(t)
      const pt = p.getPointAtLength(l)
      const ahead = p.getPointAtLength(Math.min(l + 2, b + 2))
      let ang = (Math.atan2(ahead.y - pt.y, ahead.x - pt.x) * 180) / Math.PI
      ang = Math.max(-32, Math.min(32, ang))
      const bob = Math.sin(t * 40) * 0.8
      g.setAttribute("transform", `translate(${pt.x} ${pt.y + bob})`)
      g.firstElementChild?.setAttribute("transform", `rotate(${ang})`)
      if (t < 1) raf = requestAnimationFrame(step)
      else onArrive()
    }
    raf = requestAnimationFrame(step)
    return () => cancelAnimationFrame(raf)
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [proposal, lens])

  React.useEffect(() => {
    if (!flash) return
    setFlashing(true)
    const t = setTimeout(() => setFlashing(false), reduced ? 900 : 2400)
    return () => clearTimeout(t)
  }, [flash, reduced])

  const oak = deals.Negotiating.find((d) => d.id === PROPOSAL.dealId)
  const showBubble = proposal === "open" && !!oak
  const oakIdx = oak ? deals.Negotiating.indexOf(oak) : 0
  const oakPos = tagPos("Negotiating", oakIdx, deals.Negotiating.length)

  return (
    <div className="sb-board" style={{ width: BW, height: BH }}>
      <svg aria-hidden="true" viewBox={`0 0 ${BW} ${BH}`} width={BW} height={BH} className="absolute inset-0">
        <defs>
          <pattern id="sb-grain" width="6" height="6" patternUnits="userSpaceOnUse">
            <circle cx="1" cy="1" r="0.6" fill="#D9C4A6" opacity="0.5" />
          </pattern>
          <radialGradient id="sb-lh" cx="0.5" cy="0.5" r="0.5">
            <stop offset="0" stopColor="#FFC857" stopOpacity="0.95" />
            <stop offset="1" stopColor="#FFC857" stopOpacity="0" />
          </radialGradient>
          <linearGradient id="sb-lhbeam" x1="1" y1="0" x2="0" y2="0">
            <stop offset="0" stopColor="#FFC857" stopOpacity="0.75" />
            <stop offset="1" stopColor="#FFC857" stopOpacity="0" />
          </linearGradient>
        </defs>
        <rect width={BW} height={BH} fill="url(#sb-grain)" />

        {/* contour lines */}
        <g fill="none" stroke="#E2CDAF" strokeWidth="1.2">
          <path d="M600 120 C680 60, 820 40, 960 70 C1010 80, 1030 120, 1000 150" />
          <path d="M630 150 C700 100, 820 86, 930 104" />
          <path d="M30 230 C80 200, 120 210, 150 180" />
          <path d="M700 520 C760 480, 840 490, 880 530" />
        </g>

        {/* river */}
        <path d="M600 -10 C560 90, 610 170, 548 250 C508 300, 504 330, 482 362 C446 420, 400 480, 382 570" fill="none" stroke="#9ED3C8" strokeWidth="30" strokeLinecap="round" />
        <path d="M600 -10 C560 90, 610 170, 548 250 C508 300, 504 330, 482 362 C446 420, 400 480, 382 570" fill="none" stroke="#C4E6DE" strokeWidth="2" strokeDasharray="10 16" strokeLinecap="round" />

        {/* sea */}
        <path d="M1200 0 L1070 0 C1040 80, 1094 150, 1060 230 C1030 300, 1062 380, 1036 470 C1026 510, 1040 540, 1036 570 L1200 570 Z" fill="#BFE3DA" stroke={INK} strokeWidth="1.5" />
        <g stroke="#7CBFB1" strokeWidth="1.6" strokeLinecap="round" fill="none">
          <path d="M1100 60 q8 -6 16 0 q8 6 16 0 M1150 160 q8 -6 16 0 q8 6 16 0 M1090 300 q8 -6 16 0 q8 6 16 0 M1150 372 q8 -6 16 0 q8 6 16 0 M1100 520 q8 -6 16 0" />
        </g>

        {/* mountains behind the pass */}
        <g stroke={INK} strokeWidth="1.6" strokeLinejoin="round">
          <path d="M770 262 L872 104 L974 262 Z" fill="#9CC5B9" />
          <path d="M846 144 L872 104 L898 144 L884 138 L872 150 L860 138 Z" fill="#FFF8EE" />
          <path d="M900 262 L966 168 L1040 262 Z" fill="#B7D6CC" />
          <path d="M950 191 L966 168 L982 191 L966 186 Z" fill="#FFF8EE" />
        </g>

        {/* trees and fields */}
        {[[120, 470], [150, 488], [300, 470], [690, 470], [730, 488], [770, 466], [820, 492], [860, 470], [40, 300], [270, 150], [300, 172], [360, 520]].map(([x, y], i) => (
          <g key={i} transform={`translate(${x} ${y})`} stroke={INK} strokeWidth="1.3" strokeLinejoin="round">
            <line x1="0" y1="0" x2="0" y2="-7" />
            <circle cx="0" cy="-14" r="9" fill={i % 3 === 0 ? "#7FBFA9" : "#9ACFB9"} />
          </g>
        ))}
        <g fill="none" stroke="#E0C69F" strokeWidth="1.5">
          <path d="M640 520 l40 -16 M650 534 l44 -18 M662 548 l42 -17" />
        </g>

        {/* compass */}
        <g transform="translate(78 96)" stroke={INK} strokeWidth="1.3" strokeLinejoin="round">
          <circle r="34" fill="#FFF8EE" />
          <circle r="27" fill="none" strokeDasharray="2 4" />
          <path d="M0 -28 L6 -6 L0 0 L-6 -6 Z" fill="#F26B4F" />
          <path d="M0 28 L6 6 L0 0 L-6 6 Z" fill="#FFF8EE" />
          <path d="M-28 0 L-6 -6 L0 0 L-6 6 Z M28 0 L6 -6 L0 0 L6 6 Z" fill="#FFC857" />
          <text y="-38" textAnchor="middle" className="sb-hand" fontSize="17" fill={INK} stroke="none">N</text>
        </g>

        {/* the road */}
        <path ref={roadRef} d={ROAD} fill="none" stroke={INK} strokeWidth="22" strokeLinecap="round" />
        <path d={ROAD} fill="none" stroke="#F9E7C9" strokeWidth="18" strokeLinecap="round" />
        <path d={ROAD} fill="none" stroke="#E6AE43" strokeWidth="2" strokeDasharray="8 10" strokeLinecap="round" />

        {/* bridge over the river */}
        <g stroke={INK} strokeWidth="1.6" strokeLinejoin="round" strokeLinecap="round" transform="translate(484 350) rotate(-27)">
          <rect x="-34" y="-13" width="68" height="26" rx="3" fill="#D7A877" />
          <path d="M-24 -13 V13 M-14 -13 V13 M-4 -13 V13 M6 -13 V13 M16 -13 V13 M26 -13 V13" strokeWidth="1" opacity="0.55" />
          <path d="M-38 -15 C-14 -26, 14 -26, 38 -15 M-38 15 C-14 4, 14 4, 38 15" fill="none" strokeWidth="2.6" stroke="#8A5A3A" />
          <path d="M-38 -15 C-14 -26, 14 -26, 38 -15 M-38 15 C-14 4, 14 4, 38 15" fill="none" strokeWidth="1" />
          {[-38, -13, 13, 38].map((x) => <circle key={x} cx={x} cy={x === -38 || x === 38 ? -15 : -21} r="2.6" fill="#FFF6E8" />)}
          {[-38, -13, 13, 38].map((x) => <circle key={"b" + x} cx={x} cy={x === -38 || x === 38 ? 15 : 9} r="2.6" fill="#FFF6E8" />)}
        </g>

        {/* camp */}
        <g transform="translate(196 400)" stroke={INK} strokeWidth="1.6" strokeLinejoin="round" strokeLinecap="round">
          <path d="M-62 -6 L-38 -46 L-14 -6 Z" fill="#F26B4F" />
          <path d="M-38 -46 L-38 -6 M-44 -6 L-38 -22 L-32 -6" fill="#FFF6E8" />
          <path d="M-38 -46 L-34 -54" />
          <path d="M-34 -54 L-24 -51 L-34 -48" fill="#FFC857" />
          <path d="M18 -10 C22 -20, 16 -24, 22 -32 C26 -24, 32 -20, 28 -10 Z" fill="#FFC857" className="sb-fire" style={{ transformOrigin: "23px -10px" }} />
          <path d="M12 -8 L34 -12 M12 -12 L34 -8" />
        </g>

        {/* signpost at the pass */}
        <g transform="translate(834 236)" stroke={INK} strokeWidth="1.5" strokeLinejoin="round">
          <line x1="0" y1="0" x2="0" y2="-30" />
          <path d="M-2 -30 H20 L26 -25 L20 -20 H-2 Z" fill="#FFC857" />
        </g>

        {/* harbour: pier, boat, lighthouse */}
        <g stroke={INK} strokeWidth="1.6" strokeLinejoin="round" strokeLinecap="round">
          <path d="M1000 432 H1096 V444 H1000 Z" fill="#C99A6E" />
          <path d="M1016 444 V456 M1046 444 V456 M1076 444 V456" />
          <path d="M1110 404 h34 l-6 8 h-22 Z M1126 404 v-20 l12 16 Z" fill="#FFF6E8" />
        </g>
        <g transform="translate(1146 528)">
          <circle cx="0" cy="-108" r="58" fill="url(#sb-lh)" className={flashing ? "sb-lh-glow sb-lh-glow--on" : "sb-lh-glow"} />
          <g className={flashing ? "sb-lh-beams sb-lh-beams--on" : "sb-lh-beams"}>
            <path d="M0 -108 L-150 -150 L-150 -78 Z" fill="url(#sb-lhbeam)" />
            <path d="M0 -108 L54 -140 L54 -86 Z" fill="#FFC857" opacity="0.35" />
          </g>
          <g stroke={INK} strokeWidth="1.6" strokeLinejoin="round">
            <path d="M-36 14 C-30 -2, 30 -2, 36 14 Z" fill="#A9B8AE" />
            <path d="M-12 2 L-8 -92 H8 L12 2 Z" fill="#FFF6E8" />
            <path d="M-10.2 -38 H10.2 L10.9 -24 H-10.9 Z M-11.4 -12 H11.4 L11.9 0 H-11.9 Z M-9 -66 H9 L9.6 -52 H-9.6 Z" fill="#F26B4F" />
            <rect x="-11" y="-98" width="22" height="7" rx="2" fill={INK} />
            <rect x="-8" y="-116" width="16" height="18" rx="2" fill="#FFC857" />
            <path d="M-12 -116 L0 -130 L12 -116 Z" fill="#F26B4F" />
          </g>
        </g>

        {/* tethers from each tag to its stop */}
        <g stroke={INK} strokeWidth="1.3" strokeDasharray="2 4" strokeLinecap="round" opacity="0.55">
          {STAGES.map((s) => {
            const n = deals[s].length
            if (!n) return null
            const st = STOPS[s]
            return <line key={s} x1={st.tags.x + TAG_W / 2} y1={st.tags.y} x2={st.x} y2={st.y} />
          })}
        </g>

        {/* stop markers */}
        {STAGES.map((s) => (
          <g key={s} transform={`translate(${STOPS[s].x} ${STOPS[s].y})`}>
            <circle r="9" fill="#FFF8EE" stroke={INK} strokeWidth="2" />
            <circle r="3.5" fill={s === "Won" ? "#F26B4F" : INK} />
          </g>
        ))}

        {/* stop labels */}
        {STAGES.map((s) => {
          const st = STOPS[s]
          return (
            <g key={s} transform={`translate(${st.label.x} ${st.label.y})`} textAnchor={st.label.anchor} className="sb-maplabel">
              <text className="sb-hand" fontSize="25" fontWeight="600" fill={INK}>{st.place}</text>
              <text y="19" fontSize="12.5" fontWeight="600" fill="#3B4A5A">{s} · {money(stageTotal(deals[s]))}</text>
            </g>
          )
        })}

      </svg>

      {/* traveller tags */}
      <LayoutTags deals={deals} proposal={proposal} />
      <svg aria-hidden="true" viewBox={`0 0 ${BW} ${BH}`} width={BW} height={BH} className="pointer-events-none absolute inset-0">
        {/* the moving traveller */}
        {proposal === "travelling" && lens && (
          <g ref={wagonRef} transform={`translate(${STOPS.Negotiating.x} ${STOPS.Negotiating.y})`}>
            <g><g transform="translate(-21 -32) scale(1.35)"><WagonShape /></g></g>
            <g transform="translate(-40 -62)">
              <rect width="80" height="20" rx="10" fill="#1E2A3A" />
              <text x="40" y="14" textAnchor="middle" fontSize="11.5" fontWeight="600" fill="#FFF6E8">Oakridge</text>
            </g>
          </g>
        )}
      </svg>

      {/* the guide */}
      <AnimatePresence>
        {showBubble && oak && (
          <motion.div
            key="bubble"
            className="absolute"
            style={{ left: oakPos.left - 330, top: Math.max(8, oakPos.top - 46) }}
            initial={reduced ? false : { opacity: 0, y: 8, scale: 0.97 }}
            animate={{ opacity: 1, y: 0, scale: 1 }}
            exit={reduced ? { opacity: 0, transition: { duration: 0 } } : { opacity: 0, y: -6, scale: 0.97 }}
            transition={{ duration: 0.35, ease: [0.2, 0.9, 0.1, 1] }}
          >
            <div style={{ width: 316 }}><ProposalBubble deal={oak} onAccept={onAccept} onDismiss={onDismiss} /></div>
          </motion.div>
        )}
      </AnimatePresence>
      <motion.div
        className="pointer-events-none absolute"
        aria-hidden="true"
        initial={false}
        animate={showBubble ? { left: oakPos.left - 12, top: oakPos.top - 38, rotate: 0 } : { left: 1086, top: 494, rotate: 0 }}
        transition={reduced ? { duration: 0 } : { type: "spring", stiffness: 70, damping: 16 }}
      >
        <div className="sb-perch"><Bird size={46} flap={showBubble} /></div>
      </motion.div>
    </div>
  )
}

function LayoutTags({ deals, proposal }: { deals: Record<Stage, Deal[]>; proposal: ProposalState }) {
  return (
    <>
      {STAGES.map((s) => (
        <ul key={s} aria-label={`${s}: ${deals[s].length} deals, ${money(stageTotal(deals[s]))}`} className="contents">
          {deals[s].map((d, i) => {
            const pos = tagPos(s, i, deals[s].length)
            const hidden = proposal === "travelling" && d.id === PROPOSAL.dealId
            return (
              <motion.li
                key={d.id}
                layout="position"
                className="absolute list-none"
                style={{ left: pos.left, top: pos.top, width: TAG_W, opacity: hidden ? 0 : 1, transition: "opacity 300ms" }}
                initial={false}
                transition={{ duration: 0.4, ease: [0.2, 0.9, 0.1, 1] }}
              >
                <TravellerTag deal={d} highlight={proposal === "open" && d.id === PROPOSAL.dealId} />
              </motion.li>
            )
          })}
        </ul>
      ))}
    </>
  )
}
