// SPDX-License-Identifier: MIT
// Copyright (c) 2026 Senova Systems LLC and contributors
//
// Daylight CRM: the working "Today" screen. A real product first: dense, quiet, fast to scan, keyboard-first.
// What's new is how the assistant shows up: one concrete proposal, with its evidence and the exact changes it will
// make, accepted in one key, with undo. Accounts carry real photographs of real places.
import * as React from "react"
import { motion, AnimatePresence, LayoutGroup } from "motion/react"
import {
  Search, Plus, Inbox, Home, CalendarDays, Users, Building2, CheckCircle2, FileText, Mail, Phone, X, ChevronDown,
  LayoutGrid, LayoutList, ListTodo, BarChart3, Paperclip, Undo2, MapPin, CornerDownLeft, ArrowRight, Settings, Kanban, MessageSquare,
} from "../../../src/components/icons"
import { DEALS, STAGES, money, initials, moveDeal, type Deal, type Stage } from "../data"
import "./daylight.css"

/* ─────────────── Accounts: the people and places behind each deal ─────────────── */

type Account = { photo: string; kind: string; city: string; contact: string; role: string; next: string; due: string; dueTone?: "today" | "late"; source: string; close: string }
export const ACCOUNTS: Record<string, Account> = {
  d1: { photo: "cedar", kind: "Landscape & masonry", city: "Austin, TX", contact: "Priya Raman", role: "Owner", next: "Site walkthrough", due: "Tue 10:00", source: "Referral", close: "Dec 12" },
  d2: { photo: "lumen", kind: "3 clinics", city: "Round Rock, TX", contact: "Dr. Alan Pierce", role: "Practice manager", next: "Intro call", due: "Mon", source: "Pricing page · found by assistant", close: "Jan 9" },
  d3: { photo: "brightline", kind: "Property manager · 14 buildings", city: "Austin, TX", contact: "Sofia Marin", role: "Operations director", next: "Review renewal terms", due: "Today", dueTone: "today", source: "Renewal", close: "Dec 5" },
  d4: { photo: "harbor", kind: "Biotech lab", city: "Cedar Park, TX", contact: "Ken Ito", role: "Facilities lead", next: "Legal review", due: "Thu", source: "Outbound", close: "Dec 19" },
  d5: { photo: "oakridge", kind: "Apartments · 220 units", city: "Austin, TX", contact: "Jamie Lee", role: "Property manager", next: "Countersign & kickoff", due: "Today", dueTone: "today", source: "Referral", close: "Nov 28" },
  d6: { photo: "fieldwork", kind: "Design studio", city: "Austin, TX", contact: "Noor Haddad", role: "Founder", next: "Send net-45 terms", due: "Yesterday", dueTone: "late", source: "Website", close: "Dec 8" },
  d7: { photo: "halcyon", kind: "Coworking · 3 floors", city: "Austin, TX", contact: "Marcus Bell", role: "General manager", next: "Kickoff call", due: "Mon", source: "Event", close: "Nov 29" },
}

type Event = { id: string; at: string; who: string; assistant?: boolean; icon: "mail" | "phone" | "note" | "file" | "check"; text: string }
const TIMELINE: Record<string, Event[]> = {
  d5: [
    { id: "e1", at: "08:12", who: "Assistant", assistant: true, icon: "file", text: "Found Oakridge_Service_Agreement_signed.pdf in Jamie's reply." },
    { id: "e2", at: "Yesterday", who: "Jonah Okafor", icon: "mail", text: "Sent revised pricing: 220 units, weekly common areas." },
    { id: "e3", at: "Nov 24", who: "Jonah Okafor", icon: "phone", text: "Call with Jamie, 18 min. Wants a start on Dec 2." },
    { id: "e4", at: "Nov 21", who: "Dana Ortiz", icon: "note", text: "Walked the property. Lobby and gym need a deep clean first." },
  ],
}
const defaultTimeline = (d: Deal): Event[] => [
  { id: "x1", at: d.age + " ago", who: d.owner, assistant: d.agent, icon: "note", text: d.note ?? "Deal created." },
  { id: "x2", at: "Earlier", who: d.owner, assistant: d.agent, icon: "mail", text: `First email to ${ACCOUNTS[d.id]?.contact ?? "the account"}.` },
]

