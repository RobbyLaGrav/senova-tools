// SPDX-License-Identifier: MIT
// Copyright (c) 2026 Senova Systems LLC and contributors
//
// Living Ink: mock-up of the next design era, shown as a short history of interface styles, the principles of the
// new one, and a working CRM "Today" screen built with it. Local prototype, not deployed.
import * as React from "react"
import { createRoot } from "react-dom/client"
import "./styles.css"
import { Lit, Numeral, Spark, Who, GhostRow, InkButton, AnimatePresence, motion, cx } from "./ink"

/* ───────────────────────────── 1. Eras ───────────────────────────── */

type Era = { years: string; name: string; traits: string; specimen: React.ReactNode }
const ERAS: Era[] = [
  {
    years: "1995–2006", name: "Tables & tabs", traits: "Grey forms, bevels, dense tab bars. The CRM is a database with a login.",
    specimen: <button style={{ font: "13px Arial, sans-serif", background: "#c0c0c0", border: "2px outset #eee", padding: "3px 12px", color: "#000" }}>Submit</button>,
  },
  {
    years: "2007–2012", name: "Gloss", traits: "Web 2.0 and skeuomorphism: gradients, reflections, stitched leather, everything looks touchable.",
    specimen: <button style={{ font: "600 13px Helvetica, Arial, sans-serif", color: "#fff", padding: "7px 16px", borderRadius: 7, border: "1px solid #174a7c", background: "linear-gradient(#8cc4f0, #2a6fb8 50%, #1f5fa3 51%, #2f7fd0)", boxShadow: "inset 0 1px 0 rgba(255,255,255,.6), 0 2px 3px rgba(0,0,0,.35)", textShadow: "0 -1px 0 rgba(0,0,0,.4)" }}>Buy now</button>,
  },
  {
    years: "2013–2016", name: "Flat", traits: "Ornament stripped out. Bright solid colour, thin type, ghost buttons, hamburger menus.",
    specimen: <button style={{ font: "600 12px Arial, sans-serif", letterSpacing: ".12em", color: "#fff", padding: "9px 18px", background: "#1abc9c", borderRadius: 2 }}>SIGN UP</button>,
  },
  {
    years: "2014–2019", name: "Paper & cards", traits: "Material depth: cards, elevation, ripples, floating action buttons. Dashboards become card grids.",
    specimen: <button style={{ font: "500 13px Roboto, Arial, sans-serif", letterSpacing: ".06em", color: "#fff", padding: "9px 18px", background: "#3f51b5", borderRadius: 3, boxShadow: "0 3px 1px -2px rgba(0,0,0,.2), 0 2px 2px rgba(0,0,0,.14), 0 1px 5px rgba(0,0,0,.12)" }}>SAVE</button>,
  },
  {
    years: "2019–2023", name: "Dark SaaS", traits: "Dark mode, glow, gradient text, keyboard-first ⌘K palettes. Speed becomes a feature you can see.",
    specimen: <span style={{ background: "#0b0b12", padding: 14, borderRadius: 12, display: "inline-block" }}><button style={{ font: "500 13px system-ui, sans-serif", color: "#fff", padding: "8px 16px", borderRadius: 8, background: "linear-gradient(135deg, #7c5cff, #3aa0ff)", boxShadow: "0 0 24px rgba(124,92,255,.55)" }}>Get started →</button></span>,
  },
  {
    years: "2023–2025", name: "Bento, glass & chat", traits: "Bento grids, frosted glass, a chat box on every screen. Component kits make every product look alike.",
    specimen: <span style={{ background: "radial-gradient(circle at 30% 30%, #ffb3c7, transparent 60%), radial-gradient(circle at 70% 70%, #a5c8ff, transparent 60%), #eef", padding: 14, borderRadius: 14, display: "inline-block" }}><button style={{ font: "500 13px system-ui, sans-serif", color: "#1b1b2a", padding: "8px 16px", borderRadius: 999, background: "rgba(255,255,255,.45)", backdropFilter: "blur(10px)", border: "1px solid rgba(255,255,255,.7)" }}>✦ Ask AI</button></span>,
  },
]

