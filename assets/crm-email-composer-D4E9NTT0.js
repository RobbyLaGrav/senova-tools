var e=`// SPDX-License-Identifier: MIT
// Copyright (c) 2026 Senova Systems LLC and contributors
"use client"
import * as React from "react"
import { Bold, Braces, CalendarClock, ChevronDown, Clock, Eye, Italic, Link2, List, Paperclip, Pencil, Send, Sparkles, X } from "@/components/ui/icons"
import { today, getLocalTimeZone, type CalendarDate } from "@internationalized/date"
import { Avatar } from "@/components/ui/avatar"
import { Badge } from "@/components/ui/badge"
import { Button } from "@/components/ui/button"
import { Select, SelectItem } from "@/components/ui/select"
import { TextField } from "@/components/ui/text-field"
import { Calendar } from "@/components/ui/calendar"
import { Dialog, DialogContent, DialogHeader, DialogTitle, DialogDescription, DialogFooter } from "@/components/ui/dialog"
import { MenuTrigger, MenuPopover, Menu, MenuItem, MenuSection } from "@/components/ui/menu"
import { SegmentedControl, SegmentedControlItem } from "@/components/ui/segmented-control"
import { Toaster, toast } from "@/components/ui/toast"
import { cn } from "@/lib/utils"
import type { Meta } from "@/lib/meta"

export const meta = {
  title: "Email composer: templates and merge fields",
  description: "A CRM email composer with recipient chips, template picker, merge-field insertion with live preview, attachments and a schedule-send dialog.",
  category: "CRM",
  tags: ["crm", "email", "compose", "template", "merge fields", "schedule send", "outreach"],
  agent: "Use in a contact or deal page, or as a sequence step editor. Replace TEMPLATES, MERGE_FIELDS and RECIPIENT. Send/schedule only update local state; call your mail API there.",
  height: 760,
} satisfies Meta

const RECIPIENT = { name: "Rachel Kim", email: "rachel.kim@gmail.com", first_name: "Rachel", company: "Westlake Hills home", service: "bi-weekly home clean", price: "$148 per visit", next_slot: "Friday, Dec 4 at 9:00 AM", owner: "Maya" }

const MERGE_FIELDS = [
  { key: "first_name", label: "First name" },
  { key: "service", label: "Service" },
  { key: "price", label: "Quoted price" },
  { key: "next_slot", label: "Next open slot" },
  { key: "owner", label: "Your name" },
] as const

const TEMPLATES = [
  {
    id: "quote",
    name: "Quote follow-up",
    subject: "Your {{service}} quote",
    body: "Hi {{first_name}},\\n\\nThanks for walking me through your home yesterday. As promised, your {{service}} comes to {{price}}, including all supplies and our eco-friendly products.\\n\\nOur next opening is {{next_slot}} — want me to hold it for you?\\n\\nBest,\\n{{owner}}\\nBrightside Cleaning Co.",
  },
  {
    id: "welcome",
    name: "Welcome to Brightside",
    subject: "Welcome aboard, {{first_name}}!",
    body: "Hi {{first_name}},\\n\\nWe're thrilled to start your {{service}}. Your first visit is booked for {{next_slot}}.\\n\\nA few things before we arrive:\\n• Let us know about pets or fragile items\\n• Leave a key in the lockbox or tell us the door code\\n\\nSee you soon,\\n{{owner}}",
  },
  {
    id: "review",
    name: "Ask for a review",
    subject: "How did we do, {{first_name}}?",
    body: "Hi {{first_name}},\\n\\nIt's been a month of your {{service}}, and we'd love to hear how it's going. If you have 30 seconds, a quick review helps our small team a lot.\\n\\nThank you!\\n{{owner}}",
  },
]

const merge = (s: string) => s.replace(/\\{\\{(\\w+)\\}\\}/g, (_, k: string) => (RECIPIENT as Record<string, string>)[k] ?? \`{{\${k}}}\`)

/** Renders the light markdown the toolbar writes: **bold**, _italic_ and [text](url). */
function Formatted({ text }: { text: string }) {
  const parts = text.split(/(\\*\\*[^*\\n]+\\*\\*|_[^_\\n]+_|\\[[^\\]\\n]+\\]\\([^)\\n]*\\))/g)
  return (
    <>
      {parts.map((p, i) => {
        if (/^\\*\\*[^*]+\\*\\*$/.test(p)) return <strong key={i} className="font-semibold">{p.slice(2, -2)}</strong>
        if (/^_[^_]+_$/.test(p)) return <em key={i}>{p.slice(1, -1)}</em>
        const link = /^\\[([^\\]]+)\\]\\(([^)]*)\\)$/.exec(p)
        if (link) return <span key={i} className="text-primary underline underline-offset-2">{link[1]}</span>
        return <React.Fragment key={i}>{p}</React.Fragment>
      })}
    </>
  )
}

function Highlighted({ text }: { text: string }) {
  const parts = text.split(/(\\{\\{\\w+\\}\\})/g)
  return (
    <>
      {parts.map((p, i) =>
        /^\\{\\{\\w+\\}\\}$/.test(p) ? (
          <span key={i} className="rounded bg-primary/10 px-1 font-medium text-primary">{merge(p)}</span>
        ) : (
          <Formatted key={i} text={p} />
        ),
      )}
    </>
  )
}

const IMPROVEMENTS: [RegExp, string][] = [
  [/want me to hold it for you\\?/, "shall I hold it for you? Just reply “yes” and it’s yours."],
  [/Thanks for walking me through your home yesterday\\./, "Thank you for showing me around your home yesterday — it was great to meet you."],
  [/A few things before we arrive:/, "To make the first visit smooth, a few quick things:"],
  [/we'd love to hear how it's going\\./, "we’d love to know how it’s going."],
  [/a quick review helps our small team a lot\\./, "a quick review means a lot to our small, local team."],
]
const improveText = (text: string) => {
  let out = text
  for (const [re, to] of IMPROVEMENTS) out = out.replace(re, to)
  return out === text && !text.includes("P.S.") ? \`\${text.trimEnd()}\\n\\nP.S. Reply to this email with any questions and I’ll get back to you within the hour.\` : out
}

const TIMES = ["8:00 AM", "9:00 AM", "12:30 PM", "4:00 PM"]

export default function CrmEmailComposer() {
  const [templateId, setTemplateId] = React.useState("quote")
  const t = TEMPLATES.find((x) => x.id === templateId)!
  const [subject, setSubject] = React.useState(t.subject)
  const [body, setBody] = React.useState(t.body)
  const [mode, setMode] = React.useState("write")
  const [cc, setCc] = React.useState(["diego@brightside.clean"])
  const [files, setFiles] = React.useState(["Brightside-quote-RK-1182.pdf"])
  const [date, setDate] = React.useState<CalendarDate>(() => today(getLocalTimeZone()).add({ days: 1 }))
  const [time, setTime] = React.useState("9:00 AM")
  const [status, setStatus] = React.useState<string | null>(null)
  const bodyRef = React.useRef<HTMLTextAreaElement | null>(null)

  const applyTemplate = (id: string) => {
    const next = TEMPLATES.find((x) => x.id === id)!
    setTemplateId(id)
    setSubject(next.subject)
    setBody(next.body)
    setStatus(null)
  }

  const [improving, setImproving] = React.useState(false)
  const format = (kind: string) => {
    const el = bodyRef.current
    const start = el ? el.selectionStart : body.length
    const end = el ? el.selectionEnd : body.length
    const sel = body.slice(start, end)
    let text: string
    if (kind === "Bold") text = \`**\${sel || "bold text"}**\`
    else if (kind === "Italic") text = \`_\${sel || "italic text"}_\`
    else if (kind === "Link") text = \`[\${sel || "link text"}](https://brightside.clean)\`
    else {
      const lineStart = body.lastIndexOf("\\n", start - 1) + 1
      const block = body.slice(lineStart, end || lineStart)
      const listed = (block || "List item").split("\\n").map((l) => (l.startsWith("• ") ? l : \`• \${l}\`)).join("\\n")
      setBody(body.slice(0, lineStart) + listed + body.slice(Math.max(end, lineStart)))
      setMode("write")
      requestAnimationFrame(() => { el?.focus(); el?.setSelectionRange(lineStart, lineStart + listed.length) })
      return
    }
    setBody(body.slice(0, start) + text + body.slice(end))
    setMode("write")
    requestAnimationFrame(() => { el?.focus(); el?.setSelectionRange(start, start + text.length) })
  }
  const improve = () => {
    const before = body
    setImproving(true)
    window.setTimeout(() => {
      setBody(improveText(before))
      setImproving(false)
      toast.success("Email polished", { description: "Warmer wording, same details.", action: { label: "Undo", onAction: () => setBody(before) } })
    }, 700)
  }

  const insert = (key: string) => {
    const token = \`{{\${key}}}\`
    const el = bodyRef.current
    const pos = el ? el.selectionStart : body.length
    setBody((b) => b.slice(0, pos) + token + b.slice(pos))
    setMode("write")
    requestAnimationFrame(() => { el?.focus(); el?.setSelectionRange(pos + token.length, pos + token.length) })
  }

  return (
    <div className="min-h-[760px] bg-muted/30 px-4 py-8 text-foreground sm:px-6">
      <div className="mx-auto grid max-w-5xl gap-6 lg:grid-cols-[minmax(0,1fr)_260px]">
        <div className="flex min-w-0 flex-col overflow-hidden rounded-2xl border bg-card shadow-sm">
          <div className="flex items-center justify-between border-b px-4 py-3">
            <h1 className="text-sm font-semibold">New email</h1>
            <SegmentedControl aria-label="Mode" size="sm" value={mode} onChange={setMode}>
              <SegmentedControlItem value="write" icon={<Pencil />}>Write</SegmentedControlItem>
              <SegmentedControlItem value="preview" icon={<Eye />}>Preview</SegmentedControlItem>
            </SegmentedControl>
          </div>

          <div className="divide-y text-sm">
            <div className="flex flex-wrap items-center gap-2 px-4 py-2.5">
              <span className="w-12 text-muted-foreground">To</span>
              <span className="inline-flex items-center gap-1.5 rounded-full border bg-background py-0.5 pl-0.5 pr-2.5">
                <Avatar name={RECIPIENT.name} size="xs" />{RECIPIENT.name}
                <span className="hidden text-muted-foreground sm:inline">&lt;{RECIPIENT.email}&gt;</span>
              </span>
            </div>
            <div className="flex flex-wrap items-center gap-2 px-4 py-2.5">
              <span className="w-12 text-muted-foreground">Cc</span>
              {cc.map((c) => (
                <span key={c} className="inline-flex items-center gap-1 rounded-full bg-secondary py-0.5 pl-2.5 pr-1 text-xs">
                  {c}
                  <Button variant="ghost" size="icon-xs" className="size-5 rounded-full" aria-label={\`Remove \${c}\`} onPress={() => setCc((x) => x.filter((y) => y !== c))}><X /></Button>
                </span>
              ))}
            </div>
            <div className="flex items-center gap-2 px-4 py-1.5">
              <span className="w-12 shrink-0 text-muted-foreground">Subject</span>
              {mode === "write" ? (
                <TextField aria-label="Subject" value={subject} onChange={setSubject} className="flex-1 [&_input]:border-0 [&_input]:px-0 [&_input]:shadow-none [&_input]:ring-0" />
              ) : (
                <span className="py-2 font-medium"><Highlighted text={subject} /></span>
              )}
            </div>
          </div>

          <div className="flex flex-wrap items-center gap-1 border-y bg-muted/40 px-2 py-1.5">
            {[{ i: <Bold />, l: "Bold" }, { i: <Italic />, l: "Italic" }, { i: <Link2 />, l: "Link" }, { i: <List />, l: "List" }].map((b) => (
              <Button key={b.l} variant="ghost" size="icon-xs" aria-label={b.l} onPress={() => format(b.l)}>{b.i}</Button>
            ))}
            <span className="mx-1 h-4 w-px bg-border" />
            <MenuTrigger>
              <Button variant="ghost" size="xs"><Braces /> Merge field <ChevronDown /></Button>
              <MenuPopover>
                <Menu onAction={(k) => insert(String(k))}>
                  <MenuSection title={\`Values for \${RECIPIENT.first_name}\`}>
                    {MERGE_FIELDS.map((f) => (
                      <MenuItem key={f.key} id={f.key} description={(RECIPIENT as Record<string, string>)[f.key]}>{f.label}</MenuItem>
                    ))}
                  </MenuSection>
                </Menu>
              </MenuPopover>
            </MenuTrigger>
            <Button variant="ghost" size="xs" onPress={() => setFiles((f) => [...f, "Service-checklist.pdf"])}><Paperclip /> Attach</Button>
            <Button variant="ghost" size="xs" className="ml-auto text-primary" isPending={improving} onPress={improve}><Sparkles /> Improve</Button>
          </div>

          <div className="min-h-72 flex-1 px-4 py-4">
            {mode === "write" ? (
              <textarea
                ref={bodyRef}
                aria-label="Email body"
                value={body}
                onChange={(e) => setBody(e.target.value)}
                className="h-72 w-full resize-none bg-transparent font-mono text-[13px] leading-relaxed outline-none"
              />
            ) : (
              <div className="whitespace-pre-wrap text-sm leading-relaxed"><Highlighted text={body} /></div>
            )}
          </div>

          {files.length ? (
            <div className="flex flex-wrap gap-2 px-4 pb-3">
              {files.map((f, i) => (
                <span key={f + i} className="inline-flex items-center gap-2 rounded-lg border bg-background px-2.5 py-1.5 text-xs">
                  <span className="flex size-6 items-center justify-center rounded bg-destructive/10 text-[9px] font-bold text-destructive">PDF</span>
                  <span className="max-w-40 truncate">{f}</span>
                  <Button variant="ghost" size="icon-xs" className="size-5" aria-label={\`Remove \${f}\`} onPress={() => setFiles((x) => x.filter((_, j) => j !== i))}><X /></Button>
                </span>
              ))}
            </div>
          ) : null}

          <div className="flex flex-wrap items-center gap-2 border-t px-4 py-3">
            {status ? <Badge variant="success" className="animate-fade-in">{status}</Badge> : <span className="text-xs text-muted-foreground">Draft saved · tracks opens & clicks</span>}
            <div className="ml-auto flex items-center gap-2">
              <Dialog>
                <Button variant="outline" size="sm"><CalendarClock /> Schedule</Button>
                <DialogContent size="sm">
                  {({ close }) => (
                    <>
                      <DialogHeader>
                        <DialogTitle>Schedule send</DialogTitle>
                        <DialogDescription>Sent from maya@brightside.clean in Central Time.</DialogDescription>
                      </DialogHeader>
                      <div className="flex justify-center"><Calendar aria-label="Send date" value={date} onChange={setDate} minValue={today(getLocalTimeZone())} /></div>
                      <div className="grid grid-cols-4 gap-2">
                        {TIMES.map((tm) => (
                          <Button key={tm} size="xs" variant={tm === time ? "soft" : "outline"} onPress={() => setTime(tm)} className={cn(tm === time && "ring-1 ring-primary/30")}>{tm}</Button>
                        ))}
                      </div>
                      <DialogFooter>
                        <Button variant="outline" onPress={close}>Cancel</Button>
                        <Button onPress={() => { setStatus(\`Scheduled \${date.month}/\${date.day} · \${time}\`); close() }}><Clock /> Schedule</Button>
                      </DialogFooter>
                    </>
                  )}
                </DialogContent>
              </Dialog>
              <Button size="sm" onPress={() => setStatus("Sent just now")}><Send /> Send</Button>
            </div>
          </div>
        </div>

        <aside className="flex flex-col gap-4">
          <div className="rounded-xl border bg-card p-4">
            <Select label="Template" selectedKey={templateId} onSelectionChange={(k) => k && applyTemplate(String(k))}>
              {TEMPLATES.map((x) => <SelectItem key={x.id} id={x.id}>{x.name}</SelectItem>)}
            </Select>
            <p className="mt-2 text-xs text-muted-foreground">Switching replaces the subject and body.</p>
          </div>
          <div className="rounded-xl border bg-card p-4">
            <h2 className="text-sm font-semibold">Merge fields</h2>
            <p className="mt-0.5 text-xs text-muted-foreground">Click to insert at the cursor.</p>
            <div className="mt-3 flex flex-wrap gap-1.5">
              {MERGE_FIELDS.map((f) => (
                <Button key={f.key} size="xs" variant="outline" className="font-mono text-[11px]" onPress={() => insert(f.key)}>{\`{{\${f.key}}}\`}</Button>
              ))}
            </div>
          </div>
          <div className="rounded-xl border bg-card p-4 text-sm">
            <h2 className="font-semibold">Recipient</h2>
            <div className="mt-3 flex items-center gap-3">
              <Avatar name={RECIPIENT.name} size="sm" />
              <div className="min-w-0">
                <div className="truncate font-medium">{RECIPIENT.name}</div>
                <div className="truncate text-xs text-muted-foreground">Lead · score 92</div>
              </div>
            </div>
            <p className="mt-3 text-xs text-muted-foreground">Last emailed 3 days ago · opened 2×</p>
          </div>
        </aside>
      </div>
      <Toaster />
    </div>
  )
}
`;export{e as default};