/* ─────────────── Small parts ─────────────── */

function Photo({ name, className, alt = "" }: { name: string; className?: string; alt?: string }) {
  const [ok, setOk] = React.useState(true)
  return ok
    ? <img src={`/photos/${name}.jpg`} alt={alt} onError={() => setOk(false)} className={`photo ${className ?? ""}`} draggable={false} />
    : <span aria-hidden className={`photo block ${className ?? ""}`} />
}

function Avatar({ name, assistant, size = 22 }: { name: string; assistant?: boolean; size?: number }) {
  if (assistant) return (
    <span aria-label="Assistant" title="Assistant" style={{ width: size, height: size }} className="grid shrink-0 place-items-center rounded-full bg-[var(--assist)] text-white">
      <svg viewBox="0 0 16 16" width={size * 0.55} height={size * 0.55} aria-hidden><path d="M8 1.5 9.6 6.4 14.5 8 9.6 9.6 8 14.5 6.4 9.6 1.5 8 6.4 6.4Z" fill="currentColor" /></svg>
    </span>
  )
  return <span title={name} style={{ width: size, height: size, fontSize: size * 0.4 }} className="grid shrink-0 place-items-center rounded-full bg-[#e9e4da] font-semibold text-[var(--ink-2)]">{initials(name)}</span>
}

function Due({ a }: { a: Account }) {
  const tone = a.dueTone === "late" ? "text-[var(--signal)]" : a.dueTone === "today" ? "text-[var(--ink)]" : "text-[var(--ink-3)]"
  return <span className={`num inline-flex items-center gap-1 text-[12px] ${tone}`}>{a.dueTone ? <span className={`size-1.5 rounded-full ${a.dueTone === "late" ? "bg-[var(--signal)]" : "bg-[var(--ink)]"}`} /> : null}{a.due}</span>
}

function Spark({ data, color = "var(--ink-3)" }: { data: number[]; color?: string }) {
  const w = 64, h = 20, min = Math.min(...data), max = Math.max(...data)
  const d = data.map((v, i) => `${i ? "L" : "M"}${((i / (data.length - 1)) * w).toFixed(1)} ${(h - 2 - ((v - min) / (max - min || 1)) * (h - 4)).toFixed(1)}`).join(" ")
  return <svg viewBox={`0 0 ${w} ${h}`} width={w} height={h} aria-hidden><path d={d} fill="none" stroke={color} strokeWidth={1.5} strokeLinecap="round" strokeLinejoin="round" /></svg>
}

const EVENT_ICON = { mail: Mail, phone: Phone, note: MessageSquare, file: FileText, check: CheckCircle2 }

/* ─────────────── The app ─────────────── */

