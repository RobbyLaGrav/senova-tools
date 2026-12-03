var e=`// SPDX-License-Identifier: MIT
// Copyright (c) 2026 Senova Systems LLC and contributors
"use client"
import * as React from "react"
import { ArrowUpRight, CalendarPlus, ChevronLeft, FileText, Mail, MailOpen, MessageSquare, MoreHorizontal, Phone, Pin, Reply, Send, Sparkles, Star, Workflow } from "@/components/ui/icons"
import { Avatar } from "@/components/ui/avatar"
import { Badge } from "@/components/ui/badge"
import { Button } from "@/components/ui/button"
import { DescriptionList, DescriptionItem } from "@/components/ui/description-list"
import { Tabs, TabList, Tab, TabPanel } from "@/components/ui/tabs"
import { Timeline, TimelineItem } from "@/components/ui/timeline"
import { MenuTrigger, MenuPopover, Menu, MenuItem, MenuSeparator } from "@/components/ui/menu"
import { TextField } from "@/components/ui/text-field"
import { Toaster, toast } from "@/components/ui/toast"
import { DialogContent, DialogHeader, DialogTitle, DialogDescription, DialogFooter } from "@/components/ui/dialog"
import { AlertDialog } from "@/components/ui/alert-dialog"
import type { Meta } from "@/lib/meta"

export const meta = {
  title: "Contact record: properties and activity tabs",
  description: "A CRM person record with avatar header, quick actions, a properties sidebar and tabs for activity timeline, deals, notes and emails.",
  category: "CRM",
  tags: ["crm", "contact", "record", "profile", "timeline", "activity", "detail"],
  agent: "Use as /contacts/[id]. Replace CONTACT, ACTIVITY, DEALS, NOTES and EMAILS with the record's data; the note composer appends locally, wire it to your API.",
  height: 860,
} satisfies Meta

const CONTACT = {
  name: "Harriet Okafor",
  title: "Facilities Manager",
  company: "Brightline Property Group",
  email: "harriet@brightline.co",
  phone: "+1 (512) 555-0142",
  location: "Austin, TX",
  owner: "Maya Chen",
  stage: "Customer",
  lifetime: "$48,920",
  since: "Mar 2024",
  source: "Referral — Oakridge Apartments",
  tags: ["Commercial", "Weekly", "6 sites"],
}

type ActivityKind = "email" | "call" | "meeting" | "deal" | "note"
const ACTIVITY: { id: string; kind: ActivityKind; title: React.ReactNode; time: string; body?: React.ReactNode }[] = [
  { id: "a1", kind: "email", title: <>Harriet opened <b className="font-medium text-foreground">Q1 2027 renewal proposal</b></>, time: "Today, 9:14", body: "Opened 3 times · viewed pricing page for 4m 12s" },
  { id: "a2", kind: "call", title: <>Call with Harriet · 18 min</>, time: "Yesterday, 15:40", body: <div className="rounded-lg border bg-muted/40 p-3 text-sm text-foreground">Wants to add the two new Riverside buildings from January. Asked for a day-porter option for the lobby, Mon–Fri 7–11am.</div> },
  { id: "a3", kind: "deal", title: <>Deal <b className="font-medium text-foreground">Riverside expansion</b> moved to Proposal</>, time: "Nov 24", body: <span className="tabular-nums">$18,400 / yr · close Dec 15</span> },
  { id: "a4", kind: "meeting", title: <>Site walk-through at 410 Congress Ave</>, time: "Nov 19", body: "Attended by Maya Chen, Diego Alvarez (crew lead)" },
  { id: "a5", kind: "note", title: <>Maya added a note</>, time: "Nov 12", body: "Prefers text for same-day schedule changes. Invoice to AP inbox, net 30." },
]

const KIND_ICON: Record<ActivityKind, { icon: React.ReactNode; tone: "info" | "success" | "primary" | "warning" | "outline" }> = {
  email: { icon: <MailOpen />, tone: "info" },
  call: { icon: <Phone />, tone: "success" },
  meeting: { icon: <CalendarPlus />, tone: "warning" },
  deal: { icon: <Workflow />, tone: "primary" },
  note: { icon: <FileText />, tone: "outline" },
}

const DEALS = [
  { name: "Riverside expansion", value: 18400, stage: "Proposal", close: "Dec 15", probability: 60 },
  { name: "2027 renewal — 6 sites", value: 52800, stage: "Negotiation", close: "Jan 3", probability: 80 },
  { name: "Lobby day porter", value: 9600, stage: "Discovery", close: "Feb 1", probability: 25 },
]

const EMAILS = [
  { from: "Maya Chen", subject: "Q1 2027 renewal proposal", preview: "Hi Harriet — attached is the renewal for all six sites, including the Riverside add-on we walked…", time: "Nov 26", unread: false },
  { from: "Harriet Okafor", subject: "Re: Holiday schedule", preview: "Thanks Maya. Please skip Dec 25 and Jan 1, and double up on the 24th for 410 Congress if…", time: "Nov 22", unread: true },
  { from: "Maya Chen", subject: "October service report", preview: "Here's the monthly report: 104 visits completed, 2 re-cleans, 98% on-time arrival…", time: "Nov 3", unread: false },
]

export default function CrmContactDetail() {
  const [starred, setStarred] = React.useState(true)
  const [notes, setNotes] = React.useState([
    { id: "n1", author: "Maya Chen", time: "Nov 12", text: "Prefers text for same-day schedule changes. Invoice to AP inbox, net 30.", pinned: true },
    { id: "n2", author: "Diego Alvarez", time: "Oct 30", text: "Key fob for 410 Congress is in the lockbox, code changes monthly — ask Harriet on the 1st.", pinned: false },
  ])
  const [draft, setDraft] = React.useState("")
  const [activity, setActivity] = React.useState(ACTIVITY)
  const [emails, setEmails] = React.useState(EMAILS)
  const [tab, setTab] = React.useState<string | number>("activity")
  const [compose, setCompose] = React.useState<null | { kind: "email" | "text"; subject: string }>(null)
  const [body, setBody] = React.useState("")
  const [deleteOpen, setDeleteOpen] = React.useState(false)
  const [deleted, setDeleted] = React.useState(false)
  const first = CONTACT.name.split(" ")[0]
  const log = (kind: ActivityKind, title: React.ReactNode, body?: React.ReactNode) => { setActivity((a) => [{ id: \`a\${Date.now()}\`, kind, title, time: "Just now", body }, ...a]); setTab("activity") }
  const quick = (label: string) => {
    if (label === "Email") { setBody(""); setCompose({ kind: "email", subject: "" }) }
    else if (label === "Text") { setBody(""); setCompose({ kind: "text", subject: "" }) }
    else if (label === "Call") { log("call", <>Called {first} · {CONTACT.phone}</>); toast.success(\`Calling \${first}…\`, { description: CONTACT.phone }) }
    else { log("meeting", <>Meeting invite sent to {first}</>, "Pricing review · Tue, Dec 8, 10:00–10:30"); toast.success("Meeting invite sent", { description: "Pricing review · Tue, Dec 8, 10:00" }) }
  }

  return (
    <div className="min-h-[860px] bg-background text-foreground">
      <div className="border-b px-4 py-3 sm:px-6">
        <div className="flex items-center gap-2 text-sm text-muted-foreground">
          <ChevronLeft className="size-4" />
          <span>Contacts</span>
          <span>/</span>
          <span className="truncate text-foreground">{CONTACT.name}</span>
        </div>
      </div>

      <div className="grid lg:grid-cols-[320px_minmax(0,1fr)]">
        {/* Properties sidebar */}
        <aside className="border-b p-4 sm:p-6 lg:border-b-0 lg:border-r">
          <div className="flex items-start gap-4">
            <Avatar name={CONTACT.name} size="xl" status="online" />
            <div className="min-w-0 pt-1">
              <div className="flex items-center gap-1.5">
                <h1 className="truncate text-xl font-semibold tracking-tight">{CONTACT.name}</h1>
                <Button variant="ghost" size="icon-xs" aria-label={starred ? "Unstar" : "Star"} onPress={() => setStarred((s) => !s)}>
                  <Star className={starred ? "fill-warning text-warning" : ""} />
                </Button>
              </div>
              <p className="text-sm text-muted-foreground">{CONTACT.title}</p>
              <p className="text-sm font-medium">{CONTACT.company}</p>
            </div>
          </div>

          <div className="mt-5 grid grid-cols-4 gap-2">
            {[
              { label: "Email", icon: <Mail /> },
              { label: "Call", icon: <Phone /> },
              { label: "Text", icon: <MessageSquare /> },
              { label: "Meet", icon: <CalendarPlus /> },
            ].map((a) => (
              <Button key={a.label} variant="outline" className="h-auto flex-col gap-1 py-2.5 text-xs" onPress={() => quick(a.label)}>
                {a.icon}
                {a.label}
              </Button>
            ))}
          </div>

          <div className="mt-6 flex flex-wrap gap-1.5">
            <Badge variant="success" dot>{CONTACT.stage}</Badge>
            {CONTACT.tags.map((t) => <Badge key={t} variant="outline">{t}</Badge>)}
          </div>

          <h2 className="mt-6 text-xs font-medium uppercase tracking-wider text-muted-foreground">Properties</h2>
          <DescriptionList className="mt-1">
            <DescriptionItem term="Email" copyable>{CONTACT.email}</DescriptionItem>
            <DescriptionItem term="Phone" copyable>{CONTACT.phone}</DescriptionItem>
            <DescriptionItem term="Location">{CONTACT.location}</DescriptionItem>
            <DescriptionItem term="Owner"><span className="inline-flex items-center gap-1.5"><Avatar name={CONTACT.owner} size="xs" />{CONTACT.owner}</span></DescriptionItem>
            <DescriptionItem term="Lifetime value"><span className="font-medium tabular-nums">{CONTACT.lifetime}</span></DescriptionItem>
            <DescriptionItem term="Customer since">{CONTACT.since}</DescriptionItem>
            <DescriptionItem term="Source">{CONTACT.source}</DescriptionItem>
          </DescriptionList>

          <div className="mt-6 rounded-xl border border-primary/20 bg-gradient-to-br from-primary/[0.07] to-transparent p-4">
            <div className="flex items-center gap-2 text-sm font-medium"><Sparkles className="size-4 text-primary" /> Relationship summary</div>
            <p className="mt-1.5 text-sm leading-relaxed text-muted-foreground">Engaged and expanding. Two buildings likely to be added in January; renewal opened 3× this week. Suggest booking the pricing review before Dec 10.</p>
          </div>
        </aside>

        {/* Main */}
        <main className="min-w-0 p-4 sm:p-6">
          <div className="flex flex-wrap items-center justify-between gap-3">
            <div className="grid w-full grid-cols-3 gap-3 sm:w-auto sm:max-w-lg sm:flex-1">
              {[
                { label: "Open deals", value: "$80.8k" },
                { label: "Visits this month", value: "104" },
                { label: "Last reply", value: "2d ago" },
              ].map((s) => (
                <div key={s.label} className="rounded-lg border bg-card px-3 py-2">
                  <div className="truncate text-xs text-muted-foreground">{s.label}</div>
                  <div className="text-lg font-semibold tabular-nums tracking-tight">{s.value}</div>
                </div>
              ))}
            </div>
            <div className="flex items-center gap-2">
              <Button size="sm" onPress={() => { log("email", <>Sent <b className="font-medium text-foreground">Riverside expansion proposal</b> to {first}</>, "$18,400 / yr · 2 buildings from January"); toast.success("Proposal sent", { description: \`To \${CONTACT.email}\` }) }}><Send /> Send proposal</Button>
              <MenuTrigger>
                <Button variant="outline" size="icon-sm" aria-label="More actions"><MoreHorizontal /></Button>
                <MenuPopover placement="bottom end">
                  <Menu>
                    <MenuItem onAction={() => toast("No duplicates found", { description: \`No other contact matches \${CONTACT.email}.\` })}>Merge with…</MenuItem>
                    <MenuItem onAction={() => { log("note", <>Owner changed to Diego Alvarez</>); toast.success("Owner changed to Diego Alvarez") }}>Change owner</MenuItem>
                    <MenuItem onAction={() => toast.success("Record exported", { description: \`\${CONTACT.name}.csv · \${activity.length} activities, \${notes.length} notes\` })}>Export record</MenuItem>
                    <MenuSeparator />
                    <MenuItem variant="destructive" onAction={() => setDeleteOpen(true)}>Delete contact</MenuItem>
                  </Menu>
                </MenuPopover>
              </MenuTrigger>
            </div>
          </div>

          <AlertDialog
            isOpen={deleteOpen}
            onOpenChange={setDeleteOpen}
            title={\`Delete \${CONTACT.name}?\`}
            description="Their notes, emails and activity are removed. Deals stay with Brightline Property Group."
            confirmLabel="Delete contact"
            onConfirm={() => { setDeleted(true); toast.success(\`\${CONTACT.name} deleted\`, { action: { label: "Undo", onAction: () => setDeleted(false) } }) }}
          />
          {deleted ? <div className="mt-6 rounded-xl border border-dashed p-10 text-center text-sm text-muted-foreground">This contact was deleted. <Button variant="link" size="sm" onPress={() => setDeleted(false)}>Restore</Button></div> : null}
          <Tabs className={deleted ? "hidden" : "mt-6"} selectedKey={tab} onSelectionChange={setTab}>
            <TabList aria-label="Record sections">
              <Tab id="activity">Activity</Tab>
              <Tab id="deals" count={DEALS.length}>Deals</Tab>
              <Tab id="notes" count={notes.length}>Notes</Tab>
              <Tab id="emails" count={emails.length}>Emails</Tab>
            </TabList>

            <TabPanel id="activity" className="pt-2">
              <Timeline>
                {activity.map((a) => (
                  <TimelineItem key={a.id} icon={KIND_ICON[a.kind].icon} tone={KIND_ICON[a.kind].tone} title={a.title} time={a.time}>
                    {a.body}
                  </TimelineItem>
                ))}
              </Timeline>
            </TabPanel>

            <TabPanel id="deals" className="pt-2">
              <div className="divide-y rounded-xl border bg-card">
                {DEALS.map((d) => (
                  <div key={d.name} className="flex flex-wrap items-center gap-x-4 gap-y-2 p-4">
                    <div className="min-w-0 flex-1">
                      <div className="flex items-center gap-1.5 font-medium">{d.name}<ArrowUpRight className="size-3.5 text-muted-foreground" /></div>
                      <div className="text-xs text-muted-foreground">Close {d.close} · {d.probability}% likely</div>
                    </div>
                    <Badge variant={d.stage === "Negotiation" ? "warning" : d.stage === "Proposal" ? "soft" : "info"}>{d.stage}</Badge>
                    <div className="w-24 text-right font-semibold tabular-nums">\${d.value.toLocaleString()}</div>
                  </div>
                ))}
              </div>
            </TabPanel>

            <TabPanel id="notes" className="flex flex-col gap-3 pt-2">
              <form
                className="rounded-xl border bg-card p-3"
                onSubmit={(e) => {
                  e.preventDefault()
                  if (!draft.trim()) return
                  setNotes((n) => [{ id: \`n\${Date.now()}\`, author: "Maya Chen", time: "Just now", text: draft.trim(), pinned: false }, ...n])
                  setDraft("")
                }}
              >
                <TextField aria-label="New note" multiline rows={2} value={draft} onChange={setDraft} placeholder="Write a note… mention a teammate with @" />
                <div className="mt-2 flex justify-end"><Button type="submit" size="sm" isDisabled={!draft.trim()}>Add note</Button></div>
              </form>
              {notes.map((n) => (
                <div key={n.id} className="rounded-xl border bg-card p-4">
                  <div className="flex items-center gap-2 text-sm">
                    <Avatar name={n.author} size="xs" />
                    <span className="font-medium">{n.author}</span>
                    <span className="text-muted-foreground">· {n.time}</span>
                    {n.pinned ? <Badge size="sm" variant="soft" className="ml-auto"><Pin /> Pinned</Badge> : null}
                  </div>
                  <p className="mt-2 text-sm leading-relaxed">{n.text}</p>
                </div>
              ))}
            </TabPanel>

            <TabPanel id="emails" className="pt-2">
              <ul className="divide-y rounded-xl border bg-card">
                {emails.map((m) => (
                  <li key={m.subject} className="flex gap-3 p-4">
                    <Avatar name={m.from} size="sm" />
                    <div className="min-w-0 flex-1">
                      <div className="flex items-baseline gap-2">
                        <span className={m.unread ? "font-semibold" : "font-medium"}>{m.from}</span>
                        {m.unread ? <span className="size-1.5 rounded-full bg-primary" aria-label="Unread" /> : null}
                        <span className="ml-auto shrink-0 text-xs text-muted-foreground">{m.time}</span>
                      </div>
                      <div className="truncate text-sm">{m.subject}</div>
                      <div className="truncate text-sm text-muted-foreground">{m.preview}</div>
                    </div>
                    <Button variant="ghost" size="icon-sm" aria-label="Reply" onPress={() => { setBody(""); setCompose({ kind: "email", subject: m.subject.startsWith("Re: ") ? m.subject : \`Re: \${m.subject}\` }) }}><Reply /></Button>
                  </li>
                ))}
              </ul>
            </TabPanel>
          </Tabs>
          <DialogContent size="md" isOpen={!!compose} onOpenChange={(o) => { if (!o) setCompose(null) }}>
            {({ close }) => compose ? (
              <form
                className="flex flex-col gap-4"
                onSubmit={(e) => {
                  e.preventDefault()
                  if (!body.trim()) return
                  if (compose.kind === "email") {
                    const subject = compose.subject.trim() || "(no subject)"
                    setEmails((m) => [{ from: "Maya Chen", subject, preview: body.trim(), time: "Just now", unread: false }, ...m])
                    log("email", <>Emailed {first}: <b className="font-medium text-foreground">{subject}</b></>)
                    toast.success("Email sent", { description: \`To \${CONTACT.email}\` })
                  } else {
                    log("note", <>Texted {first}</>, body.trim())
                    toast.success("Text sent", { description: \`To \${CONTACT.phone}\` })
                  }
                  close()
                }}
              >
                <DialogHeader>
                  <DialogTitle>{compose.kind === "email" ? \`Email \${first}\` : \`Text \${first}\`}</DialogTitle>
                  <DialogDescription>{compose.kind === "email" ? CONTACT.email : CONTACT.phone}</DialogDescription>
                </DialogHeader>
                {compose.kind === "email" ? <TextField label="Subject" value={compose.subject} onChange={(v) => setCompose({ ...compose, subject: v })} placeholder="Pricing review for January" /> : null}
                <TextField label="Message" multiline rows={4} value={body} onChange={setBody} autoFocus placeholder={compose.kind === "email" ? \`Hi \${first},\` : "Running 10 min late to 410 Congress…"} />
                <DialogFooter>
                  <Button variant="outline" onPress={close}>Cancel</Button>
                  <Button type="submit" isDisabled={!body.trim()}><Send /> Send</Button>
                </DialogFooter>
              </form>
            ) : null}
          </DialogContent>
        </main>
      </div>
      <Toaster />
    </div>
  )
}
`;export{e as default};