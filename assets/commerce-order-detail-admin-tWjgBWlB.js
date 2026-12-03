var e=`// SPDX-License-Identifier: MIT
// Copyright (c) 2026 Senova Systems LLC and contributors
"use client"
import * as React from "react"
import { ArrowLeft, CheckCircle2, ChevronDown, CreditCard, Mail, MapPin, MessageSquare, MoreHorizontal, Package, PackageCheck, Phone, Printer, RotateCcw, Truck } from "@/components/ui/icons"
import { Avatar } from "@/components/ui/avatar"
import { Badge } from "@/components/ui/badge"
import { Button } from "@/components/ui/button"
import { Timeline, TimelineItem } from "@/components/ui/timeline"
import { Dialog, DialogContent, DialogHeader, DialogTitle, DialogDescription, DialogFooter } from "@/components/ui/dialog"
import { Select, SelectItem } from "@/components/ui/select"
import { TextField } from "@/components/ui/text-field"
import { Checkbox } from "@/components/ui/checkbox"
import { MenuTrigger, MenuPopover, Menu, MenuItem } from "@/components/ui/menu"
import { Separator } from "@/components/ui/separator"
import { AlertDialog, AlertDialogTrigger } from "@/components/ui/alert-dialog"
import { Toaster, toast } from "@/components/ui/toast"
import type { Meta } from "@/lib/meta"

export const meta = {
  title: "Order detail admin: items, fulfil and timeline",
  description: "A back-office order page: unfulfilled items card with a fulfil dialog (carrier, tracking, notify), payment summary, customer and address cards, tags and a comment timeline.",
  category: "E-commerce",
  tags: ["ecommerce", "order detail", "admin", "fulfillment", "timeline", "back office", "shipping"],
  agent: "Use as /admin/orders/[id]. Replace ORDER, ITEMS and EVENTS. The fulfil dialog flips status and appends a timeline event locally; call your fulfilment and notification APIs there.",
  height: 960,
} satisfies Meta

const ORDER = { number: 1048, placed: "Nov 28, 2026 at 9:41 AM", channel: "Online store", customer: { name: "Dana Whitfield", email: "dana.whitfield@fastmail.com", phone: "+1 415 555 0193", orders: 7, spent: "$684.20" }, address: ["88 Larkin St, Apt 3", "San Francisco, CA 94102", "United States"] }

const ITEMS = [
  { sku: "HUI-340-WB", name: "Orbit Single-Origin · Huila", variant: "Whole bean / 340 g", qty: 2, price: 19, hue: 35 },
  { sku: "DRP-02-BON", name: "Ceramic Pour-Over Dripper", variant: "Matte bone", qty: 1, price: 38, hue: 80 },
  { sku: "KTL-09-SS", name: "Gooseneck Kettle", variant: "Stainless / 0.9 L", qty: 1, price: 64, hue: 250 },
]

type Ev = { id: string; icon: React.ReactNode; tone: "success" | "info" | "primary" | "outline" | "neutral"; title: React.ReactNode; time: string; body?: React.ReactNode }

export default function CommerceOrderDetailAdmin() {
  const [fulfilled, setFulfilled] = React.useState(false)
  const [carrier, setCarrier] = React.useState("ups")
  const [tracking, setTracking] = React.useState("1Z 999 AA1 01 2345 6784")
  const [notify, setNotify] = React.useState(true)
  const [comment, setComment] = React.useState("")
  const [events, setEvents] = React.useState<Ev[]>([
    { id: "e3", icon: <Mail />, tone: "outline", title: "Order confirmation email sent to Dana Whitfield", time: "9:41 AM" },
    { id: "e2", icon: <CreditCard />, tone: "success", title: "Payment of $133.24 was captured · Visa •• 4242", time: "9:41 AM" },
    { id: "e1", icon: <Package />, tone: "neutral", title: "Dana Whitfield placed this order on Online store", time: "9:41 AM" },
  ])
  const [status, setStatus] = React.useState<"paid" | "refunded" | "cancelled">("paid")
  const [cancelOpen, setCancelOpen] = React.useState(false)
  const [labelReady, setLabelReady] = React.useState(false)
  const log = (ev: Omit<Ev, "id" | "time">) => setEvents((e) => [{ ...ev, id: \`e\${Date.now()}\`, time: "Just now" }, ...e])
  const subtotal = ITEMS.reduce((s, i) => s + i.qty * i.price, 0)
  const fmt = (n: number) => \`$\${n.toFixed(2)}\`

  return (
    <div className="min-h-[960px] bg-muted/30 px-4 py-6 text-foreground sm:px-6 lg:px-8">
      <div className="mx-auto max-w-6xl">
        <div className="flex flex-wrap items-center gap-3">
          <Button variant="ghost" size="icon-sm" aria-label="Back to orders" onPress={() => toast("Back to orders", { description: "Returns to the orders list, filtered to Unfulfilled." })}><ArrowLeft /></Button>
          <h1 className="text-xl font-semibold tracking-tight">#{ORDER.number}</h1>
          <Badge variant={status === "paid" ? "success" : "secondary"} dot>{status === "paid" ? "Paid" : status === "refunded" ? "Refunded" : "Cancelled"}</Badge>
          <Badge variant={fulfilled ? "success" : "warning"} dot>{fulfilled ? "Fulfilled" : "Unfulfilled"}</Badge>
          <span className="w-full text-sm text-muted-foreground sm:w-auto">{ORDER.placed} · {ORDER.channel}</span>
          <div className="ml-auto flex gap-2">
            <AlertDialogTrigger>
              <Button variant="outline" size="sm" isDisabled={status !== "paid"}><RotateCcw /> Refund</Button>
              <AlertDialog
                title={\`Refund \${fmt(subtotal - 3.8 + 11.04)} to \${ORDER.customer.name}?\`}
                description="The full amount goes back to Visa •• 4242 in 5–10 business days. This can't be undone."
                confirmLabel="Refund"
                onConfirm={() => { setStatus("refunded"); log({ icon: <RotateCcw />, tone: "outline", title: \`Refunded \${fmt(subtotal - 3.8 + 11.04)} to Visa •• 4242\` }); toast.success("Refund issued", { description: \`\${fmt(subtotal - 3.8 + 11.04)} back to Visa •• 4242\` }) }}
              />
            </AlertDialogTrigger>
            <Button variant="outline" size="sm" onPress={() => toast.success(\`Order #\${ORDER.number} sent to printer\`, { description: "Packing slip and invoice · Front desk printer" })}><Printer /> Print</Button>
            <MenuTrigger>
              <Button variant="outline" size="sm">More <ChevronDown /></Button>
              <MenuPopover placement="bottom end"><Menu><MenuItem onAction={() => toast.success("Draft order #1049 created", { description: \`A copy of #\${ORDER.number} for \${ORDER.customer.name}\` })}>Duplicate</MenuItem><MenuItem onAction={() => toast(\`Editing order #\${ORDER.number}\`, { description: "Add or remove items, then send the customer an updated invoice." })}>Edit order</MenuItem><MenuItem variant="destructive" isDisabled={status === "cancelled"} onAction={() => setCancelOpen(true)}>Cancel order</MenuItem></Menu></MenuPopover>
            </MenuTrigger>
            <AlertDialog
              isOpen={cancelOpen}
              onOpenChange={setCancelOpen}
              title={\`Cancel order #\${ORDER.number}?\`}
              description="The customer is refunded in full and the items go back into stock. This can't be undone."
              confirmLabel="Cancel order"
              cancelLabel="Keep order"
              onConfirm={() => { setStatus("cancelled"); log({ icon: <RotateCcw />, tone: "outline", title: "Order cancelled · payment refunded, items restocked" }); toast.success(\`Order #\${ORDER.number} cancelled\`) }}
            />
          </div>
        </div>

        <div className="mt-6 grid gap-6 lg:grid-cols-[minmax(0,1fr)_320px]">
          <div className="flex min-w-0 flex-col gap-6">
            <section className="rounded-xl border bg-card">
              <header className="flex items-center gap-2 px-4 py-3">
                <Badge variant={fulfilled ? "success" : "warning"}>{fulfilled ? <><CheckCircle2 /> Fulfilled</> : <><Package /> Unfulfilled ({ITEMS.reduce((s, i) => s + i.qty, 0)})</>}</Badge>
                <span className="text-sm text-muted-foreground">Ship from Orbit Roastery, Oakland</span>
                <MenuTrigger>
                  <Button variant="ghost" size="icon-xs" className="ml-auto" aria-label="More"><MoreHorizontal /></Button>
                  <MenuPopover placement="bottom end">
                    <Menu>
                      <MenuItem onAction={() => toast("Fulfilment location", { description: "Ships from Orbit Roastery, Oakland — the only location with all 4 items in stock." })}>Change location</MenuItem>
                      <MenuItem onAction={() => { log({ icon: <Package />, tone: "outline", title: "Fulfilment put on hold" }); toast("Fulfilment on hold") }}>Hold fulfilment</MenuItem>
                    </Menu>
                  </MenuPopover>
                </MenuTrigger>
              </header>
              <ul className="divide-y border-t">
                {ITEMS.map((i) => (
                  <li key={i.sku} className="flex items-center gap-4 px-4 py-3">
                    <span className="size-12 shrink-0 rounded-lg border" style={{ background: \`linear-gradient(135deg, oklch(0.94 0.04 \${i.hue}), oklch(0.8 0.08 \${i.hue}))\` }} />
                    <div className="min-w-0 flex-1">
                      <div className="truncate text-sm font-medium text-primary">{i.name}</div>
                      <div className="text-xs text-muted-foreground">{i.variant} · SKU {i.sku}</div>
                    </div>
                    <span className="hidden text-sm tabular-nums text-muted-foreground sm:block">{fmt(i.price)} × {i.qty}</span>
                    <span className="w-20 text-right text-sm font-medium tabular-nums">{fmt(i.price * i.qty)}</span>
                  </li>
                ))}
              </ul>
              {fulfilled ? (
                <div className="flex flex-wrap items-center gap-2 border-t px-4 py-3 text-sm">
                  <Truck className="size-4 text-muted-foreground" /> {carrier.toUpperCase()} <span className="font-mono text-primary">{tracking}</span>
                  <span className="ml-auto text-muted-foreground">Label created · pickup today 4 PM</span>
                </div>
              ) : (
                <div className="flex justify-end gap-2 border-t px-4 py-3">
                  <Button variant="outline" size="sm" isDisabled={labelReady} onPress={() => { setLabelReady(true); log({ icon: <Printer />, tone: "outline", title: \`Shipping label created · \${carrier.toUpperCase()} \${tracking}\` }); toast.success("Shipping label created", { description: \`\${carrier.toUpperCase()} Ground · \${tracking}\` }) }}>{labelReady ? <><CheckCircle2 /> Label created</> : "Create shipping label"}</Button>
                  <Dialog>
                    <Button size="sm"><PackageCheck /> Fulfil items</Button>
                    <DialogContent size="md">
                      {({ close }) => (
                        <>
                          <DialogHeader>
                            <DialogTitle>Fulfil 4 items</DialogTitle>
                            <DialogDescription>Ship from Orbit Roastery, Oakland to {ORDER.address[1]}.</DialogDescription>
                          </DialogHeader>
                          <div className="grid gap-4 sm:grid-cols-2">
                            <Select label="Carrier" selectedKey={carrier} onSelectionChange={(k) => setCarrier(String(k))}>
                              <SelectItem id="ups">UPS</SelectItem>
                              <SelectItem id="usps">USPS</SelectItem>
                              <SelectItem id="fedex">FedEx</SelectItem>
                            </Select>
                            <TextField label="Tracking number" value={tracking} onChange={setTracking} />
                          </div>
                          <Checkbox isSelected={notify} onChange={setNotify} description="Sends a shipping confirmation with the tracking link">Notify customer</Checkbox>
                          <DialogFooter>
                            <Button variant="outline" onPress={close}>Cancel</Button>
                            <Button
                              onPress={() => {
                                setFulfilled(true)
                                setEvents((e) => [{ id: \`e\${Date.now()}\`, icon: <Truck />, tone: "info", title: <>Fulfilled 4 items via {carrier.toUpperCase()}{notify ? " · customer notified" : ""}</>, time: "Just now" }, ...e])
                                close()
                              }}
                            >
                              Fulfil items
                            </Button>
                          </DialogFooter>
                        </>
                      )}
                    </DialogContent>
                  </Dialog>
                </div>
              )}
            </section>

            <section className="rounded-xl border bg-card p-4">
              <div className="mb-3 flex items-center gap-2"><Badge variant="success"><CreditCard /> Paid</Badge></div>
              <dl className="space-y-2 text-sm">
                <div className="flex justify-between"><dt className="text-muted-foreground">Subtotal · 4 items</dt><dd className="tabular-nums">{fmt(subtotal)}</dd></div>
                <div className="flex justify-between"><dt className="text-muted-foreground">Discount · SUBSCRIBER5</dt><dd className="tabular-nums">−{fmt(3.8)}</dd></div>
                <div className="flex justify-between"><dt className="text-muted-foreground">Shipping · Standard (free over $75)</dt><dd className="tabular-nums">{fmt(0)}</dd></div>
                <div className="flex justify-between"><dt className="text-muted-foreground">Tax · CA 8.625%</dt><dd className="tabular-nums">{fmt(11.04)}</dd></div>
                <div className="flex justify-between font-semibold"><dt>Total</dt><dd className="tabular-nums">{fmt(subtotal - 3.8 + 11.04)}</dd></div>
              </dl>
              <Separator className="my-3" />
              <div className="flex justify-between text-sm"><span className="text-muted-foreground">Paid by customer</span><span className="tabular-nums">{fmt(subtotal - 3.8 + 11.04)}</span></div>
            </section>

            <section className="rounded-xl border bg-card p-4 sm:p-5">
              <h2 className="mb-4 text-sm font-semibold">Timeline</h2>
              <form className="mb-6 flex gap-2" onSubmit={(e) => { e.preventDefault(); if (!comment.trim()) return; setEvents((ev) => [{ id: \`c\${Date.now()}\`, icon: <MessageSquare />, tone: "primary", title: "Alex Moreno left a comment", time: "Just now", body: <div className="rounded-lg border bg-muted/40 p-3 text-foreground">{comment.trim()}</div> }, ...ev]); setComment("") }}>
                <Avatar name="Alex Moreno" size="sm" />
                <TextField aria-label="Comment" placeholder="Leave a comment for your team…" value={comment} onChange={setComment} className="flex-1" />
                <Button type="submit" variant="outline" isDisabled={!comment.trim()}>Post</Button>
              </form>
              <Timeline>
                {events.map((e) => <TimelineItem key={e.id} icon={e.icon} tone={e.tone} title={e.title} time={e.time}>{e.body}</TimelineItem>)}
              </Timeline>
            </section>
          </div>

          <aside className="flex flex-col gap-4">
            <section className="rounded-xl border bg-card p-4">
              <h2 className="text-sm font-semibold">Notes</h2>
              <p className="mt-1 text-sm text-muted-foreground">“Please leave with the front desk if I’m out. Thanks!”</p>
            </section>
            <section className="rounded-xl border bg-card p-4 text-sm">
              <h2 className="font-semibold">Customer</h2>
              <div className="mt-3 flex items-center gap-3">
                <Avatar name={ORDER.customer.name} size="md" />
                <div className="min-w-0">
                  <div className="truncate font-medium text-primary">{ORDER.customer.name}</div>
                  <div className="text-xs text-muted-foreground">{ORDER.customer.orders} orders · {ORDER.customer.spent} spent</div>
                </div>
              </div>
              <Separator className="my-3" />
              <div className="space-y-1.5 text-muted-foreground">
                <div className="flex items-center gap-2"><Mail className="size-3.5" /><span className="truncate">{ORDER.customer.email}</span></div>
                <div className="flex items-center gap-2"><Phone className="size-3.5" />{ORDER.customer.phone}</div>
              </div>
              <Separator className="my-3" />
              <div className="flex items-start gap-2 text-muted-foreground"><MapPin className="mt-0.5 size-3.5 shrink-0" /><div><div className="text-foreground">{ORDER.customer.name}</div>{ORDER.address.map((l) => <div key={l}>{l}</div>)}</div></div>
            </section>
            <section className="rounded-xl border bg-card p-4">
              <h2 className="text-sm font-semibold">Conversion</h2>
              <p className="mt-1 text-sm text-muted-foreground">7th order · came from the “Holiday gift guide” email · 3 sessions over 2 days.</p>
            </section>
            <section className="rounded-xl border bg-card p-4">
              <h2 className="text-sm font-semibold">Tags</h2>
              <div className="mt-2 flex flex-wrap gap-1.5"><Badge variant="outline">subscriber</Badge><Badge variant="outline">gift-guide</Badge><Badge variant="outline">vip</Badge></div>
            </section>
          </aside>
        </div>
      </div>
      <Toaster />
    </div>
  )
}
`;export{e as default};