export function DaylightApp({ embedded = false }: { embedded?: boolean }) {
  const [deals, setDeals] = React.useState(DEALS)
  const [proposal, setProposal] = React.useState<"open" | "accepted" | "dismissed">("open")
  const [selected, setSelected] = React.useState("d5")
  const [view, setView] = React.useState<"board" | "table">("board")
  const [toast, setToast] = React.useState<string | null>(null)
  const [palette, setPalette] = React.useState(false)
  const [events, setEvents] = React.useState(TIMELINE)
  const snapshot = React.useRef(DEALS)

  const all = STAGES.flatMap((s) => deals[s].map((d) => ({ ...d, stage: s })))
  const open = all.filter((d) => d.stage !== "Won")
  const openTotal = open.reduce((s, d) => s + d.amount, 0)
  const wonTotal = deals.Won.reduce((s, d) => s + d.amount, 0)
  const sel = all.find((d) => d.id === selected) ?? all[0]!

  const accept = () => {
    snapshot.current = deals
    setDeals((s) => moveDeal(s, "d5", "Won"))
    setProposal("accepted")
    setSelected("d5")
    setEvents((e) => ({ ...e, d5: [{ id: "a1", at: "Now", who: "Dana Ortiz", icon: "check", text: "Moved to Won. Welcome pack queued for Jamie Lee." }, ...(e.d5 ?? [])] }))
    setToast("Oakridge Apartments moved to Won")
  }
  const undo = () => {
    setDeals(snapshot.current); setProposal("open"); setToast(null)
    setEvents((e) => ({ ...e, d5: (e.d5 ?? []).filter((x) => x.id !== "a1") }))
  }
  React.useEffect(() => { if (!toast) return; const t = setTimeout(() => setToast(null), 6000); return () => clearTimeout(t) }, [toast])
  React.useEffect(() => {
    const on = (e: KeyboardEvent) => {
      if ((e.metaKey || e.ctrlKey) && e.key.toLowerCase() === "k") { e.preventDefault(); setPalette((p) => !p) }
      if (e.key === "Escape") setPalette(false)
    }
    addEventListener("keydown", on); return () => removeEventListener("keydown", on)
  }, [])

  return (
    <div className={`dl relative flex overflow-hidden ${embedded ? "h-[860px] rounded-[18px]" : "h-screen"}`}>
      {/* Sidebar */}
      <aside className="hidden w-[232px] shrink-0 flex-col border-r hairline px-3 py-3 md:flex">
        <button className="btn btn-quiet focusable -mx-1 h-10 justify-start px-2">
          <span className="grid size-7 place-items-center rounded-[8px] bg-[var(--ink)] text-[13px] font-semibold text-white">N</span>
          <span className="text-[14px] font-semibold text-[var(--ink)]">Northwind</span>
          <ChevronDown className="ml-auto size-3.5 text-[var(--ink-3)]" />
        </button>
        <button onClick={() => setPalette(true)} className="focusable mt-3 flex h-9 items-center gap-2 rounded-[9px] border hairline bg-[var(--surface)] px-2.5 text-[13px] text-[var(--ink-3)] hover:border-[var(--line-2)]">
          <Search className="size-3.5" /> Search or ask <span className="ml-auto"><kbd>⌘K</kbd></span>
        </button>
        <nav className="mt-4 space-y-0.5 text-[13.5px]" aria-label="Main">
          {([[Home, "Today", true], [Inbox, "Inbox", false, 3], [Kanban, "Deals"], [Building2, "Companies"], [Users, "People"], [ListTodo, "Tasks", false, 5], [CalendarDays, "Calendar"], [BarChart3, "Reports"]] as const).map(([I, t, on, n]) => (
            <a key={t} href="#" onClick={(e) => e.preventDefault()} aria-current={on ? "page" : undefined} className="nav-item focusable">
              <I className="size-4" strokeWidth={1.75} />{t}{n ? <span className="num ml-auto text-[12px] text-[var(--ink-3)]">{n}</span> : null}
            </a>
          ))}
        </nav>
        <div className="mt-6 px-2.5 text-[11.5px] font-medium text-[var(--ink-3)]">Saved views</div>
        <div className="mt-1 space-y-0.5 text-[13.5px]">
          {["Renewals this quarter", "Property managers", "Quotes waiting"].map((t) => (
            <a key={t} href="#" onClick={(e) => e.preventDefault()} className="nav-item focusable"><span className="size-1.5 rounded-full bg-[var(--line-2)]" />{t}</a>
          ))}
        </div>
        <div className="mt-auto flex items-center gap-2.5 rounded-[10px] px-2 py-2">
          <Avatar name="Dana Ortiz" size={28} />
          <div className="min-w-0 leading-tight"><div className="truncate text-[13px] font-semibold">Dana Ortiz</div><div className="truncate text-[12px] text-[var(--ink-3)]">Head of sales</div></div>
          <Settings className="ml-auto size-4 text-[var(--ink-3)]" />
        </div>
      </aside>

      {/* Main */}
      <main className="flex min-w-0 flex-1 flex-col">
        <header className="flex h-14 shrink-0 items-center gap-3 border-b hairline px-6">
          <h1 className="text-[14px] font-semibold">Today</h1>
          <span className="num text-[13px] text-[var(--ink-3)]">Saturday, 29 November</span>
          <div className="ml-auto flex items-center gap-2">
            <button className="btn btn-quiet focusable hidden sm:inline-flex"><Filter /> All owners</button>
            <button className="btn btn-primary focusable"><Plus className="size-4" /> New deal</button>
          </div>
        </header>

        <div className="min-h-0 flex-1 overflow-y-auto">
          <div className="mx-auto max-w-[1040px] px-6 pb-16 pt-8">
            <h2 className="serif text-[34px] leading-[1.1]">Good morning, Dana.</h2>
            <p className="mt-2 max-w-[640px] text-[15.5px] leading-relaxed text-[var(--ink-2)]">
              <span className="num font-semibold text-[var(--ink)]">{money(openTotal)}</span> is open across {open.length} deals and{" "}
              <span className="num font-semibold text-[var(--ink)]">{money(wonTotal)}</span> is won this month.{" "}
              {proposal === "open" ? <>Oakridge looks signed, and two follow-ups are due today.</> : <>Two follow-ups are due today.</>}
            </p>

            {/* The assistant's proposal: one concrete change, its evidence, and exactly what will happen. */}
            <AnimatePresence initial={false}>
              {proposal === "open" ? (
                <motion.section key="proposal" aria-label="Suggested change" initial={{ opacity: 0, y: -6 }} animate={{ opacity: 1, y: 0 }} exit={{ opacity: 0, height: 0, marginTop: 0 }} transition={{ duration: 0.22 }}
                  tabIndex={0} onKeyDown={(e) => { if (e.key === "Enter") accept(); if (e.key === "Escape") setProposal("dismissed") }}
                  className="panel lift focusable mt-6 overflow-hidden">
                  <div className="flex gap-4 p-4 sm:p-5">
                    <Photo name="oakridge" className="hidden size-[72px] shrink-0 rounded-[10px] sm:block" />
                    <div className="min-w-0 flex-1">
                      <div className="flex items-center gap-2 text-[12px] text-[var(--ink-3)]">
                        <Avatar name="Assistant" assistant size={16} /> <span className="font-medium text-[var(--assist)]">Assistant</span> · noticed at 08:12
                        <button aria-label="Dismiss" onClick={() => setProposal("dismissed")} className="btn btn-quiet focusable -my-1 ml-auto h-7 px-1.5"><X className="size-4" /></button>
                      </div>
                      <div className="mt-1 text-[16px] font-semibold tracking-[-0.01em]">Oakridge Apartments signed the agreement</div>
                      <p className="mt-1 text-[14px] leading-relaxed text-[var(--ink-2)]">Jamie Lee replied with the countersigned service agreement. Move the deal to Won and send the welcome pack?</p>
                      <div className="mt-3 flex flex-wrap items-center gap-2">
                        <span className="inline-flex h-7 items-center gap-1.5 rounded-[7px] border hairline bg-[var(--canvas)] px-2 text-[12.5px]"><Paperclip className="size-3.5 text-[var(--ink-3)]" /> Oakridge_Service_Agreement_signed.pdf <span className="text-[var(--ink-3)]">· 4 pages</span></span>
                      </div>
                    </div>
                  </div>
                  <div className="flex flex-col gap-3 border-t hairline bg-[var(--canvas)]/60 px-4 py-3 sm:flex-row sm:items-center sm:px-5">
                    <dl className="flex flex-wrap gap-x-5 gap-y-1 text-[12.5px]">
                      <div className="flex gap-1.5"><dt className="text-[var(--ink-3)]">Stage</dt><dd><s className="text-[var(--ink-3)]">Negotiating</s> → <b className="font-semibold text-[var(--won)]">Won</b></dd></div>
                      <div className="flex gap-1.5"><dt className="text-[var(--ink-3)]">Close date</dt><dd className="font-medium">Today</dd></div>
                      <div className="flex gap-1.5"><dt className="text-[var(--ink-3)]">Email</dt><dd className="font-medium">Welcome pack to Jamie</dd></div>
                    </dl>
                    <div className="flex gap-2 sm:ml-auto">
                      <button onClick={() => setProposal("dismissed")} className="btn btn-quiet focusable">Not now</button>
                      <button onClick={accept} className="btn btn-primary focusable">Move to Won <CornerDownLeft className="size-3.5 opacity-60" /></button>
                    </div>
                  </div>
                </motion.section>
              ) : null}
            </AnimatePresence>

            {/* Numbers */}
            <section aria-label="This month" className="panel mt-6 grid grid-cols-2 lg:grid-cols-4">
              {[
                ["Open pipeline", money(openTotal), `${open.length} deals`, [5, 6, 6, 8, 7, 9, 10]],
                ["Won this month", money(wonTotal), `${deals.Won.length} ${deals.Won.length === 1 ? "deal" : "deals"}`, [1, 2, 2, 3, 3, 4, 5]],
                ["Win rate", "34%", "+4 pts vs Oct", [30, 31, 29, 33, 32, 34, 34]],
                ["Avg. sales cycle", "21 days", "9 days faster", [30, 28, 27, 25, 24, 22, 21]],
              ].map(([l, v, sub, d], i) => (
                <div key={l as string} className={`flex items-end justify-between gap-3 px-5 py-4 ${i % 2 ? "border-l hairline" : ""} ${i === 2 ? "lg:border-l" : ""} ${i > 1 ? "border-t hairline lg:border-t-0" : ""}`}>
                  <div>
                    <div className="whitespace-nowrap text-[12.5px] text-[var(--ink-3)]">{l as string}</div>
                    <div className="num mt-1 text-[22px] font-semibold tracking-[-0.02em]">{v as string}</div>
                    <div className="num text-[12px] text-[var(--ink-3)]">{sub as string}</div>
                  </div>
                  <div className="hidden 2xl:block"><Spark data={d as number[]} /></div>
                </div>
              ))}
            </section>

            {/* Pipeline */}
            <div className="mt-9 flex items-center gap-3">
              <h3 className="text-[15px] font-semibold">Pipeline</h3>
              <div role="tablist" aria-label="View" className="ml-auto inline-flex rounded-[9px] border hairline bg-[var(--surface)] p-0.5">
                {([["board", LayoutGrid, "Board"], ["table", LayoutList, "Table"]] as const).map(([k, I, t]) => (
                  <button key={k} role="tab" aria-selected={view === k} onClick={() => setView(k)} className={`focusable inline-flex h-7 items-center gap-1.5 rounded-[7px] px-2.5 text-[12.5px] font-medium ${view === k ? "bg-[var(--sunken)] text-[var(--ink)]" : "text-[var(--ink-3)] hover:text-[var(--ink)]"}`}><I className="size-3.5" />{t}</button>
                ))}
              </div>
            </div>

            <LayoutGroup>
              {view === "board" ? (
                <div className="mt-3 grid gap-3 sm:grid-cols-2 xl:grid-cols-4">
                  {STAGES.map((stage) => {
                    const list = deals[stage]
                    const total = list.reduce((s, d) => s + d.amount, 0)
                    return (
                      <section key={stage} aria-label={stage} className="min-w-0 rounded-[14px] bg-[var(--sunken)]/70 p-2">
                        <div className="flex items-baseline gap-2 px-2 pb-2 pt-1">
                          <span className={`text-[13px] font-semibold ${stage === "Won" ? "text-[var(--won)]" : ""}`}>{stage}</span>
                          <span className="num text-[12px] text-[var(--ink-3)]">{list.length}</span>
                          <span className="num ml-auto text-[12.5px] font-medium text-[var(--ink-2)]">{money(total)}</span>
                        </div>
                        <div className="space-y-2">
                          {list.map((d) => {
                            const a = ACCOUNTS[d.id]!
                            const flagged = proposal === "open" && d.id === "d5"
                            return (
                              <motion.button layout layoutId={d.id} key={d.id} transition={{ type: "spring", stiffness: 420, damping: 38 }}
                                aria-pressed={selected === d.id} onClick={() => setSelected(d.id)} className="deal focusable block overflow-hidden">
                                <Photo name={a.photo} className="block h-[76px] w-full" />
                                <div className="p-3 pt-2.5">
                                  <div className="text-[13.5px] font-semibold leading-snug">{d.name}</div>
                                  <div className="truncate text-[12px] text-[var(--ink-3)]">{a.kind}</div>
                                  <div className="num mt-2 text-[17px] font-semibold tracking-[-0.015em]">{money(d.amount)}</div>
                                  <div className="mt-2 flex items-center gap-2 border-t hairline pt-2">
                                    <Avatar name={d.owner} assistant={d.agent} size={18} />
                                    <span className="min-w-0 flex-1 truncate text-[12px] text-[var(--ink-2)]">{flagged ? <span className="font-medium text-[var(--assist)]">Signed, ready to close</span> : a.next}</span>
                                  </div>
                                  {flagged ? null : <div className="mt-1 pl-[26px]"><Due a={a} /></div>}
                                </div>
                              </motion.button>
                            )
                          })}
                        </div>
                      </section>
                    )
                  })}
                </div>
              ) : (
                <div className="panel mt-3 overflow-x-auto">
                  <table className="w-full min-w-[720px] text-left text-[13px]">
                    <thead className="text-[12px] text-[var(--ink-3)]"><tr className="border-b hairline">{["Company", "Stage", "Value", "Owner", "Next step", "Due"].map((h) => <th key={h} className="px-4 py-2.5 font-medium">{h}</th>)}</tr></thead>
                    <tbody>
                      {all.map((d) => { const a = ACCOUNTS[d.id]!; return (
                        <tr key={d.id} onClick={() => setSelected(d.id)} className={`cursor-default border-b hairline last:border-0 hover:bg-[var(--hover)] ${selected === d.id ? "bg-[var(--hover)]" : ""}`}>
                          <td className="px-4 py-2.5"><div className="flex items-center gap-2.5"><Photo name={a.photo} className="size-7 rounded-[6px]" /><span className="font-semibold">{d.name}</span></div></td>
                          <td className={`px-4 py-2.5 ${d.stage === "Won" ? "text-[var(--won)]" : ""}`}>{d.stage}</td>
                          <td className="num px-4 py-2.5 font-medium">{money(d.amount)}</td>
                          <td className="px-4 py-2.5"><div className="flex items-center gap-2"><Avatar name={d.owner} assistant={d.agent} size={18} />{d.owner}</div></td>
                          <td className="px-4 py-2.5 text-[var(--ink-2)]">{a.next}</td>
                          <td className="px-4 py-2.5"><Due a={a} /></td>
                        </tr>) })}
                    </tbody>
                  </table>
                </div>
              )}
            </LayoutGroup>
          </div>
        </div>
      </main>

      {/* Record panel */}
      <aside aria-label="Selected deal" className="hidden w-[372px] shrink-0 flex-col overflow-y-auto border-l hairline bg-[var(--surface)] xl:flex">
        <AnimatePresence mode="wait" initial={false}>
          <motion.div key={sel.id} initial={{ opacity: 0 }} animate={{ opacity: 1 }} exit={{ opacity: 0 }} transition={{ duration: 0.15 }}>
            <Record deal={sel} stage={sel.stage} events={events[sel.id] ?? defaultTimeline(sel)} />
          </motion.div>
        </AnimatePresence>
      </aside>

      {/* Toast with undo */}
      <AnimatePresence>
        {toast ? (
          <motion.div role="status" initial={{ opacity: 0, y: 12 }} animate={{ opacity: 1, y: 0 }} exit={{ opacity: 0, y: 12 }}
            className="absolute bottom-5 left-1/2 z-30 flex -translate-x-1/2 items-center gap-3 rounded-[11px] bg-[var(--ink)] py-2 pl-3.5 pr-2 text-[13px] text-white shadow-xl">
            <CheckCircle2 className="size-4 text-[#8fd3b0]" /> {toast}
            <button onClick={undo} className="btn focusable h-7 bg-white/10 px-2.5 text-white hover:bg-white/20"><Undo2 className="size-3.5" /> Undo</button>
          </motion.div>
        ) : null}
      </AnimatePresence>

      {palette ? <Palette deals={all} onClose={() => setPalette(false)} onPick={(id) => { setSelected(id); setPalette(false) }} onAccept={proposal === "open" ? () => { accept(); setPalette(false) } : undefined} /> : null}
    </div>
  )
}

