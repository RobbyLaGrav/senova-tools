var e=`// SPDX-License-Identifier: MIT
// Copyright (c) 2026 Senova Systems LLC and contributors
"use client"
import * as React from "react"
import { Bath, Bed as BedDouble, Eye, Home, Plus, Fridge as Refrigerator, Send, Sparkles, SprayCan, Trash2, WashingMachine, Wind } from "@/components/ui/icons"
import { Avatar } from "@/components/ui/avatar"
import { Badge } from "@/components/ui/badge"
import { Button } from "@/components/ui/button"
import { NumberField } from "@/components/ui/number-field"
import { Select, SelectItem } from "@/components/ui/select"
import { SegmentedControl, SegmentedControlItem } from "@/components/ui/segmented-control"
import { TextField } from "@/components/ui/text-field"
import { Separator } from "@/components/ui/separator"
import { Dialog, DialogContent, DialogHeader, DialogTitle, DialogDescription, DialogFooter } from "@/components/ui/dialog"
import { ConfirmPopover } from "@/components/ui/confirm-popover"
import { cn, formatCurrency } from "@/lib/utils"
import type { Meta } from "@/lib/meta"

export const meta = {
  title: "Quote builder: services, discounts and tax",
  description: "An estimate builder for a cleaning company: a service catalog, editable line items with quantity and rate, frequency discount, promo, tax and a live total.",
  category: "CRM",
  tags: ["crm", "quote", "estimate", "line items", "pricing", "cleaning", "field service"],
  agent: "Use as /quotes/new. Replace CATALOG, CUSTOMER and TAX_RATE. Totals compute from line items × qty × rate, minus frequency and promo discounts, plus tax; Send is local.",
  height: 900,
} satisfies Meta

interface Line { id: string; name: string; detail: string; qty: number; rate: number; unit: string }

const CUSTOMER = { name: "Rachel Kim", address: "1408 Rockcliff Rd, Austin TX 78746", home: "4 bed · 3 bath · 2,600 sq ft" }
const TAX_RATE = 0.0825

const CATALOG = [
  { name: "Standard clean", detail: "Kitchen, baths, dusting, floors", rate: 128, unit: "visit", icon: <Home /> },
  { name: "Extra bedroom", detail: "Beyond the first 3", rate: 18, unit: "room", icon: <BedDouble /> },
  { name: "Extra bathroom", detail: "Beyond the first 2", rate: 22, unit: "bath", icon: <Bath /> },
  { name: "Inside oven", detail: "Degrease racks & glass", rate: 35, unit: "each", icon: <SprayCan /> },
  { name: "Inside fridge", detail: "Empty, wipe, deodorise", rate: 30, unit: "each", icon: <Refrigerator /> },
  { name: "Laundry & fold", detail: "Up to 2 loads", rate: 25, unit: "load", icon: <WashingMachine /> },
  { name: "Interior windows", detail: "Glass, sills & tracks", rate: 6, unit: "window", icon: <Wind /> },
  { name: "Eco product upgrade", detail: "Plant-based, fragrance-free", rate: 10, unit: "visit", icon: <Sparkles /> },
]

const FREQ = { once: { label: "One-time", off: 0 }, monthly: { label: "Monthly", off: 0.05 }, biweekly: { label: "Bi-weekly", off: 0.1 }, weekly: { label: "Weekly", off: 0.15 } } as const
type Freq = keyof typeof FREQ

const PROMOS: Record<string, number> = { none: 0, NEWHOME25: 25, REFER20: 20 }

export default function CrmQuoteBuilder() {
  const [lines, setLines] = React.useState<Line[]>([
    { id: "l1", name: "Standard clean", detail: "Kitchen, baths, dusting, floors", qty: 1, rate: 128, unit: "visit" },
    { id: "l2", name: "Extra bedroom", detail: "Beyond the first 3", qty: 1, rate: 18, unit: "room" },
    { id: "l3", name: "Extra bathroom", detail: "Beyond the first 2", qty: 1, rate: 22, unit: "bath" },
    { id: "l4", name: "Eco product upgrade", detail: "Plant-based, fragrance-free", qty: 1, rate: 10, unit: "visit" },
  ])
  const [freq, setFreq] = React.useState<Freq>("biweekly")
  const [promo, setPromo] = React.useState("NEWHOME25")
  const [sent, setSent] = React.useState(false)

  const subtotal = lines.reduce((s, l) => s + l.qty * l.rate, 0)
  const freqOff = subtotal * FREQ[freq].off
  const promoOff = Math.min(PROMOS[promo] ?? 0, subtotal - freqOff)
  const taxable = subtotal - freqOff - promoOff
  const tax = taxable * TAX_RATE
  const total = taxable + tax

  const add = (c: (typeof CATALOG)[number]) =>
    setLines((ls) => {
      const existing = ls.find((l) => l.name === c.name)
      if (existing) return ls.map((l) => (l === existing ? { ...l, qty: l.qty + 1 } : l))
      return [...ls, { id: \`l\${Date.now()}\`, name: c.name, detail: c.detail, qty: 1, rate: c.rate, unit: c.unit }]
    })
  const update = (id: string, patch: Partial<Line>) => setLines((ls) => ls.map((l) => (l.id === id ? { ...l, ...patch } : l)))
  const money = (n: number) => formatCurrency(Math.round(n * 100) / 100)

  return (
    <div className="min-h-[900px] bg-background text-foreground">
      <div className="border-b px-4 py-4 sm:px-6">
        <div className="mx-auto flex max-w-6xl flex-wrap items-center gap-3">
          <div className="min-w-0 basis-full sm:basis-auto sm:flex-1">
            <div className="flex items-center gap-2">
              <h1 className="text-xl font-semibold tracking-tight">Estimate #Q-1182</h1>
              <Badge variant={sent ? "success" : "secondary"} dot>{sent ? "Sent" : "Draft"}</Badge>
            </div>
            <p className="text-sm text-muted-foreground">Brightside Cleaning Co. · valid for 30 days</p>
          </div>
          <Dialog>
            <Button variant="outline" size="sm"><Eye /> Preview</Button>
            <DialogContent size="md">
              {({ close }) => (
                <>
                  <DialogHeader>
                    <DialogTitle>Estimate #Q-1182 for {CUSTOMER.name}</DialogTitle>
                    <DialogDescription>{CUSTOMER.address} · {FREQ[freq].label}</DialogDescription>
                  </DialogHeader>
                  <ul className="divide-y rounded-lg border text-sm">
                    {lines.map((l) => (
                      <li key={l.id} className="flex items-center justify-between gap-3 px-3 py-2">
                        <span className="min-w-0 truncate">{l.name} <span className="text-muted-foreground">× {l.qty} {l.unit}</span></span>
                        <span className="tabular-nums">{money(l.qty * l.rate)}</span>
                      </li>
                    ))}
                    {!lines.length ? <li className="px-3 py-4 text-center text-muted-foreground">No line items yet.</li> : null}
                  </ul>
                  <dl className="space-y-1 text-sm">
                    {freqOff ? <div className="flex justify-between text-muted-foreground"><dt>{FREQ[freq].label} discount</dt><dd className="tabular-nums">−{money(freqOff)}</dd></div> : null}
                    {promoOff ? <div className="flex justify-between text-muted-foreground"><dt>Promo {promo}</dt><dd className="tabular-nums">−{money(promoOff)}</dd></div> : null}
                    <div className="flex justify-between text-muted-foreground"><dt>Tax</dt><dd className="tabular-nums">{money(tax)}</dd></div>
                    <div className="flex justify-between text-base font-semibold"><dt>Per visit</dt><dd className="tabular-nums">{money(total)}</dd></div>
                  </dl>
                  <DialogFooter>
                    <Button variant="outline" onPress={close}>Back to editing</Button>
                    <Button onPress={() => { setSent(true); close() }} isDisabled={sent || !lines.length}><Send /> {sent ? "Sent" : "Send estimate"}</Button>
                  </DialogFooter>
                </>
              )}
            </DialogContent>
          </Dialog>
          <Button size="sm" onPress={() => setSent(true)} isDisabled={sent || !lines.length}><Send /> {sent ? "Sent to Rachel" : "Send estimate"}</Button>
        </div>
      </div>

      <div className="mx-auto grid max-w-6xl gap-6 px-4 py-6 sm:px-6 lg:grid-cols-[minmax(0,1fr)_340px]">
        <div className="flex min-w-0 flex-col gap-6">
          <section className="flex flex-wrap items-center gap-4 rounded-xl border bg-card p-4">
            <Avatar name={CUSTOMER.name} size="md" />
            <div className="min-w-0 flex-1">
              <div className="font-medium">{CUSTOMER.name}</div>
              <div className="truncate text-sm text-muted-foreground">{CUSTOMER.address}</div>
            </div>
            <Badge variant="outline">{CUSTOMER.home}</Badge>
          </section>

          <section className="rounded-xl border bg-card">
            <header className="flex flex-wrap items-center justify-between gap-3 border-b px-4 py-3">
              <h2 className="text-sm font-semibold">Line items</h2>
              <SegmentedControl aria-label="Frequency" size="sm" value={freq} onChange={(v) => setFreq(v as Freq)}>
                {(Object.keys(FREQ) as Freq[]).map((f) => <SegmentedControlItem key={f} value={f}>{FREQ[f].label}</SegmentedControlItem>)}
              </SegmentedControl>
            </header>
            <div className="hidden grid-cols-[minmax(0,1fr)_130px_110px_90px_36px] gap-3 border-b bg-muted/40 px-4 py-2 text-xs font-medium text-muted-foreground md:grid">
              <span>Service</span><span>Qty</span><span>Rate</span><span className="text-right">Amount</span><span />
            </div>
            <ul className="divide-y">
              {lines.map((l) => (
                <li key={l.id} className="grid grid-cols-2 items-center gap-3 px-4 py-3 md:grid-cols-[minmax(0,1fr)_130px_110px_90px_36px]">
                  <div className="col-span-2 min-w-0 md:col-span-1">
                    <div className="truncate text-sm font-medium">{l.name}</div>
                    <div className="truncate text-xs text-muted-foreground">{l.detail} · per {l.unit}</div>
                  </div>
                  <NumberField aria-label={\`\${l.name} quantity\`} size="sm" value={l.qty} minValue={1} maxValue={40} onChange={(v) => update(l.id, { qty: Number.isNaN(v) ? 1 : v })} />
                  <NumberField aria-label={\`\${l.name} rate\`} size="sm" variant="stacked" value={l.rate} minValue={0} formatOptions={{ style: "currency", currency: "USD" }} onChange={(v) => update(l.id, { rate: Number.isNaN(v) ? 0 : v })} />
                  <div className="text-right text-sm font-medium tabular-nums">{money(l.qty * l.rate)}</div>
                  <ConfirmPopover title={\`Remove \${l.name}?\`} description="It comes off this estimate and the totals update." confirmLabel="Remove" placement="bottom end" onConfirm={() => setLines((ls) => ls.filter((x) => x.id !== l.id))}>
                    <Button variant="ghost" size="icon-sm" aria-label={\`Remove \${l.name}\`} className="justify-self-end text-muted-foreground"><Trash2 /></Button>
                  </ConfirmPopover>
                </li>
              ))}
              {!lines.length ? <li className="px-4 py-8 text-center text-sm text-muted-foreground">Add services from the catalog below.</li> : null}
            </ul>
          </section>

          <section>
            <h2 className="mb-3 text-sm font-semibold">Add from catalog</h2>
            <div className="grid grid-cols-1 gap-2 sm:grid-cols-2 xl:grid-cols-3">
              {CATALOG.map((c) => (
                <Button key={c.name} variant="outline" onPress={() => add(c)} className="h-auto justify-start gap-3 whitespace-normal p-3 text-left">
                  <span className="flex size-8 shrink-0 items-center justify-center rounded-lg bg-primary/10 text-primary">{c.icon}</span>
                  <span className="min-w-0 flex-1">
                    <span className="block truncate text-sm font-medium">{c.name}</span>
                    <span className="block text-xs font-normal text-muted-foreground">{formatCurrency(c.rate)} / {c.unit}</span>
                  </span>
                  <Plus className="text-muted-foreground" />
                </Button>
              ))}
            </div>
          </section>
        </div>

        <aside className="flex flex-col gap-4 lg:sticky lg:top-6 lg:self-start">
          <section className="rounded-xl border bg-card p-5">
            <h2 className="text-sm font-semibold">Summary</h2>
            <dl className="mt-4 flex flex-col gap-2.5 text-sm">
              <div className="flex justify-between"><dt className="text-muted-foreground">Subtotal</dt><dd className="tabular-nums">{money(subtotal)}</dd></div>
              <div className={cn("flex justify-between", !freqOff && "opacity-50")}><dt className="text-muted-foreground">{FREQ[freq].label} discount ({FREQ[freq].off * 100}%)</dt><dd className="tabular-nums text-success">−{money(freqOff)}</dd></div>
              <div className={cn("flex justify-between", !promoOff && "opacity-50")}><dt className="text-muted-foreground">Promo {promo !== "none" ? promo : ""}</dt><dd className="tabular-nums text-success">−{money(promoOff)}</dd></div>
              <div className="flex justify-between"><dt className="text-muted-foreground">Sales tax (8.25%)</dt><dd className="tabular-nums">{money(tax)}</dd></div>
            </dl>
            <Separator className="my-4" />
            <div className="flex items-baseline justify-between">
              <span className="text-sm font-medium">Total per visit</span>
              <span className="text-3xl font-semibold tabular-nums tracking-tight">{money(total)}</span>
            </div>
            {freq !== "once" ? <p className="mt-1 text-right text-xs text-muted-foreground">≈ {money(total * (freq === "weekly" ? 4.33 : freq === "biweekly" ? 2.17 : 1))} / month</p> : null}
          </section>
          <section className="flex flex-col gap-4 rounded-xl border bg-card p-5">
            <Select label="Promo code" selectedKey={promo} onSelectionChange={(k) => setPromo(String(k))}>
              <SelectItem id="none">No promo</SelectItem>
              <SelectItem id="NEWHOME25">NEWHOME25 · $25 off first visit</SelectItem>
              <SelectItem id="REFER20">REFER20 · $20 referral credit</SelectItem>
            </Select>
            <TextField label="Message to customer" multiline rows={3} defaultValue="Hi Rachel — here's your bi-weekly quote including eco products. Reply to book your first Friday visit!" />
          </section>
        </aside>
      </div>
    </div>
  )
}
`;export{e as default};