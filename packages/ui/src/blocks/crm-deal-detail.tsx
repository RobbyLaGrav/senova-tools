// SPDX-License-Identifier: MIT
// Copyright (c) 2026 Senova Systems LLC and contributors
"use client"
import * as React from "react"
import { Building2, CalendarDays, Check, CircleDollarSign, Clock, FileText, Mail, Paperclip, Pencil, Phone, Plus, Trophy, Users, X } from "@/components/ui/icons"
import { Stepper } from "@/components/ui/stepper"
import { Avatar } from "@/components/ui/avatar"
import { Badge } from "@/components/ui/badge"
import { Button } from "@/components/ui/button"
import { Checkbox } from "@/components/ui/checkbox"
import { Progress } from "@/components/ui/progress"
import { Timeline, TimelineItem } from "@/components/ui/timeline"
import { PageHeader, PageHeaderMeta } from "@/components/ui/page-header"
import { formatCurrency } from "@/lib/utils"
import type { Meta } from "@/lib/meta"

export const meta = {
  title: "Deal record: stage stepper and line items",
  description: "A deal page with a clickable stage stepper, value and probability, buying committee, products table, next-step checklist and activity timeline.",
  category: "CRM",
  tags: ["crm", "deal", "opportunity", "stepper", "stages", "products", "next steps"],
  agent: "Use as /deals/[id]. Replace DEAL, STAGES, CONTACTS, PRODUCTS and ACTIVITY. Clicking a stage moves the deal locally; persist in onStepChange.",
  height: 900,
} satisfies Meta

const STAGES = [
  { title: "Discovery", description: "Needs & site walk", probability: 10 },
  { title: "Qualified", description: "Budget confirmed", probability: 25 },
  { title: "Proposal", description: "Quote sent", probability: 50 },
  { title: "Negotiation", description: "Terms & redlines", probability: 75 },
  { title: "Closed won", description: "Signed", probability: 100 },
]

const DEAL = {
  name: "Halcyon Coworking — nightly janitorial",
  company: "Halcyon Coworking",
  owner: "Diego Alvarez",
  close: "Dec 30, 2026",
  created: "Oct 14",
  source: "Inbound — website quote form",
}

const CONTACTS = [
  { name: "Ethan Brooks", role: "COO", tag: "Decision maker" },
  { name: "Renee Park", role: "Community Manager", tag: "Champion" },
  { name: "Arjun Mehta", role: "Finance Lead", tag: "Approver" },
]

const PRODUCTS = [
  { name: "Nightly janitorial — 3 floors", qty: 12, unit: "month", price: 2100 },
  { name: "Kitchen & breakroom restock", qty: 12, unit: "month", price: 240 },
  { name: "Quarterly carpet extraction", qty: 4, unit: "visit", price: 680 },
  { name: "Window cleaning, interior", qty: 2, unit: "visit", price: 450 },
]

const ACTIVITY = [
  { icon: <Mail />, tone: "info" as const, title: "Ethan replied: “Finance wants net 45 — otherwise good to go.”", time: "2h ago" },
  { icon: <FileText />, tone: "primary" as const, title: "Proposal v3 sent with redlined SLA", time: "Yesterday" },
  { icon: <Phone />, tone: "success" as const, title: "Pricing call with Arjun · 24 min", time: "Nov 24" },
  { icon: <Users />, tone: "warning" as const, title: "Site walk-through, floors 2–4", time: "Nov 12" },
]