function Eras() {
  return (
    <section className="mx-auto max-w-[1280px] px-6">
      <Label n="01">How we got here</Label>
      <div className="mt-6 grid border-t border-l border-hair sm:grid-cols-2 lg:grid-cols-4">
        {ERAS.map((e) => (
          <div key={e.name} className="group flex min-h-[230px] flex-col border-r border-b border-hair p-5">
            <div className="font-mono text-[11px] tracking-wide text-ink-3">{e.years}</div>
            <div className="breathe mt-1 text-lg font-semibold tracking-tight">{e.name}</div>
            <p className="mt-2 text-[13.5px] leading-relaxed text-ink-2">{e.traits}</p>
            <div className="mt-auto pt-5">{e.specimen}</div>
          </div>
        ))}
        <div className="group relative flex min-h-[230px] flex-col overflow-hidden border-r border-b border-hair bg-paper-2 p-5 sm:col-span-2">
          <div className="flex items-center gap-2 font-mono text-[11px] tracking-wide text-signal"><span className="now-dot size-1.5 rounded-full bg-signal" /> 2026 →</div>
          <div className="breathe mt-1 text-lg font-semibold tracking-tight">Living Ink</div>
          <p className="mt-2 max-w-md text-[13.5px] leading-relaxed text-ink-2">
            Agents now do part of the work, and the screen has to show what they did and what they plan to do. The tools caught up too:
            variable fonts, wide-gamut colour, scroll-driven animation, container queries. So the page goes quiet, and the ink comes alive.
          </p>
          <div className="mt-auto flex flex-wrap items-center gap-2 pt-5">
            <InkButton tone="ink">Send proposal</InkButton>
            <InkButton tone="quiet">Later</InkButton>
          </div>
        </div>
      </div>
    </section>
  )
}

/* ───────────────────────────── 2. Principles ───────────────────────────── */

const PRINCIPLES: [string, string, React.ReactNode][] = [
  ["Calm paper, living ink", "Warm, still surfaces with almost no chrome. Only what changed, what's live and what needs you moves.", <span className="inline-flex items-center gap-2 text-sm"><span className="now-dot size-2 rounded-full bg-signal" /> 1 thing needs you</span>],
  ["Sentences before dashboards", "Each screen opens with a written summary, with the live numbers inside the sentence.", <span className="text-sm">Revenue is up <b>12%</b> <Spark data={[3, 4, 4, 6, 5, 7, 9]} /></span>],
  ["Light, not shadow", "Depth comes from a soft light that follows your pointer, not from stacked drop shadows. Move over any card.", <span className="text-sm text-ink-2">Move your cursor ↗</span>],
  ["Type that breathes", "Variable font axes do the work: on hover the ink thickens (grade) without moving a pixel of layout.", <span className="breathe text-sm font-medium">Hover me — no layout shift</span>],
  ["The ghost layer", "When an agent proposes something, it is drawn where it would land, dashed, with its reason. Tab accepts.", <span className="ghost inline-block rounded-lg px-2 py-1 text-xs text-ink-2">Move to Won?</span>],
  ["Always say who", "Every change carries provenance: a person is a filled disc, an agent an outlined diamond.", <span className="flex gap-3 text-sm"><Who name="Maya" /><Who name="Agent" agent /></span>],
  ["Visible structure, one signal", "Hairline grids, mono indices and editorial numerals instead of bento sameness. One electric colour means now.", <span className="numeral text-3xl">34<span className="text-signal">%</span></span>],
]

