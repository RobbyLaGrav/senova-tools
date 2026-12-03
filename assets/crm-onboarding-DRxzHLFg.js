var e=`// SPDX-License-Identifier: MIT
// Copyright (c) 2026 Senova Systems LLC and contributors
"use client"
import * as React from "react"
import { ArrowRight, BookOpen, CalendarDays, CreditCard, Mail, PlayCircle, Sparkles, Upload, Users, Workflow, X } from "@/components/ui/icons"
import type { Key } from "react-aria-components"
import { Checklist, type ChecklistItem } from "@/components/ui/checklist"
import { GoogleIcon } from "@/components/ui/brand-icons"
import { Avatar } from "@/components/ui/avatar"
import { Button } from "@/components/ui/button"
import { Badge } from "@/components/ui/badge"
import { ProgressCircle } from "@/components/ui/progress-circle"
import { Toaster, toast } from "@/components/ui/toast"
import { Dialog, DialogContent, DialogHeader, DialogTitle, DialogDescription, DialogFooter } from "@/components/ui/dialog"
import type { Meta } from "@/lib/meta"

export const meta = {
  title: "Onboarding: first-run CRM setup checklist",
  description: "A first-run setup screen: welcome header with overall progress, an expandable step checklist with CTAs, quick-start templates, help resources and a teammate invite card.",
  category: "CRM",
  tags: ["crm", "onboarding", "setup", "checklist", "first run", "getting started", "empty state"],
  agent: "Use as the empty-state home of a new CRM workspace. Replace STEPS (ids, copy, CTA) and TEMPLATES. Completion is local; mark steps done from real events (inbox connected, import finished).",
  height: 860,
} satisfies Meta

const TEMPLATES = [
  { id: "res", title: "Residential cleaning", detail: "Recurring visits, home size pricing, crews", icon: <Sparkles /> },
  { id: "com", title: "Commercial janitorial", detail: "Contracts, sites, nightly routes", icon: <Workflow /> },
  { id: "sales", title: "B2B sales pipeline", detail: "Leads → proposal → won", icon: <Users /> },
]

export default function CrmOnboarding() {
  const [done, setDone] = React.useState<Set<Key>>(new Set(["workspace", "inbox"]))
  const [template, setTemplate] = React.useState("res")
  const [invited, setInvited] = React.useState<string[]>([])
  const [dismissed, setDismissed] = React.useState(false)
  const mark = (id: string) => setDone((d) => new Set(d).add(id))

  const STEPS: ChecklistItem[] = [
    { id: "workspace", title: "Create your workspace", duration: "1 min", description: "Brightside Cleaning Co. · Austin, TX · USD" },
    { id: "inbox", title: "Connect your inbox", duration: "2 min", description: "Emails with contacts are logged automatically and threads appear on each record.", action: <Button size="sm" variant="outline"><GoogleIcon /> Connected as maya@brightside.clean</Button> },
    { id: "import", title: "Import your clients", duration: "3 min", description: "Upload a CSV or connect Jobber, Housecall Pro or QuickBooks. We’ll map the columns for you.", action: <Button size="sm" onPress={() => mark("import")}><Upload /> Import contacts</Button> },
    { id: "pipeline", title: "Set up your pipeline", duration: "2 min", description: "Start from the template you chose below, then rename stages to match how you sell.", action: <Button size="sm" onPress={() => mark("pipeline")}><Workflow /> Use “{TEMPLATES.find((t) => t.id === template)!.title}”</Button> },
    { id: "calendar", title: "Sync your calendar", duration: "1 min", description: "See site visits and walkthroughs next to deals, and let clients book from your link.", action: <Button size="sm" variant="outline" onPress={() => mark("calendar")}><CalendarDays /> Connect calendar</Button> },
    { id: "payments", title: "Turn on online payments", duration: "4 min", description: "Let clients pay invoices by card or ACH from the portal. Funds arrive in 2 business days.", action: <Button size="sm" variant="outline" onPress={() => mark("payments")}><CreditCard /> Set up payments</Button> },
  ]

  const pct = Math.round((done.size / STEPS.length) * 100)
  const [callSlot, setCallSlot] = React.useState<string | null>(null)
  const [pickSlot, setPickSlot] = React.useState("Thu, Dec 3 · 10:00 AM")
  const [importAsked, setImportAsked] = React.useState(false)

  return (
    <div className="min-h-[860px] bg-background text-foreground">
      <div className="relative overflow-hidden border-b bg-gradient-to-b from-primary/[0.07] to-transparent">
        <div aria-hidden className="absolute inset-0 opacity-40 [background-image:radial-gradient(circle_at_1px_1px,var(--color-border)_1px,transparent_0)] [background-size:20px_20px] [mask-image:linear-gradient(to_bottom,black,transparent)]" />
        <div className="relative mx-auto flex max-w-5xl flex-col gap-6 px-4 py-10 sm:flex-row sm:items-center sm:px-6">
          <div className="flex-1">
            <Badge variant="soft"><Sparkles /> Day 1 of your trial</Badge>
            <h1 className="mt-3 text-3xl font-semibold tracking-tight">Welcome to Brightside CRM, Maya</h1>
            <p className="mt-2 max-w-xl text-muted-foreground">A few steps and your clients, quotes and crews will live in one place. Most teams finish in under 15 minutes.</p>
          </div>
          <div className="flex items-center gap-4 rounded-2xl border bg-card p-4 shadow-sm">
            <ProgressCircle aria-label="Setup progress" value={pct} size={64} tone="primary" />
            <div>
              <div className="text-sm font-medium">{done.size} of {STEPS.length} complete</div>
              <div className="text-xs text-muted-foreground">{pct === 100 ? "You’re all set!" : \`About \${(STEPS.length - done.size) * 2} min left\`}</div>
            </div>
          </div>
        </div>
      </div>

      <div className="mx-auto grid max-w-5xl gap-6 px-4 py-8 sm:px-6 lg:grid-cols-[minmax(0,1fr)_300px]">
        <div className="flex min-w-0 flex-col gap-6">
          <Checklist items={STEPS} title="Set up your workspace" description="Finish these to unlock automations and the client portal." completedKeys={done} onCompletedChange={setDone} />

          <section>
            <h2 className="text-sm font-semibold">Start from a template</h2>
            <p className="text-sm text-muted-foreground">Pre-built stages, fields and email templates for your kind of business.</p>
            <div className="mt-3 grid gap-3 sm:grid-cols-3">
              {TEMPLATES.map((t) => (
                <Button
                  key={t.id}
                  variant="outline"
                  onPress={() => setTemplate(t.id)}
                  className={\`h-auto flex-col items-start gap-2 whitespace-normal p-4 text-left \${template === t.id ? "border-primary bg-primary/[0.04] shadow-[0_0_0_1px_var(--color-primary)]" : ""}\`}
                >
                  <span className="flex size-8 items-center justify-center rounded-lg bg-primary/10 text-primary">{t.icon}</span>
                  <span className="text-sm font-semibold">{t.title}</span>
                  <span className="text-xs font-normal text-muted-foreground">{t.detail}</span>
                </Button>
              ))}
            </div>
          </section>
        </div>

        <aside className="flex flex-col gap-4">
          {!dismissed ? (
            <section className="relative overflow-hidden rounded-2xl border bg-card">
              <div className="relative flex aspect-video items-center justify-center bg-gradient-to-br from-brand-from to-brand-to">
                <div aria-hidden className="absolute inset-4 rounded-lg border border-white/30 bg-white/10 backdrop-blur-sm">
                  <div className="m-3 h-2 w-16 rounded-full bg-white/50" />
                  <div className="mx-3 grid grid-cols-3 gap-2">{[0, 1, 2].map((i) => <div key={i} className="h-10 rounded bg-white/25" />)}</div>
                </div>
                <PlayCircle className="relative size-12 text-white drop-shadow-lg" />
              </div>
              <Button variant="ghost" size="icon-xs" aria-label="Dismiss video" className="absolute right-2 top-2 bg-black/20 text-white data-[hovered]:bg-black/30 data-[hovered]:text-white" onPress={() => setDismissed(true)}><X /></Button>
              <div className="p-4">
                <div className="text-sm font-semibold">Tour in 3 minutes</div>
                <p className="text-xs text-muted-foreground">From first quote to paid invoice, watch how a cleaning team runs on Brightside.</p>
              </div>
            </section>
          ) : null}

          <section className="rounded-2xl border bg-card p-4">
            <h2 className="text-sm font-semibold">Invite your team</h2>
            <p className="text-xs text-muted-foreground">Crew leads get a mobile schedule; office staff get the full CRM.</p>
            <ul className="mt-3 flex flex-col gap-2.5">
              {["Diego Alvarez", "Priya Raman", "Tom Becker"].map((n) => (
                <li key={n} className="flex items-center gap-2.5">
                  <Avatar name={n} size="sm" />
                  <span className="min-w-0 flex-1 truncate text-sm">{n}</span>
                  <Button size="xs" variant={invited.includes(n) ? "ghost" : "outline"} isDisabled={invited.includes(n)} onPress={() => setInvited((i) => [...i, n])}>
                    {invited.includes(n) ? "Invited" : <><Mail /> Invite</>}
                  </Button>
                </li>
              ))}
            </ul>
          </section>

          <section className="rounded-2xl border bg-card p-4">
            <h2 className="text-sm font-semibold">Need a hand?</h2>
            <ul className="mt-2 flex flex-col">
              <li>
                <Button variant="ghost" size="sm" className="w-full justify-start px-2 text-muted-foreground" onPress={() => toast("Opening the help center", { description: "Guides for quotes, scheduling, invoicing and the client portal." })}><BookOpen />Help center<ArrowRight className="ml-auto" /></Button>
              </li>
              <li>
                <Dialog>
                  <Button variant="ghost" size="sm" className="w-full justify-start px-2 text-muted-foreground"><CalendarDays />{callSlot ? \`Setup call · \${callSlot.split(" · ")[0]}\` : "Book a free setup call"}<ArrowRight className="ml-auto" /></Button>
                  <DialogContent size="sm">
                    {({ close }) => (
                      <>
                        <DialogHeader>
                          <DialogTitle>Book a free setup call</DialogTitle>
                          <DialogDescription>30 minutes with a Brightside specialist over video.</DialogDescription>
                        </DialogHeader>
                        <div className="flex flex-col gap-2">
                          {["Wed, Dec 2 · 2:00 PM", "Thu, Dec 3 · 10:00 AM", "Fri, Dec 4 · 1:30 PM"].map((x) => (
                            <Button key={x} variant={pickSlot === x ? "soft" : "outline"} aria-pressed={pickSlot === x} onPress={() => setPickSlot(x)}>{x}</Button>
                          ))}
                        </div>
                        <DialogFooter>
                          <Button variant="outline" onPress={close}>Cancel</Button>
                          <Button onPress={() => { setCallSlot(pickSlot); toast.success("Setup call booked", { description: \`\${pickSlot} · invite sent to maya@brightside.clean\` }); close() }}>Book call</Button>
                        </DialogFooter>
                      </>
                    )}
                  </DialogContent>
                </Dialog>
              </li>
              <li>
                <Button variant="ghost" size="sm" className="w-full justify-start px-2 text-muted-foreground" isDisabled={importAsked} onPress={() => { setImportAsked(true); toast.success("Import request sent", { description: "A specialist will email you within one business day to collect your file." }) }}><Upload />{importAsked ? "Import requested" : "We’ll import for you"}<ArrowRight className="ml-auto" /></Button>
              </li>
            </ul>
          </section>
        </aside>
      </div>
      <Toaster />
    </div>
  )
}
`;export{e as default};