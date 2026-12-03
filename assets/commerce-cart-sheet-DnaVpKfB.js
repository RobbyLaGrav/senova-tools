var e=`// SPDX-License-Identifier: MIT
// Copyright (c) 2026 Senova Systems LLC and contributors
"use client"
import * as React from "react"
import { Gift, Lock, Minus, Plus, ShoppingBag, Tag, Trash2, Truck, X } from "@/components/ui/icons"
import { Dialog as AriaDialog, Heading, Modal, ModalOverlay, Button as AriaButton } from "react-aria-components"
import { Badge } from "@/components/ui/badge"
import { Button } from "@/components/ui/button"
import { Progress } from "@/components/ui/progress"
import { Separator } from "@/components/ui/separator"
import { cn } from "@/lib/utils"
import type { Meta } from "@/lib/meta"

export const meta = {
  title: "Cart: slide-over sheet with upsell",
  description: "A slide-over shopping cart: free-shipping progress, line items with quantity steppers and remove, a one-tap upsell, promo code, totals and checkout, over a storefront page.",
  category: "E-commerce",
  tags: ["ecommerce", "cart", "sheet", "drawer", "slide-over", "mini cart", "upsell"],
  agent: "Mount once in your store layout and open it from the bag icon. Replace ITEMS and UPSELL; quantities and removal are local, sync them with your cart API. Opens by default here for the preview.",
  height: 820,
} satisfies Meta

interface Item { id: string; name: string; variant: string; price: number; qty: number; hue: number }

const ITEMS: Item[] = [
  { id: "i1", name: "Orbit Single-Origin · Huila", variant: "Whole bean · 340 g", price: 19, qty: 2, hue: 35 },
  { id: "i2", name: "Ceramic Pour-Over Dripper", variant: "Matte bone", price: 38, qty: 1, hue: 80 },
  { id: "i3", name: "Gooseneck Kettle", variant: "Stainless · 0.9 L", price: 64, qty: 1, hue: 250 },
]
const UPSELL = { id: "u1", name: "Bamboo Filters (100)", variant: "Fits size 02", price: 9, qty: 1, hue: 140 }
const FREE_SHIP = 150

function Thumb({ hue, label }: { hue: number; label: string }) {
  return (
    <span aria-hidden className="relative flex size-20 shrink-0 items-center justify-center overflow-hidden rounded-xl" style={{ background: \`linear-gradient(135deg, oklch(0.93 0.04 \${hue}), oklch(0.82 0.07 \${hue}))\` }}>
      <span className="absolute -bottom-3 -right-3 size-12 rounded-full" style={{ background: \`oklch(0.7 0.1 \${hue} / 0.5)\` }} />
      <span className="relative font-display text-2xl" style={{ color: \`oklch(0.35 0.08 \${hue})\` }}>{label[0]}</span>
    </span>
  )
}

export default function CommerceCartSheet() {
  const [open, setOpen] = React.useState(true)
  const [items, setItems] = React.useState(ITEMS)
  const [promo, setPromo] = React.useState(false)
  const count = items.reduce((s, i) => s + i.qty, 0)
  const subtotal = items.reduce((s, i) => s + i.qty * i.price, 0)
  const discount = promo ? Math.round(subtotal * 0.1 * 100) / 100 : 0
  const shipping = subtotal >= FREE_SHIP || subtotal === 0 ? 0 : 7.5
  const total = subtotal - discount + shipping
  const fmt = (n: number) => \`$\${n.toFixed(2)}\`
  const setQty = (id: string, qty: number) => setItems((all) => (qty <= 0 ? all.filter((i) => i.id !== id) : all.map((i) => (i.id === id ? { ...i, qty } : i))))
  const hasUpsell = items.some((i) => i.id === UPSELL.id)

  return (
    <div className="relative min-h-[820px] bg-background text-foreground">
      {/* Storefront behind the sheet */}
      <header className="flex items-center gap-6 border-b px-4 py-4 sm:px-8">
        <span className="font-display text-xl">Orbit Coffee</span>
        <nav className="hidden gap-5 text-sm text-muted-foreground md:flex"><span>Coffee</span><span>Brew gear</span><span>Subscriptions</span><span>Cafés</span></nav>
        <Button variant="outline" size="sm" className="ml-auto" onPress={() => setOpen(true)}><ShoppingBag /> Bag <Badge size="sm" className="tabular-nums">{count}</Badge></Button>
      </header>
      <div className="mx-auto grid max-w-6xl gap-6 px-4 py-10 sm:px-8 md:grid-cols-2">
        <div className="aspect-[4/3] rounded-3xl bg-gradient-to-br from-amber-100 via-orange-100 to-rose-100" />
        <div className="flex flex-col justify-center gap-3">
          <p className="text-sm text-muted-foreground">New harvest</p>
          <h1 className="font-display text-4xl tracking-tight">Huila, Colombia</h1>
          <p className="text-muted-foreground">Panela, red apple and a long cocoa finish. Roasted every Tuesday in small batches.</p>
          <Button className="w-fit" onPress={() => { setItems((all) => all.map((i) => (i.id === "i1" ? { ...i, qty: i.qty + 1 } : i))); setOpen(true) }}><Plus /> Add to bag · $19</Button>
        </div>
      </div>

      <ModalOverlay isOpen={open} onOpenChange={setOpen} isDismissable className="fixed inset-0 z-50 bg-black/40 backdrop-blur-[2px] data-[entering]:animate-fade-in data-[exiting]:animate-fade-out">
        <Modal className="fixed inset-y-0 right-0 flex w-full max-w-md outline-none data-[entering]:animate-slide-in-right data-[exiting]:animate-slide-out-right">
          <AriaDialog aria-label="Shopping bag" className="flex h-full w-full flex-col bg-background shadow-2xl outline-none sm:rounded-l-2xl sm:border-l">
            <div className="flex items-center gap-3 border-b px-5 py-4">
              <Heading slot="title" className="text-lg font-semibold tracking-tight">Your bag</Heading>
              <Badge variant="secondary" className="tabular-nums">{count} items</Badge>
              <AriaButton slot="close" aria-label="Close bag" className="ml-auto flex size-8 items-center justify-center rounded-md text-muted-foreground outline-none data-[hovered]:bg-accent data-[hovered]:text-foreground data-[focus-visible]:ring-2 data-[focus-visible]:ring-ring"><X className="size-4" /></AriaButton>
            </div>

            <div className="border-b px-5 py-3">
              <p className="flex items-center gap-2 text-sm">
                <Truck className="size-4 text-muted-foreground" />
                {subtotal >= FREE_SHIP ? <span><b className="font-medium text-success">Free shipping</b> unlocked</span> : <span>Add <b className="font-medium">{fmt(FREE_SHIP - subtotal)}</b> for free shipping</span>}
              </p>
              <Progress aria-label="Free shipping progress" value={Math.min(100, (subtotal / FREE_SHIP) * 100)} size="sm" tone={subtotal >= FREE_SHIP ? "success" : "primary"} className="mt-2" />
            </div>

            <div className="flex-1 overflow-y-auto px-5">
              {items.length ? (
                <ul className="divide-y">
                  {items.map((i) => (
                    <li key={i.id} className="flex gap-4 py-4 animate-fade-in">
                      <Thumb hue={i.hue} label={i.name} />
                      <div className="flex min-w-0 flex-1 flex-col">
                        <div className="flex items-start justify-between gap-2">
                          <div className="min-w-0">
                            <div className="truncate text-sm font-medium">{i.name}</div>
                            <div className="text-xs text-muted-foreground">{i.variant}</div>
                          </div>
                          <span className="text-sm font-medium tabular-nums">{fmt(i.price * i.qty)}</span>
                        </div>
                        <div className="mt-auto flex items-center justify-between pt-2">
                          <div className="flex h-8 items-center rounded-lg border">
                            <AriaButton aria-label={\`Decrease \${i.name}\`} onPress={() => setQty(i.id, i.qty - 1)} className="flex size-8 items-center justify-center text-muted-foreground outline-none data-[hovered]:text-foreground data-[focus-visible]:ring-2 data-[focus-visible]:ring-ring"><Minus className="size-3.5" /></AriaButton>
                            <span className="w-7 text-center text-sm tabular-nums" aria-live="polite">{i.qty}</span>
                            <AriaButton aria-label={\`Increase \${i.name}\`} onPress={() => setQty(i.id, i.qty + 1)} className="flex size-8 items-center justify-center text-muted-foreground outline-none data-[hovered]:text-foreground data-[focus-visible]:ring-2 data-[focus-visible]:ring-ring"><Plus className="size-3.5" /></AriaButton>
                          </div>
                          <Button variant="ghost" size="xs" className="text-muted-foreground" onPress={() => setQty(i.id, 0)}><Trash2 /> Remove</Button>
                        </div>
                      </div>
                    </li>
                  ))}
                </ul>
              ) : (
                <div className="flex flex-col items-center gap-3 py-16 text-center">
                  <span className="flex size-14 items-center justify-center rounded-full bg-muted"><ShoppingBag className="size-6 text-muted-foreground" /></span>
                  <p className="font-medium">Your bag is empty</p>
                  <Button variant="outline" size="sm" slot="close">Keep shopping</Button>
                </div>
              )}

              {!hasUpsell && items.length ? (
                <div className="mb-4 rounded-xl border border-dashed p-3">
                  <p className="mb-2 flex items-center gap-1.5 text-xs font-medium text-muted-foreground"><Gift className="size-3.5" /> Pairs well with your dripper</p>
                  <div className="flex items-center gap-3">
                    <span className="size-12 shrink-0 rounded-lg" style={{ background: \`linear-gradient(135deg, oklch(0.93 0.04 \${UPSELL.hue}), oklch(0.82 0.07 \${UPSELL.hue}))\` }} />
                    <div className="min-w-0 flex-1">
                      <div className="truncate text-sm font-medium">{UPSELL.name}</div>
                      <div className="text-xs text-muted-foreground">{UPSELL.variant} · {fmt(UPSELL.price)}</div>
                    </div>
                    <Button size="xs" variant="outline" onPress={() => setItems((all) => [...all, UPSELL])}><Plus /> Add</Button>
                  </div>
                </div>
              ) : null}
            </div>

            <div className="border-t bg-muted/30 px-5 py-4">
              <AriaButton onPress={() => setPromo((p) => !p)} className={cn("mb-3 flex w-full items-center gap-2 rounded-lg border border-dashed px-3 py-2 text-sm outline-none transition-colors data-[hovered]:bg-background data-[focus-visible]:ring-2 data-[focus-visible]:ring-ring", promo && "border-solid border-success/40 bg-success/10 text-success")}>
                <Tag className="size-4" />{promo ? "BREWDAY10 applied · 10% off" : "Add promo code BREWDAY10"}
                {promo ? <X className="ml-auto size-3.5" /> : null}
              </AriaButton>
              <dl className="space-y-1.5 text-sm">
                <div className="flex justify-between"><dt className="text-muted-foreground">Subtotal</dt><dd className="tabular-nums">{fmt(subtotal)}</dd></div>
                {promo ? <div className="flex justify-between text-success"><dt>Discount</dt><dd className="tabular-nums">−{fmt(discount)}</dd></div> : null}
                <div className="flex justify-between"><dt className="text-muted-foreground">Shipping</dt><dd className="tabular-nums">{shipping ? fmt(shipping) : "Free"}</dd></div>
              </dl>
              <Separator className="my-3" />
              <div className="flex items-baseline justify-between">
                <span className="font-medium">Total</span>
                <span className="text-xl font-semibold tabular-nums tracking-tight">{fmt(total)}</span>
              </div>
              <Button size="lg" className="mt-4 w-full" isDisabled={!items.length}><Lock /> Checkout</Button>
              <p className="mt-2 text-center text-xs text-muted-foreground">Taxes calculated at checkout · Pay in 4 with Klarna</p>
            </div>
          </AriaDialog>
        </Modal>
      </ModalOverlay>
    </div>
  )
}
`;export{e as default};