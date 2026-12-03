var e=`// SPDX-License-Identifier: MIT
// Copyright (c) 2026 Senova Systems LLC and contributors
"use client"
import * as React from "react"
import { Bath, Bed as BedDouble, CalendarCheck, Check, Dog, Hammer, Home, Leaf, Fridge as Refrigerator, ShieldCheck, Sparkles, SprayCan, Star, Truck, WashingMachine, Wind } from "@/components/ui/icons"
import { CalendarDate, isWeekend } from "@internationalized/date"
import { Checkbox as AriaCheckbox } from "react-aria-components"
import { RadioCards, RadioCard } from "@/components/ui/radio-cards"
import { NumberField } from "@/components/ui/number-field"
import { Calendar } from "@/components/ui/calendar"
import { SegmentedControl, SegmentedControlItem } from "@/components/ui/segmented-control"
import { Button } from "@/components/ui/button"
import { Badge } from "@/components/ui/badge"
import { Separator } from "@/components/ui/separator"
import { cn } from "@/lib/utils"
import type { Meta } from "@/lib/meta"

export const meta = {
  title: "Booking: book a home cleaning",
  description: "A consumer booking flow for a cleaning company: service type cards, bedrooms and bathrooms steppers, extras toggles, frequency discount, date and arrival window, and a live price summary.",
  category: "E-commerce",
  tags: ["ecommerce", "booking", "cleaning", "service", "scheduling", "pricing calculator", "home services"],
  agent: "Use as /book for a home-service business. Replace SERVICES, EXTRAS, FREQUENCIES and pricing constants. The price recalculates live; Book is local — send the selection to your scheduling API.",
  height: 1100,
} satisfies Meta

const SERVICES = [
  { id: "standard", title: "Standard clean", description: "Kitchen, baths, dusting, floors", base: 109, icon: <Home /> },
  { id: "deep", title: "Deep clean", description: "Plus baseboards, doors, inside cabinets", base: 189, icon: <Sparkles />, badge: "Best first visit" },
  { id: "moveout", title: "Move in / out", description: "Landlord checklist, empty home", base: 229, icon: <Truck /> },
  { id: "construction", title: "Post-construction", description: "Fine dust, paint flecks, debris", base: 289, icon: <Hammer /> },
]

const EXTRAS = [
  { id: "oven", label: "Inside oven", price: 35, icon: <SprayCan /> },
  { id: "fridge", label: "Inside fridge", price: 30, icon: <Refrigerator /> },
  { id: "windows", label: "Interior windows", price: 40, icon: <Wind /> },
  { id: "laundry", label: "Laundry & fold", price: 25, icon: <WashingMachine /> },
  { id: "pets", label: "Pet hair treatment", price: 20, icon: <Dog /> },
  { id: "eco", label: "Eco products", price: 10, icon: <Leaf /> },
]

const FREQUENCIES = [{ id: "once", label: "One time", off: 0 }, { id: "monthly", label: "Monthly", off: 0.05 }, { id: "biweekly", label: "Every 2 weeks", off: 0.1 }, { id: "weekly", label: "Weekly", off: 0.15 }]
const WINDOWS = ["8–10 AM", "10–12 PM", "12–2 PM", "2–4 PM"]
const PER_BED = 22
const PER_BATH = 28

export default function CommerceBookingService() {
  const [service, setService] = React.useState("deep")
  const [beds, setBeds] = React.useState(3)
  const [baths, setBaths] = React.useState(2)
  const [extras, setExtras] = React.useState<Set<string>>(new Set(["oven", "eco"]))
  const [freq, setFreq] = React.useState("biweekly")
  const [date, setDate] = React.useState(new CalendarDate(2026, 12, 4))
  const [win, setWin] = React.useState("10–12 PM")
  const [booked, setBooked] = React.useState(false)

  const svc = SERVICES.find((s) => s.id === service)!
  const f = FREQUENCIES.find((x) => x.id === freq)!
  const sizeCost = Math.max(0, beds - 1) * PER_BED + Math.max(0, baths - 1) * PER_BATH
  const extrasCost = EXTRAS.filter((e) => extras.has(e.id)).reduce((s, e) => s + e.price, 0)
  const subtotal = svc.base + sizeCost + extrasCost
  const discount = Math.round(subtotal * f.off)
  const total = subtotal - discount
  const hours = (2 + beds * 0.5 + baths * 0.5 + (service === "deep" ? 1.5 : service === "standard" ? 0 : 2.5) + extras.size * 0.3).toFixed(1)
  const dateLabel = date.toDate("UTC").toLocaleDateString("en", { weekday: "short", month: "short", day: "numeric", timeZone: "UTC" })

  if (booked) {
    return (
      <div className="flex min-h-[1100px] items-start justify-center bg-muted/30 px-4 pt-24 text-foreground">
        <div className="w-full max-w-md animate-zoom-in rounded-3xl border bg-card p-8 text-center shadow-sm">
          <span className="mx-auto flex size-14 items-center justify-center rounded-full bg-success/12 text-success"><CalendarCheck className="size-7" /></span>
          <h1 className="mt-4 text-2xl font-semibold tracking-tight">You’re booked!</h1>
          <p className="mt-1 text-muted-foreground">{svc.title} · {dateLabel}, {win}</p>
          <p className="mt-4 text-sm text-muted-foreground">We’ll text you the night before with your crew’s names. Pay after the clean — no charge today.</p>
          <Button variant="outline" className="mt-6" onPress={() => setBooked(false)}>Edit booking</Button>
        </div>
      </div>
    )
  }

  return (
    <div className="min-h-[1100px] bg-muted/30 text-foreground">
      <header className="border-b bg-background">
        <div className="mx-auto flex max-w-6xl items-center gap-3 px-4 py-4 sm:px-6">
          <span className="flex size-9 items-center justify-center rounded-xl bg-gradient-to-br from-brand-from to-brand-to text-white"><Sparkles className="size-4" /></span>
          <div><div className="font-semibold">Brightside Cleaning</div><div className="flex items-center gap-1 text-xs text-muted-foreground"><Star className="size-3 fill-warning text-warning" />4.9 · 2,300+ Austin homes</div></div>
          <Badge variant="success" className="ml-auto hidden sm:inline-flex"><ShieldCheck /> Insured & background-checked</Badge>
        </div>
      </header>

      <div className="mx-auto grid max-w-6xl gap-8 px-4 py-8 sm:px-6 lg:grid-cols-[minmax(0,1fr)_340px]">
        <div className="flex min-w-0 flex-col gap-8">
          <div>
            <h1 className="text-3xl font-semibold tracking-tight">Book your clean</h1>
            <p className="mt-1 text-muted-foreground">Upfront pricing. Reschedule free up to 24 hours before.</p>
          </div>

          <section className="flex flex-col gap-3">
            <h2 className="flex items-center gap-2 font-semibold"><span className="flex size-6 items-center justify-center rounded-full bg-foreground text-xs text-background">1</span>Choose a service</h2>
            <RadioCards aria-label="Service" value={service} onChange={setService} columns={2}>
              {SERVICES.map((s) => <RadioCard key={s.id} value={s.id} title={s.title} description={s.description} icon={s.icon} badge={s.badge} price={\`from $\${s.base}\`} />)}
            </RadioCards>
          </section>

          <section className="flex flex-col gap-3">
            <h2 className="flex items-center gap-2 font-semibold"><span className="flex size-6 items-center justify-center rounded-full bg-foreground text-xs text-background">2</span>Your home</h2>
            <div className="grid gap-4 rounded-2xl border bg-card p-5 sm:grid-cols-2">
              <NumberField label={<span className="flex items-center gap-1.5"><BedDouble className="size-4 text-muted-foreground" />Bedrooms</span>} value={beds} onChange={(v) => setBeds(Number.isNaN(v) ? 1 : v)} minValue={1} maxValue={8} size="lg" />
              <NumberField label={<span className="flex items-center gap-1.5"><Bath className="size-4 text-muted-foreground" />Bathrooms</span>} value={baths} onChange={(v) => setBaths(Number.isNaN(v) ? 1 : v)} minValue={1} maxValue={6} step={0.5} size="lg" />
              <p className="text-xs text-muted-foreground sm:col-span-2">Estimated {hours} hours for a crew of 2.</p>
            </div>
          </section>

          <section className="flex flex-col gap-3">
            <h2 className="flex items-center gap-2 font-semibold"><span className="flex size-6 items-center justify-center rounded-full bg-foreground text-xs text-background">3</span>Extras</h2>
            <div className="grid grid-cols-2 gap-3 sm:grid-cols-3">
              {EXTRAS.map((e) => (
                <AriaCheckbox
                  key={e.id}
                  isSelected={extras.has(e.id)}
                  onChange={(v) => setExtras((s) => { const n = new Set(s); if (v) n.add(e.id); else n.delete(e.id); return n })}
                  className="group relative flex cursor-default flex-col items-center gap-2 rounded-2xl border bg-card p-4 text-center outline-none transition-[border-color,background-color,box-shadow] data-[hovered]:border-foreground/25 data-[selected]:border-primary data-[selected]:bg-primary/[0.05] data-[selected]:shadow-[0_0_0_1px_var(--color-primary)] data-[focus-visible]:ring-2 data-[focus-visible]:ring-ring"
                >
                  <span className="flex size-10 items-center justify-center rounded-full bg-muted text-muted-foreground transition-colors group-data-[selected]:bg-primary group-data-[selected]:text-primary-foreground [&_svg]:size-5">{e.icon}</span>
                  <span className="text-sm font-medium">{e.label}</span>
                  <span className="text-xs text-muted-foreground">+\${e.price}</span>
                  <Check className="absolute right-3 top-3 size-4 text-primary opacity-0 transition-opacity group-data-[selected]:opacity-100" />
                </AriaCheckbox>
              ))}
            </div>
          </section>

          <section className="flex flex-col gap-3">
            <h2 className="flex items-center gap-2 font-semibold"><span className="flex size-6 items-center justify-center rounded-full bg-foreground text-xs text-background">4</span>How often?</h2>
            <div className="overflow-x-auto [scrollbar-width:none]">
              <SegmentedControl aria-label="Frequency" value={freq} onChange={setFreq} fullWidth className="min-w-[440px]">
                {FREQUENCIES.map((x) => <SegmentedControlItem key={x.id} value={x.id}>{x.label}{x.off ? <span className="ml-1 text-xs text-success">−{x.off * 100}%</span> : null}</SegmentedControlItem>)}
              </SegmentedControl>
            </div>
          </section>

          <section className="flex flex-col gap-3">
            <h2 className="flex items-center gap-2 font-semibold"><span className="flex size-6 items-center justify-center rounded-full bg-foreground text-xs text-background">5</span>Pick a date & arrival window</h2>
            <div className="flex flex-col gap-5 rounded-2xl border bg-card p-5 sm:flex-row">
              <div className="flex justify-center [&_h2]:text-nowrap"><Calendar aria-label="Cleaning date" value={date} onChange={setDate} minValue={new CalendarDate(2026, 11, 30)} isDateUnavailable={(d) => isWeekend(d, "en-US") && d.day % 2 === 0} /></div>
              <div className="flex-1">
                <div className="text-sm font-medium">{dateLabel}</div>
                <div className="mt-3 grid grid-cols-2 gap-2">
                  {WINDOWS.map((w, i) => (
                    <Button key={w} variant={win === w ? "default" : "outline"} isDisabled={i === 2 && date.day % 3 === 0} onPress={() => setWin(w)} className="h-auto flex-col gap-0.5 py-2.5">
                      <span>{w}</span>
                      <span className={cn("text-[11px] font-normal", win === w ? "text-primary-foreground/80" : "text-muted-foreground")}>{i === 1 ? "Most popular" : i === 2 && date.day % 3 === 0 ? "Full" : "Available"}</span>
                    </Button>
                  ))}
                </div>
                <p className="mt-3 text-xs text-muted-foreground">Crews arrive within the window; we text when they’re 15 minutes out.</p>
              </div>
            </div>
          </section>
        </div>

        <aside className="lg:sticky lg:top-6 lg:self-start">
          <div className="rounded-3xl border bg-card p-6 shadow-sm">
            <h2 className="font-semibold">Your booking</h2>
            <div className="mt-4 flex items-center gap-3 rounded-2xl bg-muted/50 p-3">
              <span className="flex size-10 items-center justify-center rounded-xl bg-primary/10 text-primary [&_svg]:size-5">{svc.icon}</span>
              <div className="min-w-0 text-sm"><div className="font-medium">{svc.title}</div><div className="text-muted-foreground">{beds} bed · {baths} bath · ~{hours} h</div></div>
            </div>
            <dl className="mt-5 space-y-2 text-sm">
              <div className="flex justify-between"><dt className="text-muted-foreground">{svc.title}</dt><dd className="tabular-nums">\${svc.base}</dd></div>
              {sizeCost ? <div className="flex justify-between"><dt className="text-muted-foreground">Home size</dt><dd className="tabular-nums">\${sizeCost}</dd></div> : null}
              {EXTRAS.filter((e) => extras.has(e.id)).map((e) => <div key={e.id} className="flex justify-between"><dt className="text-muted-foreground">{e.label}</dt><dd className="tabular-nums">\${e.price}</dd></div>)}
              {discount ? <div className="flex justify-between text-success"><dt>{f.label} discount</dt><dd className="tabular-nums">−\${discount}</dd></div> : null}
            </dl>
            <Separator className="my-4" />
            <div className="flex items-baseline justify-between">
              <span className="font-medium">{freq === "once" ? "Total" : "Per clean"}</span>
              <span className="text-3xl font-semibold tabular-nums tracking-tight">\${total}</span>
            </div>
            <div className="mt-3 flex items-center gap-2 rounded-xl border border-dashed p-3 text-sm">
              <CalendarCheck className="size-4 text-muted-foreground" />
              <span>{dateLabel} · {win}</span>
            </div>
            <Button size="xl" className="mt-5 w-full" onPress={() => setBooked(true)}>Book for \${total}</Button>
            <p className="mt-3 text-center text-xs text-muted-foreground">No charge until after your clean. 100% happiness guarantee — we’ll re-clean free.</p>
          </div>
        </aside>
      </div>
    </div>
  )
}
`;export{e as default};