export default function CrmDealDetail() {
  const [stage, setStage] = React.useState(3)
  const [steps, setSteps] = React.useState([
    { id: "s1", text: "Confirm net-45 terms with finance", due: "Today", done: false },
    { id: "s2", text: "Send updated MSA for e-signature", due: "Dec 2", done: false },
    { id: "s3", text: "Schedule crew onboarding walk", due: "Dec 9", done: false },
    { id: "s4", text: "Share insurance certificate", due: "Nov 26", done: true },
  ])
  const total = PRODUCTS.reduce((s, p) => s + p.qty * p.price, 0)
  const probability = STAGES[stage]!.probability
  const won = stage === STAGES.length - 1

  return (
    <div className="min-h-[900px] bg-background px-4 py-6 text-foreground sm:px-6 lg:px-8">
      <div className="mx-auto max-w-6xl">
        <PageHeader
          media={<span className="flex size-12 items-center justify-center rounded-xl bg-gradient-to-br from-chart-2 to-chart-4 text-white"><Building2 className="size-6" /></span>}
          title={DEAL.name}
          meta={won ? <Badge variant="success"><Trophy /> Won</Badge> : <Badge variant="warning" dot>{STAGES[stage]!.title}</Badge>}
          description={
            <span className="flex flex-wrap gap-x-4 gap-y-1">
              <PageHeaderMeta icon={<Avatar name={DEAL.owner} size="xs" />}>{DEAL.owner}</PageHeaderMeta>
              <PageHeaderMeta icon={<CalendarDays />}>Close {DEAL.close}</PageHeaderMeta>
              <PageHeaderMeta icon={<Clock />}>Open 45 days</PageHeaderMeta>
            </span>
          }
          actions={
            <>
              <Button variant="outline" size="sm"><Pencil /> Edit</Button>
              <Button variant="outline" size="sm" className="text-destructive"><X /> Mark lost</Button>
              <Button size="sm" onPress={() => setStage(STAGES.length - 1)} isDisabled={won}><Check /> Mark won</Button>
            </>
          }
        />

        <div className="mt-6 overflow-x-auto rounded-xl border bg-card p-4 sm:p-5">
          <Stepper className="min-w-[620px]" steps={STAGES} currentStep={stage} onStepChange={setStage} allowSkipAhead aria-label="Deal stage" />
        </div>

        <div className="mt-6 grid gap-6 lg:grid-cols-[minmax(0,1fr)_320px]">
          <div className="flex min-w-0 flex-col gap-6">
            <div className="grid gap-4 sm:grid-cols-3">
              <div className="rounded-xl border bg-card p-4">
                <div className="flex items-center gap-2 text-sm text-muted-foreground"><CircleDollarSign className="size-4" /> Annual value</div>
                <div className="mt-1 text-2xl font-semibold tabular-nums tracking-tight">{formatCurrency(total)}</div>
                <div className="text-xs text-muted-foreground">{formatCurrency(Math.round(total / 12))} / month</div>
              </div>
              <div className="rounded-xl border bg-card p-4">
                <div className="text-sm text-muted-foreground">Win probability</div>
                <div className="mt-1 text-2xl font-semibold tabular-nums tracking-tight">{probability}%</div>
                <Progress aria-label="Win probability" value={probability} size="sm" tone={won ? "success" : "primary"} className="mt-2" />
              </div>
              <div className="rounded-xl border bg-card p-4">
                <div className="text-sm text-muted-foreground">Weighted</div>
                <div className="mt-1 text-2xl font-semibold tabular-nums tracking-tight">{formatCurrency(Math.round((total * probability) / 100))}</div>
                <div className="text-xs text-muted-foreground">counts toward Dec forecast</div>
              </div>
            </div>

            <section className="rounded-xl border bg-card">
              <header className="flex items-center justify-between px-4 py-3">
                <h2 className="text-sm font-semibold">Products & services</h2>
                <Button variant="ghost" size="xs"><Plus /> Add line</Button>
              </header>
              <div className="overflow-x-auto">
                <table className="w-full min-w-[520px] text-sm">
                  <thead className="border-y bg-muted/40 text-left text-xs text-muted-foreground">
                    <tr><th className="px-4 py-2 font-medium">Item</th><th className="px-4 py-2 text-right font-medium">Qty</th><th className="px-4 py-2 text-right font-medium">Unit price</th><th className="px-4 py-2 text-right font-medium">Amount</th></tr>
                  </thead>
                  <tbody className="divide-y">
                    {PRODUCTS.map((p) => (
                      <tr key={p.name}>
                        <td className="px-4 py-3 font-medium">{p.name}</td>
                        <td className="px-4 py-3 text-right tabular-nums text-muted-foreground">{p.qty} × {p.unit}</td>
                        <td className="px-4 py-3 text-right tabular-nums">{formatCurrency(p.price)}</td>
                        <td className="px-4 py-3 text-right font-medium tabular-nums">{formatCurrency(p.qty * p.price)}</td>
                      </tr>
                    ))}
                  </tbody>
                  <tfoot className="border-t">
                    <tr><td colSpan={3} className="px-4 py-3 text-right text-muted-foreground">Total (annual)</td><td className="px-4 py-3 text-right text-base font-semibold tabular-nums">{formatCurrency(total)}</td></tr>
                  </tfoot>
                </table>
              </div>
            </section>

            <section className="rounded-xl border bg-card p-4 sm:p-5">
              <h2 className="mb-4 text-sm font-semibold">Activity</h2>
              <Timeline>
                {ACTIVITY.map((a) => <TimelineItem key={a.title} icon={a.icon} tone={a.tone} title={a.title} time={a.time} />)}
              </Timeline>
            </section>
          </div>

          <aside className="flex flex-col gap-6">
            <section className="rounded-xl border bg-card p-4">
              <div className="flex items-center justify-between">
                <h2 className="text-sm font-semibold">Next steps</h2>
                <span className="text-xs tabular-nums text-muted-foreground">{steps.filter((s) => s.done).length}/{steps.length}</span>
              </div>
              <ul className="mt-3 flex flex-col gap-3">
                {steps.map((s) => (
                  <li key={s.id} className="flex items-start justify-between gap-3">
                    <Checkbox isSelected={s.done} onChange={(v) => setSteps((all) => all.map((x) => (x.id === s.id ? { ...x, done: v } : x)))}>
                      <span className={s.done ? "text-muted-foreground line-through" : ""}>{s.text}</span>
                    </Checkbox>
                    <span className={s.due === "Today" && !s.done ? "shrink-0 text-xs font-medium text-destructive" : "shrink-0 text-xs text-muted-foreground"}>{s.due}</span>
                  </li>
                ))}
              </ul>
            </section>

            <section className="rounded-xl border bg-card p-4">
              <h2 className="text-sm font-semibold">Buying committee</h2>
              <ul className="mt-3 flex flex-col gap-3">
                {CONTACTS.map((c) => (
                  <li key={c.name} className="flex items-center gap-3">
                    <Avatar name={c.name} size="sm" />
                    <div className="min-w-0 flex-1">
                      <div className="truncate text-sm font-medium">{c.name}</div>
                      <div className="truncate text-xs text-muted-foreground">{c.role}</div>
                    </div>
                    <Badge size="sm" variant={c.tag === "Decision maker" ? "soft" : "outline"}>{c.tag}</Badge>
                  </li>
                ))}
              </ul>
            </section>

            <section className="rounded-xl border bg-card p-4 text-sm">
              <h2 className="font-semibold">Details</h2>
              <dl className="mt-3 grid grid-cols-[auto_1fr] gap-x-4 gap-y-2">
                <dt className="text-muted-foreground">Company</dt><dd className="truncate">{DEAL.company}</dd>
                <dt className="text-muted-foreground">Created</dt><dd>{DEAL.created}</dd>
                <dt className="text-muted-foreground">Source</dt><dd className="truncate">{DEAL.source}</dd>
                <dt className="text-muted-foreground">Files</dt><dd className="flex items-center gap-1"><Paperclip className="size-3.5" /> 3 attachments</dd>
              </dl>
            </section>
          </aside>
        </div>
      </div>
    </div>
  )
}
