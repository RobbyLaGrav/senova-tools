var e=`// SPDX-License-Identifier: MIT
// Copyright (c) 2026 Senova Systems LLC and contributors
"use client"
import * as React from "react"
import { Button as AriaButton, Form } from "react-aria-components"
import { ArrowRight, CircleCheck, Clock, Mail, MapPin, Phone } from "@/components/ui/icons"
import { Button } from "@/components/ui/button"
import { TextField } from "@/components/ui/text-field"
import { Select, SelectItem } from "@/components/ui/select"
import { cn } from "@/lib/utils"
import type { Meta } from "@/lib/meta"

export const meta = {
  title: "Contact: form with offices and map",
  description: "Contact page split: a validated form with topic select and success state on one side, office switcher with address, hours and a stylised SVG street map on the other.",
  category: "Content",
  tags: ["contact", "form", "office", "map", "address", "sales", "get in touch"],
  agent: "Use on a Contact page. Replace OFFICES (city, address, hours, phone, map seed) and TOPICS. Form uses native validation and shows a success state on submit; wire onSubmit to your API.",
  height: 960,
} satisfies Meta

const TOPICS = ["Sales and pricing", "Partnerships", "Press", "Something else"]

const OFFICES = [
  { city: "Amsterdam", label: "HQ", address: "Keizersgracht 241, 1016 EA Amsterdam", hours: "Mon–Fri, 9:00–18:00 CET", phone: "+31 20 808 1420", tz: "Europe/Amsterdam", seed: 0 },
  { city: "New York", label: "Americas", address: "50 W 23rd St, Floor 7, New York, NY 10010", hours: "Mon–Fri, 9:00–18:00 ET", phone: "+1 (646) 555 0192", tz: "America/New_York", seed: 1 },
  { city: "Singapore", label: "APAC", address: "1 Wallich St, #14-01, Singapore 078881", hours: "Mon–Fri, 9:00–18:00 SGT", phone: "+65 6800 2210", tz: "Asia/Singapore", seed: 2 },
]

function StreetMap({ seed, city }: { seed: number; city: string }) {
  const rot = [0, 28, -16][seed]
  const river = ["M-50 260 C 120 210, 220 330, 380 250 S 620 180, 720 230", "M-50 120 C 150 160, 260 60, 420 110 S 600 260, 720 200", "M-50 330 C 160 300, 300 360, 420 300 S 600 260, 720 320"][seed]
  return (
    <svg viewBox="0 0 640 400" className="size-full" role="img" aria-label={\`Map showing our \${city} office\`}>
      <rect width="640" height="400" fill="var(--color-muted)" />
      <g transform={\`rotate(\${rot} 320 200)\`}>
        {Array.from({ length: 14 }, (_, i) => <line key={\`v\${i}\`} x1={-200 + i * 70} x2={-200 + i * 70} y1="-200" y2="600" stroke="var(--color-background)" strokeWidth={i % 4 === 1 ? 10 : 4} />)}
        {Array.from({ length: 12 }, (_, i) => <line key={\`h\${i}\`} y1={-200 + i * 64} y2={-200 + i * 64} x1="-200" x2="900" stroke="var(--color-background)" strokeWidth={i % 3 === 2 ? 10 : 4} />)}
        <rect x={[150, 360, 80][seed]} y={[20, 250, 70][seed]} width="126" height="110" rx="8" fill="var(--color-success)" fillOpacity="0.22" />
        <rect x={[430, 10, 500][seed]} y={[300, 30, 260][seed]} width="120" height="90" rx="8" fill="var(--color-success)" fillOpacity="0.18" />
      </g>
      <path d={river} fill="none" stroke="var(--color-info)" strokeOpacity="0.35" strokeWidth="26" strokeLinecap="round" />
      <g transform="translate(320 196)">
        <circle r="46" fill="var(--color-primary)" fillOpacity="0.12"><animate attributeName="r" values="20;52;20" dur="3s" repeatCount="indefinite" /><animate attributeName="fill-opacity" values="0.25;0;0.25" dur="3s" repeatCount="indefinite" /></circle>
        <path d="M0 0 C -14 -16 -18 -24 -18 -32 A 18 18 0 1 1 18 -32 C 18 -24 14 -16 0 0 Z" fill="var(--color-primary)" stroke="var(--color-background)" strokeWidth="3" />
        <circle cy="-32" r="6.5" fill="var(--color-background)" />
      </g>
    </svg>
  )
}

function LocalTime({ tz }: { tz: string }) {
  const [now, setNow] = React.useState<string | null>(null)
  React.useEffect(() => {
    const fmt = () => setNow(new Intl.DateTimeFormat("en-GB", { hour: "2-digit", minute: "2-digit", timeZone: tz }).format(new Date()))
    fmt()
    const t = setInterval(fmt, 30_000)
    return () => clearInterval(t)
  }, [tz])
  return <span className="tabular-nums">{now ?? "--:--"}</span>
}

export default function ContentContactSplit() {
  const [office, setOffice] = React.useState(0)
  const [sent, setSent] = React.useState<string | null>(null)
  const o = OFFICES[office]

  return (
    <section className="bg-background px-4 py-20 sm:px-6 lg:py-24">
      <div className="mx-auto grid max-w-6xl gap-12 lg:grid-cols-2 lg:gap-16">
        <div>
          <p className="text-sm font-medium text-primary">Contact us</p>
          <h2 className="mt-3 text-balance text-4xl font-semibold tracking-tight sm:text-5xl">Let's talk about your team.</h2>
          <p className="mt-4 max-w-md text-lg text-muted-foreground">Tell us a little about what you need and someone from Northwind will reply within one business day.</p>

          {sent ? (
            <div className="mt-10 flex animate-fade-in flex-col items-start rounded-2xl border bg-success/[0.06] p-8">
              <CircleCheck className="size-8 text-success" />
              <h3 className="mt-4 text-xl font-semibold tracking-tight">Thanks, {sent}. Message received.</h3>
              <p className="mt-2 text-muted-foreground">We've sent a copy to your inbox. Expect a reply from our team before tomorrow evening.</p>
              <Button variant="outline" size="sm" className="mt-6" onPress={() => setSent(null)}>Send another message</Button>
            </div>
          ) : (
            <Form
              className="mt-10 grid gap-5 sm:grid-cols-2"
              onSubmit={(e) => {
                e.preventDefault()
                const data = new FormData(e.currentTarget)
                setSent(String(data.get("name") || "there").split(" ")[0])
              }}
            >
              <TextField name="name" label="Full name" placeholder="Ada Lovelace" isRequired autoComplete="name" />
              <TextField name="email" type="email" label="Work email" placeholder="ada@company.com" isRequired autoComplete="email" />
              <TextField name="company" label="Company" placeholder="Analytical Engines Ltd" />
              <Select name="topic" label="What can we help with?" defaultSelectedKey={TOPICS[0]}>
                {TOPICS.map((t) => <SelectItem key={t} id={t}>{t}</SelectItem>)}
              </Select>
              <TextField name="message" label="Message" placeholder="A few sentences about your team and goals" multiline rows={5} isRequired className="sm:col-span-2" />
              <div className="flex flex-col gap-3 sm:col-span-2 sm:flex-row sm:items-center sm:justify-between">
                <p className="text-xs text-muted-foreground">By submitting you agree to our privacy policy.</p>
                <Button type="submit" size="lg">Send message<ArrowRight /></Button>
              </div>
            </Form>
          )}
        </div>

        <div className="flex flex-col gap-4">
          <div role="group" aria-label="Offices" className="grid grid-cols-3 gap-1 rounded-xl bg-muted p-1">
            {OFFICES.map((of, i) => (
              <AriaButton
                key={of.city}
                onPress={() => setOffice(i)}
                aria-pressed={office === i}
                className={cn("rounded-lg px-2 py-2 text-sm font-medium outline-none transition-all data-[focus-visible]:ring-2 data-[focus-visible]:ring-ring", office === i ? "bg-background shadow-sm" : "text-muted-foreground data-[hovered]:text-foreground")}
              >
                {of.city}
              </AriaButton>
            ))}
          </div>
          <div className="overflow-hidden rounded-2xl border">
            <div key={o.city} className="aspect-[16/10] animate-fade-in">
              <StreetMap seed={o.seed} city={o.city} />
            </div>
            <div className="grid gap-5 border-t bg-card p-6 sm:grid-cols-2">
              <div className="sm:col-span-2">
                <p className="flex items-center gap-2 text-lg font-semibold tracking-tight">{o.city}<span className="rounded-full bg-primary/10 px-2 py-0.5 text-xs font-medium text-primary">{o.label}</span></p>
                <p className="mt-1 flex items-start gap-2 text-sm text-muted-foreground"><MapPin className="mt-0.5 size-4 shrink-0" />{o.address}</p>
              </div>
              <p className="flex items-center gap-2 text-sm"><Clock className="size-4 text-muted-foreground" />{o.hours}</p>
              <p className="flex items-center gap-2 text-sm"><span className="size-2 rounded-full bg-success" />Local time <LocalTime tz={o.tz} /></p>
              <p className="flex items-center gap-2 text-sm"><Phone className="size-4 text-muted-foreground" />{o.phone}</p>
              <p className="flex items-center gap-2 text-sm"><Mail className="size-4 text-muted-foreground" />hello@northwind.io</p>
            </div>
          </div>
        </div>
      </div>
    </section>
  )
}
`;export{e as default};