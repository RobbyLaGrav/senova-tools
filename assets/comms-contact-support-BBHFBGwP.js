var e=`// SPDX-License-Identifier: MIT
// Copyright (c) 2026 Senova Systems LLC and contributors
"use client"
import * as React from "react"
import { Form } from "react-aria-components"
import { BookOpen, Bug, CheckCircle2, Clock, CreditCard, KeyRound, LifeBuoy, MessageCircle, Sparkles, Zap } from "@/components/ui/icons"
import { Button } from "@/components/ui/button"
import { TextField } from "@/components/ui/text-field"
import { Select, SelectItem } from "@/components/ui/select"
import { RadioCards, RadioCard } from "@/components/ui/radio-cards"
import { FileUpload } from "@/components/ui/file-upload"
import { SegmentedControl, SegmentedControlItem } from "@/components/ui/segmented-control"
import { StatusDot } from "@/components/ui/status-dot"
import { Toaster, toast } from "@/components/ui/toast"
import type { Meta } from "@/lib/meta"

export const meta = {
  title: "Contact support: categorized ticket form",
  description: "A support request page: category cards, priority with response-time hints, subject and details with suggested help articles, file attachments, live system status and a ticket confirmation.",
  category: "Communication",
  tags: ["support", "contact", "help desk", "ticket", "form", "priority", "attachments"],
  agent: "Use as /support or /contact. Replace CATEGORIES and ARTICLES; submit the form data to your help desk (Zendesk, Linear, email). Priority maps to your SLA.",
  height: 920,
} satisfies Meta

const CATEGORIES = [
  { id: "billing", title: "Billing", description: "Invoices, refunds, plans", icon: <CreditCard /> },
  { id: "bug", title: "Bug report", description: "Something isn't working", icon: <Bug /> },
  { id: "account", title: "Account & access", description: "Login, SSO, permissions", icon: <KeyRound /> },
  { id: "other", title: "Something else", description: "Questions and feedback", icon: <MessageCircle /> },
]
const PRIORITY = { low: "Within 2 business days", normal: "Within 8 hours", urgent: "Within 1 hour · production down" } as const
const ARTICLES: Record<string, string[]> = {
  billing: ["How refunds and prorations work", "Change or cancel your plan", "Download past invoices"],
  bug: ["Clearing cache and site data", "Known issues this week", "How to capture a HAR file"],
  account: ["Set up SAML SSO with Okta", "Reset two-factor authentication", "Roles and permissions explained"],
  other: ["Request a feature", "Product roadmap", "Community forum"],
}

export default function CommsContactSupport() {
  const [category, setCategory] = React.useState("bug")
  const [priority, setPriority] = React.useState<keyof typeof PRIORITY>("normal")
  const [pending, setPending] = React.useState(false)
  const [ticket, setTicket] = React.useState<string | null>(null)

  return (
    <div className="min-h-[920px] bg-muted/30">
      <div className="border-b bg-background">
        <div className="mx-auto flex max-w-5xl flex-wrap items-center gap-4 px-4 py-10 sm:px-8">
          <span className="flex size-12 items-center justify-center rounded-2xl bg-primary/10 text-primary"><LifeBuoy className="size-6" /></span>
          <div className="min-w-0 flex-1"><h1 className="text-2xl font-semibold tracking-tight sm:text-3xl">How can we help?</h1><p className="mt-1 text-muted-foreground">Halcyon support · real humans, 24/5. Median first reply: 38 minutes.</p></div>
          <StatusDot tone="success" pulse label="All systems operational" pill />
        </div>
      </div>

      <div className="mx-auto grid max-w-5xl gap-8 px-4 py-8 sm:px-8 lg:grid-cols-[minmax(0,1fr)_280px]">
        <div className="rounded-2xl border bg-card p-5 shadow-xs sm:p-8">
          {ticket ? (
            <div className="flex animate-rise flex-col items-center py-12 text-center">
              <CheckCircle2 className="size-14 text-success" strokeWidth={1.5} />
              <h2 className="mt-5 text-2xl font-semibold tracking-tight">Request received</h2>
              <p className="mt-2 max-w-sm text-muted-foreground">Ticket <span className="font-mono font-medium text-foreground">{ticket}</span> is in the queue. Expect a reply {PRIORITY[priority].toLowerCase().split(" ·")[0]}. We emailed you a copy.</p>
              <div className="mt-7 flex gap-2"><Button variant="outline" onPress={() => setTicket(null)}>Submit another</Button><Button onPress={() => toast(\`Opening \${ticket} and 2 other open tickets\`)}>View my tickets</Button></div>
            </div>
          ) : (
            <Form className="grid gap-7" onSubmit={(e) => { e.preventDefault(); setPending(true); setTimeout(() => { setPending(false); setTicket(\`HAL-\${Math.floor(48000 + Math.random() * 999)}\`) }, 1100) }}>
              <RadioCards label="What's this about?" value={category} onChange={setCategory} columns={2}>
                {CATEGORIES.map((c) => <RadioCard key={c.id} value={c.id} title={c.title} description={c.description} icon={c.icon} />)}
              </RadioCards>

              <div className="grid gap-2">
                <span className="text-sm font-medium">Priority</span>
                <SegmentedControl aria-label="Priority" value={priority} onChange={(v) => setPriority(v as keyof typeof PRIORITY)} fullWidth>
                  <SegmentedControlItem value="low">Low</SegmentedControlItem>
                  <SegmentedControlItem value="normal">Normal</SegmentedControlItem>
                  <SegmentedControlItem value="urgent" icon={<Zap />}>Urgent</SegmentedControlItem>
                </SegmentedControl>
                <p className="flex items-center gap-1.5 text-xs text-muted-foreground"><Clock className="size-3.5" />Expected response: <span className="font-medium text-foreground">{PRIORITY[priority]}</span></p>
              </div>

              <div className="grid gap-5 sm:grid-cols-2">
                <TextField label="Email" type="email" name="email" defaultValue="jordan@halcyon.health" isRequired />
                <Select label="Workspace" name="workspace" defaultSelectedKey="halcyon">
                  <SelectItem id="halcyon">Halcyon Health</SelectItem>
                  <SelectItem id="sandbox">Halcyon Sandbox</SelectItem>
                </Select>
              </div>
              <TextField label="Subject" name="subject" placeholder={category === "bug" ? "Exports to CSV time out for large reports" : "Briefly describe your request"} isRequired />
              <TextField label="Details" name="details" multiline rows={5} placeholder="What happened, what you expected, and steps to reproduce." description="Never include passwords or full card numbers." isRequired />
              <div className="grid gap-2">
                <span className="text-sm font-medium">Attachments</span>
                <div className="contents" onClickCapture={(e) => { if (/browse/i.test((e.target as HTMLElement).closest("button")?.textContent ?? "")) toast("Choose files to attach", { description: "Screenshots, logs or a HAR file help us fix it faster." }) }}><FileUpload maxFiles={5} maxSize={20 * 1024 * 1024} title="Drop screenshots or logs" hint="PNG, JPG, PDF, HAR or TXT up to 20 MB each" /></div>
              </div>
              <div className="flex flex-col-reverse gap-3 border-t pt-5 sm:flex-row sm:items-center sm:justify-between">
                <p className="text-xs text-muted-foreground">By submitting you allow support to access your workspace for 7 days.</p>
                <Button type="submit" size="lg" isPending={pending}>Submit request</Button>
              </div>
            </Form>
          )}
        </div>

        <aside className="grid h-fit gap-4">
          <div className="rounded-2xl border bg-card p-5 shadow-xs">
            <p className="flex items-center gap-2 text-sm font-semibold"><Sparkles className="size-4 text-primary" />Suggested articles</p>
            <ul className="mt-3 grid gap-1">
              {ARTICLES[category]!.map((a) => <li key={a}><a href="#" onClick={(e) => { e.preventDefault(); toast(a, { description: "Opening the article in the help center." }) }} className="flex items-start gap-2 rounded-lg px-2 py-1.5 text-sm text-muted-foreground transition-colors hover:bg-accent hover:text-foreground"><BookOpen className="mt-0.5 size-3.5 shrink-0" />{a}</a></li>)}
            </ul>
          </div>
          <div className="rounded-2xl border bg-card p-5 text-sm shadow-xs">
            <p className="font-semibold">Other ways to reach us</p>
            <dl className="mt-3 grid gap-2 text-muted-foreground">
              <div className="flex justify-between gap-2"><dt>Live chat</dt><dd className="text-foreground">Mon–Fri, 6am–8pm PT</dd></div>
              <div className="flex justify-between gap-2"><dt>Phone (Enterprise)</dt><dd className="text-foreground">+1 415 555 0142</dd></div>
              <div className="flex justify-between gap-2"><dt>Status</dt><dd className="text-foreground">status.halcyon.health</dd></div>
            </dl>
          </div>
        </aside>
      </div>
      <Toaster />
    </div>
  )
}
`;export{e as default};