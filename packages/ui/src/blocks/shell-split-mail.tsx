// SPDX-License-Identifier: MIT
// Copyright (c) 2026 Senova Systems LLC and contributors
"use client"
import * as React from "react"
import { Button as AriaButton } from "react-aria-components"
import {
  Archive,
  ArrowLeft,
  Clock,
  File,
  Forward,
  Inbox,
  Paperclip,
  PenSquare,
  Reply,
  Send,
  ShieldAlert,
  Star,
  Tag,
  Trash2,
} from "lucide-react"
import { Avatar } from "@/components/ui/avatar"
import { Button } from "@/components/ui/button"
import { Badge } from "@/components/ui/badge"
import { SearchField } from "@/components/ui/search-field"
import { SegmentedControl, SegmentedControlItem } from "@/components/ui/segmented-control"
import { TextArea } from "@/components/ui/text-field"
import { cn } from "@/lib/utils"
import type { Meta } from "@/lib/meta"

export const meta = {
  title: "Shell: three-pane mail",
  description: "Mail-style split layout with folders, a searchable message list with unread and starred states, and a reading pane with quick reply.",
  category: "Application Shells",
  tags: ["mail", "inbox", "three pane", "split view", "email client", "messages"],
  agent: "Use for inboxes, support queues and message centres. Replace FOLDERS and MESSAGES. Below md only one pane shows at a time: selecting a message opens it with a back button.",
  height: 820,
} satisfies Meta

interface Message {
  id: string
  from: string
  email: string
  subject: string
  preview: string
  body: string[]
  time: string
  unread?: boolean
  starred?: boolean
  label?: { name: string; tone: "info" | "warning" | "success" | "soft" }
  attachment?: string
}

const FOLDERS = [
  { id: "inbox", label: "Inbox", icon: <Inbox />, count: 4 },
  { id: "starred", label: "Starred", icon: <Star /> },
  { id: "snoozed", label: "Snoozed", icon: <Clock /> },
  { id: "sent", label: "Sent", icon: <Send /> },
  { id: "drafts", label: "Drafts", icon: <File />, count: 2 },
  { id: "spam", label: "Spam", icon: <ShieldAlert /> },
  { id: "trash", label: "Trash", icon: <Trash2 /> },
]

const LABELS = [
  { name: "Customers", color: "bg-chart-1" },
  { name: "Finance", color: "bg-chart-4" },
  { name: "Hiring", color: "bg-chart-2" },
]

const MESSAGES: Message[] = [
  {
    id: "m1", from: "Grace Moyo", email: "grace@mosaichealth.org", subject: "Renewal + seat expansion for 2027", time: "9:41 AM", unread: true, starred: true,
    label: { name: "Customers", tone: "info" }, attachment: "Mosaic_order_form.pdf",
    preview: "Hi Sam, we're ready to renew and would like to add 40 seats for the clinical ops team…",
    body: ["Hi Sam,", "We're ready to renew and would like to add 40 seats for the clinical ops team starting January. Could you send an updated order form with the volume pricing we discussed on Tuesday?", "Our procurement window closes on December 12, so anything before then works.", "Thanks,\nGrace"],
  },
  {
    id: "m2", from: "Stripe", email: "receipts@stripe.com", subject: "Your November payout is on the way", time: "8:02 AM", unread: true,
    label: { name: "Finance", tone: "warning" },
    preview: "A payout of $48,210.44 will arrive in your account ending 6789 on Dec 1.",
    body: ["A payout of $48,210.44 will arrive in your account ending 6789 on December 1.", "View the payout breakdown in your dashboard for fees, refunds and adjustments."],
  },
  {
    id: "m3", from: "Theo Park", email: "theo@raycastle.dev", subject: "Re: Sync engine RFC", time: "Yesterday", unread: true,
    preview: "Agree on CRDTs for text, but I'd keep last-write-wins for board positions…",
    body: ["Agree on CRDTs for text, but I'd keep last-write-wins for board positions. The merge cost isn't worth it for drag-and-drop.", "I'll update section 4 and tag you for review."],
  },
  {
    id: "m4", from: "Ruth Okafor", email: "ruth@raycastle.dev", subject: "Design candidates: final round", time: "Yesterday", unread: true,
    label: { name: "Hiring", tone: "success" },
    preview: "Three portfolios for Thursday's panel. My pick is Lena, strong systems thinking.",
    body: ["Three portfolios for Thursday's panel. My pick is Lena: strong systems thinking and the best critique in the take-home.", "Can you take the culture interview slot at 3pm?"],
  },
  {
    id: "m5", from: "Felix Grant", email: "felix@grant.studio", subject: "Invoice #2026-114", time: "Wed", starred: true,
    preview: "Attached is the invoice for the October illustration work. Net 30 as usual.",
    body: ["Attached is the invoice for the October illustration work. Net 30 as usual.", "Felix"], attachment: "Invoice_2026-114.pdf",
  },
  {
    id: "m6", from: "Linear", email: "notifications@linear.app", subject: "Weekly digest: 14 issues closed", time: "Mon",
    preview: "Your team closed 14 issues and shipped Cycle 23 two days early.",
    body: ["Your team closed 14 issues and shipped Cycle 23 two days early. Top contributor: Jonah Ward."],
  },
]

