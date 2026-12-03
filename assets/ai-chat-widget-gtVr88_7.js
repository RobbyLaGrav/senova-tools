var e=`// SPDX-License-Identifier: MIT
// Copyright (c) 2026 Senova Systems LLC and contributors
"use client"
import * as React from "react"
import { ArrowUp, ChevronDown, MessageCircle, Paperclip, Sparkles, ThumbsDown, ThumbsUp, X } from "@/components/ui/icons"
import { Button } from "@/components/ui/button"
import { Avatar, AvatarGroup } from "@/components/ui/avatar"
import { Input } from "@/components/ui/text-field"
import { cn, scrollWithin } from "@/lib/utils"
import type { Meta } from "@/lib/meta"

export const meta = {
  title: "Chat widget: floating support bubble",
  description: "A website support widget: floating launcher with unread badge that opens a compact AI chat with team avatars, reply time, quick replies, typing indicator, handoff to a human and rating.",
  category: "AI",
  tags: ["ai", "chat widget", "support", "intercom", "launcher", "help", "customer service"],
  agent: "Embed on marketing or app pages. Replace botReply() with your support bot API and QUICK_REPLIES with your top intents; 'Talk to a person' should create a ticket.",
  height: 760,
} satisfies Meta

type Msg = { id: number; from: "bot" | "user" | "agent"; text: string }
const TEAM = ["Nina Patel", "Leo Martins", "Ana Costa"]
const QUICK_REPLIES = ["Track my order", "Change my plan", "Talk to a person"]
const REPLIES: Record<string, string> = {
  "Track my order": "Order #BK-20418 shipped yesterday with DHL and should arrive Monday, Dec 1. Want the tracking link?",
  "Change my plan": "You're on Beacon Starter. Upgrading to Growth adds 5 seats and live chat. I can switch you now and prorate today's charge.",
  "Talk to a person": "Connecting you with the team. Nina usually replies in about 2 minutes.",
}

export default function AiChatWidget() {
  const [open, setOpen] = React.useState(true)
  const [msgs, setMsgs] = React.useState<Msg[]>([{ id: 1, from: "bot", text: "Hi Sam 👋 I'm Beacon's assistant. I can track orders, answer billing questions, or get you to a human." }])
  const [typing, setTyping] = React.useState(false)
  const [draft, setDraft] = React.useState("")
  const [unread, setUnread] = React.useState(0)
  const [rated, setRated] = React.useState<"up" | "down" | null>(null)
  const end = React.useRef<HTMLDivElement>(null)
  React.useEffect(() => { scrollWithin(end.current, "nearest") }, [msgs, typing])

  const send = (text: string) => {
    if (!text.trim()) return
    setMsgs((m) => [...m, { id: Date.now(), from: "user", text }])
    setDraft("")
    setTyping(true)
    setTimeout(() => {
      setTyping(false)
      setMsgs((m) => [...m, { id: Date.now() + 1, from: text === "Talk to a person" ? "agent" : "bot", text: REPLIES[text] ?? "Thanks! I've noted that. Is there anything else I can help you with today?" }])
      if (!open) setUnread((u) => u + 1)
    }, 1200)
  }

  return (
    <div className="relative min-h-[760px] overflow-hidden bg-muted/40">
      <div aria-hidden className="mx-auto max-w-5xl px-6 py-10 opacity-70">
        <div className="flex items-center justify-between"><span className="flex items-center gap-2 font-semibold"><span className="size-6 rounded-full bg-primary" />Beacon</span><span className="flex gap-6 text-sm text-muted-foreground"><span>Shop</span><span>Help</span><span>Account</span></span></div>
        <div className="mt-16 max-w-md space-y-4"><div className="h-9 w-3/4 rounded-lg bg-foreground/10" /><div className="h-9 w-1/2 rounded-lg bg-foreground/10" /><div className="h-3 w-full rounded bg-foreground/5" /><div className="h-3 w-5/6 rounded bg-foreground/5" /><div className="mt-6 h-10 w-36 rounded-lg bg-primary/30" /></div>
        <div className="mt-16 grid grid-cols-3 gap-4">{[0, 1, 2].map((i) => <div key={i} className="aspect-[4/3] rounded-xl bg-foreground/[0.06]" />)}</div>
      </div>

      <div className="absolute bottom-24 right-4 left-4 flex justify-end sm:left-auto sm:right-6">
        {open ? (
          <section aria-label="Support chat" className="flex h-[560px] max-h-[calc(100%-1rem)] w-full animate-rise flex-col overflow-hidden rounded-3xl border bg-background shadow-2xl sm:w-[380px]">
            <header className="relative bg-gradient-to-br from-brand-from to-brand-to px-5 pb-5 pt-4 text-white">
              <div className="flex items-center justify-between">
                <AvatarGroup people={TEAM.map((name) => ({ name }))} size="sm" className="[&_span]:ring-white/40" />
                <Button variant="ghost" size="icon-sm" aria-label="Minimize chat" className="text-white data-[hovered]:bg-white/15 data-[hovered]:text-white" onPress={() => setOpen(false)}><ChevronDown /></Button>
              </div>
              <p className="mt-3 text-lg font-semibold tracking-tight">Questions? We're here.</p>
              <p className="text-sm text-white/80">AI answers instantly · team replies in ~2 min</p>
            </header>
            <div className="min-h-0 flex-1 space-y-3 overflow-y-auto px-4 py-4">
              {msgs.map((m) => (
                <div key={m.id} className={cn("flex animate-fade-in items-end gap-2", m.from === "user" && "justify-end")}>
                  {m.from === "bot" ? <span className="flex size-7 shrink-0 items-center justify-center rounded-full bg-primary/10 text-primary"><Sparkles className="size-3.5" /></span> : m.from === "agent" ? <Avatar name="Nina Patel" size="xs" className="[&>span]:size-7" /> : null}
                  <div className={cn("max-w-[78%] rounded-2xl px-3.5 py-2 text-sm leading-relaxed", m.from === "user" ? "rounded-br-md bg-primary text-primary-foreground" : "rounded-bl-md bg-muted")}>{m.text}</div>
                </div>
              ))}
              {typing ? (
                <div className="flex items-end gap-2"><span className="flex size-7 items-center justify-center rounded-full bg-primary/10 text-primary"><Sparkles className="size-3.5" /></span>
                  <div className="flex gap-1 rounded-2xl rounded-bl-md bg-muted px-3.5 py-3" aria-label="Assistant is typing">{[0, 1, 2].map((i) => <span key={i} className="size-1.5 animate-bounce rounded-full bg-muted-foreground/60" style={{ animationDelay: \`\${i * 0.15}s\` }} />)}</div>
                </div>
              ) : null}
              {msgs.length === 1 && !typing ? (
                <div className="flex flex-wrap justify-end gap-1.5 pt-1">
                  {QUICK_REPLIES.map((q) => <Button key={q} size="sm" variant="outline" className="rounded-full border-primary/30 text-primary" onPress={() => send(q)}>{q}</Button>)}
                </div>
              ) : null}
              {msgs.length > 2 && !typing ? (
                <div className="flex items-center justify-center gap-2 pt-2 text-xs text-muted-foreground">
                  {rated ? "Thanks for the feedback" : <>Was this helpful?
                    <Button size="icon-xs" variant="ghost" aria-label="Helpful" onPress={() => setRated("up")}><ThumbsUp /></Button>
                    <Button size="icon-xs" variant="ghost" aria-label="Not helpful" onPress={() => setRated("down")}><ThumbsDown /></Button></>}
                </div>
              ) : null}
              <div ref={end} />
            </div>
            <form onSubmit={(e) => { e.preventDefault(); send(draft) }} className="flex items-center gap-1 border-t p-2.5">
              <Button variant="ghost" size="icon-sm" aria-label="Attach a file"><Paperclip /></Button>
              <Input aria-label="Message" placeholder="Type your message…" value={draft} onChange={(e) => setDraft(e.target.value)} className="h-9 border-0 bg-transparent px-1 shadow-none data-[focused]:ring-0" />
              <Button type="submit" size="icon-sm" aria-label="Send" className="rounded-full" isDisabled={!draft.trim()}><ArrowUp /></Button>
            </form>
            <p className="pb-2 text-center text-[10px] text-muted-foreground">Powered by Beacon AI</p>
          </section>
        ) : null}
      </div>

      <Button
        aria-label={open ? "Close chat" : "Open chat"}
        onPress={() => { setOpen(!open); setUnread(0) }}
        className="absolute bottom-6 right-4 size-14 rounded-full bg-gradient-to-br from-brand-from to-brand-to p-0 text-white shadow-xl shadow-brand-to/30 data-[hovered]:brightness-110 sm:right-6 [&_svg]:size-6"
      >
        <span className={cn("absolute transition-all duration-300", open ? "rotate-0 opacity-100" : "rotate-90 opacity-0")}><X /></span>
        <span className={cn("absolute transition-all duration-300", open ? "-rotate-90 opacity-0" : "rotate-0 opacity-100")}><MessageCircle /></span>
        {!open && unread ? <span className="absolute -right-0.5 -top-0.5 flex size-5 items-center justify-center rounded-full bg-destructive text-[11px] font-semibold ring-2 ring-background">{unread}</span> : null}
      </Button>
    </div>
  )
}
`;export{e as default};