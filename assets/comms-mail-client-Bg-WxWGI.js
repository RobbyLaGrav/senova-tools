var e=`// SPDX-License-Identifier: MIT
// Copyright (c) 2026 Senova Systems LLC and contributors
"use client"
import * as React from "react"
import { Archive, Clock, File, Forward, Inbox, MailOpen, MoreHorizontal, Paperclip, Edit3 as PenSquare, Reply, ReplyAll, Send, Star, Tag, Trash2, OctagonAlert as AlertOctagon, Sparkles } from "@/components/ui/icons"
import { Button } from "@/components/ui/button"
import { Avatar } from "@/components/ui/avatar"
import { Badge } from "@/components/ui/badge"
import { SearchField } from "@/components/ui/search-field"
import { SegmentedControl, SegmentedControlItem } from "@/components/ui/segmented-control"
import { SplitView, SplitViewList, SplitViewDetail, SplitViewBackButton, SplitViewEmpty } from "@/components/ui/split-view"
import { TextareaAutosize } from "@/components/ui/textarea-autosize"
import { FileIcon } from "@/components/ui/file-item"
import { Dialog, DialogBody, DialogContent, DialogFooter, DialogHeader, DialogTitle } from "@/components/ui/dialog"
import { TextField } from "@/components/ui/text-field"
import { cn } from "@/lib/utils"
import { Toaster, toast } from "@/components/ui/toast"
import type { Meta } from "@/lib/meta"

export const meta = {
  title: "Mail client: folders, list and reading pane",
  description: "A three-pane email app: folder sidebar with counts and labels, a searchable message list with unread and starred states, and a reading pane with thread actions, attachments and inline reply.",
  category: "Communication",
  tags: ["email", "mail", "inbox", "three pane", "reader", "superhuman", "gmail"],
  agent: "Use as an email or inbox app shell. Replace MAILS and FOLDERS with your data; the list and reader collapse into a single pane with a back button on narrow screens (SplitView).",
  height: 800,
} satisfies Meta

interface Mail { id: string; from: string; email: string; subject: string; preview: string; body: string[]; time: string; unread?: boolean; starred?: boolean; label?: { name: string; tone: string }; files?: { name: string; size: string }[]; box?: string }

const FOLDERS = [
  { id: "inbox", label: "Inbox", icon: Inbox, count: 12 },
  { id: "starred", label: "Starred", icon: Star },
  { id: "snoozed", label: "Snoozed", icon: Clock, count: 2 },
  { id: "sent", label: "Sent", icon: Send },
  { id: "drafts", label: "Drafts", icon: File, count: 3 },
  { id: "spam", label: "Spam", icon: AlertOctagon },
  { id: "trash", label: "Trash", icon: Trash2 },
]
const LABELS = [{ name: "Customers", tone: "bg-chart-1" }, { name: "Hiring", tone: "bg-chart-2" }, { name: "Investors", tone: "bg-chart-4" }]

const MAILS: Mail[] = [
  { id: "m1", from: "Priya Shah", email: "priya@brightline.io", subject: "Renewal + expansion for 2027", preview: "Thanks for the call yesterday. We'd like to move forward with 40 more seats and…", time: "9:41 AM", unread: true, starred: true, label: LABELS[0], files: [{ name: "Brightline-order-form.pdf", size: "182 KB" }],
    body: ["Hi Sam,", "Thanks for the call yesterday. We'd like to move forward with 40 additional seats starting January, plus the analytics add-on for the ops team.", "Could you send over a revised order form with the multi-year discount we discussed? Legal wants to review before the 12th.", "Best,\\nPriya"] },
  { id: "m2", from: "Marcus Webb", email: "marcus@parallel.health", subject: "Intro: Dana from Lattice Ventures", preview: "Dana leads Series A at Lattice and has been looking at workflow tools…", time: "8:15 AM", unread: true, label: LABELS[2],
    body: ["Sam, meet Dana. Dana leads Series A at Lattice and has been looking at workflow tools for the past quarter.", "Dana, Sam is the founder of Northwind and the best product person I know. I'll let you two take it from here.", "Marcus"] },
  { id: "m3", from: "GitHub", email: "noreply@github.com", subject: "[northwind/app] PR #1284 approved", preview: "lena-k approved your pull request: Add usage-based billing meters…", time: "Yesterday",
    body: ["lena-k approved this pull request.", "“Looks great. Ship it once CI is green.”"] },
  { id: "m4", from: "Aiko Tanaka", email: "aiko@hey.com", subject: "Re: Senior designer role", preview: "Thursday at 3pm works perfectly. I'll bring the case study we talked about…", time: "Yesterday", label: LABELS[1], starred: true,
    body: ["Hi Sam,", "Thursday at 3pm works perfectly. I'll bring the case study we talked about, the onboarding redesign for Kestrel.", "Looking forward to it!\\nAiko"] },
  { id: "m5", from: "Stripe", email: "receipts@stripe.com", subject: "Your November payout is on the way", preview: "A payout of $48,210.44 is expected to arrive on Dec 2…", time: "Nov 26",
    body: ["A payout of $48,210.44 is expected to arrive in your account ending 6789 on Dec 2."] },
  { id: "m6", from: "Elena Marsh", email: "elena@vaultline.com", subject: "Security questionnaire (SOC 2)", preview: "Attached is our vendor questionnaire. Most of it should be quick…", time: "Nov 25", label: LABELS[0], files: [{ name: "Vendor-security-2026.xlsx", size: "64 KB" }],
    body: ["Hi team,", "Attached is our vendor security questionnaire. Most of it should be quick if you have your SOC 2 report handy.", "Thanks,\\nElena"] },
]

export default function CommsMailClient() {
  const [folder, setFolder] = React.useState("inbox")
  const [mails, setMails] = React.useState(MAILS)
  const [selected, setSelected] = React.useState<string | null>("m1")
  const [filter, setFilter] = React.useState("all")
  const [q, setQ] = React.useState("")
  const [reply, setReply] = React.useState("")
  const [sent, setSent] = React.useState(false)
  const [draft, setDraft] = React.useState({ to: "", subject: "", body: "" })
  const sendNew = () => {
    const id = \`new-\${Date.now()}\`
    const body = draft.body.trim() || "(no message)"
    setMails((all) => [{ id, from: \`To: \${draft.to || "priya@brightline.io"}\`, email: draft.to || "priya@brightline.io", subject: draft.subject || "(no subject)", preview: body.slice(0, 90), body: body.split("\\n\\n"), time: "Just now", box: "sent" }, ...all])
    setFolder("sent"); setSelected(id); setDraft({ to: "", subject: "", body: "" })
    toast.success("Message sent", { description: \`To \${draft.to || "priya@brightline.io"}\` })
  }
  const list = mails
    .filter((m) => (folder === "starred" ? m.starred : folder === "inbox" ? !m.box : m.box === folder))
    .filter((m) => (filter === "unread" ? m.unread : true))
    .filter((m) => (m.from + m.subject + m.preview).toLowerCase().includes(q.toLowerCase()))
  const mail = mails.find((m) => m.id === selected)

  const open = (id: string) => { setSelected(id); setSent(false); setReply(""); setMails((all) => all.map((m) => (m.id === id ? { ...m, unread: false } : m))) }
  const update = (id: string, patch: Partial<Mail>) => setMails((all) => all.map((m) => (m.id === id ? { ...m, ...patch } : m)))
  const remove = (id: string) => { setMails((all) => all.filter((m) => m.id !== id)); setSelected(null) }

  return (
    <div className="flex h-[800px] bg-background">
      <aside className="hidden w-60 shrink-0 flex-col border-r bg-muted/30 p-3 lg:flex">
        <div className="flex items-center gap-2 px-2 py-1.5 text-sm font-semibold tracking-tight"><span className="flex size-6 items-center justify-center rounded-md bg-primary text-[11px] font-bold text-primary-foreground">N</span>Northwind Mail</div>
        <Dialog>
          <Button className="my-3 w-full justify-start"><PenSquare /> Compose</Button>
          <DialogContent aria-label="New message">
            {({ close }) => (
              <>
                <DialogHeader><DialogTitle>New message</DialogTitle></DialogHeader>
                <DialogBody className="grid gap-3">
                  <TextField label="To" type="email" value={draft.to} onChange={(to) => setDraft((d) => ({ ...d, to }))} placeholder="priya@brightline.io" autoFocus />
                  <TextField label="Subject" value={draft.subject} onChange={(subject) => setDraft((d) => ({ ...d, subject }))} />
                  <TextField label="Message" multiline rows={6} value={draft.body} onChange={(body) => setDraft((d) => ({ ...d, body }))} />
                </DialogBody>
                <DialogFooter>
                  <Button variant="outline" onPress={() => { close(); if (draft.to || draft.subject || draft.body) toast("Draft saved") }}>Save draft</Button>
                  <Button onPress={() => { sendNew(); close() }} isDisabled={!draft.to.trim()}><Send /> Send</Button>
                </DialogFooter>
              </>
            )}
          </DialogContent>
        </Dialog>
        <nav aria-label="Folders" className="grid gap-0.5">
          {FOLDERS.map((f) => (
            <Button key={f.id} variant="ghost" size="sm" onPress={() => { if (folder === f.id) toast("Checked for new mail", { description: "You're up to date." }); setFolder(f.id) }} aria-current={folder === f.id ? "page" : undefined} className={cn("justify-start gap-3 font-normal text-muted-foreground", folder === f.id && "bg-accent font-medium text-foreground")}>
              <f.icon /> <span className="flex-1 text-left">{f.label}</span>{f.count ? <span className="text-xs tabular-nums">{f.count}</span> : null}
            </Button>
          ))}
        </nav>
        <p className="mt-6 px-2 text-xs font-medium text-muted-foreground">Labels</p>
        <div className="mt-1 grid gap-0.5">
          {LABELS.map((l) => <span key={l.name} className="flex items-center gap-3 rounded-md px-3 py-1.5 text-sm text-muted-foreground"><span className={cn("size-2 rounded-full", l.tone)} />{l.name}</span>)}
        </div>
        <div className="mt-auto rounded-xl border bg-background p-3 text-xs">
          <p className="font-medium">Storage</p>
          <div className="mt-2 h-1.5 overflow-hidden rounded-full bg-muted"><div className="h-full w-[62%] rounded-full bg-primary" /></div>
          <p className="mt-1.5 text-muted-foreground">9.3 GB of 15 GB used</p>
        </div>
      </aside>

      <SplitView hasSelection={!!mail} onBack={() => setSelected(null)} listWidth="24rem" className="min-w-0 flex-1">
        <SplitViewList>
          <div className="sticky top-0 z-10 grid gap-3 border-b bg-background/95 p-3 backdrop-blur">
            <div className="flex items-center justify-between">
              <h1 className="text-lg font-semibold tracking-tight">{FOLDERS.find((f) => f.id === folder)?.label}</h1>
              <SegmentedControl aria-label="Filter" size="sm" value={filter} onChange={setFilter}>
                <SegmentedControlItem value="all">All</SegmentedControlItem>
                <SegmentedControlItem value="unread">Unread</SegmentedControlItem>
              </SegmentedControl>
            </div>
            <SearchField aria-label="Search mail" placeholder="Search mail" size="sm" value={q} onChange={setQ} shortcut="/" />
          </div>
          <ul className="divide-y">
            {list.map((m) => (
              <li key={m.id}>
                <button
                  type="button"
                  onClick={() => open(m.id)}
                  className={cn("relative grid w-full gap-1 px-4 py-3 text-left outline-none transition-colors hover:bg-accent/50 focus-visible:bg-accent", selected === m.id && "bg-primary/[0.06] hover:bg-primary/[0.08]")}
                >
                  {m.unread ? <span className="absolute left-1.5 top-[1.15rem] size-1.5 rounded-full bg-primary" aria-label="Unread" /> : null}
                  <span className="flex items-center gap-2">
                    <span className={cn("min-w-0 flex-1 truncate text-sm", m.unread ? "font-semibold" : "font-medium")}>{m.from}</span>
                    {m.starred ? <Star className="size-3.5 fill-warning text-warning" aria-label="Starred" /> : null}
                    <span className="shrink-0 text-xs text-muted-foreground">{m.time}</span>
                  </span>
                  <span className={cn("truncate text-sm", m.unread ? "text-foreground" : "text-foreground/80")}>{m.subject}</span>
                  <span className="break-words text-xs text-muted-foreground">{m.preview}</span>
                  {m.label || m.files ? (
                    <span className="mt-1 flex items-center gap-2">
                      {m.label ? <Badge size="sm" variant="outline"><span className={cn("size-1.5 rounded-full", m.label.tone)} />{m.label.name}</Badge> : null}
                      {m.files ? <Paperclip className="size-3.5 text-muted-foreground" aria-label="Has attachment" /> : null}
                    </span>
                  ) : null}
                </button>
              </li>
            ))}
            {list.length === 0 ? <li className="p-10 text-center text-sm text-muted-foreground">No messages</li> : null}
          </ul>
        </SplitViewList>

        <SplitViewDetail>
          {mail ? (
            <>
              <div className="sticky top-0 z-10 flex items-center gap-1 border-b bg-background/95 px-3 py-2 backdrop-blur">
                <SplitViewBackButton>Inbox</SplitViewBackButton>
                <Button variant="ghost" size="icon-sm" aria-label="Archive" onPress={() => remove(mail.id)}><Archive /></Button>
                <Button variant="ghost" size="icon-sm" aria-label="Delete" onPress={() => remove(mail.id)}><Trash2 /></Button>
                <Button variant="ghost" size="icon-sm" aria-label="Mark unread" onPress={() => update(mail.id, { unread: true })}><MailOpen /></Button>
                <Button variant="ghost" size="icon-sm" aria-label="Snooze" className="hidden sm:inline-flex"><Clock /></Button>
                <Button variant="ghost" size="icon-sm" aria-label="Label" className="hidden sm:inline-flex"><Tag /></Button>
                <div className="ml-auto flex items-center gap-1">
                  <Button variant="ghost" size="icon-sm" aria-label={mail.starred ? "Unstar" : "Star"} onPress={() => update(mail.id, { starred: !mail.starred })}><Star className={cn(mail.starred && "fill-warning text-warning")} /></Button>
                  <Button variant="ghost" size="icon-sm" aria-label="More"><MoreHorizontal /></Button>
                </div>
              </div>
              <article className="mx-auto w-full max-w-3xl flex-1 px-5 py-6 sm:px-8">
                <h2 className="text-xl font-semibold tracking-tight sm:text-2xl">{mail.subject}</h2>
                {mail.label ? <Badge size="sm" variant="outline" className="mt-2"><span className={cn("size-1.5 rounded-full", mail.label.tone)} />{mail.label.name}</Badge> : null}
                <div className="mt-6 flex items-start gap-3">
                  <Avatar name={mail.from} />
                  <div className="min-w-0 flex-1"><p className="text-sm font-medium">{mail.from} <span className="font-normal text-muted-foreground">&lt;{mail.email}&gt;</span></p><p className="text-xs text-muted-foreground">to me · {mail.time}</p></div>
                </div>
                <div className="mt-6 grid gap-4 whitespace-pre-line text-[15px] leading-7 text-foreground/90">{mail.body.map((p, i) => <p key={i}>{p}</p>)}</div>
                {mail.files ? (
                  <div className="mt-6 flex flex-wrap gap-2">{mail.files.map((f) => <div key={f.name} className="flex items-center gap-3 rounded-xl border p-2.5 pr-4"><FileIcon name={f.name} size="sm" /><div className="text-sm"><p className="font-medium">{f.name}</p><p className="text-xs text-muted-foreground">{f.size}</p></div></div>)}</div>
                ) : null}

                <div className="mt-8 rounded-2xl border p-3 focus-within:border-ring focus-within:ring-[3px] focus-within:ring-ring/30">
                  {sent ? (
                    <p className="flex items-center gap-2 p-2 text-sm text-success"><Send className="size-4" /> Reply sent to {mail.from.split(" ")[0]}</p>
                  ) : (
                    <>
                      <TextareaAutosize aria-label="Reply" placeholder={\`Reply to \${mail.from.split(" ")[0]}…\`} value={reply} onChange={setReply} minRows={2} maxRows={8} textAreaClassName="border-0 bg-transparent shadow-none data-[focused]:ring-0" />
                      <div className="flex flex-wrap items-center gap-1 pt-1">
                        <Button size="sm" onPress={() => setSent(true)} isDisabled={!reply.trim()}><Reply /> Send</Button>
                        <Button size="sm" variant="ghost" onPress={() => setReply(\`Hi \${mail.from.split(" ")[0]},\\n\\nThanks for the note. I'll send the revised order form with the multi-year discount by tomorrow.\\n\\nBest,\\nSam\`)}><Sparkles /> Draft with AI</Button>
                        <div className="ml-auto flex"><Button size="icon-sm" variant="ghost" aria-label="Reply all"><ReplyAll /></Button><Button size="icon-sm" variant="ghost" aria-label="Forward"><Forward /></Button><Button size="icon-sm" variant="ghost" aria-label="Attach"><Paperclip /></Button></div>
                      </div>
                    </>
                  )}
                </div>
              </article>
            </>
          ) : (
            <SplitViewEmpty icon={<Inbox />} title="No message selected" description="Choose a conversation from the list to read it here." />
          )}
        </SplitViewDetail>
      </SplitView>
      <Toaster />
    </div>
  )
}
`;export{e as default};