function Principles() {
  return (
    <section className="mx-auto mt-24 max-w-[1280px] px-6">
      <Label n="02">Seven rules of Living Ink</Label>
      <div className="mt-6 grid gap-3 md:grid-cols-2 xl:grid-cols-3">
        {PRINCIPLES.map(([t, d, demo], i) => (
          <Lit key={t} className={cx("group flex flex-col p-5", i === 0 && "xl:row-span-2")}>
            <div className="font-mono text-[11px] text-ink-3">{String(i + 1).padStart(2, "0")}</div>
            <div className="breathe mt-1 text-[17px] font-semibold tracking-tight">{t}</div>
            <p className="mt-1.5 text-[13.5px] leading-relaxed text-ink-2">{d}</p>
            <div className={cx("pt-4", i === 0 ? "mt-auto" : "mt-3")}>{demo}</div>
            {i === 0 ? (
              <div className="mt-6 hidden rounded-xl border border-hair bg-paper p-4 xl:block">
                <div className="font-mono text-[10px] uppercase tracking-[0.18em] text-ink-3">Tokens</div>
                <div className="mt-3 grid grid-cols-4 gap-2">
                  {[["paper", "bg-paper"], ["paper 2", "bg-paper-2"], ["ink", "bg-ink"], ["signal", "bg-signal"]].map(([n, c]) => (
                    <div key={n}><div className={cx("h-10 rounded-lg ring-1 ring-hair", c)} /><div className="mt-1 font-mono text-[10px] text-ink-3">{n}</div></div>
                  ))}
                </div>
                <div className="mt-4 flex items-baseline justify-between gap-3">
                  <span className="numeral text-4xl">Aa 48</span>
                  <span className="text-right font-mono text-[10px] leading-relaxed text-ink-3">Fraunces · numerals<br />Roboto Flex · interface<br />Geist Mono · structure</span>
                </div>
              </div>
            ) : null}
          </Lit>
        ))}
      </div>
    </section>
  )
}

/* ───────────────────────────── 3. CRM "Today" ───────────────────────────── */

type Deal = { id: string; name: string; amount: number; owner: string; age: string; agent?: boolean }
const STAGES = ["Talking", "Proposal", "Negotiating", "Won"] as const
type Stage = (typeof STAGES)[number]
const START: Record<Stage, Deal[]> = {
  Talking: [
    { id: "d1", name: "Cedar & Stone", amount: 18400, owner: "Dana Ortiz", age: "2d" },
    { id: "d2", name: "Lumen Clinics", amount: 9200, owner: "Agent", age: "5h", agent: true },
  ],
  Proposal: [
    { id: "d3", name: "Brightline Property", amount: 52800, owner: "Maya Chen", age: "1d" },
    { id: "d4", name: "Harbor Labs", amount: 24000, owner: "Dana Ortiz", age: "4d" },
  ],
  Negotiating: [
    { id: "d5", name: "Oakridge Apartments", amount: 31500, owner: "Jonah Okafor", age: "6d" },
    { id: "d6", name: "Fieldwork Studio", amount: 12750, owner: "Dana Ortiz", age: "3d" },
  ],
  Won: [{ id: "d7", name: "Halcyon Coworking", amount: 52800, owner: "Maya Chen", age: "8h" }],
}
const money = (n: number) => new Intl.NumberFormat("en-US", { style: "currency", currency: "USD", maximumFractionDigits: 0 }).format(n)

type Note = { id: number; time: string; who: string; agent?: boolean; text: React.ReactNode; needs?: boolean }
const NOTES: Note[] = [
  { id: 1, time: "09:04", who: "Agent", agent: true, text: <>Drafted renewal terms for <b>Brightline</b>. Waiting for your review.</>, needs: true },
  { id: 2, time: "08:40", who: "Maya Chen", text: <>Closed <b>Halcyon Coworking</b> at {money(52800)}.</> },
  { id: 3, time: "08:12", who: "Agent", agent: true, text: <>Found a signed PDF from <b>Oakridge</b> in the shared inbox.</> },
  { id: 4, time: "Yesterday", who: "Jonah Okafor", text: <>Sent revised pricing to <b>Oakridge</b>.</> },
]

