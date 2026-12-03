var e=`// SPDX-License-Identifier: MIT
// Copyright (c) 2026 Senova Systems LLC and contributors
"use client"
import * as React from "react"
import { ChevronDown, CreditCard, Lock, Package, ShieldCheck, Store, Truck, Zap } from "@/components/ui/icons"
import { Disclosure, DisclosurePanel, Button as AriaButton, Heading } from "react-aria-components"
import { AppleIcon, GoogleIcon } from "@/components/ui/brand-icons"
import { Badge } from "@/components/ui/badge"
import { Button } from "@/components/ui/button"
import { Checkbox } from "@/components/ui/checkbox"
import { RadioCards, RadioCard } from "@/components/ui/radio-cards"
import { Select, SelectItem } from "@/components/ui/select"
import { TextField } from "@/components/ui/text-field"
import { Separator } from "@/components/ui/separator"
import { Form } from "@/components/ui/form"
import type { Meta } from "@/lib/meta"

export const meta = {
  title: "Checkout: one page with order summary",
  description: "A one-page checkout: express pay, contact, shipping address, delivery method radio cards, card payment with billing toggle, and a sticky order summary with discount and totals.",
  category: "E-commerce",
  tags: ["ecommerce", "checkout", "payment", "shipping", "order summary", "form", "delivery"],
  agent: "Use as /checkout. Replace ITEMS and DELIVERY. Delivery choice updates totals; submit is a local fake. Wire Form onSubmit to your payment intent; the summary collapses on mobile.",
  height: 1100,
} satisfies Meta

const ITEMS = [
  { name: "Ridgeline Insulated Jacket", variant: "Moss · M", price: 248, qty: 1, hue: 140 },
  { name: "Merino Trail Beanie", variant: "Ember", price: 36, qty: 2, hue: 45 },
  { name: "Summit Wool Socks (3-pack)", variant: "L", price: 42, qty: 1, hue: 260 },
]

const DELIVERY = [
  { id: "standard", title: "Standard", description: "3–5 business days", price: 0, icon: <Truck /> },
  { id: "express", title: "Express", description: "Arrives Tue, Dec 1", price: 18, icon: <Zap /> },
  { id: "pickup", title: "Store pickup", description: "Portland Pearl · today", price: 0, icon: <Store /> },
]

export default function CommerceCheckout() {
  const [delivery, setDelivery] = React.useState("express")
  const [sameBilling, setSameBilling] = React.useState(true)
  const [placed, setPlaced] = React.useState(false)
  const [pending, setPending] = React.useState(false)
  const subtotal = ITEMS.reduce((s, i) => s + i.price * i.qty, 0)
  const discount = 36
  const ship = DELIVERY.find((d) => d.id === delivery)!.price
  const total = subtotal - discount + ship
  const fmt = (n: number) => \`$\${n.toFixed(2)}\`
  const [express, setExpress] = React.useState<string | null>(null)
  const payExpress = (via: string) => { setExpress(via); window.setTimeout(() => { setExpress(null); setPlaced(true) }, 900) }

  const summary = (
    <div className="flex flex-col gap-4">
      <ul className="flex flex-col gap-4">
        {ITEMS.map((i) => (
          <li key={i.name} className="flex items-center gap-3">
            <span className="relative size-16 shrink-0 rounded-xl border" style={{ background: \`linear-gradient(135deg, oklch(0.94 0.03 \${i.hue}), oklch(0.8 0.06 \${i.hue}))\` }}>
              <span className="absolute -right-2 -top-2 flex size-5 items-center justify-center rounded-full bg-foreground text-[11px] font-medium text-background">{i.qty}</span>
            </span>
            <div className="min-w-0 flex-1">
              <div className="truncate text-sm font-medium">{i.name}</div>
              <div className="text-xs text-muted-foreground">{i.variant}</div>
            </div>
            <span className="text-sm tabular-nums">{fmt(i.price * i.qty)}</span>
          </li>
        ))}
      </ul>
      <div className="flex gap-2">
        <TextField aria-label="Discount code" placeholder="Gift card or discount code" className="flex-1" />
        <Button variant="outline">Apply</Button>
      </div>
      <Badge variant="success" className="w-fit">WINTER10 · −{fmt(discount)}</Badge>
      <dl className="space-y-2 text-sm">
        <div className="flex justify-between"><dt className="text-muted-foreground">Subtotal</dt><dd className="tabular-nums">{fmt(subtotal)}</dd></div>
        <div className="flex justify-between"><dt className="text-muted-foreground">Discount</dt><dd className="tabular-nums text-success">−{fmt(discount)}</dd></div>
        <div className="flex justify-between"><dt className="text-muted-foreground">Shipping</dt><dd className="tabular-nums">{ship ? fmt(ship) : "Free"}</dd></div>
        <div className="flex justify-between"><dt className="text-muted-foreground">Tax</dt><dd className="tabular-nums">Calculated after address</dd></div>
      </dl>
      <Separator />
      <div className="flex items-baseline justify-between">
        <span className="font-medium">Total</span>
        <span className="text-2xl font-semibold tabular-nums tracking-tight"><span className="mr-1 text-xs font-normal text-muted-foreground">USD</span>{fmt(total)}</span>
      </div>
    </div>
  )

  if (placed) {
    return (
      <div className="flex min-h-[1100px] items-start justify-center bg-background px-4 pt-24 text-foreground">
        <div className="max-w-md animate-zoom-in text-center">
          <span className="mx-auto flex size-14 items-center justify-center rounded-full bg-success/12 text-success"><Package className="size-6" /></span>
          <h1 className="mt-4 text-2xl font-semibold tracking-tight">Order placed</h1>
          <p className="mt-1 text-muted-foreground">Thanks, Jamie! A confirmation is on its way to jamie@hey.com.</p>
          <Button variant="outline" className="mt-6" onPress={() => setPlaced(false)}>Back to checkout</Button>
        </div>
      </div>
    )
  }

  return (
    <div className="min-h-[1100px] bg-background text-foreground">
      <div className="grid lg:grid-cols-[minmax(0,1fr)_minmax(0,0.85fr)]">
        <div className="px-4 py-8 sm:px-8 lg:px-12 lg:py-10">
          <div className="mx-auto max-w-xl">
            <div className="flex items-center justify-between">
              <span className="font-display text-2xl tracking-tight">Halcyon Outdoors</span>
              <span className="flex items-center gap-1 text-xs text-muted-foreground"><Lock className="size-3.5" /> Secure checkout</span>
            </div>

            <Disclosure className="mt-6 rounded-xl border bg-muted/30 lg:hidden">
              <Heading>
                <AriaButton slot="trigger" className="group flex w-full items-center justify-between px-4 py-3 text-sm outline-none">
                  <span className="flex items-center gap-1.5 font-medium">Order summary <ChevronDown className="size-4 transition-transform group-aria-[expanded=true]:rotate-180" /></span>
                  <span className="font-semibold tabular-nums">{fmt(total)}</span>
                </AriaButton>
              </Heading>
              <DisclosurePanel><div className="border-t p-4">{summary}</div></DisclosurePanel>
            </Disclosure>

            <div className="mt-8">
              <p className="text-center text-xs font-medium uppercase tracking-wider text-muted-foreground">Express checkout</p>
              <div className="mt-3 grid grid-cols-2 gap-3">
                <Button className="h-11 bg-foreground text-background data-[hovered]:bg-foreground/90" isPending={express === "apple"} onPress={() => payExpress("apple")}><AppleIcon /> Pay</Button>
                <Button variant="outline" className="h-11" isPending={express === "google"} onPress={() => payExpress("google")}><GoogleIcon /> Pay</Button>
              </div>
              <div className="my-6 flex items-center gap-3 text-xs text-muted-foreground"><span className="h-px flex-1 bg-border" />or pay with card<span className="h-px flex-1 bg-border" /></div>
            </div>

            <Form
              className="gap-10"
              onSubmit={(e) => { e.preventDefault(); setPending(true); window.setTimeout(() => { setPending(false); setPlaced(true) }, 900) }}
            >
              <section className="flex flex-col gap-4">
                <div className="flex items-baseline justify-between">
                  <h2 className="text-lg font-semibold tracking-tight">Contact</h2>
                  <span className="text-sm text-muted-foreground">Have an account? <span className="text-primary">Sign in</span></span>
                </div>
                <TextField label="Email" type="email" name="email" defaultValue="jamie@hey.com" isRequired />
                <Checkbox defaultSelected>Email me trail reports and early access to drops</Checkbox>
              </section>

              <section className="flex flex-col gap-4">
                <h2 className="text-lg font-semibold tracking-tight">Shipping address</h2>
                <div className="grid gap-4 sm:grid-cols-2">
                  <TextField label="First name" defaultValue="Jamie" isRequired />
                  <TextField label="Last name" defaultValue="Rivera" isRequired />
                  <TextField label="Address" defaultValue="1420 NW Lovejoy St, Apt 512" className="sm:col-span-2" isRequired />
                  <TextField label="City" defaultValue="Portland" isRequired />
                  <div className="grid grid-cols-2 gap-4">
                    <Select label="State" defaultSelectedKey="OR" className="min-w-0 [&_button]:min-w-0">
                      {["CA", "OR", "WA", "CO", "NY"].map((s) => <SelectItem key={s} id={s}>{s}</SelectItem>)}
                    </Select>
                    <TextField label="ZIP" defaultValue="97209" isRequired />
                  </div>
                  <TextField label="Phone" type="tel" defaultValue="(503) 555-0148" description="For delivery updates only" className="sm:col-span-2" />
                </div>
              </section>

              <section className="flex flex-col gap-4">
                <h2 className="text-lg font-semibold tracking-tight">Delivery</h2>
                <RadioCards aria-label="Delivery method" value={delivery} onChange={setDelivery} columns={3}>
                  {DELIVERY.map((d) => <RadioCard key={d.id} value={d.id} title={d.title} description={d.description} icon={d.icon} price={d.price ? fmt(d.price) : "Free"} />)}
                </RadioCards>
              </section>

              <section className="flex flex-col gap-4">
                <h2 className="text-lg font-semibold tracking-tight">Payment</h2>
                <div className="overflow-hidden rounded-xl border">
                  <div className="flex items-center justify-between border-b bg-muted/40 px-4 py-3">
                    <span className="flex items-center gap-2 text-sm font-medium"><CreditCard className="size-4" /> Credit card</span>
                    <span className="flex gap-1">{["VISA", "MC", "AMEX"].map((b) => <span key={b} className="rounded border bg-background px-1.5 py-0.5 text-[9px] font-bold tracking-wide text-muted-foreground">{b}</span>)}</span>
                  </div>
                  <div className="grid gap-4 p-4 sm:grid-cols-2">
                    <TextField label="Card number" defaultValue="4242 4242 4242 4242" className="sm:col-span-2" isRequired />
                    <TextField label="Expiration (MM / YY)" defaultValue="08 / 29" isRequired />
                    <TextField label="Security code" defaultValue="123" isRequired />
                    <TextField label="Name on card" defaultValue="Jamie Rivera" className="sm:col-span-2" />
                  </div>
                </div>
                <Checkbox isSelected={sameBilling} onChange={setSameBilling}>Billing address same as shipping</Checkbox>
                {!sameBilling ? <TextField label="Billing address" placeholder="Street, city, ZIP" className="animate-fade-in" /> : null}
              </section>

              <div className="flex flex-col gap-3">
                <Button type="submit" size="xl" className="w-full" isPending={pending}><Lock /> Pay {fmt(total)}</Button>
                <p className="flex items-center justify-center gap-1.5 text-xs text-muted-foreground"><ShieldCheck className="size-3.5" /> Encrypted and processed securely. Free returns for 60 days.</p>
              </div>
            </Form>
          </div>
        </div>

        <aside className="hidden border-l bg-muted/30 lg:block">
          <div className="sticky top-0 max-w-md px-10 py-10">{summary}</div>
        </aside>
      </div>
    </div>
  )
}
`;export{e as default};