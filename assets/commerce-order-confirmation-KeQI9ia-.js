var e=`// SPDX-License-Identifier: MIT
// Copyright (c) 2026 Senova Systems LLC and contributors
"use client"
import * as React from "react"
import { Check, Copy, CreditCard, Gift, MapPin, Package, Plus, Truck } from "@/components/ui/icons"
import { Stepper } from "@/components/ui/stepper"
import { Badge } from "@/components/ui/badge"
import { Button } from "@/components/ui/button"
import { Separator } from "@/components/ui/separator"
import { Toaster, toast } from "@/components/ui/toast"
import type { Meta } from "@/lib/meta"

export const meta = {
  title: "Order confirmation: tracking and recommendations",
  description: "A post-purchase thank-you page: animated confirmation, order number with copy, delivery progress stepper, items, addresses and payment, a referral offer and recommended add-ons.",
  category: "E-commerce",
  tags: ["ecommerce", "order confirmation", "thank you", "receipt", "tracking", "post-purchase"],
  agent: "Use as /orders/[id]/thank-you. Replace ORDER, ITEMS and RECS. The stepper shows fulfilment progress; feed it from your order status. Add buttons are local.",
  height: 1000,
} satisfies Meta

const ORDER = { number: "ORB-48213", email: "dana.whitfield@fastmail.com", date: "November 28, 2026", eta: "Wed, Dec 2 – Thu, Dec 3", address: ["Dana Whitfield", "88 Larkin St, Apt 3", "San Francisco, CA 94102"], card: "Visa •• 4242" }

const ITEMS = [
  { name: "Orbit Single-Origin · Huila", variant: "Whole bean · 340 g · every 2 weeks", qty: 2, price: 19, hue: 35 },
  { name: "Ceramic Pour-Over Dripper", variant: "Matte bone", qty: 1, price: 38, hue: 80 },
  { name: "Gooseneck Kettle", variant: "Stainless · 0.9 L", qty: 1, price: 64, hue: 250 },
]

const RECS = [
  { name: "Bamboo Filters (100)", price: 9, hue: 140 },
  { name: "Burr Hand Grinder", price: 89, hue: 20 },
  { name: "Glass Carafe 600 ml", price: 32, hue: 210 },
]

export default function CommerceOrderConfirmation() {
  const [copied, setCopied] = React.useState(false)
  const [added, setAdded] = React.useState<string[]>([])
  const [inviteCopied, setInviteCopied] = React.useState(false)
  const subtotal = ITEMS.reduce((s, i) => s + i.qty * i.price, 0)
  const fmt = (n: number) => \`$\${n.toFixed(2)}\`

  return (
    <div className="min-h-[1000px] bg-muted/30 px-4 py-10 text-foreground sm:px-6">
      <div className="mx-auto max-w-3xl">
        <div className="flex flex-col items-center text-center">
          <span className="relative flex size-16 items-center justify-center">
            <span className="absolute inset-0 animate-ping-slow rounded-full bg-success/20" />
            <span className="relative flex size-16 animate-zoom-in items-center justify-center rounded-full bg-success text-success-foreground shadow-lg shadow-success/30"><Check className="size-8" strokeWidth={3} /></span>
          </span>
          <p className="mt-6 text-sm font-medium text-success">Payment received</p>
          <h1 className="mt-1 font-display text-4xl tracking-tight">Thanks, Dana. Your coffee is on its way.</h1>
          <p className="mt-3 text-muted-foreground">We sent a receipt to <span className="font-medium text-foreground">{ORDER.email}</span>.</p>
          <div className="mt-4 flex items-center gap-2 rounded-full border bg-card py-1 pl-4 pr-1 text-sm">
            Order <span className="font-mono font-medium">{ORDER.number}</span>
            <Button variant="ghost" size="icon-xs" className="rounded-full" aria-label={copied ? "Copied" : "Copy order number"} onPress={() => { navigator.clipboard?.writeText(ORDER.number).catch(() => {}); setCopied(true); window.setTimeout(() => setCopied(false), 1500) }}>
              {copied ? <Check className="text-success" /> : <Copy />}
            </Button>
          </div>
        </div>

        <section className="mt-10 rounded-2xl border bg-card p-5 sm:p-6">
          <div className="flex flex-wrap items-center justify-between gap-3">
            <div>
              <h2 className="font-semibold">Estimated delivery</h2>
              <p className="text-sm text-muted-foreground">{ORDER.eta} · UPS Ground</p>
            </div>
            <Button variant="outline" size="sm" onPress={() => toast.info("Tracking 1Z 84A 2F1 03 4821 3967", { description: "Label created · leaves the roastery Tue, Dec 1 via UPS Ground." })}><Truck /> Track package</Button>
          </div>
          <div className="mt-6 overflow-x-auto">
            <Stepper
              className="min-w-[520px]"
              size="sm"
              currentStep={1}
              aria-label="Order progress"
              steps={[
                { title: "Confirmed", description: "Nov 28, 10:14" },
                { title: "Roasting", description: "Tue, Dec 1" },
                { title: "Shipped", description: "Tue, Dec 1" },
                { title: "Delivered", description: "Est. Dec 2" },
              ]}
            />
          </div>
        </section>

        <section className="mt-6 overflow-hidden rounded-2xl border bg-card">
          <ul className="divide-y">
            {ITEMS.map((i) => (
              <li key={i.name} className="flex items-center gap-4 p-5">
                <span className="size-16 shrink-0 rounded-xl" style={{ background: \`linear-gradient(135deg, oklch(0.94 0.04 \${i.hue}), oklch(0.8 0.08 \${i.hue}))\` }} />
                <div className="min-w-0 flex-1">
                  <div className="truncate font-medium">{i.name}</div>
                  <div className="break-words text-sm text-muted-foreground">{i.variant}</div>
                  <div className="text-sm text-muted-foreground">Qty {i.qty}</div>
                </div>
                <span className="font-medium tabular-nums">{fmt(i.qty * i.price)}</span>
              </li>
            ))}
          </ul>
          <div className="border-t bg-muted/30 p-5">
            <dl className="ml-auto max-w-xs space-y-1.5 text-sm">
              <div className="flex justify-between"><dt className="text-muted-foreground">Subtotal</dt><dd className="tabular-nums">{fmt(subtotal)}</dd></div>
              <div className="flex justify-between"><dt className="text-muted-foreground">Subscriber discount</dt><dd className="tabular-nums text-success">−{fmt(3.8)}</dd></div>
              <div className="flex justify-between"><dt className="text-muted-foreground">Shipping</dt><dd>Free</dd></div>
              <div className="flex justify-between"><dt className="text-muted-foreground">Tax</dt><dd className="tabular-nums">{fmt(11.04)}</dd></div>
              <Separator className="my-2" />
              <div className="flex items-baseline justify-between"><dt className="font-medium">Total paid</dt><dd className="text-xl font-semibold tabular-nums">{fmt(subtotal - 3.8 + 11.04)}</dd></div>
            </dl>
          </div>
        </section>

        <div className="mt-6 grid gap-4 sm:grid-cols-3">
          <div className="rounded-2xl border bg-card p-4 text-sm">
            <div className="flex items-center gap-2 font-medium"><MapPin className="size-4 text-muted-foreground" /> Shipping to</div>
            <div className="mt-2 text-muted-foreground">{ORDER.address.map((l) => <div key={l}>{l}</div>)}</div>
          </div>
          <div className="rounded-2xl border bg-card p-4 text-sm">
            <div className="flex items-center gap-2 font-medium"><CreditCard className="size-4 text-muted-foreground" /> Payment</div>
            <div className="mt-2 text-muted-foreground">{ORDER.card}<br />Charged {ORDER.date}</div>
          </div>
          <div className="rounded-2xl border bg-card p-4 text-sm">
            <div className="flex items-center gap-2 font-medium"><Package className="size-4 text-muted-foreground" /> Subscription</div>
            <div className="mt-2 text-muted-foreground">Next bag ships Dec 12.<br /><span className="text-primary">Manage or skip</span></div>
          </div>
        </div>

        <section className="mt-6 flex flex-col gap-4 rounded-2xl bg-gradient-to-br from-brand-from to-brand-to p-6 text-white sm:flex-row sm:items-center">
          <span className="flex size-12 shrink-0 items-center justify-center rounded-xl bg-white/15"><Gift className="size-6" /></span>
          <div className="flex-1">
            <div className="font-semibold">Give $15, get $15</div>
            <p className="text-sm text-white/80">Share your link and you both get $15 off your next bag.</p>
          </div>
          <Button className="bg-white text-neutral-900 data-[hovered]:bg-white/90" onPress={() => { navigator.clipboard?.writeText("https://orbit.coffee/r/dana15").catch(() => {}); setInviteCopied(true); toast.success("Invite link copied", { description: "orbit.coffee/r/dana15" }); window.setTimeout(() => setInviteCopied(false), 2000) }}>{inviteCopied ? <><Check /> Link copied</> : "Copy invite link"}</Button>
        </section>

        <section className="mt-10">
          <h2 className="font-semibold">Complete your brew bar</h2>
          <div className="mt-4 grid gap-4 sm:grid-cols-3">
            {RECS.map((r) => (
              <div key={r.name} className="flex flex-col rounded-2xl border bg-card p-3">
                <div className="aspect-[4/3] rounded-xl" style={{ background: \`radial-gradient(circle at 30% 30%, oklch(0.96 0.03 \${r.hue}), oklch(0.82 0.08 \${r.hue}))\` }} />
                <div className="mt-3 flex items-center justify-between gap-2">
                  <div className="min-w-0">
                    <div className="truncate text-sm font-medium">{r.name}</div>
                    <div className="text-sm text-muted-foreground">\${r.price}</div>
                  </div>
                  {added.includes(r.name) ? <Badge variant="success"><Check /> Added</Badge> : <Button size="xs" variant="outline" onPress={() => setAdded((a) => [...a, r.name])}><Plus /> Add</Button>}
                </div>
              </div>
            ))}
          </div>
          {added.length ? <p className="mt-3 text-sm text-muted-foreground">We’ll ship {added.length === 1 ? "it" : "them"} with this order — no extra shipping.</p> : null}
        </section>
      </div>
      <Toaster />
    </div>
  )
}
`;export{e as default};