var e=`// SPDX-License-Identifier: MIT
// Copyright (c) 2026 Senova Systems LLC and contributors
"use client"
import * as React from "react"
import { Archive, AtSign, CheckCheck, ChevronLeft, Clock, Inbox, Mail, MessageSquare, MoreHorizontal, Paperclip, Phone, Send, Smile, Sparkles, Star, Tag, UserPlus } from "@/components/ui/icons"
import { ListBox as AriaListBox, ListBoxItem as AriaListBoxItem } from "react-aria-components"
import { Avatar, AvatarGroup } from "@/components/ui/avatar"
import { Badge } from "@/components/ui/badge"
import { Button } from "@/components/ui/button"
import { SegmentedControl, SegmentedControlItem } from "@/components/ui/segmented-control"
import { DescriptionList, DescriptionItem } from "@/components/ui/description-list"
import { Select, SelectItem } from "@/components/ui/select"
import { cn } from "@/lib/utils"
import type { Meta } from "@/lib/meta"

export const meta = {
  title: "Shared inbox: conversations, thread and customer",
  description: "A three-pane shared inbox across email and SMS: filterable conversation list, message thread with internal notes and a reply composer, and a customer context sidebar.",
  category: "CRM",
  tags: ["crm", "inbox", "shared inbox", "conversations", "support", "sms", "email", "helpdesk"],
  agent: "Use as /inbox. Replace CONVERSATIONS and their messages. Sending appends to the thread locally; switch Reply/Note to post an internal note. The customer pane hides below xl.",
  height: 800,
} satisfies Meta

type Channel = "email" | "sms"
interface Message { id: string; from: "customer" | "agent" | "note"; author: string; text: string; time: string }
interface Conversation {
  id: string
  customer: string
  channel: Channel
  subject: string
  unread: boolean
  status: "open" | "snoozed" | "closed"
  assignee: string
  time: string
  tags: string[]
  plan: string
  ltv: string
  address: string
  messages: Message[]
}

const TEAM = ["Maya Chen", "Diego Alvarez", "Priya Raman", "Tom Becker"]

const CONVERSATIONS: Conversation[] = [
  {
    id: "c1", customer: "Noah Fischer", channel: "sms", subject: "Can the crew come an hour later Friday?", unread: true, status: "open", assignee: "Priya Raman", time: "9:41", tags: ["Reschedule"], plan: "Weekly standard", ltv: "$6,240", address: "1802 Kenwood Ave",
    messages: [
      { id: "m1", from: "customer", author: "Noah Fischer", text: "Hi! Any chance the crew can come at 12 instead of 11 this Friday? We have a plumber until noon.", time: "9:38" },
      { id: "m2", from: "note", author: "Priya Raman", text: "Crew A has a gap 12–3 on Friday — @Tom Becker can you confirm?", time: "9:40" },
      { id: "m3", from: "customer", author: "Noah Fischer", text: "Also the guest bath needs extra attention, we had visitors all week.", time: "9:41" },
    ],
  },
  {
    id: "c2", customer: "Marcus Bell", channel: "email", subject: "Re: COI and background checks", unread: true, status: "open", assignee: "Maya Chen", time: "8:15", tags: ["Commercial", "Sales"], plan: "Prospect · Office 3×/wk", ltv: "—", address: "200 Lavaca St #900",
    messages: [
      { id: "m1", from: "agent", author: "Maya Chen", text: "Hi Marcus — attached is our certificate of insurance naming Bell & Rowe as additional insured. All staff are background-checked and bonded.", time: "Yesterday" },
      { id: "m2", from: "customer", author: "Marcus Bell", text: "Perfect, thanks Maya. Can we do a trial clean next Tuesday evening before we sign?", time: "8:15" },
    ],
  },
  {
    id: "c3", customer: "Amara Nwosu", channel: "email", subject: "Unit 4B — carpet stain still visible", unread: false, status: "open", assignee: "Tom Becker", time: "Yesterday", tags: ["Re-clean"], plan: "Move-outs · Net 30", ltv: "$14,900", address: "2200 Oakridge Dr",
    messages: [
      { id: "m1", from: "customer", author: "Amara Nwosu", text: "The carpet in the 4B bedroom still has a faint stain near the closet. Could someone take another look before Thursday's showing?", time: "Yesterday" },
      { id: "m2", from: "agent", author: "Tom Becker", text: "Sorry about that, Amara. We'll send Crew B back Wednesday morning at no charge.", time: "Yesterday" },
    ],
  },
  { id: "c4", customer: "Sofia Marchetti", channel: "sms", subject: "Thank you! The house looks amazing", unread: false, status: "closed", assignee: "Priya Raman", time: "Mon", tags: ["Praise"], plan: "Bi-weekly standard", ltv: "$4,680", address: "4512 Avenue F", messages: [{ id: "m1", from: "customer", author: "Sofia Marchetti", text: "Thank you! The house looks amazing. Lucía is a star.", time: "Mon" }] },
  { id: "c5", customer: "Jordan Pike", channel: "email", subject: "Quote for nightly sanitation", unread: false, status: "snoozed", assignee: "Tom Becker", time: "Sun", tags: ["Sales", "Medical"], plan: "Prospect", ltv: "—", address: "Mueller", messages: [{ id: "m1", from: "customer", author: "Jordan Pike", text: "Following up on the quote for nightly sanitation — do you use EPA List N disinfectants?", time: "Sun" }] },
]

export default function CrmInboxConversations() {
  const [convs, setConvs] = React.useState(CONVERSATIONS)
  const [selected, setSelected] = React.useState("c1")
  const [view, setView] = React.useState("open")
  const [mode, setMode] = React.useState("reply")
  const [draft, setDraft] = React.useState("")
  const [showThread, setShowThread] = React.useState(false)
  const conv = convs.find((c) => c.id === selected)!
  const list = convs.filter((c) => (view === "open" ? c.status === "open" : view === "mine" ? c.assignee === "Priya Raman" : c.status !== "open"))

  const patch = (id: string, p: Partial<Conversation>) => setConvs((all) => all.map((c) => (c.id === id ? { ...c, ...p } : c)))
  const send = () => {
    if (!draft.trim()) return
    patch(conv.id, { messages: [...conv.messages, { id: \`m\${Date.now()}\`, from: mode === "note" ? "note" : "agent", author: "Priya Raman", text: draft.trim(), time: "Now" }] })
    setDraft("")
  }

  return (
    <div className="flex h-[800px] bg-background text-foreground">
      {/* Conversation list */}
      <aside className={cn("w-full shrink-0 flex-col border-r md:flex md:w-80", showThread ? "hidden" : "flex")}>
        <div className="flex items-center gap-2 px-4 pb-2 pt-4">
          <Inbox className="size-4 text-muted-foreground" />
          <h1 className="font-semibold tracking-tight">Shared inbox</h1>
          <Badge size="sm" variant="soft" className="ml-auto">{convs.filter((c) => c.unread).length} new</Badge>
        </div>
        <div className="px-4 pb-3">
          <SegmentedControl aria-label="Inbox view" size="sm" value={view} onChange={setView} fullWidth>
            <SegmentedControlItem value="open">Open</SegmentedControlItem>
            <SegmentedControlItem value="mine">Mine</SegmentedControlItem>
            <SegmentedControlItem value="done">Done</SegmentedControlItem>
          </SegmentedControl>
        </div>
        <AriaListBox
          aria-label="Conversations"
          items={list}
          selectionMode="single"
          selectedKeys={[selected]}
          onSelectionChange={(k) => { const v = [...k][0]; if (v) { setSelected(String(v)); patch(String(v), { unread: false }); setShowThread(true) } }}
          className="flex-1 overflow-y-auto border-t outline-none"
          renderEmptyState={() => <p className="p-8 text-center text-sm text-muted-foreground">All caught up.</p>}
        >
          {(c) => (
            <AriaListBoxItem id={c.id} textValue={c.customer} className="relative flex cursor-default gap-3 border-b px-4 py-3 outline-none transition-colors data-[hovered]:bg-muted/50 data-[selected]:bg-primary/[0.06] data-[focus-visible]:ring-2 data-[focus-visible]:ring-inset data-[focus-visible]:ring-ring">
              {c.unread ? <span className="absolute left-1.5 top-5 size-1.5 rounded-full bg-primary" aria-label="Unread" /> : null}
              <Avatar name={c.customer} size="sm" />
              <div className="min-w-0 flex-1">
                <div className="flex items-center gap-1.5">
                  <span className={cn("truncate text-sm", c.unread ? "font-semibold" : "font-medium")}>{c.customer}</span>
                  {c.channel === "sms" ? <MessageSquare className="size-3 shrink-0 text-muted-foreground" /> : <Mail className="size-3 shrink-0 text-muted-foreground" />}
                  <span className="ml-auto shrink-0 text-[11px] text-muted-foreground">{c.time}</span>
                </div>
                <div className={cn("truncate text-xs", c.unread ? "text-foreground" : "text-muted-foreground")}>{c.subject}</div>
                <div className="mt-1.5 flex items-center gap-1">
                  {c.tags.map((t) => <Badge key={t} size="sm" variant="outline">{t}</Badge>)}
                  {c.status === "snoozed" ? <Clock className="ml-auto size-3 text-muted-foreground" /> : null}
                </div>
              </div>
            </AriaListBoxItem>
          )}
        </AriaListBox>
      </aside>

      {/* Thread */}
      <section className={cn("min-w-0 flex-1 flex-col md:flex", showThread ? "flex" : "hidden")}>
        <header className="flex items-center gap-3 border-b px-5 py-3">
          <Button variant="ghost" size="icon-sm" aria-label="Back to conversations" className="-ml-2 md:hidden" onPress={() => setShowThread(false)}><ChevronLeft /></Button>
          <div className="min-w-0 flex-1">
            <h2 className="truncate font-semibold tracking-tight">{conv.subject}</h2>
            <p className="text-xs text-muted-foreground">{conv.customer} · via {conv.channel === "sms" ? "SMS (512) 555-0177" : "email"}</p>
          </div>
          <Select aria-label="Assignee" selectedKey={conv.assignee} onSelectionChange={(k) => patch(conv.id, { assignee: String(k) })} className="hidden w-44 lg:flex [&_button]:h-8 [&_button]:min-w-0">
            {TEAM.map((t) => <SelectItem key={t} id={t} textValue={t}><span className="flex items-center gap-2"><Avatar name={t} size="xs" />{t}</span></SelectItem>)}
          </Select>
          <Button variant="ghost" size="icon-sm" aria-label="Snooze" onPress={() => patch(conv.id, { status: "snoozed" })}><Clock /></Button>
          <Button variant="outline" size="sm" onPress={() => patch(conv.id, { status: conv.status === "closed" ? "open" : "closed" })}><CheckCheck /> {conv.status === "closed" ? "Reopen" : "Close"}</Button>
        </header>

        <div className="flex flex-1 flex-col gap-4 overflow-y-auto bg-muted/20 px-5 py-6">
          {conv.messages.map((m) =>
            m.from === "note" ? (
              <div key={m.id} className="mx-auto w-full max-w-xl rounded-xl border border-warning/30 bg-warning/10 px-4 py-3 text-sm">
                <div className="mb-1 flex items-center gap-2 text-xs font-medium text-warning-foreground dark:text-warning"><AtSign className="size-3.5" /> Internal note · {m.author} · {m.time}</div>
                {m.text}
              </div>
            ) : (
              <div key={m.id} className={cn("flex max-w-[80%] gap-2.5", m.from === "agent" && "flex-row-reverse self-end")}>
                <Avatar name={m.author} size="sm" className="mt-0.5" />
                <div>
                  <div className={cn("rounded-2xl px-4 py-2.5 text-sm leading-relaxed shadow-xs", m.from === "agent" ? "rounded-tr-sm bg-primary text-primary-foreground" : "rounded-tl-sm border bg-card")}>{m.text}</div>
                  <div className={cn("mt-1 text-[11px] text-muted-foreground", m.from === "agent" && "text-right")}>{m.author} · {m.time}</div>
                </div>
              </div>
            ),
          )}
        </div>

        <form className="border-t p-3" onSubmit={(e) => { e.preventDefault(); send() }}>
          <div className={cn("rounded-xl border bg-card shadow-xs transition-colors focus-within:ring-[3px]", mode === "note" ? "border-warning/40 bg-warning/[0.06] focus-within:ring-warning/30" : "focus-within:border-ring focus-within:ring-ring/40")}>
            <div className="flex items-center gap-2 px-3 pt-2">
              <SegmentedControl aria-label="Compose mode" size="sm" value={mode} onChange={setMode}>
                <SegmentedControlItem value="reply">Reply</SegmentedControlItem>
                <SegmentedControlItem value="note">Internal note</SegmentedControlItem>
              </SegmentedControl>
              <Button variant="ghost" size="xs" className="ml-auto text-primary" onPress={() => setDraft("Hi Noah — no problem at all! We've moved Friday's visit to 12:00 and added extra time for the guest bath. See you then!")}><Sparkles /> Draft reply</Button>
            </div>
            <textarea
              aria-label="Message"
              value={draft}
              onChange={(e) => setDraft(e.target.value)}
              onKeyDown={(e) => { if (e.key === "Enter" && (e.metaKey || e.ctrlKey)) { e.preventDefault(); send() } }}
              placeholder={mode === "note" ? "Only your team sees this. @mention to notify." : \`Reply to \${conv.customer.split(" ")[0]}…\`}
              className="block h-20 w-full resize-none bg-transparent px-3 py-2 text-sm outline-none placeholder:text-muted-foreground/70"
            />
            <div className="flex items-center gap-1 px-2 pb-2">
              <Button variant="ghost" size="icon-xs" aria-label="Attach"><Paperclip /></Button>
              <Button variant="ghost" size="icon-xs" aria-label="Emoji"><Smile /></Button>
              <span className="ml-auto hidden text-[11px] text-muted-foreground sm:inline">⌘↵ to send</span>
              <Button type="submit" size="sm" isDisabled={!draft.trim()}><Send /> {mode === "note" ? "Add note" : "Send"}</Button>
            </div>
          </div>
        </form>
      </section>

      {/* Customer */}
      <aside className="hidden w-72 shrink-0 flex-col gap-5 overflow-y-auto border-l p-5 xl:flex">
        <div className="flex flex-col items-center text-center">
          <Avatar name={conv.customer} size="xl" />
          <div className="mt-3 font-semibold">{conv.customer}</div>
          <div className="text-xs text-muted-foreground">{conv.address}</div>
          <div className="mt-3 flex gap-2">
            <Button variant="outline" size="icon-sm" aria-label="Call"><Phone /></Button>
            <Button variant="outline" size="icon-sm" aria-label="Email"><Mail /></Button>
            <Button variant="outline" size="icon-sm" aria-label="Star"><Star /></Button>
            <Button variant="outline" size="icon-sm" aria-label="More"><MoreHorizontal /></Button>
          </div>
        </div>
        <DescriptionList>
          <DescriptionItem term="Plan">{conv.plan}</DescriptionItem>
          <DescriptionItem term="Lifetime">{conv.ltv}</DescriptionItem>
          <DescriptionItem term="Next visit">Fri, Dec 4</DescriptionItem>
          <DescriptionItem term="Crew">Crew A</DescriptionItem>
        </DescriptionList>
        <div>
          <div className="mb-2 flex items-center gap-1.5 text-xs font-medium text-muted-foreground"><Tag className="size-3.5" /> Tags</div>
          <div className="flex flex-wrap gap-1.5">{conv.tags.map((t) => <Badge key={t} variant="outline">{t}</Badge>)}<Button variant="ghost" size="xs">+ Add</Button></div>
        </div>
        <div>
          <div className="mb-2 text-xs font-medium text-muted-foreground">Recent</div>
          <ul className="flex flex-col gap-2 text-xs">
            <li className="flex justify-between"><span>Visit completed</span><span className="text-muted-foreground">Nov 27</span></li>
            <li className="flex justify-between"><span>Invoice INV-2081 paid</span><span className="text-muted-foreground">Nov 27</span></li>
            <li className="flex justify-between"><span>Rated 5 stars</span><span className="text-muted-foreground">Nov 20</span></li>
          </ul>
        </div>
        <div className="mt-auto flex items-center gap-2 rounded-lg bg-muted/50 p-3 text-xs text-muted-foreground">
          <AvatarGroup people={[{ name: "Tom Becker" }, { name: "Maya Chen" }]} size="xs" />
          Also viewing
          <Button variant="ghost" size="icon-xs" className="ml-auto" aria-label="Add follower"><UserPlus /></Button>
          <Button variant="ghost" size="icon-xs" aria-label="Archive"><Archive /></Button>
        </div>
      </aside>
    </div>
  )
}
`;export{e as default};