export default function ShellSplitMail() {
  const [folder, setFolder] = React.useState("inbox")
  const [filter, setFilter] = React.useState("all")
  const [query, setQuery] = React.useState("")
  const [selected, setSelected] = React.useState<string | null>("m1")
  const [read, setRead] = React.useState<Set<string>>(() => new Set(["m1"]))
  const [starred, setStarred] = React.useState<Set<string>>(() => new Set(MESSAGES.filter((m) => m.starred).map((m) => m.id)))

  // Phones start on the list; wider screens open the first message.
  React.useEffect(() => {
    if (window.matchMedia("(max-width: 767px)").matches) setSelected(null)
  }, [])

  const isUnread = (m: Message) => !!m.unread && !read.has(m.id)
  const list = MESSAGES.filter((m) => (folder === "starred" ? starred.has(m.id) : true))
    .filter((m) => (filter === "unread" ? isUnread(m) : true))
    .filter((m) => (m.from + m.subject + m.preview).toLowerCase().includes(query.toLowerCase()))
  const msg = MESSAGES.find((m) => m.id === selected)

  const open = (id: string) => {
    setSelected(id)
    setRead((r) => new Set(r).add(id))
  }
  const toggleStar = (id: string) =>
    setStarred((s) => {
      const n = new Set(s)
      if (n.has(id)) n.delete(id)
      else n.add(id)
      return n
    })

  return (
    <div className="flex h-svh min-h-[640px] w-full overflow-hidden bg-background text-foreground">
      <aside aria-label="Folders" className="hidden w-56 shrink-0 flex-col border-r bg-sidebar text-sidebar-foreground lg:flex">
        <div className="flex h-14 items-center gap-2 px-4">
          <Avatar name="Sam Ito" size="xs" />
          <span className="truncate text-sm font-semibold">sam@raycastle.dev</span>
        </div>
        <div className="px-3">
          <Button className="w-full" size="sm"><PenSquare /> Compose</Button>
        </div>
        <nav className="mt-4 flex-1 overflow-y-auto px-2">
          <ul className="space-y-0.5">
            {FOLDERS.map((f) => (
              <li key={f.id}>
                <AriaButton
                  onPress={() => setFolder(f.id)}
                  aria-current={folder === f.id ? "page" : undefined}
                  className={cn(
                    "flex h-8 w-full items-center gap-2.5 rounded-md px-2 text-sm outline-none transition-colors [&_svg]:size-4",
                    "data-[hovered]:bg-sidebar-accent data-[focus-visible]:ring-2 data-[focus-visible]:ring-sidebar-ring",
                    folder === f.id ? "bg-sidebar-accent font-medium [&_svg]:text-sidebar-primary" : "text-sidebar-foreground/80 [&_svg]:text-sidebar-foreground/50",
                  )}
                >
                  {f.icon}
                  <span className="flex-1 text-left">{f.label}</span>
                  {f.count ? <span className="text-xs tabular-nums text-sidebar-foreground/60">{f.id === "inbox" ? MESSAGES.filter(isUnread).length : f.count}</span> : null}
                </AriaButton>
              </li>
            ))}
          </ul>
          <p className="mb-1 mt-6 px-2 text-xs font-medium text-sidebar-foreground/60">Labels</p>
          <ul className="space-y-0.5">
            {LABELS.map((l) => (
              <li key={l.name} className="flex h-8 items-center gap-2.5 px-2 text-sm text-sidebar-foreground/80">
                <span className={cn("size-2 rounded-full", l.color)} />{l.name}
              </li>
            ))}
          </ul>
        </nav>
      </aside>

      <section aria-label="Messages" className={cn("min-w-0 flex-col border-r md:flex md:w-[22rem] md:shrink-0", selected ? "hidden" : "flex flex-1")}>
        <div className="flex h-14 items-center justify-between gap-2 px-4">
          <h1 className="text-lg font-semibold tracking-tight capitalize">{folder}</h1>
          <SegmentedControl aria-label="Filter" value={filter} onChange={setFilter} size="sm">
            <SegmentedControlItem value="all">All</SegmentedControlItem>
            <SegmentedControlItem value="unread">Unread</SegmentedControlItem>
          </SegmentedControl>
        </div>
        <div className="border-b px-4 pb-3">
          <SearchField aria-label="Search mail" placeholder="Search mail" size="sm" value={query} onChange={setQuery} />
        </div>
        <ul className="min-h-0 flex-1 overflow-y-auto">
          {list.map((m) => (
            <li key={m.id} className="relative border-b">
              <AriaButton
                onPress={() => open(m.id)}
                className={cn(
                  "flex w-full flex-col gap-1 px-4 py-3 text-left outline-none transition-colors data-[hovered]:bg-muted/50 data-[focus-visible]:bg-muted",
                  selected === m.id && "bg-accent data-[hovered]:bg-accent",
                )}
              >
                <span className="flex items-center gap-2 pr-6">
                  {isUnread(m) ? <span className="size-2 shrink-0 rounded-full bg-primary" aria-label="Unread" /> : null}
                  <span className={cn("truncate text-sm", isUnread(m) ? "font-semibold" : "font-medium")}>{m.from}</span>
                  <span className="ml-auto shrink-0 text-xs text-muted-foreground">{m.time}</span>
                </span>
                <span className={cn("truncate text-sm", isUnread(m) ? "text-foreground" : "text-foreground/80")}>{m.subject}</span>
                <span className="line-clamp-2 text-xs leading-relaxed text-muted-foreground">{m.preview}</span>
                {m.label || m.attachment ? (
                  <span className="mt-1 flex gap-1.5">
                    {m.label ? <Badge variant={m.label.tone} size="sm">{m.label.name}</Badge> : null}
                    {m.attachment ? <Badge variant="outline" size="sm"><Paperclip />1</Badge> : null}
                  </span>
                ) : null}
              </AriaButton>
              <AriaButton
                aria-label={starred.has(m.id) ? "Unstar" : "Star"}
                onPress={() => toggleStar(m.id)}
                className="absolute right-3 top-9 rounded p-0.5 outline-none data-[focus-visible]:ring-2 data-[focus-visible]:ring-ring"
              >
                <Star className={cn("size-3.5", starred.has(m.id) ? "fill-warning text-warning" : "text-muted-foreground/40")} />
              </AriaButton>
            </li>
          ))}
          {!list.length ? <li className="px-4 py-16 text-center text-sm text-muted-foreground">Nothing here. Enjoy the quiet.</li> : null}
        </ul>
      </section>

      <section aria-label="Reading pane" className={cn("min-w-0 flex-1 flex-col md:flex", selected ? "flex" : "hidden")}>
        {msg ? (
          <>
            <div className="flex h-14 shrink-0 items-center gap-1 border-b px-2 sm:px-4">
              <Button variant="ghost" size="icon-sm" aria-label="Back to list" className="md:hidden" onPress={() => setSelected(null)}><ArrowLeft /></Button>
              <Button variant="ghost" size="icon-sm" aria-label="Archive"><Archive /></Button>
              <Button variant="ghost" size="icon-sm" aria-label="Delete"><Trash2 /></Button>
              <Button variant="ghost" size="icon-sm" aria-label="Snooze"><Clock /></Button>
              <Button variant="ghost" size="icon-sm" aria-label="Label"><Tag /></Button>
              <div className="ml-auto flex gap-1">
                <Button variant="ghost" size="icon-sm" aria-label="Reply"><Reply /></Button>
                <Button variant="ghost" size="icon-sm" aria-label="Forward"><Forward /></Button>
              </div>
            </div>
            <div key={msg.id} className="min-h-0 flex-1 animate-fade-in overflow-y-auto p-4 sm:p-8">
              <h2 className="text-xl font-semibold tracking-tight">{msg.subject}</h2>
              <div className="mt-5 flex items-start gap-3">
                <Avatar name={msg.from} />
                <div className="min-w-0 flex-1">
                  <p className="text-sm font-medium">{msg.from}</p>
                  <p className="truncate text-xs text-muted-foreground">{msg.email} · to me</p>
                </div>
                <span className="shrink-0 text-xs text-muted-foreground">{msg.time}</span>
              </div>
              <div className="mt-6 max-w-2xl space-y-4 whitespace-pre-line text-sm leading-7 text-foreground/90">
                {msg.body.map((p, i) => <p key={i}>{p}</p>)}
              </div>
              {msg.attachment ? (
                <div className="mt-6 flex w-fit max-w-full items-center gap-3 rounded-xl border p-3">
                  <span className="flex size-9 items-center justify-center rounded-lg bg-destructive/10 text-[10px] font-bold text-destructive">PDF</span>
                  <span className="min-w-0">
                    <span className="block truncate text-sm font-medium">{msg.attachment}</span>
                    <span className="text-xs text-muted-foreground">218 KB</span>
                  </span>
                </div>
              ) : null}
            </div>
            <div className="shrink-0 border-t p-4">
              <TextArea aria-label={`Reply to ${msg.from}`} placeholder={`Reply to ${msg.from.split(" ")[0]}…`} rows={2} className="w-full resize-none" />
              <div className="mt-2 flex items-center justify-between">
                <Button variant="ghost" size="icon-sm" aria-label="Attach file"><Paperclip /></Button>
                <Button size="sm"><Send /> Send</Button>
              </div>
            </div>
          </>
        ) : (
          <div className="flex flex-1 items-center justify-center text-sm text-muted-foreground">Select a message to read</div>
        )}
      </section>
    </div>
  )
}
