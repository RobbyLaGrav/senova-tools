var e=`// SPDX-License-Identifier: MIT
// Copyright (c) 2026 Senova Systems LLC and contributors
"use client"
import * as React from "react"
import { Button as AriaButton, DialogTrigger } from "react-aria-components"
import { AtSign, Bold, ChevronDown, Hash, Headphones, Italic, Lock, MessageSquare, Paperclip, Plus, Search, SendHorizontal, Smile, SmilePlus, Users, X } from "@/components/ui/icons"
import { Button } from "@/components/ui/button"
import { Avatar } from "@/components/ui/avatar"
import { Badge } from "@/components/ui/badge"
import { Popover } from "@/components/ui/popover"
import { EmojiPicker } from "@/components/ui/emoji-picker"
import { Menu, MenuItem, MenuPopover, MenuSection, MenuTrigger } from "@/components/ui/menu"
import { TextareaAutosize } from "@/components/ui/textarea-autosize"
import { cn, scrollWithin } from "@/lib/utils"
import { Toaster, toast } from "@/components/ui/toast"
import type { Meta } from "@/lib/meta"

export const meta = {
  title: "Team chat: channels, reactions and threads",
  description: "A Slack-style workspace: channel and DM sidebar with unread counts, a message stream grouped by author with reactions and an emoji picker, a thread panel and a formatting composer.",
  category: "Communication",
  tags: ["chat", "slack", "team chat", "channels", "threads", "reactions", "messaging"],
  agent: "Use as a team messaging screen. Replace CHANNELS and MESSAGES with your data and send() with your realtime API. Threads open in the right panel on lg, full-width below.",
  height: 800,
} satisfies Meta

interface Reaction { emoji: string; count: number; mine?: boolean }
interface Msg { id: number; author: string; time: string; text: string; reactions?: Reaction[]; replies?: { author: string; text: string; time: string }[] }

const CHANNELS = [
  { id: "general", name: "general", unread: 0 },
  { id: "product", name: "product", unread: 4 },
  { id: "launch-q1", name: "launch-q1", unread: 12, private: true },
  { id: "design-crit", name: "design-crit", unread: 0 },
  { id: "random", name: "random", unread: 2 },
]
const DMS = [{ name: "Lena Kovač", status: "online" as const }, { name: "Omar Haddad", status: "away" as const }, { name: "Grace Kim", status: "online" as const }]

const SEED: Msg[] = [
  { id: 1, author: "Lena Kovač", time: "9:12 AM", text: "Morning! Pricing page v3 is up on staging. Biggest change: annual toggle defaults on and the enterprise tier now shows “Talk to us”.", reactions: [{ emoji: "🔥", count: 4, mine: true }, { emoji: "👀", count: 2 }],
    replies: [{ author: "Omar Haddad", text: "Love the toggle default. Do we have data on conversion for annual-first?", time: "9:20 AM" }, { author: "Lena Kovač", text: "Yes, +11% in the Kestrel test. I'll paste the dashboard link.", time: "9:24 AM" }] },
  { id: 2, author: "Lena Kovač", time: "9:13 AM", text: "Would love eyes on the mobile layout before noon 🙏" },
  { id: 3, author: "Omar Haddad", time: "9:31 AM", text: "Checked on iPhone 15 and Pixel 8. The feature table scrolls horizontally on small screens, which feels off. Can we stack it into cards below 640px?", reactions: [{ emoji: "👍", count: 3 }] },
  { id: 4, author: "Grace Kim", time: "10:02 AM", text: "Launch checklist is 18/22. Remaining: legal sign-off on the new terms, changelog post, status page note and the sales enablement deck.", reactions: [{ emoji: "✅", count: 5, mine: true }, { emoji: "🚀", count: 3 }],
    replies: [{ author: "Sam Rivera", text: "I'll take the changelog post today.", time: "10:05 AM" }] },
]
const ME = "Sam Rivera"

/** Renders **bold**, _italic_ and @mentions the way the composer writes them. */
function rich(text: string) {
  return text.split(/(\\*\\*[^*]+\\*\\*|_[^_]+_|@[A-Z][\\w]*(?: [A-Z][\\w]*)?)/g).map((t, i) =>
    t.startsWith("**") && t.endsWith("**") && t.length > 4 ? <strong key={i} className="font-semibold text-foreground">{t.slice(2, -2)}</strong>
    : t.startsWith("_") && t.endsWith("_") && t.length > 2 ? <em key={i}>{t.slice(1, -1)}</em>
    : t.startsWith("@") ? <span key={i} className="rounded bg-primary/10 px-0.5 font-medium text-primary">{t}</span>
    : <React.Fragment key={i}>{t}</React.Fragment>)
}

function Reactions({ msg, onToggle }: { msg: Msg; onToggle: (emoji: string) => void }) {
  if (!msg.reactions?.length) return null
  return (
    <div className="mt-1.5 flex flex-wrap gap-1">
      {msg.reactions.map((r) => (
        <Button key={r.emoji} size="xs" variant="outline" onPress={() => onToggle(r.emoji)} aria-pressed={r.mine} aria-label={\`\${r.emoji} \${r.count}\`} className={cn("h-6 gap-1 rounded-full px-2 font-normal tabular-nums", r.mine && "border-primary/40 bg-primary/10 text-primary")}>
          <span>{r.emoji}</span>{r.count}
        </Button>
      ))}
    </div>
  )
}

export default function CommsTeamChat() {
  const [channel, setChannel] = React.useState("launch-q1")
  const [msgs, setMsgs] = React.useState<Msg[]>(SEED)
  const [draft, setDraft] = React.useState("")
  const [thread, setThread] = React.useState<number | null>(1)
  const [threadDraft, setThreadDraft] = React.useState("")
  const end = React.useRef<HTMLDivElement>(null)
  const composer = React.useRef<HTMLFormElement>(null)
  const fileInput = React.useRef<HTMLInputElement>(null)
  const [files, setFiles] = React.useState<string[]>([])
  const [search, setSearch] = React.useState<string | null>(null)
  const [huddle, setHuddle] = React.useState(false)
  const insert = (before: string, after = "", fallback = "") => {
    const ta = composer.current?.querySelector("textarea")
    const s = ta?.selectionStart ?? draft.length
    const e = ta?.selectionEnd ?? draft.length
    const picked = draft.slice(s, e) || fallback
    setDraft(draft.slice(0, s) + before + picked + after + draft.slice(e))
    requestAnimationFrame(() => { if (ta) { ta.focus(); ta.setSelectionRange(s + before.length, s + before.length + picked.length) } })
  }
  const ch = CHANNELS.find((c) => c.id === channel)!
  const open = msgs.find((m) => m.id === thread)

  const toggle = (id: number, emoji: string) => setMsgs((all) => all.map((m) => {
    if (m.id !== id) return m
    const rs = m.reactions ?? []
    const r = rs.find((x) => x.emoji === emoji)
    const next = r ? rs.map((x) => (x.emoji === emoji ? { ...x, count: x.count + (x.mine ? -1 : 1), mine: !x.mine } : x)).filter((x) => x.count > 0) : [...rs, { emoji, count: 1, mine: true }]
    return { ...m, reactions: next }
  }))
  const send = () => {
    if (!draft.trim() && !files.length) return
    setMsgs((m) => [...m, { id: Date.now(), author: ME, time: "Now", text: [draft.trim(), ...files.map((f) => \`📎 \${f}\`)].filter(Boolean).join("  ") }])
    setDraft("")
    setFiles([])
    setTimeout(() => scrollWithin(end.current, "end"), 0)
  }
  const sendReply = () => {
    if (!threadDraft.trim() || !open) return
    setMsgs((all) => all.map((m) => (m.id === open.id ? { ...m, replies: [...(m.replies ?? []), { author: ME, text: threadDraft.trim(), time: "Now" }] } : m)))
    setThreadDraft("")
  }

  return (
    <div className="flex h-[800px] overflow-hidden bg-background">
      <aside className="hidden w-64 shrink-0 flex-col bg-sidebar text-sidebar-foreground md:flex">
        <MenuTrigger>
          <AriaButton className="flex items-center gap-2 border-b border-sidebar-border px-4 py-3.5 text-left font-semibold tracking-tight outline-none hover:bg-sidebar-accent">
            <span className="flex size-7 items-center justify-center rounded-lg bg-gradient-to-br from-brand-from to-brand-to text-xs font-bold text-white">K</span>Kestrel Labs<ChevronDown className="ml-auto size-4 opacity-60" />
          </AriaButton>
          <MenuPopover placement="bottom start" className="w-60">
            <Menu aria-label="Workspace" onAction={(k) => toast(k === "invite" ? "Invite link copied" : k === "prefs" ? "Opening preferences" : "Switched to Northwind")}>
              <MenuItem id="invite">Invite people to Kestrel Labs</MenuItem>
              <MenuItem id="prefs">Preferences</MenuItem>
              <MenuSection title="Switch workspace"><MenuItem id="northwind">Northwind</MenuItem></MenuSection>
            </Menu>
          </MenuPopover>
        </MenuTrigger>
        <div className="p-3">{search === null ? <Button variant="outline" size="sm" className="w-full justify-start text-muted-foreground" onPress={() => setSearch("")}><Search /> Search Kestrel</Button> : <input autoFocus aria-label="Search messages" placeholder="Search messages…" value={search} onChange={(e) => setSearch(e.target.value)} onKeyDown={(e) => { if (e.key === "Escape") setSearch(null) }} onBlur={() => { if (!search) setSearch(null) }} className="h-8 w-full rounded-md border bg-background px-2.5 text-sm text-foreground outline-none focus:ring-2 focus:ring-ring/40" />}</div>
        <nav aria-label="Channels" className="flex-1 overflow-y-auto px-2 pb-3 text-sm">
          <p className="flex items-center justify-between px-2 py-1.5 text-xs font-medium text-sidebar-foreground/60">Channels<Plus className="size-3.5" /></p>
          {CHANNELS.map((c) => (
            <button key={c.id} type="button" onClick={() => setChannel(c.id)} className={cn("flex w-full items-center gap-2 rounded-md px-2 py-1.5 outline-none hover:bg-sidebar-accent focus-visible:ring-2 focus-visible:ring-sidebar-ring", channel === c.id ? "bg-sidebar-primary text-sidebar-primary-foreground hover:bg-sidebar-primary" : c.unread ? "font-semibold" : "text-sidebar-foreground/75")}>
              {c.private ? <Lock className="size-3.5 opacity-70" /> : <Hash className="size-3.5 opacity-70" />}<span className="flex-1 truncate text-left">{c.name}</span>
              {c.unread && channel !== c.id ? <span className="rounded-full bg-primary px-1.5 text-[11px] font-semibold text-primary-foreground">{c.unread}</span> : null}
            </button>
          ))}
          <p className="mt-4 flex items-center justify-between px-2 py-1.5 text-xs font-medium text-sidebar-foreground/60">Direct messages<Plus className="size-3.5" /></p>
          {DMS.map((d) => <span key={d.name} className="flex items-center gap-2 rounded-md px-2 py-1.5 text-sidebar-foreground/75"><Avatar name={d.name} size="xs" status={d.status} />{d.name}</span>)}
        </nav>
        <div className="flex items-center gap-2 border-t border-sidebar-border p-3"><Avatar name={ME} size="sm" status="online" /><span className="flex-1 text-sm font-medium">{ME}</span><Button variant="ghost" size="icon-sm" aria-label={huddle ? "Leave huddle" : "Huddle"} aria-pressed={huddle} className={cn(huddle && "bg-success/15 text-success")} onPress={() => { setHuddle(!huddle); toast(huddle ? "You left the huddle" : \`Huddle started in #\${ch.name}\`) }}><Headphones /></Button></div>
      </aside>

      <section className={cn("flex min-w-0 flex-1 flex-col", open && "hidden lg:flex")}>
        <header className="flex items-center gap-2 border-b px-4 py-3">
          {ch.private ? <Lock className="size-4 text-muted-foreground" /> : <Hash className="size-4 text-muted-foreground" />}
          <h1 className="font-semibold tracking-tight">{ch.name}</h1>
          <span className="hidden truncate text-sm text-muted-foreground sm:inline">· Shipping the Q1 pricing launch on Jan 14</span>
          <div className="ml-auto flex items-center gap-1"><Badge variant="outline"><Users /> 14</Badge></div>
        </header>
        <div className="min-h-0 flex-1 overflow-y-auto py-4">
          <div className="mb-4 flex items-center gap-3 px-4 text-xs text-muted-foreground"><span className="h-px flex-1 bg-border" /><span className="rounded-full border px-2.5 py-0.5 font-medium">Today</span><span className="h-px flex-1 bg-border" /></div>
          {search ? <p className="px-4 pb-2 text-xs text-muted-foreground">Showing messages matching “{search}”</p> : null}
          {msgs.filter((m) => !search || m.text.toLowerCase().includes(search.toLowerCase())).map((m, i) => {
            const grouped = i > 0 && msgs[i - 1]!.author === m.author && !msgs[i - 1]!.replies
            return (
              <div key={m.id} className={cn("group relative flex gap-3 px-4 py-1 hover:bg-muted/50", !grouped && "mt-3")}>
                {grouped ? <span className="w-9 shrink-0 pt-0.5 text-right text-[10px] text-muted-foreground opacity-0 group-hover:opacity-100">{m.time.replace(" AM", "")}</span> : <Avatar name={m.author} size="sm" shape="square" className="mt-0.5 [&>span]:size-9" />}
                <div className="min-w-0 flex-1">
                  {!grouped ? <p className="flex items-baseline gap-2"><span className="text-sm font-semibold">{m.author}</span><span className="text-xs text-muted-foreground">{m.time}</span></p> : null}
                  <p className="text-[15px] leading-relaxed text-foreground/90">{rich(m.text)}</p>
                  <Reactions msg={m} onToggle={(e) => toggle(m.id, e)} />
                  {m.replies?.length ? (
                    <button type="button" onClick={() => setThread((t) => (t === m.id ? null : m.id))} className="mt-1.5 flex items-center gap-2 rounded-md border border-transparent px-1 py-0.5 text-xs outline-none hover:border-border hover:bg-background focus-visible:ring-2 focus-visible:ring-ring">
                      <span className="flex -space-x-1">{[...new Set(m.replies.map((r) => r.author))].slice(0, 3).map((a) => <Avatar key={a} name={a} size="xs" className="[&>span]:size-5 [&>span]:ring-2 [&>span]:ring-background" />)}</span>
                      <span className="font-semibold text-primary">{m.replies.length} {m.replies.length === 1 ? "reply" : "replies"}</span>
                      <span className="text-muted-foreground">Last reply {m.replies[m.replies.length - 1]!.time}</span>
                    </button>
                  ) : null}
                </div>
                <div className="absolute -top-3 right-4 hidden items-center rounded-lg border bg-popover p-0.5 shadow-sm group-hover:flex group-focus-within:flex">
                  {["👍", "🎉"].map((e) => <Button key={e} size="icon-xs" variant="ghost" aria-label={\`React \${e}\`} onPress={() => toggle(m.id, e)}>{e}</Button>)}
                  <DialogTrigger>
                    <Button size="icon-xs" variant="ghost" aria-label="Add reaction"><SmilePlus /></Button>
                    <Popover placement="bottom end" className="p-0" aria-label="Emoji picker"><EmojiPicker onSelect={(e) => toggle(m.id, e.char)} recentLimit={0} /></Popover>
                  </DialogTrigger>
                  <Button size="icon-xs" variant="ghost" aria-label="Reply in thread" onPress={() => setThread(m.id)}><MessageSquare /></Button>
                </div>
              </div>
            )
          })}
          <div ref={end} />
        </div>
        <div className="p-3 pt-0 sm:p-4 sm:pt-0">
          <form ref={composer} onSubmit={(e) => { e.preventDefault(); send() }} className="rounded-xl border bg-card focus-within:border-ring focus-within:ring-[3px] focus-within:ring-ring/30">
            <div className="flex items-center gap-0.5 border-b px-2 py-1 text-muted-foreground"><Button size="icon-xs" variant="ghost" aria-label="Bold" onPress={() => insert("**", "**", "bold")}><Bold /></Button><Button size="icon-xs" variant="ghost" aria-label="Italic" onPress={() => insert("_", "_", "italic")}><Italic /></Button>
              <MenuTrigger>
                <Button size="icon-xs" variant="ghost" aria-label="Mention"><AtSign /></Button>
                <MenuPopover placement="top start">
                  <Menu aria-label="Mention someone" onAction={(k) => insert(\`@\${String(k)} \`)}>
                    <MenuSection title="Mention">{DMS.map((d) => <MenuItem key={d.name} id={d.name} icon={<Avatar name={d.name} size="xs" />}>{d.name}</MenuItem>)}</MenuSection>
                  </Menu>
                </MenuPopover>
              </MenuTrigger>
            </div>
            {files.length ? <div className="flex flex-wrap gap-1.5 px-3 pt-2">{files.map((f) => <span key={f} className="flex items-center gap-1 rounded-md border bg-background py-0.5 pl-2 pr-0.5 text-xs"><Paperclip className="size-3" />{f}<Button size="icon-xs" variant="ghost" aria-label={\`Remove \${f}\`} className="size-5" onPress={() => setFiles(files.filter((x) => x !== f))}><X /></Button></span>)}</div> : null}
            <TextareaAutosize aria-label={\`Message #\${ch.name}\`} placeholder={\`Message #\${ch.name}\`} value={draft} onChange={setDraft} minRows={1} maxRows={6} onKeyDown={(e) => { if (e.key === "Enter" && !e.shiftKey) { e.preventDefault(); send() } }} textAreaClassName="border-0 bg-transparent shadow-none data-[focused]:ring-0" />
            <div className="flex items-center gap-0.5 px-2 pb-2">
              <MenuTrigger>
                <Button size="icon-xs" variant="ghost" aria-label="Attach"><Paperclip /></Button>
                <MenuPopover placement="top start">
                  <Menu aria-label="Attach" onAction={(k) => { if (k === "upload") fileInput.current?.click(); else setFiles((f) => (f.includes(String(k)) ? f : [...f, String(k)])) }}>
                    <MenuItem id="upload" icon={<Paperclip className="size-4" />}>Upload from computer</MenuItem>
                    <MenuSection title="Recent files">{["pricing-v3.fig", "launch-checklist.pdf"].map((f) => <MenuItem key={f} id={f}>{f}</MenuItem>)}</MenuSection>
                  </Menu>
                </MenuPopover>
              </MenuTrigger>
              <input ref={fileInput} type="file" multiple hidden onChange={(e) => { const l = e.target.files; if (l?.length) setFiles((f) => [...f, ...Array.from(l).map((x) => x.name)]); e.target.value = "" }} />
              <DialogTrigger>
                <Button size="icon-xs" variant="ghost" aria-label="Emoji"><Smile /></Button>
                <Popover placement="top start" className="p-0" aria-label="Emoji picker"><EmojiPicker onSelect={(e) => insert(e.char)} recentLimit={0} /></Popover>
              </DialogTrigger>
              <Button type="submit" size="icon-sm" className="ml-auto" aria-label="Send" isDisabled={!draft.trim() && !files.length}><SendHorizontal /></Button>
            </div>
          </form>
        </div>
      </section>

      {open ? (
        <aside aria-label="Thread" className="flex w-full min-w-0 flex-col border-l lg:w-96 lg:shrink-0">
          <header className="flex items-center gap-2 border-b px-4 py-3"><h2 className="font-semibold tracking-tight">Thread</h2><span className="text-sm text-muted-foreground">#{ch.name}</span><Button variant="ghost" size="icon-sm" className="ml-auto" aria-label="Close thread" onPress={() => setThread(null)}><X /></Button></header>
          <div className="min-h-0 flex-1 overflow-y-auto p-4">
            <div className="flex gap-3"><Avatar name={open.author} size="sm" shape="square" /><div className="min-w-0"><p className="text-sm"><span className="font-semibold">{open.author}</span> <span className="text-xs text-muted-foreground">{open.time}</span></p><p className="text-[15px] leading-relaxed">{rich(open.text)}</p><Reactions msg={open} onToggle={(e) => toggle(open.id, e)} /></div></div>
            <div className="my-4 flex items-center gap-3 text-xs text-muted-foreground">{open.replies?.length ?? 0} replies<span className="h-px flex-1 bg-border" /></div>
            <div className="grid gap-4">{open.replies?.map((r, i) => <div key={i} className="flex animate-fade-in gap-3"><Avatar name={r.author} size="sm" shape="square" /><div className="min-w-0"><p className="text-sm"><span className="font-semibold">{r.author}</span> <span className="text-xs text-muted-foreground">{r.time}</span></p><p className="text-[15px] leading-relaxed">{rich(r.text)}</p></div></div>)}</div>
          </div>
          <form onSubmit={(e) => { e.preventDefault(); sendReply() }} className="m-3 flex items-end gap-1 rounded-xl border p-1.5 focus-within:border-ring focus-within:ring-[3px] focus-within:ring-ring/30">
            <TextareaAutosize aria-label="Reply in thread" placeholder="Reply…" value={threadDraft} onChange={setThreadDraft} minRows={1} maxRows={4} onKeyDown={(e) => { if (e.key === "Enter" && !e.shiftKey) { e.preventDefault(); sendReply() } }} className="flex-1" textAreaClassName="border-0 bg-transparent shadow-none data-[focused]:ring-0" />
            <Button type="submit" size="icon-sm" aria-label="Send reply" isDisabled={!threadDraft.trim()}><SendHorizontal /></Button>
          </form>
        </aside>
      ) : null}
      <Toaster />
    </div>
  )
}
`;export{e as default};