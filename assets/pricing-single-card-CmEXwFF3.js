var e=`// SPDX-License-Identifier: MIT
// Copyright (c) 2026 Senova Systems LLC and contributors
import * as React from "react"
import { Check, ShieldCheck, CircleCheck } from "@/components/ui/icons"
import { AvatarGroup } from "@/components/ui/avatar"
import { Button } from "@/components/ui/button"
import type { Meta } from "@/lib/meta"
import { DialogContent, DialogDescription, DialogHeader, DialogTitle } from "@/components/ui/dialog"
import { Form } from "@/components/ui/form"
import { TextField } from "@/components/ui/text-field"

export const meta = {
  title: "Pricing: single plan card",
  description: "One wide plan card: what's included on the left in a two-column checklist, price and CTA in an inset panel on the right.",
  category: "Marketing",
  tags: ["pricing", "single plan", "one price", "lifetime", "card"],
  agent: "Use when there is a single price (lifetime deal, one plan). Edit INCLUDED and the price panel copy.",
  height: 870,
} satisfies Meta

const INCLUDED = [
  "Unlimited projects & clients",
  "Time tracking with idle detection",
  "Branded invoices in 30 currencies",
  "Stripe & bank payouts",
  "Expense receipts via email",
  "Quarterly tax estimates",
]

const STATS = [["Avg. paid faster", "11 days"], ["App Store", "4.9 ★"], ["Updates", "For life"]]

const BUYERS = [{ name: "Ana Ruiz" }, { name: "Tom Okafor" }, { name: "Lea Brandt" }, { name: "Kenji Sato" }, { name: "Priya Nair" }, { name: "Ola Berg" }]

export default function PricingSingleCard() {
  const [cta, setCta] = React.useState<Cta | null>(null)
  return (
    <section className="bg-muted/40 py-20 sm:py-28">
      <div className="mx-auto max-w-5xl px-4 sm:px-6">
        <div className="mx-auto max-w-2xl text-center">
          <h2 className="text-balance text-4xl font-semibold tracking-tight sm:text-5xl">One price. Everything included.</h2>
          <p className="mt-4 text-lg text-muted-foreground">Orbit runs your freelance business, from first proposal to paid invoice. No tiers to decode.</p>
        </div>

        <div className="mt-14 overflow-hidden rounded-3xl border bg-card shadow-sm lg:grid lg:grid-cols-[1fr_22rem]">
          <div className="flex flex-col p-8 sm:p-10">
            <h3 className="text-2xl font-semibold tracking-tight">Orbit for freelancers</h3>
            <p className="mt-3 text-muted-foreground">Everything you need to look professional and get paid on time, without a finance degree.</p>
            <div className="mt-8 flex items-center gap-4">
              <span className="text-sm font-medium text-primary">What's included</span>
              <span className="h-px flex-1 bg-border" />
            </div>
            <ul className="mt-6 grid gap-4 text-sm sm:grid-cols-2">
              {INCLUDED.map((f) => (
                <li key={f} className="flex gap-3"><Check className="mt-0.5 size-4 shrink-0 text-primary" />{f}</li>
              ))}
            </ul>
            <dl className="mt-10 grid grid-cols-3 gap-4 border-t pt-6 lg:mt-auto">
              {STATS.map(([k, v]) => (
                <div key={k}><dt className="text-xs text-muted-foreground">{k}</dt><dd className="mt-1 text-lg font-semibold tracking-tight">{v}</dd></div>
              ))}
            </dl>
          </div>
          <div className="p-2 lg:py-2 lg:pl-0">
            <div className="flex h-full flex-col justify-center rounded-2xl bg-muted/70 px-8 py-10 text-center ring-1 ring-inset ring-border">
              <p className="text-sm font-medium text-muted-foreground">Pay once, own it forever</p>
              <p className="mt-5 flex items-baseline justify-center gap-2">
                <span className="text-6xl font-semibold tracking-tighter">$149</span>
                <span className="text-sm font-medium text-muted-foreground">USD</span>
              </p>
              <Button size="lg" className="mt-8 w-full" onPress={() => setCta({ title: "Get lifetime access", text: "$149 once, every future update included. We\\'ll email your licence key and a secure checkout link.", submit: "Continue to checkout", done: "Checkout link sent" })}>Get lifetime access</Button>
              <p className="mt-4 flex items-center justify-center gap-1.5 text-xs text-muted-foreground"><ShieldCheck className="size-3.5" /> 60-day money-back guarantee</p>
              <div className="mt-8 flex flex-col items-center gap-2 border-t pt-6">
                <AvatarGroup people={BUYERS} max={5} size="sm" />
                <p className="text-xs text-muted-foreground">Joined by 12,400 freelancers</p>
              </div>
            </div>
          </div>
        </div>
      </div>
      <CtaDialog cta={cta} onClose={() => setCta(null)} />
    </section>
  )
}

type Cta = { title: string; text: string; submit: string; done: string }

/** Demo: a call to action opens a short email form that ends in a success state. Point onSubmit at your sign-up or sales endpoint. */
function CtaDialog({ cta, onClose }: { cta: Cta | null; onClose: () => void }) {
  const [sent, setSent] = React.useState(false)
  const last = React.useRef(cta)
  if (cta) last.current = cta
  const c = last.current
  return (
    <DialogContent size="sm" isOpen={!!cta} onOpenChange={(open) => { if (!open) { onClose(); setSent(false) } }}>
      {!c ? null : sent ? (
        <div className="flex flex-col items-center gap-2 py-4 text-center">
          <CircleCheck className="mb-1 size-10 text-success" />
          <DialogTitle>{c.done}</DialogTitle>
          <DialogDescription>We sent the next step to your inbox.</DialogDescription>
        </div>
      ) : (
        <Form className="grid gap-4" onSubmit={(e) => { e.preventDefault(); setSent(true) }}>
          <DialogHeader>
            <DialogTitle>{c.title}</DialogTitle>
            <DialogDescription>{c.text}</DialogDescription>
          </DialogHeader>
          <TextField name="email" type="email" label="Work email" placeholder="you@company.com" isRequired autoFocus />
          <Button type="submit" className="w-full">{c.submit}</Button>
        </Form>
      )}
    </DialogContent>
  )
}
`;export{e as default};