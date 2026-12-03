var e=`// SPDX-License-Identifier: MIT
// Copyright (c) 2026 Senova Systems LLC and contributors
"use client"
import * as React from "react"
import { flushSync } from "react-dom"
import { TextField as AriaTextField, TextArea as AriaTextArea } from "react-aria-components"
import {
  AlarmClock, Archive, ArrowLeft, CheckCheck, ChevronDown, ChevronUp, CornerDownLeft, FileText, Hourglass, Inbox, Mail, Paperclip, Pencil, Reply, Send, X,
} from "@/components/ui/icons"
import { Button } from "@/components/ui/button"
import { Avatar } from "@/components/ui/avatar"
import { Kbd } from "@/components/ui/kbd"
import { inputStyles } from "@/components/ui/field"
import { Menu, MenuItem, MenuPopover, MenuTrigger } from "@/components/ui/menu"
import { Toaster, toast } from "@/components/ui/toast"
import { daylightPhoto } from "@/components/blocks/template-daylight-crm"
import { cn, formatCurrency } from "@/lib/utils"
import type { Meta } from "@/lib/meta"

export const meta = {
  title: "CRM: Daylight shared inbox",
  description: "A shared sales inbox in the Daylight theme, sorted by the assistant into Needs you, Waiting on them and Handled. Each row carries the account's photo; handled rows say exactly what the assistant did. The reading pane opens with one evidence-backed suggestion (the quoted sentence, the deal change, a quote and an editable reply) that Accept applies in one step, with Undo.",
  category: "CRM",
  tags: ["crm", "inbox", "email", "sales", "assistant", "daylight", "photography", "keyboard", "app"],
  agent: "Set data-theme=\\"daylight\\" on the root (done here). Photos load from /photos/daylight/<name>.jpg via daylightPhoto (copy public/photos/daylight and keep its CREDITS.md). Replace ACCOUNTS and MESSAGES with your data; a message's folder is needs | waiting | handled, \`handled\` is the one-line note of what the assistant did, and SUGGESTION is the assistant's proposal for one message (quote, deal change, quote line, reply draft). Wire accept() to your deal, quote and send APIs. Shortcuts: ↑/↓ or j/k move, r reply, e archive, s snooze.",
  height: 900,
} satisfies Meta

/* ---------------------------------------------------------------- data */

type AccountId = "brightline" | "harbor" | "fieldwork" | "lumen" | "oakridge" | "halcyon" | "cedar"
type Account = { name: string; photo: string; deal: string; amount: number; stage: string; owner: string }
const ACCOUNTS: Record<AccountId, Account> = {
  brightline: { name: "Brightline Property", photo: "brightline", deal: "Renewal 2027", amount: 52800, stage: "Proposal", owner: "Maya Chen" },
  harbor: { name: "Harbor Labs", photo: "harbor", deal: "Lab cleaning, Cedar Park", amount: 24000, stage: "Proposal", owner: "Dana Ortiz" },
  fieldwork: { name: "Fieldwork Studio", photo: "fieldwork", deal: "Studio nightly clean", amount: 12750, stage: "Negotiating", owner: "Dana Ortiz" },
  lumen: { name: "Lumen Clinics", photo: "lumen", deal: "3 clinics, clinical clean", amount: 9200, stage: "Talking", owner: "Jonah Okafor" },
  oakridge: { name: "Oakridge Apartments", photo: "oakridge", deal: "Common areas, 220 units", amount: 31500, stage: "Won", owner: "Jonah Okafor" },
  halcyon: { name: "Halcyon Coworking", photo: "halcyon", deal: "3 floors, daily", amount: 52800, stage: "Won", owner: "Maya Chen" },
  cedar: { name: "Cedar & Stone", photo: "cedar", deal: "Yard office & showroom", amount: 18400, stage: "Talking", owner: "Dana Ortiz" },
}

type Folder = "needs" | "waiting" | "handled"
type Message = {
  id: string; from: string; email: string; account: AccountId; subject: string; preview: string; time: string; date: string
  folder: Folder; unread?: boolean; handled?: string; attachment?: string; body: string[]
}

const MESSAGES: Message[] = [
  {
    id: "m1", from: "Sofia Marin", email: "sofia.marin@brightlineprop.com", account: "brightline", folder: "needs", unread: true, time: "09:14", date: "Sat 29 Nov, 09:14",
    subject: "Adding Riverside Commons and Mueller Exchange to the renewal",
    preview: "Quick one before you send the final renewal: we closed on two more buildings this month and…",
    attachment: "Brightline_new_sites_floorplans.pdf",
    body: [
      "Hi Maya,",
      "Quick one before you send the final renewal. We closed on two more buildings this month, Riverside Commons on East Riverside Drive and the Mueller Exchange office building, and I'd rather have one contract than two.",
      "Could we add both buildings to the renewal at the same $3,800 per building we agreed for the Eastside sites?",
      "Same scope as the rest: nightly common areas, restrooms, and a monthly floor care visit. Both buildings are about 40,000 sq ft. Floor plans are attached, and the property managers can walk your team through on any weekday morning.",
      "If the numbers work, an updated quote this week would be great so I can get it signed before our board meets on the 12th.",
      "Thanks,\\nSofia Marin\\nOperations director, Brightline Property",
    ],
  },
  {
    id: "m2", from: "Ken Ito", email: "ken.ito@harborlabs.bio", account: "harbor", folder: "needs", unread: true, time: "08:41", date: "Sat 29 Nov, 08:41",
    subject: "Legal comments on the service agreement",
    preview: "Our counsel marked up section 7 (access to BSL-2 rooms). Two changes, both small, but we need…",
    attachment: "Northwind_MSA_HarborLabs_redline.docx",
    body: [
      "Hi Dana,",
      "Our counsel marked up section 7 (access to the BSL-2 rooms). Two changes, both small: your crew signs our visitor log, and badge access is limited to 18:00–23:00.",
      "Redline attached. If you're fine with both, we can sign Thursday.",
      "Ken",
    ],
  },
  {
    id: "m3", from: "Noor Haddad", email: "noor@fieldwork.studio", account: "fieldwork", folder: "needs", time: "Fri", date: "Fri 28 Nov, 16:02",
    subject: "Re: net-45 terms",
    preview: "Net-45 would really help us through January. If that's possible we'd sign next week and…",
    body: [
      "Hi Dana,",
      "Net-45 would really help us through January. If that's possible we'd sign next week and start on the 8th.",
      "Thanks for being flexible on the schedule, by the way. The crew leaving the plants alone was noticed.",
      "Noor",
    ],
  },
  {
    id: "m4", from: "Dr. Alan Pierce", email: "apierce@lumenclinics.com", account: "lumen", folder: "needs", time: "Fri", date: "Fri 28 Nov, 11:20",
    subject: "Terminal clean between patients?",
    preview: "Before we book the intro call: do your crews handle terminal cleaning in the exam rooms, or…",
    body: [
      "Hello,",
      "Before we book the intro call: do your crews handle terminal cleaning in the exam rooms, or only the waiting areas and offices? Our current vendor won't touch clinical spaces.",
      "Best,\\nAlan Pierce\\nPractice manager, Lumen Clinics",
    ],
  },
  {
    id: "m5", from: "Ken Ito", email: "ken.ito@harborlabs.bio", account: "harbor", folder: "handled", time: "08:02", date: "Sat 29 Nov, 08:02",
    subject: "Notes from Thursday's call",
    preview: "Here's what I wrote down: start Jan 6, five nights a week, crew of three, no access to…",
    handled: "Logged the call notes to Harbor Labs",
    body: ["Hi Dana,", "Here's what I wrote down from Thursday: start Jan 6, five nights a week, crew of three, no access to the cold room.", "Ken"],
  },
  {
    id: "m6", from: "Jamie Lee", email: "jamie.lee@oakridgeapts.com", account: "oakridge", folder: "handled", time: "Fri", date: "Fri 28 Nov, 17:48",
    subject: "Signed agreement attached",
    preview: "Countersigned and attached. Looking forward to the Dec 2 start. Lobby and gym first, please.",
    handled: "Filed the signed agreement to Oakridge and marked the deal Won",
    attachment: "Oakridge_Service_Agreement_signed.pdf",
    body: ["Hi Jonah,", "Countersigned and attached. Looking forward to the Dec 2 start. Lobby and gym first, please.", "Jamie"],
  },
  {
    id: "m7", from: "Marcus Bell", email: "marcus@halcyon.work", account: "halcyon", folder: "handled", time: "Fri", date: "Fri 28 Nov, 09:30",
    subject: "Kickoff Monday?",
    preview: "Does Monday at 10 work for the kickoff? I'll have our community team there too.",
    handled: "Booked the kickoff for Mon 10:00 and invited Maya",
    body: ["Hi Maya,", "Does Monday at 10 work for the kickoff? I'll have our community team there too.", "Marcus"],
  },
  {
    id: "m8", from: "Priya Raman", email: "priya@cedarandstone.com", account: "cedar", folder: "waiting", time: "Thu", date: "Thu 27 Nov, 14:10",
    subject: "Re: Walkthrough on Tuesday",
    preview: "You: Tuesday at 10 works on our side. I'll bring the scope sheet so we can mark the yard office…",
    body: ["Hi Priya,", "Tuesday at 10 works on our side. I'll bring the scope sheet so we can mark the yard office and showroom separately.", "Dana"],
  },
  {
    id: "m9", from: "Sofia Marin", email: "sofia.marin@brightlineprop.com", account: "brightline", folder: "waiting", time: "Nov 24", date: "Mon 24 Nov, 10:05",
    subject: "Re: Renewal draft",
    preview: "You: Draft renewal attached. Same scope, rates held for the Eastside sites. Let me know if the board…",
    body: ["Hi Sofia,", "Draft renewal attached. Same scope, rates held for the Eastside sites. Let me know if the board needs anything else.", "Maya"],
  },
]

const SUGGESTION = {
  messageId: "m1",
  quote: "Could we add both buildings to the renewal at the same $3,800 per building we agreed for the Eastside sites?",
  buildings: 2,
  rate: 3800,
  quoteNo: "Q-1042",
  draft: "Hi Sofia,\\n\\nYes, we can add Riverside Commons and Mueller Exchange at the same $3,800 per building. That brings the renewal to $60,400 a year. The updated quote is attached as Q-1042, and we can walk both buildings any morning next week.\\n\\nBest,\\nMaya",
}

const FOLDERS: { id: Folder | "all"; label: string; short: string; icon: typeof Inbox }[] = [
  { id: "needs", label: "Needs you", short: "Needs you", icon: Inbox },
  { id: "waiting", label: "Waiting on them", short: "Waiting", icon: Hourglass },
  { id: "handled", label: "Handled by the assistant", short: "Handled", icon: CheckCheck },
  { id: "all", label: "All mail", short: "All", icon: Mail },
]

const SNOOZE = [
  { id: "today", label: "Later today", when: "17:00" },
  { id: "tomorrow", label: "Tomorrow", when: "Sun 08:00" },
  { id: "monday", label: "Next week", when: "Mon 08:00" },
] as const

/* ---------------------------------------------------------------- parts */

function Photo({ name, className, alt = "" }: { name: string; className?: string; alt?: string }) {
  const [ok, setOk] = React.useState(true)
  if (!ok) return <span aria-hidden className={cn("block bg-muted", className)} />
  return <img src={daylightPhoto(name)} alt={alt} loading="lazy" draggable={false} onError={() => setOk(false)} className={cn("bg-muted object-cover", className)} />
}

/** The assistant's mark: a filled info-coloured disc, so it never reads as a person. */
function AssistantMark({ size = 18 }: { size?: number }) {
  return (
    <span aria-label="Assistant" role="img" style={{ width: size, height: size }} className="grid shrink-0 place-items-center rounded-full bg-info text-info-foreground">
      <svg viewBox="0 0 16 16" width={size * 0.55} height={size * 0.55} aria-hidden><path d="M8 1.5 9.6 6.4 14.5 8 9.6 9.6 8 14.5 6.4 9.6 1.5 8 6.4 6.4Z" fill="currentColor" /></svg>
    </span>
  )
}

/** Animate a state change with the View Transitions API where supported. */
function transition(update: () => void) {
  type VT = { ready: Promise<void>; finished: Promise<void>; updateCallbackDone: Promise<void> }
  const doc = document as Document & { startViewTransition?: (cb: () => void) => VT }
  if (!doc.startViewTransition || matchMedia("(prefers-reduced-motion: reduce)").matches) return update()
  const t = doc.startViewTransition(() => flushSync(update))
  for (const p of [t.ready, t.finished, t.updateCallbackDone]) p.catch(() => {})
}

const firstName = (n: string) => n.replace(/^Dr\\. /, "").split(" ")[0]!

/* ---------------------------------------------------------------- app */

type Status = Folder | "archived" | "snoozed"
type State = { status: Record<string, Status>; read: Record<string, boolean>; amount: number; suggestion: "open" | "dismissed" | "accepted"; snoozedUntil: Record<string, string> }

const initialState = (): State => ({
  status: Object.fromEntries(MESSAGES.map((m) => [m.id, m.folder])),
  read: Object.fromEntries(MESSAGES.map((m) => [m.id, !m.unread])),
  amount: ACCOUNTS.brightline.amount,
  suggestion: "open",
  snoozedUntil: {},
})

export default function CrmDaylightInbox() {
  const [state, setState] = React.useState<State>(initialState)
  const [folder, setFolder] = React.useState<Folder | "all">("needs")
  const [selected, setSelected] = React.useState<string>("m1")
  const [pane, setPane] = React.useState<"list" | "read">("list")
  const [draft, setDraft] = React.useState(SUGGESTION.draft)
  const [reply, setReply] = React.useState<{ id: string; text: string } | null>(null)
  const [flash, setFlash] = React.useState(false)
  const draftRef = React.useRef<HTMLTextAreaElement>(null)
  const replyRef = React.useRef<HTMLTextAreaElement>(null)
  const listRef = React.useRef<HTMLDivElement>(null)

  const inFolder = (m: Message, f: Folder | "all") => (f === "all" ? state.status[m.id] !== "snoozed" : state.status[m.id] === f)
  const list = MESSAGES.filter((m) => inFolder(m, folder))
  const counts = Object.fromEntries(FOLDERS.map((f) => [f.id, MESSAGES.filter((m) => inFolder(m, f.id)).length])) as Record<Folder | "all", number>
  const unreadNeeds = MESSAGES.filter((m) => state.status[m.id] === "needs" && !state.read[m.id]).length
  const msg = MESSAGES.find((m) => m.id === selected) ?? null
  const fee = SUGGESTION.buildings * SUGGESTION.rate
  const newAmount = ACCOUNTS.brightline.amount + fee

  const open = React.useCallback((id: string) => {
    setSelected(id)
    setPane("read")
    setReply((r) => (r?.id === id ? r : null))
    setState((s) => (s.read[id] ? s : { ...s, read: { ...s.read, [id]: true } }))
  }, [])

  // Keep the selected row visible inside the list's own scroll box (never scrollIntoView: it scrolls the host page too).
  React.useEffect(() => {
    const box = listRef.current
    const row = box?.querySelector<HTMLElement>(\`[data-id="\${selected}"]\`)
    if (!box || !row) return
    const top = row.offsetTop - box.offsetTop
    if (top < box.scrollTop) box.scrollTop = top - 8
    else if (top + row.offsetHeight > box.scrollTop + box.clientHeight) box.scrollTop = top + row.offsetHeight - box.clientHeight + 8
  }, [selected])

  /** After a message leaves the current folder, select its neighbour. */
  const neighbour = (id: string) => {
    const i = list.findIndex((m) => m.id === id)
    return list[i + 1]?.id ?? list[i - 1]?.id ?? null
  }

  const moveOut = (id: string, to: Status, title: string, extra?: (s: State) => State) => {
    const prev = state
    const prevSel = selected
    const next = neighbour(id)
    transition(() => {
      setState((s) => {
        const n = { ...s, status: { ...s.status, [id]: to } }
        return extra ? extra(n) : n
      })
      if (folder !== "all" || to === "snoozed") {
        if (next) setSelected(next)
        else setPane("list")
      }
      setReply(null)
    })
    toast.success(title, { action: { label: "Undo", onAction: () => transition(() => { setState(prev); setSelected(prevSel) }) } })
  }

  const archive = (m: Message | null) => {
    if (!m) return
    if (state.status[m.id] === "archived") return toast(\`“\${m.subject}” is already archived\`, { description: "Archived mail stays in All mail." })
    moveOut(m.id, "archived", "Archived", undefined)
  }
  const snooze = (m: Message | null, which: (typeof SNOOZE)[number]["id"] = "tomorrow") => {
    if (!m) return
    const opt = SNOOZE.find((o) => o.id === which)!
    moveOut(m.id, "snoozed", \`Snoozed until \${opt.when}\`, (s) => ({ ...s, snoozedUntil: { ...s.snoozedUntil, [m.id]: opt.when } }))
  }
  const startReply = (m: Message | null) => {
    if (!m) return
    setPane("read")
    if (m.id === SUGGESTION.messageId && state.suggestion === "open") return focusDraft()
    setReply((r) => (r?.id === m.id ? r : { id: m.id, text: \`Hi \${firstName(m.from)},\\n\\n\` }))
    requestAnimationFrame(() => { const el = replyRef.current; if (el) { el.focus(); el.setSelectionRange(el.value.length, el.value.length) } })
  }
  const sendReply = () => {
    if (!msg || !reply) return
    if (!reply.text.trim()) return toast.warning("Write something before sending")
    moveOut(msg.id, "waiting", \`Reply sent to \${msg.from}\`)
  }
  const focusDraft = () => {
    requestAnimationFrame(() => { const el = draftRef.current; if (el) { el.focus(); el.setSelectionRange(el.value.length, el.value.length) } })
  }

  const accept = () => {
    const prev = state
    transition(() => {
      setState((s) => ({ ...s, amount: newAmount, suggestion: "accepted", status: { ...s.status, [SUGGESTION.messageId]: "waiting" } }))
      setSelected(SUGGESTION.messageId)
    })
    toast.success("Deal updated, quote created, reply sent", {
      description: \`Brightline renewal is now \${formatCurrency(newAmount)}. Moved to Waiting on them.\`,
      action: { label: "Undo", onAction: () => transition(() => setState(prev)) },
    })
  }
  const dismiss = () => {
    const prev = state
    transition(() => setState((s) => ({ ...s, suggestion: "dismissed" })))
    toast("Suggestion hidden", { action: { label: "Undo", onAction: () => transition(() => setState(prev)) } })
  }
  const showQuote = () => {
    setFlash(true)
    window.setTimeout(() => setFlash(false), 1600)
  }

  const step = (dir: 1 | -1) => {
    if (!list.length) return
    const i = list.findIndex((m) => m.id === selected)
    const n = list[i < 0 ? 0 : Math.min(list.length - 1, Math.max(0, i + dir))]!
    open(n.id)
    if (typeof window !== "undefined" && window.innerWidth < 768) setPane("list")
  }

  // Keyboard: ↑/↓ (or k/j) move, r reply, e archive, s snooze. Ignored while typing.
  const keys = React.useRef<(e: KeyboardEvent) => void>(() => {})
  keys.current = (e) => {
    if (e.metaKey || e.ctrlKey || e.altKey) return
    const t = e.target as HTMLElement | null
    if (t && (t.closest("input, textarea, select, [contenteditable=true], [role=menu], [role=dialog]"))) return
    const k = e.key.toLowerCase()
    const cur = msg && inFolder(msg, folder) ? msg : null
    if (k === "arrowdown" || k === "j") { e.preventDefault(); step(1) }
    else if (k === "arrowup" || k === "k") { e.preventDefault(); step(-1) }
    else if (k === "e") { e.preventDefault(); archive(cur) }
    else if (k === "s") { e.preventDefault(); snooze(cur) }
    else if (k === "r") { e.preventDefault(); startReply(msg) }
  }
  React.useEffect(() => {
    const h = (e: KeyboardEvent) => keys.current(e)
    window.addEventListener("keydown", h)
    return () => window.removeEventListener("keydown", h)
  }, [])

  const pickFolder = (f: Folder | "all") => {
    // Choosing the folder you're already in checks for new mail, like a refresh.
    if (f === folder) return void toast("Up to date", { description: "The assistant last sorted the inbox at 09:15." })
    setFolder(f)
    const first = MESSAGES.find((m) => inFolder(m, f))
    if (first && !(msg && inFolder(msg, f))) setSelected(first.id)
    setPane("list")
  }

  const acct = msg ? ACCOUNTS[msg.account] : null
  const showSuggestion = msg?.id === SUGGESTION.messageId && state.suggestion !== "dismissed"
  const msgStatus = msg ? state.status[msg.id] : undefined
  const folderMeta = FOLDERS.find((f) => f.id === folder)!

  return (
    <div data-theme="daylight" className="relative flex h-svh min-h-[640px] overflow-hidden bg-background text-[13.5px] text-foreground">
      {/* Folders (desktop) */}
      <aside aria-label="Folders" className="hidden w-[264px] shrink-0 flex-col border-r px-3 py-3 lg:flex">
        <div className="flex h-10 items-center gap-2 px-1">
          <span className="grid size-7 place-items-center rounded-lg bg-primary text-[13px] font-semibold text-primary-foreground">N</span>
          <div className="min-w-0 leading-tight"><div className="truncate font-semibold">Sales inbox</div><div className="truncate text-xs text-muted-foreground">sales@northwind.co</div></div>
        </div>
        <nav className="mt-4 space-y-0.5">
          {FOLDERS.map(({ id, label, icon: I }) => (
            <button key={id} type="button" onClick={() => pickFolder(id)} aria-current={folder === id ? "page" : undefined}
              className={cn("flex h-8 w-full items-center gap-2.5 rounded-lg px-2.5 text-left font-medium outline-none transition focus-visible:ring-[3px] focus-visible:ring-ring",
                folder === id ? "bg-card text-foreground shadow-xs ring-1 ring-border" : "text-muted-foreground hover:bg-accent hover:text-foreground")}>
              {id === "handled" ? <span className="grid size-4 place-items-center"><AssistantMark size={14} /></span> : <I className="size-4" />}
              <span className="min-w-0 flex-1 truncate">{label}</span>
              <span className={cn("text-xs tabular-nums", id === "needs" && counts.needs ? "font-semibold text-foreground" : "text-muted-foreground")}>{counts[id]}</span>
            </button>
          ))}
        </nav>
        <div className="mt-6 rounded-xl border bg-card p-3">
          <div className="flex items-center gap-2 text-xs font-medium text-info"><AssistantMark size={14} /> Sorted this morning</div>
          <p className="mt-1.5 text-[12.5px] leading-relaxed text-foreground/70">
            {MESSAGES.length} emails sorted since Friday. <b className="font-semibold tabular-nums text-foreground">{counts.handled}</b> handled, <b className="font-semibold tabular-nums text-foreground">{counts.needs}</b> need a person.
          </p>
        </div>
        <div className="mt-auto space-y-1.5 px-1 text-xs text-muted-foreground">
          <div className="flex items-center justify-between"><span>Move</span><span className="flex gap-1"><Kbd size="sm">↑</Kbd><Kbd size="sm">↓</Kbd></span></div>
          <div className="flex items-center justify-between"><span>Reply</span><Kbd size="sm">R</Kbd></div>
          <div className="flex items-center justify-between"><span>Archive</span><Kbd size="sm">E</Kbd></div>
          <div className="flex items-center justify-between"><span>Snooze</span><Kbd size="sm">S</Kbd></div>
        </div>
      </aside>

      {/* Message list */}
      <section aria-label="Messages" className={cn("min-w-0 flex-col border-r md:flex md:w-[360px] md:shrink-0 xl:w-[380px]", pane === "list" ? "flex flex-1 md:flex-none" : "hidden")}>
        <div className="shrink-0 border-b px-4 pb-3 pt-4">
          <div className="flex items-baseline gap-2">
            <h1 className="font-display text-[24px] leading-tight">{folderMeta.label}</h1>
            <span className="text-[13px] tabular-nums text-muted-foreground">{list.length}</span>
          </div>
          <p className="mt-0.5 text-[12.5px] text-muted-foreground">
            {folder === "needs" ? (unreadNeeds ? \`\${unreadNeeds} unread · sorted by the assistant\` : "All read · sorted by the assistant")
              : folder === "waiting" ? "You replied; the ball is in their court"
              : folder === "handled" ? "Done for you, nothing to do"
              : "Everything except snoozed mail"}
          </p>
          {/* Folders on phones and tablets */}
          <div role="tablist" aria-label="Folders" className="mt-3 flex gap-0.5 rounded-lg border bg-card p-0.5 lg:hidden">
            {FOLDERS.map((f) => (
              <button key={f.id} type="button" role="tab" aria-selected={folder === f.id} onClick={() => pickFolder(f.id)}
                className={cn("flex h-8 min-w-0 flex-auto items-center justify-center gap-1 rounded-md px-1.5 text-[12px] font-medium outline-none focus-visible:ring-[3px] focus-visible:ring-ring", folder === f.id ? "bg-muted text-foreground" : "text-muted-foreground hover:text-foreground")}>
                <span className="truncate">{f.short}</span><span className="tabular-nums opacity-70">{counts[f.id]}</span>
              </button>
            ))}
          </div>
        </div>

        <div ref={listRef} className="relative min-h-0 flex-1 overflow-y-auto">
          {list.length === 0 ? (
            <div className="grid h-full place-items-center px-6 text-center">
              <div>
                <CheckCheck className="mx-auto size-6 text-success" />
                <div className="mt-2 font-display text-lg">Nothing here</div>
                <p className="mt-1 text-[13px] text-muted-foreground">{folder === "needs" ? "Every email that needed you has an answer." : "This folder is empty."}</p>
              </div>
            </div>
          ) : (
            <ul className="divide-y">
              {list.map((m) => {
                const a = ACCOUNTS[m.account]
                const unread = !state.read[m.id]
                const active = selected === m.id
                const st = state.status[m.id]
                return (
                  <li key={m.id} data-id={m.id} style={{ viewTransitionName: \`inbox-\${m.id}\` }}>
                    <button type="button" onClick={() => open(m.id)} aria-current={active ? "true" : undefined}
                      className={cn("relative block w-full px-4 py-3 text-left outline-none transition-colors focus-visible:ring-[3px] focus-visible:ring-inset focus-visible:ring-ring",
                        active ? "bg-card md:shadow-[inset_2px_0_0_var(--color-foreground)]" : "hover:bg-accent/60")}>
                      <div className="flex items-center gap-2">
                        {unread ? <span aria-label="Unread" className="size-1.5 shrink-0 rounded-full bg-info" /> : null}
                        <span className={cn("min-w-0 flex-1 truncate", unread ? "font-semibold" : "font-medium text-foreground/85")}>{m.from}</span>
                        <span className={cn("shrink-0 text-xs tabular-nums", unread ? "font-medium text-foreground" : "text-muted-foreground")}>{m.time}</span>
                      </div>
                      <div className="mt-0.5 flex items-center gap-1.5 text-xs text-muted-foreground">
                        <Photo name={a.photo} className="size-3.5 shrink-0 rounded-[4px]" />
                        <span className="truncate">{a.name}</span>
                        {m.attachment ? <Paperclip aria-label="Has attachment" className="size-3 shrink-0" /> : null}
                        {folder === "all" && st !== "needs" ? <span className="ml-auto shrink-0 rounded border px-1 text-[11px] capitalize">{st === "handled" ? "Handled" : st === "waiting" ? "Waiting" : "Archived"}</span> : null}
                      </div>
                      <div className={cn("mt-1.5 truncate", unread ? "font-semibold" : "font-medium")}>{m.subject}</div>
                      <div className="mt-0.5 truncate text-[13px] text-muted-foreground">{m.preview}</div>
                      {m.handled ? (
                        <div className="mt-2 inline-flex max-w-full items-center gap-1.5 rounded-md bg-info/10 px-1.5 py-0.5 text-[11.5px] text-info">
                          <AssistantMark size={12} /><span className="shrink-0 font-medium">Handled</span><span className="truncate opacity-90">· {m.handled}</span>
                        </div>
                      ) : null}
                      {m.id === SUGGESTION.messageId && state.suggestion === "open" && st === "needs" ? (
                        <div className="mt-2 inline-flex max-w-full items-center gap-1.5 text-[11.5px] text-info">
                          <AssistantMark size={12} /><span className="truncate">Suggestion ready · +{formatCurrency(fee)} to the renewal</span>
                        </div>
                      ) : null}
                    </button>
                  </li>
                )
              })}
            </ul>
          )}
        </div>
      </section>

      {/* Reading pane */}
      <main aria-label="Reading pane" className={cn("min-w-0 flex-1 flex-col md:flex", pane === "read" ? "flex" : "hidden")}>
        {msg && acct ? (
          <>
            <div className="flex h-12 shrink-0 items-center gap-1 border-b px-2 sm:px-4">
              <Button variant="ghost" size="sm" className="md:hidden" onPress={() => setPane("list")}><ArrowLeft /> {FOLDERS.find((f) => f.id === folder)!.short}</Button>
              <div className="hidden items-center gap-0.5 md:flex">
                <Button variant="ghost" size="icon-sm" aria-label="Previous message" onPress={() => step(-1)}><ChevronUp /></Button>
                <Button variant="ghost" size="icon-sm" aria-label="Next message" onPress={() => step(1)}><ChevronDown /></Button>
              </div>
              <div className="ml-auto flex items-center gap-0.5">
                <Button variant="ghost" size="sm" onPress={() => startReply(msg)} aria-keyshortcuts="r"><Reply /> <span className="hidden sm:inline">Reply</span><Kbd size="sm" className="ml-0.5 hidden xl:inline-flex">R</Kbd></Button>
                <Button variant="ghost" size="sm" onPress={() => archive(msg)} aria-keyshortcuts="e"><Archive /> <span className="hidden sm:inline">Archive</span><Kbd size="sm" className="ml-0.5 hidden xl:inline-flex">E</Kbd></Button>
                <MenuTrigger>
                  <Button variant="ghost" size="sm" aria-keyshortcuts="s"><AlarmClock /> <span className="hidden sm:inline">Snooze</span><Kbd size="sm" className="ml-0.5 hidden xl:inline-flex">S</Kbd></Button>
                  <MenuPopover placement="bottom end" className="w-56">
                    <Menu aria-label="Snooze until" onAction={(k) => snooze(msg, String(k) as (typeof SNOOZE)[number]["id"])}>
                      {SNOOZE.map((o) => <MenuItem key={o.id} id={o.id} description={o.when}>{o.label}</MenuItem>)}
                    </Menu>
                  </MenuPopover>
                </MenuTrigger>
              </div>
            </div>

            <div className="min-h-0 flex-1 overflow-y-auto">
              <div key={msg.id} className="mx-auto max-w-[760px] animate-fade-in px-4 pb-16 pt-5 sm:px-6 sm:pt-6">
                <h2 className="font-display text-[22px] leading-[1.2] sm:text-[26px]">{msg.subject}</h2>

                {/* Account strip: the deal this email belongs to. */}
                <div className="mt-3 flex items-center gap-3 rounded-xl border bg-card p-2 pr-3">
                  <Photo name={acct.photo} alt={acct.name} className="size-10 shrink-0 rounded-lg" />
                  <div className="min-w-0 flex-1 leading-tight">
                    <div className="truncate font-semibold">{acct.name}</div>
                    <div className="truncate text-xs text-muted-foreground">{acct.deal} · {acct.stage} · {acct.owner}</div>
                  </div>
                  <div className="shrink-0 text-right leading-tight" style={{ viewTransitionName: msg.account === "brightline" ? "inbox-amount" : undefined }}>
                    <div className={cn("text-[15px] font-semibold tabular-nums", msg.account === "brightline" && state.amount !== acct.amount && "text-success")}>
                      {formatCurrency(msg.account === "brightline" ? state.amount : acct.amount)}
                    </div>
                    {msg.account === "brightline" && state.amount !== acct.amount
                      ? <div className="text-[11.5px] tabular-nums text-muted-foreground"><s>{formatCurrency(acct.amount)}</s> · changed now</div>
                      : <div className="text-[11.5px] text-muted-foreground">deal value</div>}
                  </div>
                </div>

                {msgStatus === "snoozed" ? (
                  <p className="mt-3 text-[12.5px] text-muted-foreground">Snoozed until {state.snoozedUntil[msg.id]}.</p>
                ) : null}

                {showSuggestion ? (
                  state.suggestion === "open" ? (
                    <section aria-label="Assistant suggestion" style={{ viewTransitionName: "inbox-suggestion" }}
                      className="mt-5 overflow-hidden rounded-2xl border bg-card shadow-[0_1px_1px_rgb(0_0_0/0.03),0_12px_32px_-12px_hsl(var(--shadow-color)/0.25)]">
                      <div className="p-4 sm:p-5">
                        <div className="flex items-center gap-2 text-xs text-muted-foreground">
                          <AssistantMark size={16} /><span className="font-medium text-info">Assistant</span> · read at 09:15
                          <Button variant="ghost" size="icon-xs" aria-label="Dismiss suggestion" className="-my-1 ml-auto" onPress={dismiss}><X /></Button>
                        </div>
                        <div className="mt-1 text-base font-semibold tracking-[-0.01em]">Sofia wants two more buildings on the renewal</div>
                        <p className="mt-1 text-sm leading-relaxed text-foreground/70">Same rate as the Eastside sites, and she needs a quote before her board meets on Dec 12.</p>
                        <button type="button" onClick={showQuote}
                          className="mt-3 block w-full rounded-lg border-l-2 border-info bg-info/5 px-3 py-2 text-left text-[13px] leading-relaxed outline-none hover:bg-info/10 focus-visible:ring-[3px] focus-visible:ring-ring">
                          <span className="italic text-foreground/85">“{SUGGESTION.quote}”</span>
                          <span className="mt-1 block text-[11.5px] not-italic text-muted-foreground">From Sofia's email, paragraph 3 · show in email</span>
                        </button>
                      </div>

                      <ol className="space-y-2.5 border-t bg-background/60 px-4 py-3.5 text-[13px] sm:px-5">
                        <li className="flex gap-2.5">
                          <span className="mt-0.5 grid size-5 shrink-0 place-items-center rounded-full border bg-card text-[11px] font-semibold tabular-nums">1</span>
                          <div className="min-w-0">
                            <div className="font-medium">Update the Brightline deal</div>
                            <div className="text-[12.5px] tabular-nums text-foreground/70"><s className="text-muted-foreground">{formatCurrency(ACCOUNTS.brightline.amount)}</s> → <b className="font-semibold text-success">{formatCurrency(newAmount)}</b> · {SUGGESTION.buildings} buildings × {formatCurrency(SUGGESTION.rate)}</div>
                          </div>
                        </li>
                        <li className="flex gap-2.5">
                          <span className="mt-0.5 grid size-5 shrink-0 place-items-center rounded-full border bg-card text-[11px] font-semibold tabular-nums">2</span>
                          <div className="min-w-0">
                            <div className="font-medium">Create quote {SUGGESTION.quoteNo}</div>
                            <div className="flex items-center gap-1.5 text-[12.5px] text-foreground/70"><FileText className="size-3.5 shrink-0 text-muted-foreground" /><span className="truncate">Riverside Commons, Mueller Exchange · nightly + monthly floor care</span></div>
                          </div>
                        </li>
                        <li className="flex gap-2.5">
                          <span className="mt-0.5 grid size-5 shrink-0 place-items-center rounded-full border bg-card text-[11px] font-semibold tabular-nums">3</span>
                          <div className="min-w-0 flex-1">
                            <div className="font-medium">Reply to Sofia with the quote</div>
                            <AriaTextField aria-label="Reply draft" value={draft} onChange={setDraft} className="mt-2 block">
                              <AriaTextArea ref={draftRef} rows={8} className={cn(inputStyles, "min-h-20 w-full resize-y bg-card py-2 text-[13px] leading-relaxed")} />
                            </AriaTextField>
                          </div>
                        </li>
                      </ol>

                      <div className="flex flex-wrap items-center gap-2 border-t px-4 py-3 sm:px-5">
                        <span className="text-xs text-muted-foreground">Then move to Waiting on them</span>
                        <div className="ml-auto flex gap-2">
                          <Button variant="ghost" size="sm" onPress={dismiss}>Not now</Button>
                          <Button variant="outline" size="sm" onPress={focusDraft}><Pencil /> Edit first</Button>
                          <Button size="sm" onPress={accept} isDisabled={!draft.trim()}>Accept all <CornerDownLeft className="size-3.5 opacity-60" /></Button>
                        </div>
                      </div>
                    </section>
                  ) : (
                    <section aria-label="Applied" style={{ viewTransitionName: "inbox-suggestion" }} className="mt-5 rounded-2xl border bg-card p-4 sm:p-5">
                      <div className="flex items-center gap-2 text-xs text-muted-foreground"><AssistantMark size={16} /><span className="font-medium text-info">Assistant</span> · applied just now</div>
                      <ul className="mt-2 space-y-1.5 text-[13px]">
                        <li className="flex items-center gap-2"><CheckCheck className="size-4 shrink-0 text-success" /><span>Brightline deal <s className="text-muted-foreground tabular-nums">{formatCurrency(ACCOUNTS.brightline.amount)}</s> → <b className="font-semibold tabular-nums">{formatCurrency(state.amount)}</b></span></li>
                        <li className="flex items-center gap-2"><CheckCheck className="size-4 shrink-0 text-success" /><span>Quote {SUGGESTION.quoteNo} created for 2 buildings</span></li>
                        <li className="flex items-center gap-2"><CheckCheck className="size-4 shrink-0 text-success" /><span>Reply sent to Sofia · moved to <b className="font-semibold">Waiting on them</b></span></li>
                      </ul>
                      <details className="mt-3 text-[12.5px]">
                        <summary className="cursor-default text-muted-foreground outline-none hover:text-foreground focus-visible:ring-[3px] focus-visible:ring-ring">Show what was sent</summary>
                        <p className="mt-2 whitespace-pre-line rounded-lg bg-muted/60 p-3 leading-relaxed text-foreground/80">{draft}</p>
                      </details>
                    </section>
                  )
                ) : null}

                {msg.handled ? (
                  <div className="mt-5 flex items-start gap-2.5 rounded-xl bg-info/10 px-3 py-2.5 text-[13px]">
                    <AssistantMark size={16} />
                    <div className="min-w-0 flex-1">
                      <span className="font-medium text-info">Handled by the assistant</span>
                      <span className="text-foreground/75"> · {msg.handled}. Nothing for you to do.</span>
                    </div>
                    <Button variant="link" size="xs" className="shrink-0 text-info" onPress={() => toast(\`\${acct.name} activity\`, { description: \`\${msg.handled} · \${msg.time}\` })}>View</Button>
                  </div>
                ) : null}

                {/* The email */}
                <article className="mt-6">
                  <div className="flex items-start gap-3">
                    <Avatar name={msg.from} size="sm" />
                    <div className="min-w-0 flex-1 leading-tight">
                      <div className="flex flex-wrap items-baseline gap-x-2"><span className="font-semibold">{msg.from}</span><span className="truncate text-xs text-muted-foreground">{msg.email}</span></div>
                      <div className="mt-0.5 text-xs text-muted-foreground">to {acct.owner}, sales@northwind.co</div>
                    </div>
                    <span className="shrink-0 text-xs tabular-nums text-muted-foreground">{msg.date}</span>
                  </div>
                  <div className="mt-4 space-y-3 text-[14px] leading-relaxed text-foreground/90 sm:pl-11">
                    {msg.body.map((p, i) => {
                      const isQuote = msg.id === SUGGESTION.messageId && p === SUGGESTION.quote
                      return (
                        <p key={i} className="whitespace-pre-line">
                          {isQuote ? <mark className={cn("rounded-sm bg-transparent px-0.5 text-inherit transition-colors duration-500", state.suggestion !== "dismissed" && "bg-info/10 underline decoration-info/50 underline-offset-[5px]", flash && "bg-info/25")}>{p}</mark> : p}
                        </p>
                      )
                    })}
                  </div>
                  {msg.attachment ? (
                    <div className="mt-4 sm:pl-11">
                      <button type="button" onClick={() => toast(msg.attachment!, { description: msg.attachment!.endsWith(".pdf") ? "PDF · opened in preview" : "Word document · opened in preview" })}
                        className="inline-flex h-9 max-w-full items-center gap-2 rounded-lg border bg-card px-2.5 text-[12.5px] outline-none hover:border-input focus-visible:ring-[3px] focus-visible:ring-ring">
                        <Paperclip className="size-3.5 shrink-0 text-muted-foreground" /><span className="truncate">{msg.attachment}</span>
                      </button>
                    </div>
                  ) : null}
                </article>

                {/* Reply composer for messages without a suggestion */}
                {reply?.id === msg.id ? (
                  <div className="mt-6 animate-fade-in rounded-2xl border bg-card p-3 sm:ml-11">
                    <div className="flex items-center gap-2 px-1 text-xs text-muted-foreground"><Reply className="size-3.5" /> Reply to {msg.from}</div>
                    <AriaTextField aria-label={\`Reply to \${msg.from}\`} value={reply.text} onChange={(v) => setReply({ id: msg.id, text: v })} className="mt-2 block">
                      <AriaTextArea ref={replyRef} rows={5} className={cn(inputStyles, "min-h-20 w-full resize-y py-2 text-[13px] leading-relaxed")} />
                    </AriaTextField>
                    <div className="mt-2 flex items-center justify-end gap-2">
                      <Button variant="ghost" size="sm" onPress={() => setReply(null)}>Discard</Button>
                      <Button size="sm" onPress={sendReply}><Send /> Send</Button>
                    </div>
                  </div>
                ) : !showSuggestion || state.suggestion !== "open" ? (
                  <button type="button" onClick={() => startReply(msg)}
                    className="mt-6 flex h-10 w-full items-center gap-2 rounded-xl border bg-card px-3 text-left text-[13px] text-muted-foreground outline-none hover:border-input focus-visible:ring-[3px] focus-visible:ring-ring sm:ml-11 sm:w-[calc(100%-2.75rem)]">
                    <Reply className="size-3.5" /> Reply to {firstName(msg.from)}… <Kbd size="sm" className="ml-auto">R</Kbd>
                  </button>
                ) : null}
              </div>
            </div>
          </>
        ) : (
          <div className="grid flex-1 place-items-center text-muted-foreground">Select an email</div>
        )}
      </main>
      <Toaster />
    </div>
  )
}
`;export{e as default};