function Filter() { return <svg viewBox="0 0 16 16" width={14} height={14} aria-hidden fill="none" stroke="currentColor" strokeWidth={1.5} strokeLinecap="round"><path d="M2.5 4h11M4.5 8h7M6.5 12h3" /></svg> }

function Record({ deal, stage, events }: { deal: Deal; stage: Stage; events: Event[] }) {
  const a = ACCOUNTS[deal.id]!
  return (
    <div>
      <div className="relative h-[188px]">
        <Photo name={a.photo} alt={`${deal.name}`} className="absolute inset-0 size-full" />
        <div className="absolute inset-0 bg-gradient-to-t from-black/55 via-black/10 to-transparent" />
        <div className="absolute inset-x-5 bottom-4 text-white">
          <div className="text-[12px] opacity-85">{a.kind}</div>
          <div className="serif text-[24px] leading-tight">{deal.name}</div>
        </div>
      </div>
      <div className="flex items-center gap-2 border-b hairline px-5 py-3">
        <span className={`inline-flex h-6 items-center rounded-full px-2.5 text-[12px] font-semibold ${stage === "Won" ? "bg-[#e3efe8] text-[var(--won)]" : "bg-[var(--sunken)] text-[var(--ink-2)]"}`}>{stage}</span>
        <span className="num text-[15px] font-semibold">{money(deal.amount)}</span>
        <div className="ml-auto flex gap-1">
          <button aria-label="Email" className="btn btn-line focusable h-8 px-2"><Mail className="size-4" /></button>
          <button aria-label="Call" className="btn btn-line focusable h-8 px-2"><Phone className="size-4" /></button>
        </div>
      </div>
      <dl className="grid grid-cols-[104px_1fr] gap-y-2.5 px-5 py-4 text-[13px]">
        <dt className="text-[var(--ink-3)]">Contact</dt><dd className="font-medium">{a.contact} <span className="font-normal text-[var(--ink-3)]">· {a.role}</span></dd>
        <dt className="text-[var(--ink-3)]">Location</dt><dd className="flex items-center gap-1"><MapPin className="size-3.5 text-[var(--ink-3)]" />{a.city}</dd>
        <dt className="text-[var(--ink-3)]">Owner</dt><dd className="flex items-center gap-2"><Avatar name={deal.owner} assistant={deal.agent} size={18} />{deal.owner}</dd>
        <dt className="text-[var(--ink-3)]">Close date</dt><dd className="num">{stage === "Won" && deal.id === "d5" ? "Today" : a.close}</dd>
        <dt className="text-[var(--ink-3)]">Source</dt><dd>{a.source}</dd>
        <dt className="text-[var(--ink-3)]">Next step</dt><dd className="flex items-center gap-2">{a.next} <Due a={a} /></dd>
      </dl>
      <div className="border-t hairline px-5 py-4">
        <div className="flex items-center justify-between"><h4 className="text-[13px] font-semibold">Activity</h4><button className="btn btn-quiet focusable h-7 px-2 text-[12px]"><Plus className="size-3.5" /> Log</button></div>
        <ol className="relative mt-3 space-y-4 before:absolute before:bottom-2 before:left-[11px] before:top-2 before:w-px before:bg-[var(--line)]">
          {events.map((e) => {
            const I = EVENT_ICON[e.icon]
            return (
              <li key={e.id} className="relative flex gap-3">
                <span className={`relative z-[1] grid size-[23px] shrink-0 place-items-center rounded-full border ${e.assistant ? "border-transparent bg-[var(--assist-soft)] text-[var(--assist)]" : "hairline bg-[var(--surface)] text-[var(--ink-3)]"}`}><I className="size-3" /></span>
                <div className="min-w-0 pt-0.5">
                  <div className="text-[12px] text-[var(--ink-3)]"><span className={`font-medium ${e.assistant ? "text-[var(--assist)]" : "text-[var(--ink-2)]"}`}>{e.who}</span> · <span className="num">{e.at}</span></div>
                  <p className="mt-0.5 text-[13px] leading-relaxed">{e.text}</p>
                </div>
              </li>
            )
          })}
        </ol>
      </div>
    </div>
  )
}