function TodayApp() {
  const [stages, setStages] = React.useState(START)
  const [ghost, setGhost] = React.useState<"open" | "accepted" | "dismissed">("open")
  const [notes, setNotes] = React.useState(NOTES)
  const [intent, setIntent] = React.useState("")
  const suggestion = "send Oakridge the welcome pack and book a kickoff call"
  const won = stages.Won.reduce((s, d) => s + d.amount, 0)

  const accept = () => {
    setStages((s) => {
      const deal = s.Negotiating.find((d) => d.id === "d5")!
      return { ...s, Negotiating: s.Negotiating.filter((d) => d.id !== "d5"), Won: [deal, ...s.Won] }
    })
    setGhost("accepted")
    setNotes((n) => [{ id: Date.now(), time: "Now", who: "Agent", agent: true, text: <>Moved <b>Oakridge Apartments</b> to Won. You accepted.</> }, ...n])
  }
  const runIntent = () => {
    const text = intent.trim() || suggestion
    setNotes((n) => [{ id: Date.now(), time: "Now", who: "Agent", agent: true, text: <>Working on it: “{text}”.</>, needs: false }, ...n])
    setIntent("")
  }

  return (
    <Lit className="overflow-hidden">
      <div className="grid min-h-[760px] lg:grid-cols-[210px_minmax(0,1fr)_290px]">
        {/* Rail */}
        <nav className="hidden flex-col border-r border-hair p-5 lg:flex">
          <div className="flex items-center gap-2 font-semibold tracking-tight"><span className="grid size-6 place-items-center rounded-full bg-ink text-[11px] text-paper">N</span>Northwind</div>
          <ul className="mt-8 space-y-0.5 text-[14px]">
            {[["01", "Today", true], ["02", "Flow"], ["03", "People"], ["04", "Money"], ["05", "Agents"]].map(([n, t, on]) => (
              <li key={t as string}>
                <a href="#" onClick={(e) => e.preventDefault()} className={cx("breathe flex items-baseline gap-3 rounded-lg px-2 py-1.5", on ? "bg-paper-3 font-medium" : "text-ink-2 hover:text-ink")}>
                  <span className="font-mono text-[10px] text-ink-3">{n}</span>{t}
                  {t === "Agents" ? <span className="ml-auto flex items-center gap-1.5 font-mono text-[10px] text-ink-3"><span className="now-dot size-1.5 rounded-full bg-signal" />2</span> : null}
                </a>
              </li>
            ))}
          </ul>
          <div className="mt-auto text-sm"><Who name="Dana Ortiz" /></div>
        </nav>

        {/* Main */}
        <main className="min-w-0 p-6 sm:p-8">
          <div className="font-mono text-[11px] tracking-[0.14em] text-ink-3">SAT 29 NOV · 09:12</div>
          <h2 className="mt-3 text-[28px] font-semibold leading-tight tracking-tight sm:text-[34px]">Good morning, Dana.</h2>
          <p className="mt-3 max-w-[40rem] text-[19px] leading-[1.65] text-ink-2 sm:text-[21px]">
            Won this month is <Numeral value={money(won)} className="text-[1.25em] text-ink" /> <Spark data={[8, 9, 12, 11, 14, 17, 21]} />{" "}
            up 12% on last month. <span className="text-ink">Three deals need you</span> today, and <Who name="Maya Chen" className="text-ink" /> closed Halcyon overnight.
          </p>

          <div className="mt-8 grid grid-cols-3 border-y border-hair">
            {[["Pipeline", "$312k", [5, 6, 6, 8, 7, 9, 10], "ink"], ["Win rate", "34%", [30, 31, 29, 33, 32, 34, 34], "calm"], ["Cycle", "21d", [30, 28, 27, 25, 24, 22, 21], "calm"]].map(([l, v, d, t], i) => (
              <div key={l as string} className={cx("group px-4 py-4", i > 0 && "border-l border-hair")}>
                <div className="font-mono text-[10px] uppercase tracking-[0.16em] text-ink-3">{l as string}</div>
                <div className="mt-1 flex items-end justify-between gap-2"><Numeral value={v as string} className="text-[34px] leading-none" /><Spark data={d as number[]} tone={t as "ink"} className="mb-1 hidden sm:inline-block" /></div>
              </div>
            ))}
          </div>

          <div className="mt-8 flex items-baseline justify-between">
            <div className="font-mono text-[10px] uppercase tracking-[0.16em] text-ink-3">Flow</div>
            <div className="text-xs text-ink-3">Drag, or let the agent propose</div>
          </div>
          <div className="mt-3 grid gap-4 md:grid-cols-4 md:gap-0">
            {STAGES.map((stage, si) => (
              <div key={stage} className={cx("min-w-0 md:px-3", si > 0 && "md:border-l md:border-hair", si === 0 && "md:pl-0", si === 3 && "md:pr-0")}>
                <div className="flex items-baseline justify-between text-[13px]">
                  <span className={cx("font-medium", stage === "Won" && "text-calm")}>{stage}</span>
                  <span className="numeral text-[15px] text-ink-3">{money(stages[stage].reduce((s, d) => s + d.amount, 0))}</span>
                </div>
                <div className="mt-3 space-y-2">
                  <AnimatePresence initial={false}>
                    {stage === "Won" && ghost === "open" ? (
                      <GhostRow key="ghost" reason="A signed PDF from Oakridge arrived at 08:12." onAccept={accept} onDismiss={() => setGhost("dismissed")}>
                        <div className="text-[13px] font-medium">Oakridge Apartments</div>
                        <div className="numeral text-lg">{money(31500)}</div>
                      </GhostRow>
                    ) : null}
                    {stages[stage].map((d) => (
                      <motion.div key={d.id} layoutId={d.id} layout initial={{ opacity: 0 }} animate={{ opacity: 1 }} transition={{ type: "spring", stiffness: 380, damping: 32 }}>
                        <Lit className={cx("group p-3", d.id === "d5" && stage === "Negotiating" && ghost === "open" && "opacity-55")}>
                          <div className="breathe truncate text-[13px] font-medium">{d.name}</div>
                          <div className="mt-0.5 flex items-baseline justify-between gap-2">
                            <span className="numeral text-lg">{money(d.amount)}</span>
                            <span className="font-mono text-[10px] text-ink-3">{d.age}</span>
                          </div>
                          <div className="mt-2 text-[11px] text-ink-2"><Who name={d.owner} agent={d.agent} /></div>
                        </Lit>
                      </motion.div>
                    ))}
                  </AnimatePresence>
                </div>
              </div>
            ))}
          </div>

          {/* Intent bar: say what you want; the ghost completes it */}
          <form onSubmit={(e) => { e.preventDefault(); runIntent() }} className="mt-10">
            <label className="relative flex h-12 items-center gap-3 rounded-full border border-hair bg-paper px-5 focus-within:border-ink-3">
              <span className="font-mono text-[11px] text-ink-3">→</span>
              <span className="relative min-w-0 flex-1">
                <input value={intent} onChange={(e) => setIntent(e.target.value)} aria-label="Tell Northwind what to do"
                  onKeyDown={(e) => { if (e.key === "Tab" && !intent) { e.preventDefault(); setIntent(suggestion) } }}
                  className="w-full bg-transparent text-[15px] outline-none" />
                {!intent ? <span aria-hidden className="pointer-events-none absolute inset-0 flex items-center truncate text-[15px] text-ink-3/70">{suggestion}<kbd className="ml-2 rounded border border-hair px-1 font-mono text-[10px]">Tab</kbd></span> : null}
              </span>
              <InkButton type="submit" tone="signal" className="h-8 px-3">Do it</InkButton>
            </label>
          </form>
        </main>

        {/* Margin */}
        <aside className="border-t border-hair bg-paper-2/60 p-6 lg:border-t-0 lg:border-l">
          <div className="font-mono text-[10px] uppercase tracking-[0.16em] text-ink-3">Margin</div>
          <ol className="mt-4 space-y-5">
            <AnimatePresence initial={false}>
              {notes.map((n) => (
                <motion.li key={n.id} layout initial={{ opacity: 0, x: 8 }} animate={{ opacity: 1, x: 0 }} className="relative pl-4 text-[13.5px] leading-relaxed">
                  <span className={cx("absolute left-0 top-2 size-1.5 rounded-full", n.needs ? "now-dot bg-signal" : "bg-ink-3/50")} />
                  <div className="flex items-center justify-between gap-2 text-[11px] text-ink-3"><Who name={n.who} agent={n.agent} className="text-ink-2" /><span className="font-mono">{n.time}</span></div>
                  <p className="mt-1 text-ink-2">{n.text}</p>
                  {n.needs ? <div className="mt-2 flex gap-2"><InkButton tone="ink" className="h-7 px-3 text-xs">Review terms</InkButton><InkButton tone="quiet" className="h-7 px-3 text-xs">Later</InkButton></div> : null}
                </motion.li>
              ))}
            </AnimatePresence>
          </ol>
        </aside>
      </div>
    </Lit>
  )
}

