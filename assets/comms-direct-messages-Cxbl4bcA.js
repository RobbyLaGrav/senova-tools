var e=`// SPDX-License-Identifier: MIT
// Copyright (c) 2026 Senova Systems LLC and contributors
"use client"
import * as React from "react"
import { ArrowUp, Camera, Check, CheckCheck, ChevronLeft, Image as ImageIcon, Mic, Phone, Edit3 as PenSquare, Plus, Video } from "@/components/ui/icons"
import { Button } from "@/components/ui/button"
import { Avatar } from "@/components/ui/avatar"
import { SearchField } from "@/components/ui/search-field"
import { Input } from "@/components/ui/text-field"
import { Menu, MenuItem, MenuPopover, MenuSection, MenuTrigger } from "@/components/ui/menu"
import { cn, scrollWithin } from "@/lib/utils"
import { Toaster, toast } from "@/components/ui/toast"
import type { Meta } from "@/lib/meta"

export const meta = {
  title: "Direct messages: conversation list and chat",
  description: "Mobile-first messaging: a searchable conversation list with presence, unread counts and typing previews, and an iMessage-style thread with grouped bubbles, read receipts, a photo message and composer.",
  category: "Communication",
  tags: ["messages", "dm", "chat", "mobile", "inbox", "conversation", "messenger"],
  agent: "Use for 1:1 messaging. On phones the list and thread are separate screens; from md they sit side by side. Replace CONVOS and wire send() to your realtime API.",
  height: 780,
} satisfies Meta

interface Msg { id: number; me?: boolean; text?: string; photo?: string; time: string }
interface Convo { id: string; name: string; status: "online" | "away" | "offline"; last: string; time: string; unread?: number; typing?: boolean; msgs: Msg[] }

const CONVOS: Convo[] = [
  { id: "c1", name: "Noor Rahman", status: "online", last: "That spot near the harbor?", time: "2m", unread: 2, typing: true, msgs: [
    { id: 1, text: "Are we still on for Saturday?", time: "10:02" },
    { id: 2, me: true, text: "Yes! Climbing in the morning, then lunch?", time: "10:04" },
    { id: 3, me: true, text: "I booked the 9:30 slot for both of us", time: "10:04" },
    { id: 4, photo: "from-sky-300 via-cyan-200 to-amber-200", time: "10:11" },
    { id: 5, text: "Found this place for after 😍", time: "10:11" },
    { id: 6, text: "That spot near the harbor?", time: "10:12" },
  ] },
  { id: "c2", name: "Jonas Weber", status: "away", last: "You: sending the deck tonight", time: "1h", msgs: [{ id: 1, me: true, text: "sending the deck tonight", time: "9:01" }] },
  { id: "c3", name: "Mom", status: "offline", last: "Call me when you land ❤️", time: "Yesterday", unread: 1, msgs: [{ id: 1, text: "Call me when you land ❤️", time: "18:40" }] },
  { id: "c4", name: "Climbing crew", status: "online", last: "Ava: new route set on the north wall", time: "Tue", msgs: [{ id: 1, text: "new route set on the north wall", time: "Tue" }] },
  { id: "c5", name: "Lucas Ferreira", status: "offline", last: "You: haha fair enough", time: "Mon", msgs: [{ id: 1, me: true, text: "haha fair enough", time: "Mon" }] },
]

export default function CommsDirectMessages() {
  const [convos, setConvos] = React.useState(CONVOS)
  const [active, setActive] = React.useState<string | null>("c1")
  const [q, setQ] = React.useState("")
  const [draft, setDraft] = React.useState("")
  const end = React.useRef<HTMLDivElement>(null)
  const c = convos.find((x) => x.id === active)
  React.useEffect(() => { scrollWithin(end.current, "end") }, [c?.msgs.length, active])

  const open = (id: string) => { setActive(id); setConvos((all) => all.map((x) => (x.id === id ? { ...x, unread: 0 } : x))) }
  const send = () => {
    if (!draft.trim() || !c) return
    const text = draft.trim()
    setConvos((all) => all.map((x) => (x.id === c.id ? { ...x, typing: false, last: \`You: \${text}\`, time: "now", msgs: [...x.msgs, { id: Date.now(), me: true, text, time: "now" }] } : x)))
    setDraft("")
  }
  const list = convos.filter((x) => x.name.toLowerCase().includes(q.toLowerCase()))
  const [call, setCall] = React.useState<"voice" | "video" | null>(null)
  const [recording, setRecording] = React.useState(false)
  const push = (m: Omit<Msg, "id" | "time" | "me">, last: string) => {
    if (!c) return
    setConvos((all) => all.map((x) => (x.id === c.id ? { ...x, typing: false, last: \`You: \${last}\`, time: "now", msgs: [...x.msgs, { id: Date.now(), me: true, time: "now", ...m }] } : x)))
  }
  const startChat = (name: string) => {
    const existing = convos.find((x) => x.name === name)
    if (existing) return open(existing.id)
    const id = \`n-\${Date.now()}\`
    setConvos((all) => [{ id, name, status: "online", last: "Say hi 👋", time: "now", msgs: [] }, ...all])
    setActive(id)
  }

  return (
    <div className="flex h-[780px] justify-center bg-muted/40 md:p-6">
      <div className="flex w-full max-w-5xl overflow-hidden bg-background md:rounded-3xl md:border md:shadow-xl">
        <section aria-label="Conversations" className={cn("w-full flex-col md:flex md:w-80 md:shrink-0 md:border-r", c ? "hidden" : "flex")}>
          <div className="flex items-center justify-between px-4 pb-2 pt-5">
            <h1 className="text-2xl font-bold tracking-tight">Messages</h1>
            <MenuTrigger>
              <Button variant="ghost" size="icon-sm" aria-label="New message"><PenSquare /></Button>
              <MenuPopover placement="bottom end">
                <Menu aria-label="New message to" onAction={(k) => startChat(String(k))}>
                  <MenuSection title="New message to">
                    {["Noah Kim", "Priya Shah", "Elena Marsh"].map((n) => <MenuItem key={n} id={n} icon={<Avatar name={n} size="xs" />}>{n}</MenuItem>)}
                  </MenuSection>
                </Menu>
              </MenuPopover>
            </MenuTrigger>
          </div>
          <div className="px-4 pb-3"><SearchField aria-label="Search" placeholder="Search" pill size="sm" value={q} onChange={setQ} /></div>
          <div className="flex gap-3 overflow-x-auto px-4 pb-3 [scrollbar-width:none]">
            {convos.filter((x) => x.status === "online").map((x) => (
              <button key={x.id} type="button" onClick={() => open(x.id)} className="flex w-14 shrink-0 flex-col items-center gap-1 rounded-lg outline-none focus-visible:ring-2 focus-visible:ring-ring">
                <Avatar name={x.name} size="lg" status="online" /><span className="w-full truncate text-center text-[11px] text-muted-foreground">{x.name.split(" ")[0]}</span>
              </button>
            ))}
          </div>
          <ul className="min-h-0 flex-1 overflow-y-auto px-2 pb-2">
            {list.map((x) => (
              <li key={x.id}>
                <button type="button" onClick={() => open(x.id)} className={cn("flex w-full items-center gap-3 rounded-xl px-2 py-2.5 text-left outline-none transition-colors hover:bg-accent/60 focus-visible:ring-2 focus-visible:ring-ring", active === x.id && "md:bg-accent")}>
                  <Avatar name={x.name} size="md" status={x.status === "offline" ? undefined : x.status} />
                  <span className="min-w-0 flex-1">
                    <span className="flex items-baseline gap-2"><span className={cn("min-w-0 flex-1 truncate text-sm", x.unread ? "font-semibold" : "font-medium")}>{x.name}</span><span className="shrink-0 text-xs text-muted-foreground">{x.time}</span></span>
                    <span className="flex items-center gap-2">
                      <span className={cn("min-w-0 flex-1 truncate text-sm", x.typing ? "italic text-primary" : x.unread ? "text-foreground" : "text-muted-foreground")}>{x.typing ? "typing…" : x.last}</span>
                      {x.unread ? <span className="flex size-5 shrink-0 items-center justify-center rounded-full bg-primary text-[11px] font-semibold text-primary-foreground">{x.unread}</span> : null}
                    </span>
                  </span>
                </button>
              </li>
            ))}
          </ul>
        </section>

        {c ? (
          <section aria-label={\`Conversation with \${c.name}\`} className="flex min-w-0 flex-1 animate-fade-in flex-col">
            <header className="flex items-center gap-2 border-b px-2 py-2.5 sm:px-4">
              <Button variant="ghost" size="icon-sm" aria-label="Back" className="md:hidden" onPress={() => setActive(null)}><ChevronLeft className="!size-5" /></Button>
              <Avatar name={c.name} size="sm" status={c.status === "offline" ? undefined : c.status} />
              <div className="min-w-0 flex-1"><p className="truncate text-sm font-semibold">{c.name}</p><p className="text-xs text-muted-foreground">{c.typing ? "typing…" : c.status === "online" ? "Active now" : c.status === "away" ? "Away" : "Last seen recently"}</p></div>
              <Button variant="ghost" size="icon-sm" aria-label="Voice call" aria-pressed={call === "voice"} onPress={() => setCall("voice")}><Phone /></Button>
              <Button variant="ghost" size="icon-sm" aria-label="Video call" aria-pressed={call === "video"} onPress={() => setCall("video")}><Video /></Button>
            </header>
            {call ? (
              <div role="status" className="flex animate-fade-in items-center gap-3 border-b bg-success/10 px-4 py-2 text-sm">
                <span className="size-2 animate-pulse rounded-full bg-success" />
                <span className="min-w-0 flex-1 truncate">{call === "video" ? "Video" : "Voice"} calling {c.name}…</span>
                <Button size="xs" variant="destructive" onPress={() => { setCall(null); toast(\`Call with \${c.name} ended\`) }}>End</Button>
              </div>
            ) : null}
            <div className="min-h-0 flex-1 overflow-y-auto px-3 py-4 sm:px-6">
              <p className="mb-4 text-center text-xs text-muted-foreground">Today</p>
              <div className="grid gap-0.5">
                {c.msgs.map((m, i) => {
                  const prev = c.msgs[i - 1]
                  const next = c.msgs[i + 1]
                  const first = !prev || !!prev.me !== !!m.me
                  const last = !next || !!next.me !== !!m.me
                  return (
                    <div key={m.id} className={cn("flex", m.me ? "justify-end" : "justify-start", first && i > 0 && "mt-3")}>
                      {m.photo ? (
                        <div className={cn("relative aspect-[4/3] w-56 overflow-hidden rounded-2xl bg-gradient-to-br sm:w-64", m.photo)}>
                          <span className="absolute bottom-0 left-0 right-0 h-1/3 bg-gradient-to-t from-sky-700/40" />
                          <span className="absolute right-8 top-6 size-8 rounded-full bg-amber-100/90 blur-[1px]" />
                          <span className="absolute bottom-6 left-6 h-10 w-20 rounded-t-lg bg-white/70" />
                        </div>
                      ) : (
                        <p className={cn("max-w-[78%] px-3.5 py-2 text-[15px] leading-snug", m.me ? "bg-primary text-primary-foreground" : "bg-muted", "rounded-[20px]", m.me ? cn(!first && "rounded-tr-md", !last && "rounded-br-md") : cn(!first && "rounded-tl-md", !last && "rounded-bl-md"))}>{m.text}</p>
                      )}
                    </div>
                  )
                })}
                {c.msgs[c.msgs.length - 1]?.me ? <p className="mt-1 flex items-center justify-end gap-1 text-[11px] text-muted-foreground"><CheckCheck className="size-3.5 text-primary" />Read</p> : null}
                {c.typing ? <div className="mt-3 flex w-fit gap-1 rounded-full bg-muted px-3.5 py-3" aria-label={\`\${c.name} is typing\`}>{[0, 1, 2].map((d) => <span key={d} className="size-1.5 animate-bounce rounded-full bg-muted-foreground/60" style={{ animationDelay: \`\${d * 0.15}s\` }} />)}</div> : null}
              </div>
              <div ref={end} />
            </div>
            <form onSubmit={(e) => { e.preventDefault(); send() }} className="flex items-center gap-1.5 border-t p-2.5">
              <MenuTrigger>
                <Button variant="ghost" size="icon-sm" aria-label="More" className="rounded-full"><Plus /></Button>
                <MenuPopover placement="top start">
                  <Menu aria-label="Share" onAction={(k) => (k === "loc" ? push({ text: "📍 Shared a location · Harbor Market" }, "shared a location") : k === "file" ? push({ text: "📎 trip-itinerary.pdf" }, "sent a file") : push({ text: "📊 Poll: Dinner at 7 or 8?" }, "started a poll"))}>
                    <MenuItem id="loc">Location</MenuItem>
                    <MenuItem id="file">File</MenuItem>
                    <MenuItem id="poll">Poll</MenuItem>
                  </Menu>
                </MenuPopover>
              </MenuTrigger>
              <Button variant="ghost" size="icon-sm" aria-label="Camera" className="hidden rounded-full sm:inline-flex" onPress={() => push({ photo: "from-rose-200 via-orange-100 to-amber-300" }, "sent a photo")}><Camera /></Button>
              <Button variant="ghost" size="icon-sm" aria-label="Photo" className="hidden rounded-full sm:inline-flex" onPress={() => push({ photo: "from-emerald-200 via-teal-100 to-sky-300" }, "sent a photo")}><ImageIcon /></Button>
              <div className="flex flex-1 items-center rounded-full border bg-background pl-4 pr-1 focus-within:border-ring focus-within:ring-[3px] focus-within:ring-ring/30">
                <Input aria-label="Message" placeholder={recording ? "Recording… tap the mic to send" : "Message"} value={draft} onChange={(e) => setDraft(e.target.value)} className="h-9 border-0 bg-transparent px-0 shadow-none data-[focused]:ring-0" />
                {draft.trim() ? <Button type="submit" size="icon-xs" aria-label="Send" className="rounded-full"><ArrowUp /></Button> : <Button size="icon-xs" variant="ghost" aria-label={recording ? "Send voice message" : "Voice message"} aria-pressed={recording} className={cn("rounded-full", recording && "animate-pulse bg-destructive/10 text-destructive")} onPress={() => { if (recording) push({ text: "🎤 Voice message · 0:04" }, "voice message"); setRecording((r) => !r) }}><Mic /></Button>}
              </div>
            </form>
          </section>
        ) : (
          <div className="hidden flex-1 flex-col items-center justify-center gap-2 text-sm text-muted-foreground md:flex"><Check className="size-5" />Select a conversation</div>
        )}
      </div>
      <Toaster />
    </div>
  )
}
`;export{e as default};