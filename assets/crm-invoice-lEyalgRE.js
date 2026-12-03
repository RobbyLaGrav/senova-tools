var e=`// SPDX-License-Identifier: MIT
// Copyright (c) 2026 Senova Systems LLC and contributors
"use client"
import * as React from "react"
import { CheckCircle2, CreditCard, Download, Landmark, Lock, Printer, Send } from "@/components/ui/icons"
import { Badge } from "@/components/ui/badge"
import { Button } from "@/components/ui/button"
import { Dialog, DialogContent, DialogHeader, DialogTitle, DialogDescription } from "@/components/ui/dialog"
import { RadioCards, RadioCard } from "@/components/ui/radio-cards"
import { TextField } from "@/components/ui/text-field"
import { Toaster, toast } from "@/components/ui/toast"
import { ConfirmPopover } from "@/components/ui/confirm-popover"
import { cn } from "@/lib/utils"
import type { Meta } from "@/lib/meta"

export const meta = {
  title: "Invoice: printable view with pay dialog",
  description: "A printable invoice on a paper surface: company and client details, service line items with dates, tax and balance due, status badge and a pay-now dialog.",
  category: "CRM",
  tags: ["crm", "invoice", "billing", "payment", "printable", "receipt", "field service"],
  agent: "Use as /invoices/[id] for staff or customers. Replace INVOICE and LINES. Pay runs a fake 1s charge and flips the status to Paid; call your payment provider in onPay.",
  height: 1000,
} satisfies Meta

const INVOICE = {
  number: "INV-2041",
  issued: "Nov 1, 2026",
  due: "Dec 1, 2026",
  terms: "Net 30",
  from: { name: "Brightside Cleaning Co.", lines: ["4100 S Congress Ave, Suite 210", "Austin, TX 78745", "billing@brightside.clean · (512) 555-0100"] },
  to: { name: "Oakridge Apartments", lines: ["Attn: Amara Nwosu, Property Manager", "2200 Oakridge Dr", "Austin, TX 78704"] },
}

const LINES = [
  { date: "Oct 3", description: "Move-out deep clean — Unit 2C (2 bed / 2 bath)", qty: 1, rate: 285 },
  { date: "Oct 9", description: "Move-out deep clean — Unit 4B (3 bed / 2 bath)", qty: 1, rate: 340 },
  { date: "Oct 9", description: "Carpet extraction — Unit 4B, 3 rooms", qty: 3, rate: 60 },
  { date: "Oct 21", description: "Common area clean — lobby, mailroom, gym", qty: 4, rate: 95 },
  { date: "Oct 28", description: "Move-out deep clean — Unit 7A (1 bed / 1 bath)", qty: 1, rate: 210 },
]
const TAX = 0.0825

export default function CrmInvoice() {
  const [paid, setPaid] = React.useState(false)
  const [method, setMethod] = React.useState("card")
  const [paying, setPaying] = React.useState(false)
  const [reminded, setReminded] = React.useState(false)
  const subtotal = LINES.reduce((s, l) => s + l.qty * l.rate, 0)
  const tax = subtotal * TAX
  const total = subtotal + tax
  const fmt = (n: number) => new Intl.NumberFormat("en", { style: "currency", currency: "USD" }).format(n)

  return (
    <div className="min-h-[1000px] bg-muted/40 px-4 py-8 text-foreground print:bg-white sm:px-6">
      <div className="mx-auto max-w-3xl">
        <div className="mb-4 flex flex-wrap items-center gap-2 print:hidden">
          <Badge variant={paid ? "success" : "warning"} size="lg" dot>{paid ? "Paid · Nov 28" : "Due in 3 days"}</Badge>
          <div className="ml-auto flex flex-wrap gap-2">
            <Button variant="outline" size="sm" onPress={() => { toast(\`Printing \${INVOICE.number}\`, { description: "Opening your browser’s print dialog." }); window.setTimeout(() => window.print(), 50) }}><Printer /> Print</Button>
            <Button variant="outline" size="sm" onPress={() => toast.promise(new Promise((res) => window.setTimeout(res, 900)), { loading: \`Preparing \${INVOICE.number}.pdf…\`, success: \`\${INVOICE.number}.pdf downloaded\`, error: "Couldn’t create the PDF" })}><Download /> PDF</Button>
            <ConfirmPopover title="Send a payment reminder?" description={\`Emails the invoice and a pay link for \${fmt(total)}.\`} confirmLabel="Send reminder" variant="default" placement="bottom end" onConfirm={() => { setReminded(true); toast.success("Reminder sent", { description: \`\${INVOICE.number} · \${fmt(total)} due in 3 days\` }) }}>
              <Button variant="outline" size="sm" isDisabled={paid}>{reminded ? <><CheckCircle2 /> Reminder sent</> : <><Send /> Send reminder</>}</Button>
            </ConfirmPopover>
          </div>
        </div>

        <article className="relative overflow-hidden rounded-2xl border bg-card shadow-md print:rounded-none print:border-0 print:shadow-none">
          <div className="h-1.5 bg-gradient-to-r from-brand-from to-brand-to" />
          {paid ? (
            <div aria-hidden className="pointer-events-none absolute right-6 top-28 rotate-[-14deg] rounded-xl border-4 border-success/60 px-5 py-1.5 text-3xl font-black uppercase tracking-widest text-success/60 sm:right-16">Paid</div>
          ) : null}
          <div className="p-6 sm:p-10">
            <header className="flex flex-col gap-6 sm:flex-row sm:items-start sm:justify-between">
              <div className="flex items-center gap-3">
                <span className="flex size-11 items-center justify-center rounded-xl bg-gradient-to-br from-brand-from to-brand-to text-lg font-bold text-white">B</span>
                <div>
                  <div className="font-semibold">{INVOICE.from.name}</div>
                  <div className="text-xs text-muted-foreground">Residential & commercial cleaning</div>
                </div>
              </div>
              <div className="sm:text-right">
                <div className="font-display text-3xl tracking-tight">Invoice</div>
                <div className="mt-1 font-mono text-sm text-muted-foreground">{INVOICE.number}</div>
              </div>
            </header>

            <div className="mt-10 grid gap-6 text-sm sm:grid-cols-3">
              <div>
                <div className="text-xs font-medium uppercase tracking-wider text-muted-foreground">From</div>
                <div className="mt-2 font-medium">{INVOICE.from.name}</div>
                {INVOICE.from.lines.map((l) => <div key={l} className="text-muted-foreground">{l}</div>)}
              </div>
              <div>
                <div className="text-xs font-medium uppercase tracking-wider text-muted-foreground">Bill to</div>
                <div className="mt-2 font-medium">{INVOICE.to.name}</div>
                {INVOICE.to.lines.map((l) => <div key={l} className="text-muted-foreground">{l}</div>)}
              </div>
              <dl className="grid grid-cols-[auto_1fr] gap-x-4 gap-y-1 sm:justify-self-end">
                <dt className="text-muted-foreground">Issued</dt><dd className="text-right">{INVOICE.issued}</dd>
                <dt className="text-muted-foreground">Due</dt><dd className="text-right font-medium">{INVOICE.due}</dd>
                <dt className="text-muted-foreground">Terms</dt><dd className="text-right">{INVOICE.terms}</dd>
                <dt className="text-muted-foreground">PO</dt><dd className="text-right">OAK-7731</dd>
              </dl>
            </div>

            <div className="mt-10 overflow-x-auto">
              <table className="w-full min-w-[520px] text-sm">
                <thead>
                  <tr className="border-b text-left text-xs uppercase tracking-wider text-muted-foreground">
                    <th className="pb-2 font-medium">Date</th>
                    <th className="pb-2 font-medium">Service</th>
                    <th className="pb-2 text-right font-medium">Qty</th>
                    <th className="pb-2 text-right font-medium">Rate</th>
                    <th className="pb-2 text-right font-medium">Amount</th>
                  </tr>
                </thead>
                <tbody className="divide-y">
                  {LINES.map((l, i) => (
                    <tr key={i}>
                      <td className="py-3 pr-4 text-muted-foreground tabular-nums">{l.date}</td>
                      <td className="py-3 pr-4">{l.description}</td>
                      <td className="py-3 text-right tabular-nums">{l.qty}</td>
                      <td className="py-3 text-right tabular-nums">{fmt(l.rate)}</td>
                      <td className="py-3 text-right font-medium tabular-nums">{fmt(l.qty * l.rate)}</td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>

            <div className="mt-6 flex justify-end">
              <dl className="w-full max-w-xs text-sm">
                <div className="flex justify-between py-1.5"><dt className="text-muted-foreground">Subtotal</dt><dd className="tabular-nums">{fmt(subtotal)}</dd></div>
                <div className="flex justify-between py-1.5"><dt className="text-muted-foreground">Sales tax (8.25%)</dt><dd className="tabular-nums">{fmt(tax)}</dd></div>
                <div className="flex justify-between py-1.5"><dt className="text-muted-foreground">Paid</dt><dd className="tabular-nums">{fmt(paid ? total : 0)}</dd></div>
                <div className="mt-2 flex items-baseline justify-between border-t pt-3">
                  <dt className="font-medium">Balance due</dt>
                  <dd className={cn("text-2xl font-semibold tabular-nums tracking-tight", paid && "text-success")}>{fmt(paid ? 0 : total)}</dd>
                </div>
              </dl>
            </div>

            <footer className="mt-10 grid gap-6 border-t pt-6 text-sm sm:grid-cols-[1fr_auto] sm:items-end">
              <div className="text-muted-foreground">
                <div className="font-medium text-foreground">Thank you for your business!</div>
                Pay by card or ACH online, or mail a check payable to Brightside Cleaning Co. Late payments accrue 1.5% monthly.
              </div>
              {paid ? (
                <span className="inline-flex items-center gap-2 font-medium text-success print:hidden"><CheckCircle2 className="size-5" /> Payment received</span>
              ) : (
                <Dialog>
                  <Button size="lg" className="print:hidden"><CreditCard /> Pay {fmt(total)}</Button>
                  <DialogContent size="sm">
                    {({ close }) => (
                      <>
                        <DialogHeader>
                          <DialogTitle>Pay {INVOICE.number}</DialogTitle>
                          <DialogDescription>{fmt(total)} to Brightside Cleaning Co.</DialogDescription>
                        </DialogHeader>
                        <RadioCards aria-label="Payment method" value={method} onChange={setMethod} columns={2}>
                          <RadioCard value="card" title="Card" icon={<CreditCard />} description="2.9% fee" />
                          <RadioCard value="ach" title="Bank (ACH)" icon={<Landmark />} description="No fee" />
                        </RadioCards>
                        {method === "card" ? (
                          <div className="grid grid-cols-2 gap-3">
                            <TextField label="Card number" defaultValue="4242 4242 4242 4242" className="col-span-2" />
                            <TextField label="Expiry" defaultValue="08 / 29" />
                            <TextField label="CVC" defaultValue="123" />
                          </div>
                        ) : (
                          <p className="rounded-lg bg-muted/50 p-3 text-sm text-muted-foreground">You’ll connect your bank securely in the next step. Funds settle in 2–3 business days.</p>
                        )}
                        <Button
                          isPending={paying}
                          onPress={() => {
                            setPaying(true)
                            window.setTimeout(() => { setPaying(false); setPaid(true); close() }, 900)
                          }}
                        >
                          <Lock /> Pay {fmt(total)}
                        </Button>
                      </>
                    )}
                  </DialogContent>
                </Dialog>
              )}
            </footer>
          </div>
        </article>
      </div>
      <Toaster />
    </div>
  )
}
`;export{e as default};