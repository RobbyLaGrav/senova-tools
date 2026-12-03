var e=`// SPDX-License-Identifier: MIT
// Copyright (c) 2026 Senova Systems LLC and contributors
"use client"
import * as React from "react"
import { Button as AriaButton, Form } from "react-aria-components"
import { CalendarDate, getDayOfWeek } from "@internationalized/date"
import { ArrowLeft, ArrowRight, Bath, Bed as BedDouble, CalendarCheck as CalendarCheck2, CalendarDays, Check, CheckCircle2, Clock, Home, LayoutList, Leaf, MapPin, Minus, PawPrint, Plus, Fridge as Refrigerator, Shirt, Sparkles, Star, Users, Wind } from "@/components/ui/icons"
import { Calendar } from "@/components/ui/calendar"
import { Stepper } from "@/components/ui/stepper"
import { RadioCards, RadioCard } from "@/components/ui/radio-cards"
import { WeekView, type CalendarEvent } from "@/components/ui/week-view"
import { TextField } from "@/components/ui/text-field"
import { Dialog, DialogBody, DialogContent, DialogFooter, DialogHeader, DialogTitle } from "@/components/ui/dialog"
import { Menu, MenuItem, MenuPopover, MenuTrigger } from "@/components/ui/menu"
import { Avatar, AvatarGroup } from "@/components/ui/avatar"
import { Badge } from "@/components/ui/badge"
import { Button } from "@/components/ui/button"
import { SegmentedControl, SegmentedControlItem } from "@/components/ui/segmented-control"
import { Tabs, TabList, Tab, TabPanel } from "@/components/ui/tabs"
import { cn, formatCurrency } from "@/lib/utils"
import { Toaster, toast } from "@/components/ui/toast"
import type { Meta } from "@/lib/meta"

export const meta = {
  title: "Template: home cleaning booking app",
  description: "Sparkle & Co, a two-sided booking app: customers pick a service, home size, extras, date and arrival window with live pricing and confirm; the admin side has a week calendar of crews, a bookings list with status actions and a staff roster.",
  category: "Templates",
  tags: ["template", "booking", "scheduling", "appointments", "cleaning", "calendar", "service business", "admin", "app"],
  agent: "Starting point for any appointment business (cleaning, salons, repairs). Replace SERVICES, EXTRAS, SLOTS and BOOKINGS. The top switch toggles Customer and Admin views; the customer flow is a 4-step stepper with a running summary; new bookings appear in the admin list and calendar.",
  height: 860,
} satisfies Meta

const SERVICES = [
  { id: "standard", name: "Standard clean", desc: "Dusting, kitchen, bathrooms, floors", base: 95, perRoom: 20, hours: 2.5 },
  { id: "deep", name: "Deep clean", desc: "Standard plus inside cabinets, baseboards, grout", base: 160, perRoom: 32, hours: 4.5 },
  { id: "move", name: "Move in / out", desc: "Empty-home clean, inside every appliance", base: 220, perRoom: 40, hours: 6 },
]
const EXTRAS = [
  { id: "oven", name: "Inside oven", price: 35, icon: <Refrigerator className="size-4" /> },
  { id: "fridge", name: "Inside fridge", price: 30, icon: <Refrigerator className="size-4" /> },
  { id: "windows", name: "Interior windows", price: 45, icon: <Wind className="size-4" /> },
  { id: "laundry", name: "Laundry & folding", price: 25, icon: <Shirt className="size-4" /> },
  { id: "pets", name: "Pet hair treatment", price: 20, icon: <PawPrint className="size-4" /> },
  { id: "eco", name: "Eco products only", price: 0, icon: <Leaf className="size-4" /> },
]
const SLOTS = ["8:00 – 10:00", "10:00 – 12:00", "12:00 – 14:00", "14:00 – 16:00"]
const TODAY = new CalendarDate(2026, 11, 28)

type BStatus = "Confirmed" | "In progress" | "Completed" | "Pending"
interface Booking { id: string; customer: string; address: string; service: string; day: number; start: number; dur: number; crew: string; price: number; status: BStatus }
const BOOKINGS: Booking[] = [
  { id: "B-1042", customer: "Maya Chen", address: "214 Maple Ave", service: "Standard clean", day: 0, start: 8, dur: 2.5, crew: "Rosa & Luis", price: 155, status: "Completed" },
  { id: "B-1043", customer: "Jonah Okafor", address: "731 Oak St", service: "Deep clean", day: 0, start: 11, dur: 4.5, crew: "Tasha & Ivy", price: 288, status: "In progress" },
  { id: "B-1044", customer: "Priya Patel", address: "45 Elm Ct", service: "Standard clean", day: 1, start: 9, dur: 2.5, crew: "Rosa & Luis", price: 135, status: "Confirmed" },
  { id: "B-1045", customer: "Elena Rossi", address: "62 Birch Way", service: "Move in / out", day: 1, start: 12, dur: 6, crew: "Marco & Dee", price: 420, status: "Confirmed" },
  { id: "B-1046", customer: "Theo Garcia", address: "903 Cedar Ln", service: "Standard clean", day: 2, start: 10, dur: 2.5, crew: "Tasha & Ivy", price: 175, status: "Pending" },
  { id: "B-1047", customer: "Sofia Lindqvist", address: "77 Maple Ave", service: "Deep clean", day: 3, start: 8, dur: 4.5, crew: "Rosa & Luis", price: 256, status: "Confirmed" },
  { id: "B-1048", customer: "Kenji Nakamura", address: "15 Oak St", service: "Standard clean", day: 3, start: 14, dur: 2.5, crew: "Marco & Dee", price: 115, status: "Confirmed" },
  { id: "B-1049", customer: "Noor Haddad", address: "9 Elm Ct", service: "Standard clean", day: 4, start: 10, dur: 2.5, crew: "Tasha & Ivy", price: 155, status: "Pending" },
]
const CREW_TONE: Record<string, CalendarEvent["tone"]> = { "Rosa & Luis": "primary", "Tasha & Ivy": "info", "Marco & Dee": "violet" }
const statusBadge: Record<BStatus, "success" | "warning" | "info" | "secondary"> = { Completed: "secondary", "In progress": "warning", Confirmed: "success", Pending: "info" }
const WEEK = new Date(2026, 10, 30)

function Counter({ label, icon, value, onChange, min = 0, max = 8 }: { label: string; icon: React.ReactNode; value: number; onChange: (v: number) => void; min?: number; max?: number }) {
  return (
    <div className="flex items-center justify-between rounded-xl border bg-card px-4 py-3">
      <span className="flex items-center gap-3 text-sm font-medium [&_svg]:size-4 [&_svg]:text-muted-foreground">{icon}{label}</span>
      <span className="flex items-center gap-2">
        <Button variant="outline" size="icon-sm" className="rounded-full" aria-label={\`Fewer \${label.toLowerCase()}\`} isDisabled={value <= min} onPress={() => onChange(value - 1)}><Minus /></Button>
        <span className="w-6 text-center font-medium tabular-nums" aria-live="polite">{value}</span>
        <Button variant="outline" size="icon-sm" className="rounded-full" aria-label={\`More \${label.toLowerCase()}\`} isDisabled={value >= max} onPress={() => onChange(value + 1)}><Plus /></Button>
      </span>
    </div>
  )
}

function CustomerFlow({ onBooked }: { onBooked: (b: Booking) => void }) {
  const [step, setStep] = React.useState(0)
  const [service, setService] = React.useState("standard")
  const [beds, setBeds] = React.useState(2)
  const [baths, setBaths] = React.useState(1)
  const [extras, setExtras] = React.useState<Set<string>>(new Set(["eco"]))
  const [date, setDate] = React.useState<CalendarDate>(TODAY.add({ days: 3 }))
  const [slot, setSlot] = React.useState(SLOTS[1])
  const [freq, setFreq] = React.useState("biweekly")
  const [name, setName] = React.useState("Alex Morgan")
  const [address, setAddress] = React.useState("1820 SE Belmont St, Portland")
  const [done, setDone] = React.useState<string | null>(null)

  const s = SERVICES.find((x) => x.id === service)!
  const extrasTotal = EXTRAS.filter((e) => extras.has(e.id)).reduce((a, e) => a + e.price, 0)
  const sub = s.base + s.perRoom * (beds + baths) + extrasTotal
  const discount = freq === "weekly" ? 0.15 : freq === "biweekly" ? 0.1 : 0
  const total = Math.round(sub * (1 - discount))
  const hours = s.hours + (beds + baths - 3) * 0.4
  const dateLabel = new Date(date.year, date.month - 1, date.day).toLocaleDateString("en-US", { weekday: "long", month: "long", day: "numeric" })
  const steps = [{ title: "Service" }, { title: "Your home" }, { title: "Date & time" }, { title: "Details" }]

  if (done)
    return (
      <div className="mx-auto flex max-w-lg animate-fade-in flex-col items-center px-4 py-16 text-center">
        <span className="grid size-16 place-items-center rounded-full bg-success/12 text-success"><CalendarCheck2 className="size-8" /></span>
        <h2 className="mt-6 text-3xl font-semibold tracking-tight">You're booked, {name.split(" ")[0]}!</h2>
        <p className="mt-3 text-muted-foreground">{s.name} on {dateLabel}, arriving {slot}. Booking {done}. We'll text you when your crew is on the way.</p>
        <div className="mt-8 w-full rounded-2xl border bg-card p-5 text-left text-sm">
          <div className="flex items-center gap-3"><AvatarGroup people={[{ name: "Rosa Medina" }, { name: "Luis Ortega" }]} size="sm" /><div><p className="font-medium">Rosa & Luis</p><p className="text-xs text-muted-foreground">Your crew · 4.97 ★ · 1,240 cleans</p></div></div>
        </div>
        <div className="mt-6 flex gap-2"><Button variant="outline" onPress={() => { setDone(null); setStep(0) }}>Book another</Button><Button>Add to calendar</Button></div>
      </div>
    )

  return (
    <div className="mx-auto grid max-w-6xl gap-8 px-4 py-8 sm:px-6 lg:grid-cols-[minmax(0,1fr)_22rem]">
      <div className="min-w-0">
        <Stepper steps={steps} currentStep={step} onStepChange={(i) => i < step && setStep(i)} size="sm" className="mb-8" />
        <div key={step} className="animate-fade-in">
          {step === 0 && (
            <>
              <h2 className="text-2xl font-semibold tracking-tight">What kind of clean?</h2>
              <p className="mt-1 text-muted-foreground">All cleans include supplies and a 100% happiness guarantee.</p>
              <RadioCards aria-label="Service" value={service} onChange={setService} columns={3} className="mt-6">
                {SERVICES.map((x) => <RadioCard key={x.id} value={x.id} title={x.name} description={x.desc} price={\`from \${formatCurrency(x.base + x.perRoom * 3)}\`} />)}
              </RadioCards>
              <h3 className="mt-8 font-medium">How often?</h3>
              <SegmentedControl aria-label="Frequency" value={freq} onChange={setFreq} className="mt-3" fullWidth>
                <SegmentedControlItem value="once">One time</SegmentedControlItem>
                <SegmentedControlItem value="biweekly">Every 2 weeks · −10%</SegmentedControlItem>
                <SegmentedControlItem value="weekly">Weekly · −15%</SegmentedControlItem>
              </SegmentedControl>
            </>
          )}
          {step === 1 && (
            <>
              <h2 className="text-2xl font-semibold tracking-tight">Tell us about your home</h2>
              <div className="mt-6 grid gap-3 sm:grid-cols-2">
                <Counter label="Bedrooms" icon={<BedDouble />} value={beds} onChange={setBeds} min={1} />
                <Counter label="Bathrooms" icon={<Bath />} value={baths} onChange={setBaths} min={1} />
              </div>
              <h3 className="mt-8 font-medium">Extras</h3>
              <div className="mt-3 grid grid-cols-2 gap-2 sm:grid-cols-3">
                {EXTRAS.map((e) => {
                  const on = extras.has(e.id)
                  return (
                    <AriaButton key={e.id} aria-pressed={on} onPress={() => setExtras((x) => { const n = new Set(x); if (on) n.delete(e.id); else n.add(e.id); return n })} className={cn("flex flex-col items-start gap-2 rounded-xl border p-3 text-left text-sm outline-none transition-colors data-[focus-visible]:ring-2 data-[focus-visible]:ring-ring", on ? "border-primary/50 bg-primary/[0.05]" : "bg-card data-[hovered]:border-foreground/20")}>
                      <span className={cn("grid size-8 place-items-center rounded-lg", on ? "bg-primary text-primary-foreground" : "bg-muted text-muted-foreground")}>{on ? <Check className="size-4" /> : e.icon}</span>
                      <span className="font-medium">{e.name}</span>
                      <span className="text-xs text-muted-foreground">{e.price ? \`+\${formatCurrency(e.price)}\` : "Free"}</span>
                    </AriaButton>
                  )
                })}
              </div>
            </>
          )}
          {step === 2 && (
            <>
              <h2 className="text-2xl font-semibold tracking-tight">Pick a date and arrival window</h2>
              <div className="mt-6 flex flex-col gap-6 md:flex-row">
                <div className="w-fit rounded-2xl border bg-card p-3"><Calendar aria-label="Cleaning date" value={date} onChange={(d) => setDate(d)} minValue={TODAY.add({ days: 1 })} isDateUnavailable={(d) => getDayOfWeek(d, "en-US") === 0} /></div>
                <div className="flex-1">
                  <p className="text-sm font-medium">{dateLabel}</p>
                  <div className="mt-3 grid grid-cols-2 gap-2">
                    {SLOTS.map((t, i) => (
                      <AriaButton key={t} isDisabled={i === 2} onPress={() => setSlot(t)} aria-pressed={slot === t} className={cn("rounded-xl border px-3 py-3 text-sm font-medium outline-none transition-colors data-[disabled]:cursor-not-allowed data-[disabled]:opacity-40 data-[focus-visible]:ring-2 data-[focus-visible]:ring-ring", slot === t ? "border-primary bg-primary text-primary-foreground" : "bg-card data-[hovered]:border-foreground/20")}>
                        {t}{i === 2 ? <span className="block text-[11px] font-normal">Fully booked</span> : null}
                      </AriaButton>
                    ))}
                  </div>
                  <p className="mt-4 flex items-center gap-2 text-sm text-muted-foreground"><Clock className="size-4" />Estimated {hours.toFixed(1)} hours with a crew of 2</p>
                </div>
              </div>
            </>
          )}
          {step === 3 && (
            <>
              <h2 className="text-2xl font-semibold tracking-tight">Almost done</h2>
              <div className="mt-6 grid gap-4 sm:grid-cols-2">
                <TextField label="Full name" value={name} onChange={setName} isRequired />
                <TextField label="Phone" defaultValue="(503) 555-0187" />
                <TextField label="Address" value={address} onChange={setAddress} isRequired className="sm:col-span-2" />
                <TextField label="Access notes" multiline rows={3} placeholder="Gate codes, parking, pets…" className="sm:col-span-2" />
              </div>
            </>
          )}
        </div>
        <div className="mt-8 flex items-center justify-between border-t pt-6">
          <Button variant="ghost" isDisabled={step === 0} onPress={() => setStep((x) => x - 1)}><ArrowLeft />Back</Button>
          {step < 3 ? (
            <Button size="lg" onPress={() => setStep((x) => x + 1)}>Continue<ArrowRight /></Button>
          ) : (
            <Button size="lg" isDisabled={!name.trim() || !address.trim()} onPress={() => {
              const id = \`B-\${1050 + Math.floor(Math.random() * 40)}\`
              onBooked({ id, customer: name, address: address.split(",")[0], service: s.name, day: Math.min(4, Math.max(0, (date.day - 30 + 31) % 31)), start: 10, dur: Math.round(hours * 2) / 2, crew: "Rosa & Luis", price: total, status: "Pending" })
              setDone(id)
            }}>Book for {formatCurrency(total)}</Button>
          )}
        </div>
      </div>
      <aside className="h-fit rounded-2xl border bg-card p-5 lg:sticky lg:top-6">
        <h3 className="font-semibold">Your clean</h3>
        <ul className="mt-4 space-y-3 text-sm">
          <li className="flex items-start gap-3"><Sparkles className="mt-0.5 size-4 text-muted-foreground" /><span className="flex-1">{s.name}<span className="block text-xs text-muted-foreground">{beds} bed · {baths} bath</span></span><span className="tabular-nums">{formatCurrency(s.base + s.perRoom * (beds + baths))}</span></li>
          {EXTRAS.filter((e) => extras.has(e.id)).map((e) => <li key={e.id} className="flex items-center gap-3 pl-7"><span className="flex-1 text-muted-foreground">{e.name}</span><span className="tabular-nums">{e.price ? formatCurrency(e.price) : "Free"}</span></li>)}
          <li className="flex items-start gap-3"><CalendarDays className="mt-0.5 size-4 text-muted-foreground" /><span>{dateLabel}<span className="block text-xs text-muted-foreground">Arrival {slot}</span></span></li>
          <li className="flex items-start gap-3"><MapPin className="mt-0.5 size-4 text-muted-foreground" /><span className="text-muted-foreground">{address}</span></li>
        </ul>
        <dl className="mt-5 space-y-1.5 border-t pt-4 text-sm">
          <div className="flex justify-between"><dt className="text-muted-foreground">Subtotal</dt><dd className="tabular-nums">{formatCurrency(sub)}</dd></div>
          {discount ? <div className="flex justify-between text-success"><dt>Recurring discount</dt><dd className="tabular-nums">−{formatCurrency(sub - total)}</dd></div> : null}
          <div className="flex justify-between pt-2 text-lg font-semibold"><dt>Total</dt><dd className="tabular-nums">{formatCurrency(total)}</dd></div>
        </dl>
        <p className="mt-4 flex items-center gap-2 rounded-lg bg-muted/60 p-3 text-xs text-muted-foreground"><Star className="size-3.5 fill-warning text-warning" />Rated 4.9 by 3,400 Portland homes. Free cancellation up to 24h before.</p>
      </aside>
    </div>
  )
}

function Admin({ bookings, setBookings }: { bookings: Booking[]; setBookings: React.Dispatch<React.SetStateAction<Booking[]>> }) {
  const [tab, setTab] = React.useState<string>("calendar")
  const [sel, setSel] = React.useState<string | null>(null)
  const events: CalendarEvent[] = bookings.map((b) => {
    const start = new Date(WEEK); start.setDate(start.getDate() + b.day); start.setHours(Math.floor(b.start), (b.start % 1) * 60)
    return { id: b.id, title: b.customer, start, end: new Date(start.getTime() + b.dur * 3600_000), tone: CREW_TONE[b.crew] ?? "neutral", location: \`\${b.service} · \${b.crew}\` }
  })
  const selected = bookings.find((b) => b.id === sel)
  const revenue = bookings.reduce((s, b) => s + b.price, 0)
  return (
    <div className="mx-auto max-w-7xl px-4 py-6 sm:px-6">
      <div className="grid grid-cols-2 gap-3 lg:grid-cols-4">
        {[["Bookings this week", String(bookings.length), <LayoutList key="a" />], ["Revenue booked", formatCurrency(revenue), <Sparkles key="b" />], ["Pending confirmation", String(bookings.filter((b) => b.status === "Pending").length), <Clock key="c" />], ["Avg. rating", "4.93", <Star key="d" />]].map(([l, v, i]) => (
          <div key={l as string} className="rounded-xl border bg-card p-4 shadow-xs"><div className="flex items-center justify-between text-sm text-muted-foreground"><span>{l}</span><span className="[&_svg]:size-4">{i}</span></div><p className="mt-1 text-2xl font-semibold tabular-nums tracking-tight">{v}</p></div>
        ))}
      </div>
      <Tabs selectedKey={tab} onSelectionChange={(k) => setTab(String(k))} className="mt-6">
        <TabList aria-label="Admin sections">
          <Tab id="calendar" icon={<CalendarDays />}>Calendar</Tab>
          <Tab id="bookings" icon={<LayoutList />} count={bookings.length}>Bookings</Tab>
          <Tab id="staff" icon={<Users />}>Staff</Tab>
        </TabList>
        <TabPanel id="calendar">
          <div className="grid gap-4 xl:grid-cols-[minmax(0,1fr)_18rem]">
            <WeekView events={events} defaultWeek={WEEK} hideWeekends startHour={7} endHour={19} maxHeight={480} onEventPress={(e) => setSel(String(e.id))} />
            <div className="rounded-xl border bg-card p-4">
              {selected ? (
                <div className="animate-fade-in">
                  <Badge variant={statusBadge[selected.status]} size="sm">{selected.status}</Badge>
                  <p className="mt-2 text-lg font-semibold tracking-tight">{selected.customer}</p>
                  <p className="text-sm text-muted-foreground">{selected.service} · {selected.id}</p>
                  <ul className="mt-4 space-y-2 text-sm"><li className="flex items-center gap-2"><MapPin className="size-4 text-muted-foreground" />{selected.address}</li><li className="flex items-center gap-2"><Users className="size-4 text-muted-foreground" />{selected.crew}</li><li className="flex items-center gap-2"><Clock className="size-4 text-muted-foreground" />{selected.dur} hours</li></ul>
                  <p className="mt-4 text-2xl font-semibold tabular-nums">{formatCurrency(selected.price)}</p>
                  {selected.status === "Pending" ? <Button size="sm" className="mt-4 w-full" onPress={() => setBookings((bs) => bs.map((b) => (b.id === selected.id ? { ...b, status: "Confirmed" } : b)))}><CheckCircle2 />Confirm booking</Button> : null}
                </div>
              ) : (
                <div className="flex h-full flex-col items-center justify-center py-10 text-center text-sm text-muted-foreground"><CalendarDays className="mb-2 size-6 opacity-50" />Select a booking on the calendar to see details</div>
              )}
            </div>
          </div>
        </TabPanel>
        <TabPanel id="bookings">
          <div className="overflow-x-auto rounded-xl border bg-card">
            <table className="w-full min-w-[720px] text-sm">
              <thead className="border-b text-left text-xs text-muted-foreground"><tr><th className="px-4 py-2.5 font-medium">Booking</th><th className="px-4 py-2.5 font-medium">Customer</th><th className="px-4 py-2.5 font-medium">When</th><th className="px-4 py-2.5 font-medium">Crew</th><th className="px-4 py-2.5 font-medium">Status</th><th className="px-4 py-2.5 text-right font-medium">Price</th><th className="px-4 py-2.5" /></tr></thead>
              <tbody className="divide-y">
                {bookings.map((b) => (
                  <tr key={b.id} className="hover:bg-muted/40">
                    <td className="px-4 py-3 font-mono text-xs">{b.id}</td>
                    <td className="px-4 py-3"><span className="flex items-center gap-2.5"><Avatar name={b.customer} size="xs" /><span><span className="block font-medium">{b.customer}</span><span className="text-xs text-muted-foreground">{b.service}</span></span></span></td>
                    <td className="px-4 py-3 text-muted-foreground">{["Mon", "Tue", "Wed", "Thu", "Fri"][b.day]} {Math.floor(b.start)}:00</td>
                    <td className="px-4 py-3">{b.crew}</td>
                    <td className="px-4 py-3"><Badge variant={statusBadge[b.status]} size="sm" dot>{b.status}</Badge></td>
                    <td className="px-4 py-3 text-right tabular-nums">{formatCurrency(b.price)}</td>
                    <td className="px-4 py-3 text-right">{b.status === "Pending" ? <Button size="xs" variant="outline" onPress={() => setBookings((bs) => bs.map((x) => (x.id === b.id ? { ...x, status: "Confirmed" } : x)))}>Confirm</Button> : null}</td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </TabPanel>
        <TabPanel id="staff">
          <ul className="grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
            {[["Rosa Medina", "Lead · Crew A", 4.98, 34], ["Luis Ortega", "Crew A", 4.95, 34], ["Tasha Green", "Lead · Crew B", 4.97, 31], ["Ivy Nguyen", "Crew B", 4.92, 31], ["Marco Bianchi", "Lead · Crew C", 4.9, 26], ["Dee Walker", "Crew C", 4.94, 26]].map(([n, r, rating, hrs]) => (
              <li key={n as string} className="flex items-center gap-4 rounded-xl border bg-card p-4">
                <Avatar name={n as string} size="lg" status="online" />
                <div className="flex-1"><p className="font-medium">{n}</p><p className="text-xs text-muted-foreground">{r}</p><p className="mt-1 flex items-center gap-3 text-xs"><span className="flex items-center gap-1"><Star className="size-3 fill-warning text-warning" />{rating}</span><span className="text-muted-foreground">{hrs} h this week</span></p></div>
              </li>
            ))}
          </ul>
        </TabPanel>
      </Tabs>
    </div>
  )
}

export default function TemplateBookingApp() {
  const [view, setView] = React.useState("customer")
  const [bookings, setBookings] = React.useState(BOOKINGS)
  const [user, setUser] = React.useState<string | null>(null)
  return (
    <div className="min-h-svh bg-background text-foreground">
      <header className="sticky top-0 z-30 border-b bg-background/90 backdrop-blur-md">
        <div className="mx-auto flex h-16 max-w-7xl items-center gap-4 px-4 sm:px-6">
          <span className="flex items-center gap-2 font-semibold tracking-tight"><span className="grid size-8 place-items-center rounded-full bg-gradient-to-br from-info to-chart-3 text-white"><Home className="size-4" /></span><span className="hidden sm:inline">Sparkle &amp; Co</span></span>
          <SegmentedControl aria-label="View" value={view} onChange={setView} size="sm" className="mx-auto">
            <SegmentedControlItem value="customer">Book a clean</SegmentedControlItem>
            <SegmentedControlItem value="admin">Admin</SegmentedControlItem>
          </SegmentedControl>
          {view === "admin" ? <Avatar name="Dana Whitfield" size="sm" /> : user ? (
            <MenuTrigger>
              <AriaButton aria-label={\`Account: \${user}\`} className="hidden rounded-full outline-none data-[focus-visible]:ring-2 data-[focus-visible]:ring-ring sm:inline-flex"><Avatar name={user} size="sm" /></AriaButton>
              <MenuPopover placement="bottom end">
                <Menu aria-label="Account" onAction={(k) => { if (k === "out") { setUser(null); toast("Signed out") } else toast("You have 1 upcoming clean", { description: "Thursday, 9:00 AM · Standard clean" }) }}>
                  <MenuItem id="bookings">My bookings</MenuItem>
                  <MenuItem id="out">Sign out</MenuItem>
                </Menu>
              </MenuPopover>
            </MenuTrigger>
          ) : (
            <Dialog>
              <Button variant="ghost" size="sm" className="hidden sm:inline-flex">Sign in</Button>
              <DialogContent size="sm" aria-label="Sign in">
                {({ close }) => (
                  <Form onSubmit={(e) => { e.preventDefault(); const email = String(new FormData(e.currentTarget).get("email") || ""); setUser(email.split("@")[0]!.replace(/[._]/g, " ").replace(/\\b\\w/g, (c) => c.toUpperCase()) || "Alex Morgan"); close(); toast.success("Signed in", { description: "Your saved address and past bookings are ready." }) }}>
                    <DialogHeader><DialogTitle>Sign in to Sparkle &amp; Co</DialogTitle></DialogHeader>
                    <DialogBody className="grid gap-4">
                      <TextField label="Email" name="email" type="email" defaultValue="alex.morgan@example.com" isRequired autoFocus />
                      <TextField label="Password" name="password" type="password" isRequired />
                    </DialogBody>
                    <DialogFooter><Button variant="outline" onPress={close}>Cancel</Button><Button type="submit">Sign in</Button></DialogFooter>
                  </Form>
                )}
              </DialogContent>
            </Dialog>
          )}
        </div>
      </header>
      <main key={view} className="animate-fade-in">
        {view === "customer" ? <CustomerFlow onBooked={(b) => setBookings((bs) => [...bs, b])} /> : <Admin bookings={bookings} setBookings={setBookings} />}
      </main>
      <Toaster />
    </div>
  )
}
`;export{e as default};