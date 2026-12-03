var e=`// SPDX-License-Identifier: MIT
// Copyright (c) 2026 Senova Systems LLC and contributors
import * as React from "react"
import { Archive, Inbox, Reply, Star } from "@/components/ui/icons"
import { SplitView, SplitViewBackButton, SplitViewDetail, SplitViewEmpty, SplitViewList } from "@/components/ui/split-view"
import { Avatar } from "@/components/ui/avatar"
import { Button } from "@/components/ui/button"
import { ConfirmPopover } from "@/components/ui/confirm-popover"
import { Toaster, toast } from "@/components/ui/toast"
import { cn } from "@/lib/utils"
import type { Meta } from "@/lib/meta"

export const meta = {
  title: "Split View",
  description: "Master-detail layout like a mail client that adapts to its own width: side by side when wide, detail replaces list when narrow.",
  category: "Layout",
  tags: ["split view", "master detail", "list detail", "mail", "inbox", "two pane"],
  agent: "Use for inboxes, CRM records, tickets and settings lists. <SplitView hasSelection onBack listWidth> > <SplitViewList> + <SplitViewDetail> (with <SplitViewBackButton> in its header, and <SplitViewEmpty> when nothing is selected). Uses container queries, so it adapts inside any panel. For user-resizable panes use Resizable.",
} satisfies Meta

const MAIL = [
  { id: "1", from: "Priya Raman", subject: "Navigation components review", preview: "I went through the sidebar and tabs. Two small notes on the collapsed tooltips…", time: "9:42", unread: true, body: "I went through the sidebar and tabs on staging. Overall it feels great: the icon collapse is smooth and ⌘B is a nice touch.\\n\\nTwo small notes: the collapsed tooltips could appear a little faster, and the nested project list should remember which groups were open. Happy to pair on it this afternoon." },
  { id: "2", from: "Theo Lindqvist", subject: "Q4 roadmap draft", preview: "Attached the first pass. The big bets are AI search and the new app shell…", time: "Yesterday", unread: true, body: "Attached the first pass of the Q4 roadmap. The big bets are AI search and the new app shell. Let me know what you'd cut." },
  { id: "3", from: "Stripe", subject: "Your November invoice is ready", preview: "Invoice INV-2026-11 for $1,240.00 is now available…", time: "Mon", unread: false, body: "Invoice INV-2026-11 for $1,240.00 is now available in your dashboard." },
  { id: "4", from: "Daniel Cho", subject: "Re: Mobile sheet focus bug", preview: "Fixed in #482. The overlay was rendering twice under StrictMode…", time: "Sun", unread: false, body: "Fixed in #482. The overlay was rendering twice under StrictMode; React Aria's Modal handles it now." },
]

export default function Example() {
  const [selected, setSelected] = React.useState<string | null>("1")
  const [narrow, setNarrow] = React.useState(false)
  const [mails, setMails] = React.useState(MAIL)
  const [starred, setStarred] = React.useState<Set<string>>(() => new Set())
  const mail = mails.find((m) => m.id === selected)
  const unread = mails.filter((m) => m.unread).length
  const open = (id: string) => {
    setSelected(id)
    setMails((list) => list.map((m) => (m.id === id ? { ...m, unread: false } : m)))
  }
  const archive = (id: string) => {
    const idx = mails.findIndex((m) => m.id === id)
    const rest = mails.filter((m) => m.id !== id)
    setMails(rest)
    setSelected(rest[Math.min(idx, rest.length - 1)]?.id ?? null)
    toast.success("Conversation archived")
  }
  return (
    <div className="flex w-full max-w-4xl flex-col items-center gap-3">
      <div className="flex items-center gap-2 text-xs text-muted-foreground">
        Preview width:
        <Button size="xs" variant={narrow ? "secondary" : "ghost"} onPress={() => setNarrow(true)}>Phone</Button>
        <Button size="xs" variant={narrow ? "ghost" : "secondary"} onPress={() => setNarrow(false)}>Wide</Button>
      </div>
      <div className={cn("h-[380px] w-full overflow-hidden rounded-xl border bg-card shadow-xs transition-[max-width] duration-500 ease-out-expo", narrow ? "max-w-[360px]" : "max-w-4xl")}>
        <SplitView hasSelection={!!mail} onBack={() => setSelected(null)} listWidth="20rem">
          <SplitViewList>
            <div className="flex h-12 shrink-0 items-center gap-2 border-b px-4 text-sm font-semibold"><Inbox className="size-4" /> Inbox <span className="ml-auto text-xs font-normal text-muted-foreground">{unread} unread</span></div>
            <ul aria-label="Messages">
              {mails.map((m) => (
                <li key={m.id}>
                  <button
                    onClick={() => open(m.id)}
                    aria-current={m.id === selected ? "true" : undefined}
                    className={cn("flex w-full flex-col gap-1 border-b px-4 py-3 text-left outline-none transition-colors hover:bg-muted/50 focus-visible:ring-2 focus-visible:ring-inset focus-visible:ring-ring", m.id === selected && "bg-primary/5")}
                  >
                    <span className="flex items-center gap-2 text-sm">
                      {m.unread ? <span className="size-2 shrink-0 rounded-full bg-primary" aria-label="Unread" /> : null}
                      <span className={cn("flex-1 truncate", m.unread && "font-semibold")}>{m.from}</span>
                      <span className="text-xs text-muted-foreground">{m.time}</span>
                    </span>
                    <span className="truncate text-sm font-medium">{m.subject}</span>
                    <span className="line-clamp-1 text-xs text-muted-foreground">{m.preview}</span>
                  </button>
                </li>
              ))}
            </ul>
          </SplitViewList>
          <SplitViewDetail>
            {mail ? (
              <article className="flex flex-col">
                <div className="flex items-center gap-1 border-b px-4 py-2">
                  <SplitViewBackButton>Inbox</SplitViewBackButton>
                  <div className="ml-auto flex gap-1">
                    <Button
                      variant="ghost"
                      size="icon-sm"
                      aria-label={starred.has(mail.id) ? "Unstar" : "Star"}
                      aria-pressed={starred.has(mail.id)}
                      onPress={() => setStarred((s) => { const n = new Set(s); if (n.has(mail.id)) n.delete(mail.id); else n.add(mail.id); return n })}
                    >
                      <Star className={starred.has(mail.id) ? "fill-warning text-warning" : undefined} />
                    </Button>
                    <ConfirmPopover title="Archive this conversation?" description="It leaves your inbox. Find it again in Archive." confirmLabel="Archive" placement="bottom end" onConfirm={() => archive(mail.id)}>
                      <Button variant="ghost" size="icon-sm" aria-label="Archive"><Archive /></Button>
                    </ConfirmPopover>
                    <Button variant="ghost" size="icon-sm" aria-label="Reply" onPress={() => toast.info(\`Replying to \${mail.from}\`, { description: \`Re: \${mail.subject}\` })}><Reply /></Button>
                  </div>
                </div>
                <div className="p-5">
                  <h2 className="text-lg font-semibold tracking-tight">{mail.subject}</h2>
                  <div className="mt-3 flex items-center gap-3">
                    <Avatar name={mail.from} size="sm" />
                    <div className="leading-tight">
                      <div className="text-sm font-medium">{mail.from}</div>
                      <div className="text-xs text-muted-foreground">to me · {mail.time}</div>
                    </div>
                  </div>
                  <div className="mt-5 whitespace-pre-line text-sm leading-relaxed text-muted-foreground">{mail.body}</div>
                </div>
              </article>
            ) : (
              <SplitViewEmpty icon={<Inbox />} title="No message selected" description="Choose a conversation from the list to read it here." />
            )}
          </SplitViewDetail>
        </SplitView>
      </div>
      <Toaster />
    </div>
  )
}
`;export{e as default};