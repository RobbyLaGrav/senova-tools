var e=`// SPDX-License-Identifier: MIT
// Copyright (c) 2026 Senova Systems LLC and contributors
"use client"
import * as React from "react"
import { CalendarDays, CheckCircle2, ChevronRight, Clock, CreditCard, FileText, Home, KeyRound, LogOut, MessageCircle, RefreshCw, Sparkles, Star } from "@/components/ui/icons"
import { Avatar } from "@/components/ui/avatar"
import { Badge } from "@/components/ui/badge"
import { Button } from "@/components/ui/button"
import { Select, SelectItem } from "@/components/ui/select"
import { TextField } from "@/components/ui/text-field"
import { Rating } from "@/components/ui/rating"
import { Tabs, TabList, Tab, TabPanel } from "@/components/ui/tabs"
import { Toaster, toast } from "@/components/ui/toast"
import { Dialog, DialogContent, DialogHeader, DialogTitle, DialogDescription, DialogFooter } from "@/components/ui/dialog"
import { ConfirmPopover } from "@/components/ui/confirm-popover"
import { Checkbox } from "@/components/ui/checkbox"
import { cn, scrollWithin } from "@/lib/utils"
import type { Meta } from "@/lib/meta"

export const meta = {
  title: "Customer portal: visits, invoices and requests",
  description: "A client-facing portal for a home cleaning service: next visit hero with crew, upcoming schedule, invoices with pay, a request form and a rate-your-last-clean card.",
  category: "CRM",
  tags: ["crm", "customer portal", "client portal", "self-service", "invoices", "requests", "field service"],
  agent: "Use as the logged-in /portal for your customers. Replace CUSTOMER, VISITS, INVOICES and REQUEST_TYPES. Pay, reschedule and request submit update local state only.",
  height: 920,
} satisfies Meta

const CUSTOMER = { first: "Sofia", name: "Sofia Marchetti", plan: "Bi-weekly standard clean", address: "4512 Avenue F, Austin TX" }

const NEXT = { date: "Friday, Dec 4", window: "9:00 – 11:30 AM", crew: ["Lucía Ortega", "Ken Adeyemi"], notes: "Door code 4471 · Please skip the office" }

const VISITS = [
  { date: "Dec 4", day: "Fri", service: "Standard clean", crew: "Lucía & Ken", status: "Confirmed" },
  { date: "Dec 18", day: "Fri", service: "Standard clean + inside oven", crew: "Lucía & Ken", status: "Scheduled" },
  { date: "Jan 1", day: "Fri", service: "Holiday — skipped", crew: "—", status: "Skipped" },
  { date: "Jan 15", day: "Fri", service: "Standard clean", crew: "Lucía & Ken", status: "Scheduled" },
]

const INVOICES = [
  { id: "INV-2087", date: "Nov 20", amount: 148, status: "due" as const },
  { id: "INV-2049", date: "Nov 6", amount: 148, status: "paid" as const },
  { id: "INV-2011", date: "Oct 23", amount: 183, status: "paid" as const },
  { id: "INV-1978", date: "Oct 9", amount: 148, status: "paid" as const },
]

const SLOTS = [
  { id: "fri", date: "Friday, Dec 4", short: "Dec 4", day: "Fri", window: "9:00 – 11:30 AM" },
  { id: "fri-pm", date: "Friday, Dec 4", short: "Dec 4", day: "Fri", window: "1:00 – 3:30 PM" },
  { id: "mon", date: "Monday, Dec 7", short: "Dec 7", day: "Mon", window: "9:00 – 11:30 AM" },
  { id: "tue", date: "Tuesday, Dec 8", short: "Dec 8", day: "Tue", window: "12:00 – 2:30 PM" },
]

const EXTRAS = [
  { id: "oven", label: "Inside the oven", price: 25 },
  { id: "fridge", label: "Inside the fridge", price: 20 },
  { id: "windows", label: "Interior windows", price: 40 },
  { id: "laundry", label: "Wash & fold one load", price: 18 },
]

const REQUEST_TYPES = ["Add a one-time extra", "Reschedule a visit", "Pause my plan", "Billing question", "Something else"]

export default function CrmCustomerPortal() {
  const [invoices, setInvoices] = React.useState(INVOICES)
  const [rating, setRating] = React.useState(0)
  const [sent, setSent] = React.useState(false)
  const [type, setType] = React.useState<string>(REQUEST_TYPES[0]!)
  const due = invoices.filter((i) => i.status === "due")
  const [slot, setSlot] = React.useState("fri")
  const [pickSlot, setPickSlot] = React.useState("fri")
  const [extras, setExtras] = React.useState<string[]>([])
  const [pickExtras, setPickExtras] = React.useState<string[]>([])
  const [signedOut, setSignedOut] = React.useState(false)
  const formRef = React.useRef<HTMLElement>(null)
  const next = SLOTS.find((x) => x.id === slot)!
  const extraLabel = extras.length ? \` + \${EXTRAS.filter((e) => extras.includes(e.id)).map((e) => e.label.toLowerCase()).join(", ")}\` : ""
  const visits = VISITS.map((v, i) => (i === 0 ? { ...v, date: next.short, day: next.day, service: \`\${v.service}\${extraLabel}\` } : v))
  const messageUs = () => {
    setSent(false)
    setType("Something else")
    scrollWithin(formRef.current, "nearest", "smooth")
    window.setTimeout(() => formRef.current?.querySelector<HTMLInputElement>("input")?.focus(), 300)
  }

  if (signedOut) {
    return (
      <div className="flex min-h-[920px] items-start justify-center bg-muted/30 px-4 pt-32 text-foreground">
        <div className="max-w-sm animate-fade-in rounded-2xl border bg-card p-8 text-center shadow-xs">
          <span className="mx-auto flex size-12 items-center justify-center rounded-xl bg-gradient-to-br from-brand-from to-brand-to text-white"><Sparkles className="size-5" /></span>
          <h1 className="mt-4 text-xl font-semibold tracking-tight">You’re signed out</h1>
          <p className="mt-1 text-sm text-muted-foreground">See you next time, {CUSTOMER.first}.</p>
          <Button className="mt-6 w-full" onPress={() => setSignedOut(false)}>Sign in again</Button>
        </div>
      </div>
    )
  }

  return (
    <div className="min-h-[920px] bg-muted/30 text-foreground">
      <header className="border-b bg-background">
        <div className="mx-auto flex max-w-5xl items-center gap-3 px-4 py-3 sm:px-6">
          <span className="flex size-8 items-center justify-center rounded-lg bg-gradient-to-br from-brand-from to-brand-to text-white"><Sparkles className="size-4" /></span>
          <span className="font-semibold">Brightside</span>
          <span className="hidden text-sm text-muted-foreground sm:inline">Client portal</span>
          <div className="ml-auto flex items-center gap-2">
            <Button variant="ghost" size="sm" className="hidden sm:inline-flex" onPress={messageUs}><MessageCircle /> Message us</Button>
            <Avatar name={CUSTOMER.name} size="sm" />
            <ConfirmPopover title="Sign out?" description="You’ll need your email link to sign back in." confirmLabel="Sign out" variant="default" placement="bottom end" onConfirm={() => setSignedOut(true)}>
              <Button variant="ghost" size="icon-sm" aria-label="Sign out"><LogOut /></Button>
            </ConfirmPopover>
          </div>
        </div>
      </header>

      <main className="mx-auto flex max-w-5xl flex-col gap-6 px-4 py-8 sm:px-6">
        <div>
          <h1 className="text-2xl font-semibold tracking-tight">Hi {CUSTOMER.first}, welcome back</h1>
          <p className="mt-1 flex items-center gap-1.5 text-sm text-muted-foreground"><Home className="size-4" />{CUSTOMER.address} · {CUSTOMER.plan}</p>
        </div>

        <section className="relative overflow-hidden rounded-2xl bg-gradient-to-br from-brand-from to-brand-to p-6 text-white shadow-md sm:p-8">
          <div aria-hidden className="absolute -right-10 -top-16 size-64 rounded-full bg-white/10" />
          <div aria-hidden className="absolute -bottom-20 right-24 size-48 rounded-full bg-white/10" />
          <div className="relative flex flex-col gap-6 md:flex-row md:items-end md:justify-between">
            <div>
              <div className="text-sm text-white/80">Your next clean</div>
              <div className="mt-1 text-3xl font-semibold tracking-tight">{next.date}</div>
              <div className="mt-2 flex flex-wrap gap-x-4 gap-y-1 text-sm text-white/90">
                <span className="inline-flex items-center gap-1.5"><Clock className="size-4" />Arrival {next.window}</span>
                <span className="inline-flex items-center gap-1.5"><KeyRound className="size-4" />{NEXT.notes}</span>
              </div>
              <div className="mt-4 flex items-center gap-3">
                <div className="flex -space-x-2">{NEXT.crew.map((c) => <Avatar key={c} name={c} size="sm" className="rounded-full ring-2 ring-white/70" />)}</div>
                <span className="text-sm text-white/90">{NEXT.crew.join(" & ")} · your regular crew</span>
                {extras.length ? <Badge className="border-white/30 bg-white/15 text-white" variant="outline">+{extras.length} extra{extras.length > 1 ? "s" : ""}</Badge> : null}
              </div>
            </div>
            <div className="flex flex-wrap gap-2">
              <Dialog onOpenChange={(o) => { if (o) setPickSlot(slot) }}>
                <Button variant="glass" className="text-white"><RefreshCw /> Reschedule</Button>
                <DialogContent size="sm">
                  {({ close }) => (
                    <>
                      <DialogHeader>
                        <DialogTitle>Reschedule your next clean</DialogTitle>
                        <DialogDescription>Pick a new arrival window. {NEXT.crew.join(" & ")} will be there.</DialogDescription>
                      </DialogHeader>
                      <div className="flex flex-col gap-2">
                        {SLOTS.map((x) => (
                          <Button key={x.id} variant={pickSlot === x.id ? "soft" : "outline"} className="justify-between" onPress={() => setPickSlot(x.id)} aria-pressed={pickSlot === x.id}>
                            <span>{x.date}</span><span className="text-muted-foreground">{x.window}</span>
                          </Button>
                        ))}
                      </div>
                      <DialogFooter>
                        <Button variant="outline" onPress={close}>Cancel</Button>
                        <Button onPress={() => { const x = SLOTS.find((y) => y.id === pickSlot)!; setSlot(pickSlot); toast.success("Visit rescheduled", { description: \`\${x.date} · \${x.window}\` }); close() }}>Confirm</Button>
                      </DialogFooter>
                    </>
                  )}
                </DialogContent>
              </Dialog>
              <Dialog onOpenChange={(o) => { if (o) setPickExtras(extras) }}>
                <Button className="bg-white text-foreground shadow-sm data-[hovered]:bg-white/90"><Sparkles /> Add an extra</Button>
                <DialogContent size="sm">
                  {({ close }) => (
                    <>
                      <DialogHeader>
                        <DialogTitle>Add extras to {next.date.split(",")[0]}</DialogTitle>
                        <DialogDescription>Billed with your next invoice.</DialogDescription>
                      </DialogHeader>
                      <div className="flex flex-col gap-3">
                        {EXTRAS.map((e) => (
                          <Checkbox key={e.id} isSelected={pickExtras.includes(e.id)} onChange={(v) => setPickExtras((p) => (v ? [...p, e.id] : p.filter((x) => x !== e.id)))}>
                            <span className="flex w-full justify-between gap-4"><span>{e.label}</span><span className="tabular-nums text-muted-foreground">+\${e.price}</span></span>
                          </Checkbox>
                        ))}
                      </div>
                      <DialogFooter>
                        <Button variant="outline" onPress={close}>Cancel</Button>
                        <Button onPress={() => { setExtras(pickExtras); const add = EXTRAS.filter((e) => pickExtras.includes(e.id)).reduce((t, e) => t + e.price, 0); toast.success(pickExtras.length ? \`Extras saved · +$\${add}\` : "Extras removed", { description: next.date }); close() }}>Save extras</Button>
                      </DialogFooter>
                    </>
                  )}
                </DialogContent>
              </Dialog>
            </div>
          </div>
        </section>

        <div className="grid gap-6 lg:grid-cols-[minmax(0,1fr)_340px]">
          <Tabs className="min-w-0 rounded-2xl border bg-card p-4 sm:p-5">
            <TabList aria-label="Account">
              <Tab id="visits" icon={<CalendarDays />}>Upcoming visits</Tab>
              <Tab id="invoices" icon={<FileText />} count={due.length || undefined}>Invoices</Tab>
            </TabList>
            <TabPanel id="visits">
              <ul className="divide-y">
                {visits.map((v) => (
                  <li key={v.date} className="flex items-center gap-4 py-3">
                    <div className={cn("flex size-12 shrink-0 flex-col items-center justify-center rounded-xl border", v.status === "Skipped" && "opacity-50")}>
                      <span className="text-[10px] font-medium uppercase text-muted-foreground">{v.day}</span>
                      <span className="text-sm font-semibold leading-none">{v.date.split(" ")[1]}</span>
                    </div>
                    <div className="min-w-0 flex-1">
                      <div className={cn("truncate text-sm font-medium", v.status === "Skipped" && "text-muted-foreground line-through")}>{v.service}</div>
                      <div className="text-xs text-muted-foreground">{v.date} · {v.crew}</div>
                    </div>
                    <Badge variant={v.status === "Confirmed" ? "success" : v.status === "Skipped" ? "secondary" : "outline"}>{v.status}</Badge>
                  </li>
                ))}
              </ul>
            </TabPanel>
            <TabPanel id="invoices">
              <ul className="divide-y">
                {invoices.map((inv) => (
                  <li key={inv.id} className="flex items-center gap-3 py-3">
                    <span className="flex size-9 items-center justify-center rounded-lg bg-muted text-muted-foreground"><FileText className="size-4" /></span>
                    <div className="min-w-0 flex-1">
                      <div className="text-sm font-medium">{inv.id}</div>
                      <div className="text-xs text-muted-foreground">{inv.date}</div>
                    </div>
                    <span className="text-sm font-medium tabular-nums">\${inv.amount.toFixed(2)}</span>
                    {inv.status === "due" ? (
                      <Button size="xs" onPress={() => setInvoices((all) => all.map((x) => (x.id === inv.id ? { ...x, status: "paid" } : x)))}><CreditCard /> Pay</Button>
                    ) : (
                      <Badge variant="success" size="sm"><CheckCircle2 /> Paid</Badge>
                    )}
                  </li>
                ))}
              </ul>
            </TabPanel>
          </Tabs>

          <div className="flex flex-col gap-6">
            <section className="rounded-2xl border bg-card p-5">
              <div className="flex items-center justify-between">
                <h2 className="text-sm font-semibold">Balance</h2>
                {due.length ? <Badge variant="warning">Due Dec 4</Badge> : <Badge variant="success">All paid</Badge>}
              </div>
              <div className="mt-2 text-3xl font-semibold tabular-nums tracking-tight">\${due.reduce((s, i) => s + i.amount, 0).toFixed(2)}</div>
              <p className="mt-1 flex items-center gap-1.5 text-xs text-muted-foreground"><CreditCard className="size-3.5" /> Autopay with Visa •• 4242 is on</p>
            </section>

            <section className="rounded-2xl border bg-card p-5">
              <h2 className="text-sm font-semibold">How was your Nov 20 clean?</h2>
              <p className="mt-0.5 text-xs text-muted-foreground">Lucía & Ken would love to know.</p>
              <Rating aria-label="Rate your last clean" value={rating} onChange={setRating} size="lg" className="mt-3" labels={["Poor", "Fair", "Good", "Great", "Spotless!"]} />
              {rating ? <p className="mt-2 flex items-center gap-1.5 text-sm text-success animate-fade-in"><Star className="size-4 fill-current" /> Thanks! We passed it on to your crew.</p> : null}
            </section>
          </div>
        </div>

        <section ref={formRef} className="rounded-2xl border bg-card p-5 sm:p-6">
          {sent ? (
            <div className="flex animate-fade-in items-center gap-3 text-sm">
              <CheckCircle2 className="size-5 text-success" />
              <div className="flex-1"><b className="font-medium">Request sent.</b> <span className="text-muted-foreground">We usually reply within 2 business hours.</span></div>
              <Button variant="outline" size="sm" onPress={() => setSent(false)}>New request</Button>
            </div>
          ) : (
            <form className="grid gap-4 md:grid-cols-[240px_minmax(0,1fr)_auto] md:items-end" onSubmit={(e) => { e.preventDefault(); setSent(true) }}>
              <div className="md:col-span-3">
                <h2 className="text-sm font-semibold">Make a request</h2>
                <p className="text-xs text-muted-foreground">Extras, schedule changes or questions — it goes straight to our office.</p>
              </div>
              <Select label="Type" selectedKey={type} onSelectionChange={(k) => setType(String(k))}>
                {REQUEST_TYPES.map((r) => <SelectItem key={r} id={r}>{r}</SelectItem>)}
              </Select>
              <TextField label="Details" placeholder="e.g. Please add inside the fridge on Dec 18" isRequired />
              <Button type="submit">Send <ChevronRight /></Button>
            </form>
          )}
        </section>
      </main>
      <Toaster />
    </div>
  )
}
`;export{e as default};