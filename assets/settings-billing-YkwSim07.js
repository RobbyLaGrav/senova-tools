var e=`// SPDX-License-Identifier: MIT
// Copyright (c) 2026 Senova Systems LLC and contributors
"use client"
import * as React from "react"
import { Check, CreditCard, Download, Mail, Pencil, Sparkles } from "@/components/ui/icons"
import { Dialog, DialogContent, DialogHeader, DialogTitle, DialogDescription, DialogFooter, DialogBody } from "@/components/ui/dialog"
import { RadioCards, RadioCard } from "@/components/ui/radio-cards"
import { SegmentedControl, SegmentedControlItem } from "@/components/ui/segmented-control"
import { Table, TableContainer, TableHeader, TableBody, Column, Row, Cell } from "@/components/ui/table"
import { Button } from "@/components/ui/button"
import { TextField } from "@/components/ui/text-field"
import { Toaster, toast } from "@/components/ui/toast"
import { Badge } from "@/components/ui/badge"
import { Progress } from "@/components/ui/progress"
import type { Meta } from "@/lib/meta"

export const meta = {
  title: "Settings: plan and billing",
  description: "Billing settings with the current plan and seat usage, payment method card, billing contact, invoice history and a change-plan dialog with monthly/annual pricing and a proration summary.",
  category: "Settings",
  tags: ["settings", "billing", "subscription", "plan", "invoices", "payment method", "upgrade"],
  agent: "Use at /settings/billing. Replace PLANS, INVOICES and the card details; wire 'Confirm change' to your billing provider (Stripe, Paddle). The dialog updates the current plan locally.",
  height: 900,
} satisfies Meta

const PLANS = [
  { id: "starter", name: "Starter", monthly: 8, annual: 6, desc: "For individuals and tiny teams", features: ["Up to 5 members", "10 GB storage", "Email support"] },
  { id: "team", name: "Team", monthly: 16, annual: 12, desc: "Collaboration for growing teams", features: ["Unlimited members", "100 GB storage", "SSO with Google"] },
  { id: "business", name: "Business", monthly: 32, annual: 26, desc: "Advanced controls and support", features: ["SAML SSO + SCIM", "Audit log", "Priority support"] },
]

const INVOICES = [
  { id: "NW-1129", date: "Nov 1, 2026", amount: 288, status: "Paid" },
  { id: "NW-1018", date: "Oct 1, 2026", amount: 288, status: "Paid" },
  { id: "NW-0907", date: "Sep 1, 2026", amount: 256, status: "Paid" },
  { id: "NW-0811", date: "Aug 1, 2026", amount: 256, status: "Paid" },
  { id: "NW-0702", date: "Jul 1, 2026", amount: 224, status: "Paid" },
]

const SEATS = 18

export default function SettingsBilling() {
  const [plan, setPlan] = React.useState("team")
  const [cycle, setCycle] = React.useState<"monthly" | "annual">("monthly")
  const [draft, setDraft] = React.useState(plan)
  const [draftCycle, setDraftCycle] = React.useState(cycle)
  const current = PLANS.find((p) => p.id === plan)!
  const next = PLANS.find((p) => p.id === draft)!
  const price = (p: (typeof PLANS)[number], c: string) => (c === "annual" ? p.annual : p.monthly)
  const monthlyTotal = price(current, cycle) * SEATS
  const nextTotal = price(next, draftCycle) * SEATS
  const [details, setDetails] = React.useState({ company: "Northwind Labs, Inc.", address: "500 Howard St, San Francisco, CA 94105", tax: "US 84-2219031", email: "finance@northwind.io" })
  const [detailsDraft, setDetailsDraft] = React.useState(details)
  const [card, setCard] = React.useState("4242")
  const [cardDraft, setCardDraft] = React.useState("")

  return (
    <div className="min-h-svh bg-background">
      <div className="mx-auto flex max-w-4xl flex-col gap-6 p-4 sm:p-8">
        <header>
          <h1 className="text-2xl font-semibold tracking-tight">Billing</h1>
          <p className="mt-1 text-sm text-muted-foreground">Northwind workspace · billed to {details.email}</p>
        </header>

        <section className="overflow-hidden rounded-2xl border bg-card shadow-xs">
          <div className="flex flex-col gap-6 p-6 md:flex-row md:items-start md:justify-between">
            <div>
              <div className="flex items-center gap-2">
                <h2 className="text-lg font-semibold tracking-tight">{current.name} plan</h2>
                <Badge variant="soft" size="sm">{cycle === "annual" ? "Annual" : "Monthly"}</Badge>
              </div>
              <p className="mt-1 text-sm text-muted-foreground">{current.desc}</p>
              <p className="mt-4 text-3xl font-semibold tabular-nums tracking-tight">\${monthlyTotal}<span className="text-base font-normal text-muted-foreground"> / month</span></p>
              <p className="text-xs text-muted-foreground">\${price(current, cycle)} × {SEATS} seats · renews Dec 1, 2026</p>
            </div>
            <div className="flex flex-col gap-4 md:w-72">
              <Progress label="Seats" showValue value={(SEATS / 25) * 100} description={\`\${SEATS} of 25 seats assigned\`} />
              <Progress label="Storage" showValue value={62} tone="info" description="62 GB of 100 GB" />
            </div>
          </div>
          <div className="flex flex-col gap-3 border-t bg-muted/30 px-6 py-4 sm:flex-row sm:items-center sm:justify-between">
            <p className="flex items-center gap-2 text-sm text-muted-foreground"><Sparkles className="size-4 text-primary" /> Save 20% by switching to annual billing.</p>
            <Dialog onOpenChange={(o) => { if (o) { setDraft(plan); setDraftCycle(cycle) } }}>
              <Button size="sm">Change plan</Button>
              <DialogContent size="lg">
                {({ close }) => (
                  <>
                    <DialogHeader>
                      <DialogTitle>Change plan</DialogTitle>
                      <DialogDescription>Changes take effect immediately. We'll prorate the difference on your next invoice.</DialogDescription>
                    </DialogHeader>
                    <DialogBody className="flex flex-col gap-4">
                      <SegmentedControl aria-label="Billing cycle" value={draftCycle} onChange={(v) => setDraftCycle(v as "monthly" | "annual")} className="self-start">
                        <SegmentedControlItem value="monthly">Monthly</SegmentedControlItem>
                        <SegmentedControlItem value="annual">Annual · save 20%</SegmentedControlItem>
                      </SegmentedControl>
                      <RadioCards aria-label="Plan" value={draft} onChange={setDraft} columns={3}>
                        {PLANS.map((p) => (
                          <RadioCard key={p.id} value={p.id} title={p.name} description={p.desc} price={\`$\${price(p, draftCycle)}\`} priceSuffix="/ seat / mo" badge={p.id === plan ? <Badge size="sm" variant="secondary">Current</Badge> : p.id === "business" ? <Badge size="sm" variant="soft">Popular</Badge> : undefined}>
                            <ul className="mt-3 space-y-1.5 text-xs text-muted-foreground">
                              {p.features.map((f) => <li key={f} className="flex items-center gap-1.5"><Check className="size-3.5 text-success" />{f}</li>)}
                            </ul>
                          </RadioCard>
                        ))}
                      </RadioCards>
                      <div className="rounded-xl border bg-muted/40 p-4 text-sm">
                        <div className="flex justify-between"><span className="text-muted-foreground">New price</span><span className="tabular-nums">\${nextTotal}/month for {SEATS} seats</span></div>
                        <div className="mt-1 flex justify-between"><span className="text-muted-foreground">Due today (prorated)</span><span className="font-medium tabular-nums">\${Math.max(0, Math.round(((nextTotal - monthlyTotal) * 3) / 30))}</span></div>
                      </div>
                    </DialogBody>
                    <DialogFooter>
                      <Button variant="outline" onPress={close}>Cancel</Button>
                      <Button isDisabled={draft === plan && draftCycle === cycle} onPress={() => { setPlan(draft); setCycle(draftCycle); close(); toast.success(\`Switched to \${next.name}, billed \${draftCycle}\`, { description: \`$\${nextTotal}/month for \${SEATS} seats\` }) }}>Confirm change</Button>
                    </DialogFooter>
                  </>
                )}
              </DialogContent>
            </Dialog>
          </div>
        </section>

        <div className="grid gap-4 md:grid-cols-2">
          <section className="rounded-2xl border bg-card p-5 shadow-xs">
            <div className="flex items-center justify-between">
              <h2 className="font-semibold tracking-tight">Payment method</h2>
              <Dialog onOpenChange={(o) => o && setCardDraft("")}>
                <Button variant="ghost" size="xs"><Pencil /> Update</Button>
                <DialogContent size="sm">
                  {({ close }) => (
                    <form
                      className="flex flex-col gap-4"
                      onSubmit={(e) => {
                        e.preventDefault()
                        setCard(cardDraft.slice(-4))
                        close()
                        toast.success("Payment method updated", { description: \`Visa ending in \${cardDraft.slice(-4)} is now the default.\` })
                      }}
                    >
                      <DialogHeader>
                        <DialogTitle>Update payment method</DialogTitle>
                        <DialogDescription>The new card becomes the default for future invoices.</DialogDescription>
                      </DialogHeader>
                      <TextField label="Card number" inputMode="numeric" value={cardDraft} onChange={(v) => setCardDraft(v.replace(/[^0-9]/g, "").slice(0, 16))} placeholder="4000 0000 0000 0000" isRequired autoFocus />
                      <DialogFooter>
                        <Button variant="outline" onPress={close}>Cancel</Button>
                        <Button type="submit" isDisabled={cardDraft.length < 12}>Save card</Button>
                      </DialogFooter>
                    </form>
                  )}
                </DialogContent>
              </Dialog>
            </div>
            <div className="mt-4 flex items-center gap-4">
              <span className="flex h-10 w-14 shrink-0 items-center justify-center rounded-md text-[11px] font-bold italic tracking-wide text-white" style={{ background: "linear-gradient(135deg, #1a1f71, #2a4bd7)" }}>VISA</span>
              <div>
                <p className="text-sm font-medium">Visa ending in {card}</p>
                <p className="text-xs text-muted-foreground">Expires 08/2028 · default</p>
              </div>
            </div>
            <p className="mt-4 flex items-center gap-2 border-t pt-4 text-xs text-muted-foreground"><CreditCard className="size-3.5" /> Backup: Mastercard ending in 8210</p>
          </section>
          <section className="rounded-2xl border bg-card p-5 shadow-xs">
            <div className="flex items-center justify-between">
              <h2 className="font-semibold tracking-tight">Billing details</h2>
              <Dialog onOpenChange={(o) => o && setDetailsDraft(details)}>
                <Button variant="ghost" size="xs"><Pencil /> Edit</Button>
                <DialogContent size="sm">
                  {({ close }) => (
                    <form
                      className="flex flex-col gap-4"
                      onSubmit={(e) => {
                        e.preventDefault()
                        setDetails(detailsDraft)
                        close()
                        toast.success("Billing details saved", { description: "They'll appear on your next invoice." })
                      }}
                    >
                      <DialogHeader>
                        <DialogTitle>Billing details</DialogTitle>
                        <DialogDescription>Shown on every invoice and receipt.</DialogDescription>
                      </DialogHeader>
                      <TextField label="Company" value={detailsDraft.company} onChange={(company) => setDetailsDraft((d) => ({ ...d, company }))} isRequired autoFocus />
                      <TextField label="Address" value={detailsDraft.address} onChange={(address) => setDetailsDraft((d) => ({ ...d, address }))} />
                      <TextField label="Tax ID" value={detailsDraft.tax} onChange={(tax) => setDetailsDraft((d) => ({ ...d, tax }))} />
                      <TextField label="Billing email" type="email" value={detailsDraft.email} onChange={(email) => setDetailsDraft((d) => ({ ...d, email }))} isRequired />
                      <DialogFooter>
                        <Button variant="outline" onPress={close}>Cancel</Button>
                        <Button type="submit">Save details</Button>
                      </DialogFooter>
                    </form>
                  )}
                </DialogContent>
              </Dialog>
            </div>
            <dl className="mt-4 space-y-2 text-sm">
              <div className="flex gap-3"><dt className="w-20 shrink-0 text-muted-foreground">Company</dt><dd>{details.company}</dd></div>
              <div className="flex gap-3"><dt className="w-20 shrink-0 text-muted-foreground">Address</dt><dd>{details.address}</dd></div>
              <div className="flex gap-3"><dt className="w-20 shrink-0 text-muted-foreground">Tax ID</dt><dd className="font-mono text-xs leading-5">{details.tax}</dd></div>
              <div className="flex items-center gap-3"><dt className="w-20 shrink-0 text-muted-foreground">Email</dt><dd className="flex min-w-0 items-center gap-1.5 truncate"><Mail className="size-3.5 shrink-0 text-muted-foreground" />{details.email}</dd></div>
            </dl>
          </section>
        </div>

        <section className="min-w-0">
          <div className="mb-3 flex items-center justify-between">
            <h2 className="font-semibold tracking-tight">Invoice history</h2>
            <Button variant="ghost" size="sm" onPress={() => toast.success(\`Downloading \${INVOICES.length} invoices\`, { description: "northwind-invoices.zip" })}><Download /> Download all</Button>
          </div>
          <TableContainer>
            <Table aria-label="Invoices" className="min-w-[520px]">
              <TableHeader>
                <Column isRowHeader>Invoice</Column>
                <Column>Date</Column>
                <Column>Status</Column>
                <Column align="end">Amount</Column>
                <Column align="end"><span className="sr-only">Actions</span></Column>
              </TableHeader>
              <TableBody items={INVOICES}>
                {(i) => (
                  <Row id={i.id}>
                    <Cell><span className="font-mono text-xs">{i.id}</span></Cell>
                    <Cell>{i.date}</Cell>
                    <Cell><Badge variant="success" size="sm">{i.status}</Badge></Cell>
                    <Cell align="end"><span className="tabular-nums">\${i.amount.toFixed(2)}</span></Cell>
                    <Cell align="end"><Button variant="link" size="sm" aria-label={\`Download \${i.id} PDF\`} onPress={() => toast.success(\`Downloading \${i.id}.pdf\`, { description: \`\${i.date} · $\${i.amount.toFixed(2)}\` })}>PDF</Button></Cell>
                  </Row>
                )}
              </TableBody>
            </Table>
          </TableContainer>
        </section>
      </div>
      <Toaster />
    </div>
  )
}
`;export{e as default};