function Palette({ deals, onClose, onPick, onAccept }: { deals: (Deal & { stage: Stage })[]; onClose: () => void; onPick: (id: string) => void; onAccept?: () => void }) {
  const [q, setQ] = React.useState("")
  const [i, setI] = React.useState(0)
  const items = [
    ...(onAccept ? [{ id: "accept", label: "Move Oakridge Apartments to Won", hint: "Suggested", run: onAccept }] : []),
    ...deals.map((d) => ({ id: d.id, label: d.name, hint: `${d.stage} · ${money(d.amount)}`, run: () => onPick(d.id) })),
    { id: "new", label: "New deal", hint: "Action", run: onClose },
  ].filter((x) => x.label.toLowerCase().includes(q.toLowerCase()))
  return (
    <div className="absolute inset-0 z-40 flex items-start justify-center bg-[#16140f]/25 pt-[12vh]" onMouseDown={onClose}>
      <div role="dialog" aria-label="Search" onMouseDown={(e) => e.stopPropagation()} className="panel shot w-[min(560px,92%)] overflow-hidden">
        <div className="flex items-center gap-2 border-b hairline px-4"><Search className="size-4 text-[var(--ink-3)]" />
          <input autoFocus value={q} onChange={(e) => { setQ(e.target.value); setI(0) }} placeholder="Search deals, people, or type a command"
            onKeyDown={(e) => { if (e.key === "ArrowDown") { e.preventDefault(); setI((x) => Math.min(x + 1, items.length - 1)) } if (e.key === "ArrowUp") { e.preventDefault(); setI((x) => Math.max(x - 1, 0)) } if (e.key === "Enter") items[i]?.run() }}
            className="h-12 flex-1 bg-transparent text-[14.5px] outline-none placeholder:text-[var(--ink-3)]" />
          <kbd>Esc</kbd>
        </div>
        <ul className="max-h-[320px] overflow-y-auto p-1.5">
          {items.map((it, k) => (
            <li key={it.id}><button onMouseEnter={() => setI(k)} onClick={it.run} className={`flex w-full items-center gap-3 rounded-[8px] px-3 py-2 text-left text-[13.5px] ${k === i ? "bg-[var(--hover)]" : ""}`}>
              {it.id === "accept" ? <Avatar name="Assistant" assistant size={18} /> : ACCOUNTS[it.id] ? <Photo name={ACCOUNTS[it.id]!.photo} className="size-[18px] rounded-[4px]" /> : <Plus className="size-4 text-[var(--ink-3)]" />}
              <span className="font-medium">{it.label}</span><span className="ml-auto text-[12px] text-[var(--ink-3)]">{it.hint}</span>
              {k === i ? <ArrowRight className="size-3.5 text-[var(--ink-3)]" /> : null}
            </button></li>
          ))}
          {!items.length ? <li className="px-3 py-6 text-center text-[13px] text-[var(--ink-3)]">No matches</li> : null}
        </ul>
      </div>
    </div>
  )
}

export default function DaylightAppPage() { return <DaylightApp /> }