/* ───────────────────────────── Page ───────────────────────────── */

function Label({ n, children }: { n: string; children: React.ReactNode }) {
  return <h2 className="flex items-baseline gap-3 text-[13px] font-medium tracking-tight"><span className="font-mono text-[11px] text-signal">{n}</span>{children}<span className="h-px flex-1 translate-y-[-3px] bg-hair" /></h2>
}

function App() {
  return (
    <div className="pb-24">
      <header className="mx-auto flex max-w-[1280px] flex-wrap items-center justify-between gap-x-6 gap-y-1 px-6 py-5 font-mono text-[11px] tracking-[0.14em] text-ink-3">
        <span>SENOVA LAB · 001</span><span className="flex items-center gap-2"><span className="now-dot size-1.5 rounded-full bg-signal" />PROTOTYPE · NOT DEPLOYED</span>
      </header>

      <section className="grid-hair relative border-y border-hair">
        <div className="mx-auto max-w-[1280px] px-6 pb-20 pt-16 sm:pt-24">
          <div className="font-mono text-[11px] tracking-[0.18em] text-signal">THE NEXT INTERFACE ERA</div>
          <h1 className="mt-4 max-w-4xl text-[clamp(2.8rem,7vw,6rem)] font-semibold leading-[0.95] tracking-[-0.04em]">
            Calm paper.<br /><span className="numeral font-normal italic">Living ink.</span>
          </h1>
          <p className="mt-6 max-w-2xl text-lg leading-relaxed text-ink-2 sm:text-xl">
            Interfaces have moved from gloss to flat, from cards to dark glow to glass and chat. Next, the page goes quiet: only what
            changed, what's live and what needs you moves. And because agents now do part of the work, the page shows who did what and what they plan to do.
          </p>
          <div className="mt-8 flex flex-wrap gap-3">
            <InkButton tone="ink" onClick={() => document.getElementById("today")?.scrollIntoView({ behavior: "smooth" })}>See it in a CRM ↓</InkButton>
            <InkButton tone="quiet" onClick={() => document.getElementById("rules")?.scrollIntoView({ behavior: "smooth" })}>Read the rules</InkButton>
          </div>
        </div>
      </section>

      <div className="mt-20"><Eras /></div>
      <div id="rules"><Principles /></div>

      <section id="today" className="mx-auto mt-24 max-w-[1280px] scroll-mt-6 px-6">
        <Label n="03">In a CRM: “Today”</Label>
        <p className="mt-3 max-w-2xl text-[15px] text-ink-2">Try it: press <b>Accept</b> on the dashed Oakridge card (or focus it and press Tab). Hover any card to see the light, and press Tab in the bar at the bottom.</p>
        <div className="mt-6"><TodayApp /></div>
      </section>
    </div>
  )
}

createRoot(document.getElementById("root")!).render(<App />)
