var e=`// SPDX-License-Identifier: MIT
// Copyright (c) 2026 Senova Systems LLC and contributors
"use client"
import * as React from "react"
import { Button as AriaButton, Dialog as AriaDialog, Heading, Modal, ModalOverlay, TextArea, TextField } from "react-aria-components"
import { Archive, ArrowLeft, Clock, CornerUpLeft, CornerUpRight, File, FileText, Forward, Inbox, Mail, MoreHorizontal, Paperclip, Edit3 as PenSquare, Reply, Search, Send, Sparkles, Star, Trash2, X } from "@/components/ui/icons"
import {
  Sidebar, SidebarContent, SidebarFooter, SidebarGroup, SidebarGroupLabel, SidebarHeader, SidebarInset, SidebarMenu, SidebarMenuButton,
  SidebarMenuItem, SidebarProvider, SidebarRail, SidebarTrigger, useSidebar,
} from "@/components/ui/sidebar"
import { Avatar } from "@/components/ui/avatar"
import { Button } from "@/components/ui/button"
import { Menu, MenuItem, MenuPopover, MenuTrigger } from "@/components/ui/menu"
import { cn } from "@/lib/utils"
import { Toaster, toast } from "@/components/ui/toast"
import type { Meta } from "@/lib/meta"

export const meta = {
  title: "Template: email client",
  description: "Postbox, a complete mail app: folders and labels, a searchable message list with unread, star and attachment states, a reading pane with thread, quick replies and AI summary, and a compose window that sends to Sent.",
  category: "Templates",
  tags: ["template", "email", "mail", "inbox", "compose", "gmail", "superhuman", "reading pane", "app"],
  agent: "Starting point for a mail or messaging client. Replace MAILS and LABELS with your API. Folder state filters the list; selecting a mail opens the reading pane (stacked with a back button below lg). Star, archive and delete update local state; Compose opens a modal and Send appends to Sent.",
  height: 860,
} satisfies Meta

type Folder = "inbox" | "starred" | "snoozed" | "sent" | "drafts" | "archive" | "trash"
interface Mail { id: string; folder: Folder; from: string; email: string; subject: string; preview: string; body: string[]; time: string; unread?: boolean; starred?: boolean; label?: string; attachments?: string[] }

const LABELS = [{ id: "work", name: "Work", tone: "bg-chart-1" }, { id: "finance", name: "Finance", tone: "bg-chart-2" }, { id: "travel", name: "Travel", tone: "bg-chart-3" }, { id: "personal", name: "Personal", tone: "bg-chart-4" }]

const MAILS: Mail[] = [
  { id: "m1", folder: "inbox", from: "Priya Raman", email: "priya@halcyon.io", subject: "Q1 roadmap review: notes and next steps", preview: "Thanks everyone for a great session. Here's a summary of what we agreed…", time: "9:42", unread: true, starred: true, label: "work", attachments: ["Q1-roadmap.pdf", "priorities.xlsx"], body: ["Hi team,", "Thanks for a great session yesterday. Here's a summary of what we agreed:", "1. Sync v3 ships in the first week of February, behind a flag for the first two weeks.\\n2. We're pausing the Windows app until we've hired a second desktop engineer.\\n3. Search improvements move up to P1, since they're the top request from enterprise customers.", "Could each lead send me their staffing plan by Friday? I'll share the final roadmap with the company on Monday.", "Best,\\nPriya"] },
  { id: "m2", folder: "inbox", from: "Stripe", email: "receipts@stripe.com", subject: "Your receipt from Lumen Labs #2041-3317", preview: "Amount paid $480.00 · Nov 28, 2026 · Visa ending 4242", time: "8:15", unread: true, label: "finance", body: ["Receipt from Lumen Labs", "Amount paid: $480.00\\nDate paid: Nov 28, 2026\\nPayment method: Visa •••• 4242", "Lumen Growth plan (annual, 12 seats)."] },
  { id: "m3", folder: "inbox", from: "Marcus Ode", email: "marcus@fieldnote.app", subject: "Re: Design review for the new onboarding", preview: "Love the direction. Two small things on the empty states…", time: "Yesterday", label: "work", body: ["Love the direction! Two small things:", "• The empty state illustration on step 3 feels heavier than the others.\\n• Can we try the progress bar at the top instead of the bottom?", "Otherwise ship it 🚀"] },
  { id: "m4", folder: "inbox", from: "Lisbon Stays", email: "hello@lisbonstays.pt", subject: "Your booking is confirmed: Alfama loft, Mar 12–16", preview: "Check-in from 3pm. Here's everything you need for your stay…", time: "Yesterday", starred: true, label: "travel", attachments: ["booking-confirmation.pdf"], body: ["Olá Sam!", "Your booking at the Alfama Loft is confirmed for March 12–16. Check-in is from 3pm and the keybox code will be sent the day before arrival.", "We can't wait to host you."] },
  { id: "m5", folder: "inbox", from: "Hana Kobayashi", email: "hana@mosaic.studio", subject: "Dinner on Saturday?", preview: "We're thinking that new Georgian place on 14th. 7:30 work for you?", time: "Wed", label: "personal", body: ["Hey!", "We're thinking that new Georgian place on 14th. 7:30 work for you? Bring the good wine 😄"] },
  { id: "m6", folder: "inbox", from: "GitHub", email: "noreply@github.com", subject: "[fieldnote/web] PR #2184 approved", preview: "Kai Moreno approved these changes. 3 checks passed.", time: "Tue", body: ["Kai Moreno approved your pull request #2184: Lazy hydration for the sidebar.", "All checks have passed."] },
  { id: "m7", folder: "inbox", from: "Ana Duarte", email: "ana@northwind.io", subject: "Contract renewal: Northwind 2027", preview: "Attached is the redlined MSA. Legal flagged section 9.2…", time: "Mon", label: "work", attachments: ["Northwind-MSA-v3.docx"], body: ["Hi Sam,", "Attached is the redlined MSA. Legal flagged section 9.2 on liability caps; everything else looks fine on our side.", "Could we get this signed before the 15th?", "Thanks,\\nAna"] },
  { id: "m8", folder: "sent", from: "Me", email: "sam@postbox.app", subject: "Re: Offsite planning", preview: "Booked the farmhouse for May 6–9. Sending details shortly.", time: "Mon", body: ["Booked the farmhouse for May 6–9. Sending details shortly."] },
  { id: "m9", folder: "drafts", from: "Me", email: "sam@postbox.app", subject: "Hiring plan for desktop", preview: "Draft: We need a senior Rust/Electron engineer to…", time: "Sun", body: ["We need a senior Rust/Electron engineer to own the Windows app…"] },
  { id: "m10", folder: "archive", from: "Linear", email: "updates@linear.app", subject: "Your weekly summary", preview: "You closed 14 issues this week across 3 projects.", time: "Nov 20", body: ["You closed 14 issues this week across 3 projects."] },
]

const FOLDERS: { id: Folder; label: string; icon: React.ReactNode }[] = [
  { id: "inbox", label: "Inbox", icon: <Inbox /> }, { id: "starred", label: "Starred", icon: <Star /> }, { id: "snoozed", label: "Snoozed", icon: <Clock /> },
  { id: "sent", label: "Sent", icon: <Send /> }, { id: "drafts", label: "Drafts", icon: <File /> }, { id: "archive", label: "Archive", icon: <Archive /> }, { id: "trash", label: "Trash", icon: <Trash2 /> },
]

function FolderButton({ f, active, count, onSelect }: { f: (typeof FOLDERS)[number]; active: boolean; count?: number; onSelect: () => void }) {
  const { isMobile, setOpenMobile } = useSidebar()
  return <SidebarMenuItem><SidebarMenuButton isActive={active} icon={f.icon} badge={count || undefined} onPress={() => { onSelect(); if (isMobile) setOpenMobile(false) }}>{f.label}</SidebarMenuButton></SidebarMenuItem>
}

function Compose({ isOpen, onOpenChange, onSend, initial }: { isOpen: boolean; onOpenChange: (o: boolean) => void; onSend: (to: string, subject: string, body: string) => void; initial?: { to: string; subject: string } }) {
  const [to, setTo] = React.useState("")
  const [subject, setSubject] = React.useState("")
  const [body, setBody] = React.useState("")
  React.useEffect(() => { if (isOpen) { setTo(initial?.to ?? ""); setSubject(initial?.subject ?? ""); setBody("") } }, [isOpen, initial])
  return (
    <ModalOverlay isOpen={isOpen} onOpenChange={onOpenChange} isDismissable className="fixed inset-0 z-50 flex items-end justify-center bg-black/20 p-0 sm:items-end sm:justify-end sm:p-6 data-[entering]:animate-fade-in data-[exiting]:animate-fade-out">
      <Modal className="w-full max-w-xl overflow-hidden rounded-t-2xl border bg-popover shadow-2xl outline-none sm:rounded-2xl data-[entering]:animate-slide-in-bottom data-[exiting]:animate-slide-out-bottom">
        <AriaDialog aria-label="New message" className="flex flex-col outline-none">
          {({ close }) => (
            <>
              <div className="flex items-center justify-between border-b bg-muted/40 px-4 py-2.5"><Heading slot="title" className="text-sm font-medium">New message</Heading><Button variant="ghost" size="icon-xs" aria-label="Close" onPress={close}><X /></Button></div>
              <label className="flex items-center gap-3 border-b px-4 py-2 text-sm"><span className="text-muted-foreground">To</span><input value={to} onChange={(e) => setTo(e.target.value)} className="flex-1 bg-transparent outline-none" placeholder="name@company.com" aria-label="To" /></label>
              <label className="flex items-center gap-3 border-b px-4 py-2 text-sm"><span className="text-muted-foreground">Subject</span><input value={subject} onChange={(e) => setSubject(e.target.value)} className="flex-1 bg-transparent outline-none" aria-label="Subject" /></label>
              <TextField aria-label="Message" value={body} onChange={setBody}><TextArea rows={9} placeholder="Write something nice…" className="w-full resize-none bg-transparent px-4 py-3 text-sm outline-none placeholder:text-muted-foreground" /></TextField>
              <div className="flex items-center gap-1 border-t px-3 py-2.5">
                <Button size="sm" isDisabled={!to.trim()} onPress={() => { onSend(to, subject || "(no subject)", body); close() }}><Send />Send</Button>
                <Button variant="ghost" size="icon-sm" aria-label="Attach"><Paperclip /></Button>
                <Button variant="ghost" size="sm" onPress={() => setBody((b) => (b ? b + "\\n\\n" : "") + "Thanks for the update! I'll review this today and get back to you by end of day with any questions.")}><Sparkles />Draft with AI</Button>
                <div className="flex-1" />
                <Button variant="ghost" size="icon-sm" aria-label="Discard" onPress={close}><Trash2 /></Button>
              </div>
            </>
          )}
        </AriaDialog>
      </Modal>
    </ModalOverlay>
  )
}

export default function TemplateEmailClient() {
  const [mails, setMails] = React.useState(MAILS)
  const [folder, setFolder] = React.useState<Folder | \`label:\${string}\`>("inbox")
  const [sel, setSel] = React.useState<string | null>("m1")
  const [q, setQ] = React.useState("")
  const [tab, setTab] = React.useState<"all" | "unread">("all")
  const [account, setAccount] = React.useState("work")
  const [refresh, setRefresh] = React.useState(0)
  const [compose, setCompose] = React.useState<{ to: string; subject: string } | null>(null)
  const [summary, setSummary] = React.useState(false)

  const inFolder = (m: Mail) => (folder === "starred" ? m.starred && m.folder !== "trash" : folder.startsWith("label:") ? m.label === folder.slice(6) && m.folder !== "trash" : m.folder === folder)
  const list = mails.filter((m) => inFolder(m) && (tab === "all" || m.unread) && (!q || \`\${m.from} \${m.subject} \${m.preview}\`.toLowerCase().includes(q.toLowerCase())))
  const mail = mails.find((m) => m.id === sel)
  const update = (id: string, patch: Partial<Mail>) => setMails((ms) => ms.map((m) => (m.id === id ? { ...m, ...patch } : m)))
  const open = (id: string) => { setSel(id); setSummary(false); update(id, { unread: false }) }
  const move = (id: string, to: Folder) => { update(id, { folder: to }); setSel(null) }
  const unreadCount = mails.filter((m) => m.folder === "inbox" && m.unread).length
  const folderName = folder.startsWith("label:") ? LABELS.find((l) => l.id === folder.slice(6))?.name : FOLDERS.find((f) => f.id === folder)?.label

  return (
    <SidebarProvider className="h-svh min-h-[600px]">
      <Sidebar collapsible="icon" aria-label="Mailboxes">
        <SidebarHeader>
          <SidebarMenu><SidebarMenuItem><MenuTrigger><SidebarMenuButton size="lg" tooltip="Postbox"><Avatar name={account === "work" ? "Sam Rivera" : "Sam R"} size="sm" /><span className="grid min-w-0 flex-1 leading-tight"><span className="truncate font-semibold">Sam Rivera</span><span className="truncate text-xs text-sidebar-foreground/60">{account === "work" ? "sam@postbox.app" : "sam.rivera@mailbox.org"}</span></span></SidebarMenuButton>
            <MenuPopover placement="bottom start" className="w-60">
              <Menu aria-label="Accounts" selectionMode="single" selectedKeys={[account]} onSelectionChange={(k) => { const v = [...k][0]; if (v) { setAccount(String(v)); toast(\`Switched to \${v === "work" ? "sam@postbox.app" : "sam.rivera@mailbox.org"}\`) } }}>
                <MenuItem id="work" description="Work">sam@postbox.app</MenuItem>
                <MenuItem id="personal" description="Personal">sam.rivera@mailbox.org</MenuItem>
              </Menu>
            </MenuPopover>
          </MenuTrigger></SidebarMenuItem></SidebarMenu>
          <Button className="w-full group-data-[collapsible=icon]/sidebar:size-8 group-data-[collapsible=icon]/sidebar:p-0" onPress={() => setCompose({ to: "", subject: "" })} aria-label="Compose"><PenSquare /><span className="group-data-[collapsible=icon]/sidebar:hidden">Compose</span></Button>
        </SidebarHeader>
        <SidebarContent>
          <SidebarGroup>
            <SidebarMenu>{FOLDERS.map((f) => <FolderButton key={f.id} f={f} active={folder === f.id} count={f.id === "inbox" ? unreadCount : f.id === "drafts" ? mails.filter((m) => m.folder === "drafts").length : undefined} onSelect={() => { setFolder(f.id); setSel(null) }} />)}</SidebarMenu>
          </SidebarGroup>
          <SidebarGroup>
            <SidebarGroupLabel>Labels</SidebarGroupLabel>
            <SidebarMenu>{LABELS.map((l) => <FolderButton key={l.id} f={{ id: "inbox", label: l.name, icon: <span className={cn("ml-1 size-2 shrink-0 rounded-full", l.tone)} /> }} active={folder === \`label:\${l.id}\`} onSelect={() => { setFolder(\`label:\${l.id}\`); setSel(null) }} />)}</SidebarMenu>
          </SidebarGroup>
        </SidebarContent>
        <SidebarFooter>
          <div className="px-2 pb-1 text-xs text-sidebar-foreground/60 group-data-[collapsible=icon]/sidebar:hidden"><div className="mb-1.5 h-1 rounded-full bg-sidebar-accent"><div className="h-full w-[38%] rounded-full bg-sidebar-foreground/40" /></div>5.7 GB of 15 GB used</div>
        </SidebarFooter>
        <SidebarRail />
      </Sidebar>
      <SidebarInset className="overflow-hidden">
        <div className="flex min-h-0 flex-1">
          <section aria-label={\`\${folderName} messages\`} className={cn("flex w-full min-w-0 flex-col border-r lg:w-[24rem] lg:shrink-0", mail && "hidden lg:flex")}>
            <div className="flex items-center gap-2 px-3 pt-3">
              <SidebarTrigger className="-ml-0.5" />
              <h1 className="text-lg font-semibold tracking-tight">{folderName}</h1>
              <div className="ml-auto flex rounded-lg bg-muted p-0.5 text-xs">
                {(["all", "unread"] as const).map((t) => <AriaButton key={t} onPress={() => { setTab(t); setRefresh((n) => n + 1) }} className={cn("rounded-md px-2.5 py-1 font-medium capitalize outline-none data-[focus-visible]:ring-2 data-[focus-visible]:ring-ring", tab === t ? "bg-background shadow-sm" : "text-muted-foreground")}>{t}</AriaButton>)}
              </div>
            </div>
            <div className="p-3"><label className="flex h-9 items-center gap-2 rounded-lg border bg-background px-3 text-sm focus-within:border-ring/60"><Search className="size-4 text-muted-foreground" /><input value={q} onChange={(e) => setQ(e.target.value)} placeholder="Search mail" aria-label="Search mail" className="w-full bg-transparent outline-none placeholder:text-muted-foreground" /></label></div>
            <ul key={refresh} className={cn("min-h-0 flex-1 overflow-y-auto px-2 pb-2", refresh > 0 && "animate-fade-in")}>
              {list.map((m) => (
                <li key={m.id}>
                  <AriaButton onPress={() => open(m.id)} className={cn("group relative mb-1 flex w-full flex-col gap-1 rounded-xl px-3 py-2.5 text-left outline-none transition-colors data-[focus-visible]:ring-2 data-[focus-visible]:ring-ring", sel === m.id ? "bg-accent" : "data-[hovered]:bg-muted/60")}>
                    <span className="flex items-center gap-2">
                      {m.unread ? <span className="size-2 shrink-0 rounded-full bg-primary" /> : null}
                      <span className={cn("min-w-0 flex-1 truncate text-sm", m.unread ? "font-semibold" : "font-medium")}>{m.from}</span>
                      {m.starred ? <Star className="size-3.5 fill-warning text-warning" /> : null}
                      <span className="shrink-0 text-xs text-muted-foreground">{m.time}</span>
                    </span>
                    <span className={cn("truncate text-sm", m.unread ? "text-foreground" : "text-foreground/80")}>{m.subject}</span>
                    <span className="break-words text-xs text-muted-foreground">{m.preview}</span>
                    {m.label || m.attachments ? (
                      <span className="mt-0.5 flex items-center gap-2">
                        {m.label ? <span className="flex items-center gap-1 rounded-full border px-1.5 py-0.5 text-[10px] text-muted-foreground"><span className={cn("size-1.5 rounded-full", LABELS.find((l) => l.id === m.label)?.tone)} />{LABELS.find((l) => l.id === m.label)?.name}</span> : null}
                        {m.attachments ? <span className="flex items-center gap-1 text-[11px] text-muted-foreground"><Paperclip className="size-3" />{m.attachments.length}</span> : null}
                      </span>
                    ) : null}
                  </AriaButton>
                </li>
              ))}
              {list.length === 0 ? <li className="flex flex-col items-center px-4 py-16 text-center text-sm text-muted-foreground"><Mail className="mb-3 size-8 opacity-40" />Nothing here. Enjoy the quiet.</li> : null}
            </ul>
          </section>

          {mail ? (
            <article key={mail.id} className="flex min-w-0 flex-1 animate-fade-in flex-col">
              <div className="flex items-center gap-1 border-b px-3 py-2">
                <SidebarTrigger className="md:hidden" />
                <Button variant="ghost" size="icon-sm" aria-label="Back" className="lg:hidden" onPress={() => setSel(null)}><ArrowLeft /></Button>
                <Button variant="ghost" size="icon-sm" aria-label="Archive" onPress={() => move(mail.id, "archive")}><Archive /></Button>
                <Button variant="ghost" size="icon-sm" aria-label="Delete" onPress={() => move(mail.id, "trash")}><Trash2 /></Button>
                <Button variant="ghost" size="icon-sm" aria-label="Snooze" onPress={() => move(mail.id, "snoozed")}><Clock /></Button>
                <div className="mx-1 h-4 w-px bg-border" />
                <Button variant="ghost" size="icon-sm" aria-label={mail.starred ? "Unstar" : "Star"} onPress={() => update(mail.id, { starred: !mail.starred })}><Star className={cn(mail.starred && "fill-warning text-warning")} /></Button>
                <div className="flex-1" />
                <Button variant="ghost" size="icon-sm" aria-label="Reply" onPress={() => setCompose({ to: mail.email, subject: \`Re: \${mail.subject}\` })}><Reply /></Button>
                <Button variant="ghost" size="icon-sm" aria-label="Forward" onPress={() => setCompose({ to: "", subject: \`Fwd: \${mail.subject}\` })}><Forward /></Button>
                <MenuTrigger>
                  <Button variant="ghost" size="icon-sm" aria-label="More"><MoreHorizontal /></Button>
                  <MenuPopover placement="bottom end"><Menu aria-label="More actions" onAction={(k) => k === "unread" && (update(mail.id, { unread: true }), setSel(null))}><MenuItem id="unread" icon={<Mail />}>Mark as unread</MenuItem><MenuItem id="print" icon={<FileText />}>Print</MenuItem></Menu></MenuPopover>
                </MenuTrigger>
              </div>
              <div className="flex-1 overflow-y-auto px-5 py-6 sm:px-8">
                <h2 className="text-balance text-2xl font-semibold tracking-tight">{mail.subject}</h2>
                <div className="mt-5 flex items-start gap-3">
                  <Avatar name={mail.from} size="md" />
                  <div className="min-w-0 flex-1"><p className="text-sm"><span className="font-semibold">{mail.from}</span> <span className="text-muted-foreground">&lt;{mail.email}&gt;</span></p><p className="text-xs text-muted-foreground">to me · {mail.time}</p></div>
                </div>
                {mail.body.join(" ").length > 200 ? (
                  <div className="mt-5 rounded-xl border border-primary/20 bg-primary/[0.04] p-3 text-sm">
                    {summary ? <p className="animate-fade-in"><span className="font-medium">Summary: </span>Sync v3 ships early Feb behind a flag, Windows app paused, search is now P1. Leads owe staffing plans by Friday.</p> : <AriaButton onPress={() => setSummary(true)} className="flex items-center gap-2 font-medium text-primary outline-none data-[hovered]:underline"><Sparkles className="size-4" />Summarise this email</AriaButton>}
                  </div>
                ) : null}
                <div className="mt-6 max-w-2xl space-y-4 whitespace-pre-wrap text-[15px] leading-7">{mail.body.map((p, i) => <p key={i}>{p}</p>)}</div>
                {mail.attachments ? (
                  <div className="mt-8 flex flex-wrap gap-3">{mail.attachments.map((a) => <div key={a} className="flex items-center gap-3 rounded-xl border bg-card px-3 py-2.5 text-sm"><span className="grid size-9 place-items-center rounded-lg bg-destructive/10 text-destructive"><FileText className="size-4" /></span><span><span className="block font-medium">{a}</span><span className="text-xs text-muted-foreground">{a.endsWith("pdf") ? "1.2 MB" : "340 KB"}</span></span></div>)}</div>
                ) : null}
                <div className="mt-10 flex flex-wrap gap-2">
                  {["Sounds good, thanks!", "I'll take a look today.", "Can we talk tomorrow?"].map((s) => <Button key={s} variant="outline" size="sm" onPress={() => setCompose({ to: mail.email, subject: \`Re: \${mail.subject}\` })}>{s}</Button>)}
                </div>
                <div className="mt-4 flex gap-2"><Button variant="secondary" onPress={() => setCompose({ to: mail.email, subject: \`Re: \${mail.subject}\` })}><CornerUpLeft />Reply</Button><Button variant="ghost" onPress={() => setCompose({ to: "", subject: \`Fwd: \${mail.subject}\` })}><CornerUpRight />Forward</Button></div>
              </div>
            </article>
          ) : (
            <div className="hidden flex-1 flex-col items-center justify-center text-center text-sm text-muted-foreground lg:flex"><Mail className="mb-3 size-10 opacity-30" />Select a message to read</div>
          )}
        </div>
      </SidebarInset>
      <Compose isOpen={compose !== null} onOpenChange={(o) => !o && setCompose(null)} initial={compose ?? undefined} onSend={(to, subject, body) => setMails((ms) => [{ id: \`s\${Date.now()}\`, folder: "sent", from: "Me", email: to, subject, preview: body.slice(0, 80) || "(no content)", body: [body || "(no content)"], time: "now" }, ...ms])} />
      <Toaster />
    </SidebarProvider>
  )
}
`;export{e as default};