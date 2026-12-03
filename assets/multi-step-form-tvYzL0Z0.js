var e=`// SPDX-License-Identifier: MIT
// Copyright (c) 2026 Senova Systems LLC and contributors
import * as React from "react"
import { getLocalTimeZone, parseDate, today } from "@internationalized/date"
import { Building2, Home, Building, Sparkles, SprayCan, Leaf, Droplets, Brush, RotateCcw } from "@/components/ui/icons"
import { MultiStepForm, MultiStepReview, type MultiStepFormStep } from "@/components/ui/multi-step-form"
import { RadioCards, RadioCard } from "@/components/ui/radio-cards"
import { CheckboxCards, CheckboxCard } from "@/components/ui/checkbox-cards"
import { SegmentedControl, SegmentedControlItem } from "@/components/ui/segmented-control"
import { NumberField } from "@/components/ui/number-field"
import { TextField } from "@/components/ui/text-field"
import { DatePicker } from "@/components/ui/date-picker"
import { Label } from "@/components/ui/field"
import { Switch } from "@/components/ui/switch"
import { Result } from "@/components/ui/result"
import { Button } from "@/components/ui/button"
import { Toaster, toast } from "@/components/ui/toast"
import type { Meta } from "@/lib/meta"

export const meta = {
  title: "Multi-Step Form",
  description: "A wizard form helper: per-step validation with an error summary, a step indicator you can click back through, values kept across steps, a review step with Edit links, focus moved to each heading, and progress saved in the tab.",
  category: "Forms",
  tags: ["wizard", "stepper", "multi-page form", "checkout", "onboarding", "quote request", "review step", "validation"],
  agent: "Use for long forms that read better in 3-6 chunks (quotes, onboarding, applications). Pass \`steps\` ({ id, title, validate(values) → { field: message }, render(form) }), \`initialValues\` and \`onSubmit\`; spread \`form.field(\\"name\\")\` onto each field for its id and error. Put <MultiStepReview sections> in the last step and set \`persistKey\` to resume after a reload. For a short flow inside a modal use Wizard Dialog instead.",
} satisfies Meta

type Quote = {
  propertyType: string
  zip: string
  sqft: number
  bedrooms: number
  bathrooms: number
  service: string
  extras: string[]
  frequency: string
  date: string
  window: string
  pets: boolean
  name: string
  email: string
  notes: string
}

const INITIAL: Quote = { propertyType: "", zip: "", sqft: NaN, bedrooms: 2, bathrooms: 1, service: "", extras: [], frequency: "biweekly", date: "", window: "", pets: false, name: "", email: "", notes: "" }

const PROPERTY = { house: "House", apartment: "Apartment or condo", office: "Small office" } as const
const SERVICE = { standard: { label: "Standard clean", rate: 0.09 }, deep: { label: "Deep clean", rate: 0.14 }, moveout: { label: "Move-out clean", rate: 0.17 } } as const
const EXTRAS = { oven: { label: "Inside the oven", price: 35 }, fridge: { label: "Inside the fridge", price: 30 }, windows: { label: "Interior windows", price: 45 }, laundry: { label: "Wash and fold", price: 25 } } as const
const FREQUENCY = { once: { label: "One time", off: 0 }, weekly: { label: "Weekly", off: 0.15 }, biweekly: { label: "Every 2 weeks", off: 0.1 }, monthly: { label: "Monthly", off: 0.05 } } as const
const WINDOW = { morning: "8–11 am", midday: "11 am–2 pm", afternoon: "2–5 pm" } as const

function estimate(q: Quote) {
  const s = SERVICE[q.service as keyof typeof SERVICE]
  if (!s || !q.sqft) return null
  const base = Math.max(120, q.sqft * s.rate) + q.bathrooms * 15
  const extras = q.extras.reduce((t, e) => t + (EXTRAS[e as keyof typeof EXTRAS]?.price ?? 0), 0)
  const off = FREQUENCY[q.frequency as keyof typeof FREQUENCY]?.off ?? 0
  return Math.round((base + extras) * (1 - off))
}
const money = (n: number) => n.toLocaleString("en-US", { style: "currency", currency: "USD", maximumFractionDigits: 0 })
const longDate = (iso: string) => (iso ? parseDate(iso).toDate(getLocalTimeZone()).toLocaleDateString("en-US", { weekday: "long", month: "long", day: "numeric" }) : "–")

const STEPS: MultiStepFormStep<Quote>[] = [
  {
    id: "property",
    title: "Property",
    description: "Tell us about the place so we can size the crew.",
    validate: (v) => ({
      propertyType: v.propertyType ? undefined : "Choose the type of property",
      zip: /^\\d{5}$/.test(v.zip) ? undefined : "Enter a 5-digit ZIP code",
      sqft: !v.sqft ? "Enter the approximate square footage" : v.sqft < 300 || v.sqft > 8000 ? "Square footage should be between 300 and 8,000" : undefined,
    }),
    render: (form) => (
      <>
        <RadioCards label="Type of property" columns={3} value={form.values.propertyType} onChange={(v) => form.setValue("propertyType", v)} {...form.field("propertyType")}>
          <RadioCard value="house" title="House" description="Single family or townhouse" icon={<Home />} />
          <RadioCard value="apartment" title="Apartment" description="Apartment or condo" icon={<Building />} />
          <RadioCard value="office" title="Small office" description="Up to 15 desks" icon={<Building2 />} />
        </RadioCards>
        <div className="grid gap-4 @xl:grid-cols-2">
          <TextField label="ZIP code" inputMode="numeric" maxLength={5} placeholder="78205" value={form.values.zip} onChange={(v) => form.setValue("zip", v.replace(/\\D/g, ""))} {...form.field("zip")} />
          <NumberField label="Square feet" placeholder="1,400" minValue={0} step={50} variant="stacked" value={form.values.sqft} onChange={(v) => form.setValue("sqft", v)} {...form.field("sqft")} />
          <NumberField label="Bedrooms" minValue={0} maxValue={8} value={form.values.bedrooms} onChange={(v) => form.setValue("bedrooms", v)} />
          <NumberField label="Bathrooms" minValue={1} maxValue={6} step={0.5} value={form.values.bathrooms} onChange={(v) => form.setValue("bathrooms", v)} />
        </div>
      </>
    ),
  },
  {
    id: "services",
    title: "Services",
    description: "Pick a clean and any extras. Recurring visits get a discount.",
    validate: (v) => ({ service: v.service ? undefined : "Choose a type of clean" }),
    render: (form) => (
      <>
        <RadioCards label="Type of clean" columns={3} value={form.values.service} onChange={(v) => form.setValue("service", v)} {...form.field("service")}>
          <RadioCard value="standard" title="Standard" description="Dusting, floors, kitchen and baths" icon={<Sparkles />} />
          <RadioCard value="deep" title="Deep clean" description="Baseboards, grout, behind appliances" icon={<SprayCan />} />
          <RadioCard value="moveout" title="Move-out" description="Empty home, inside every cabinet" icon={<Brush />} />
        </RadioCards>
        <CheckboxCards label="Extras" columns={2} value={form.values.extras} onChange={(v) => form.setValue("extras", v)}>
          {Object.entries(EXTRAS).map(([k, e]) => (
            <CheckboxCard key={k} value={k} title={e.label} icon={k === "windows" ? <Droplets /> : k === "laundry" ? <Leaf /> : <Sparkles />} footer={<span className="text-muted-foreground">+{money(e.price)}</span>} />
          ))}
        </CheckboxCards>
        <div className="flex flex-col gap-2">
          <Label id="freq-label">How often</Label>
          <SegmentedControl aria-labelledby="freq-label" size="sm" value={form.values.frequency} onChange={(v) => form.setValue("frequency", v)} className="max-w-full flex-wrap">
            {Object.entries(FREQUENCY).map(([k, f]) => (
              <SegmentedControlItem key={k} value={k}>{f.label}{f.off ? <span className="text-success">−{f.off * 100}%</span> : null}</SegmentedControlItem>
            ))}
          </SegmentedControl>
        </div>
      </>
    ),
  },
  {
    id: "schedule",
    title: "Schedule",
    description: "When should we come, and how do we reach you?",
    validate: (v) => ({
      date: v.date ? undefined : "Pick a date for the first visit",
      window: v.window ? undefined : "Choose an arrival window",
      name: v.name.trim() ? undefined : "Enter your name",
      email: /^[^\\s@]+@[^\\s@]+\\.[^\\s@]+$/.test(v.email) ? undefined : "Enter an email like maya@example.com",
    }),
    render: (form) => {
      const tomorrow = today(getLocalTimeZone()).add({ days: 1 })
      return (
        <>
          <div className="grid gap-4 @xl:grid-cols-2">
            <DatePicker label="First visit" minValue={tomorrow} value={form.values.date ? parseDate(form.values.date) : null} onChange={(d) => form.setValue("date", d ? d.toString() : "")} {...form.field("date")} />
            <div className="flex flex-col gap-1.5" id={form.field("window").id}>
              <Label id="window-label">Arrival window</Label>
              <SegmentedControl aria-labelledby="window-label" fullWidth value={form.values.window} onChange={(v) => form.setValue("window", v)} isInvalid={form.field("window").isInvalid} className={form.field("window").isInvalid ? "ring-1 ring-destructive/60" : undefined}>
                {Object.entries(WINDOW).map(([k, w]) => <SegmentedControlItem key={k} value={k} className="[&_*]:text-xs">{w}</SegmentedControlItem>)}
              </SegmentedControl>
              {form.error("window") ? <p className="text-xs text-destructive">{form.error("window")}</p> : null}
            </div>
          </div>
          <div className="grid gap-4 @xl:grid-cols-2">
            <TextField label="Your name" autoComplete="name" value={form.values.name} onChange={(v) => form.setValue("name", v)} {...form.field("name")} />
            <TextField label="Email" type="email" autoComplete="email" value={form.values.email} onChange={(v) => form.setValue("email", v)} {...form.field("email")} />
          </div>
          <Switch isSelected={form.values.pets} onChange={(v) => form.setValue("pets", v)} description="We'll bring pet-safe products.">There are pets at home</Switch>
          <TextField label="Access notes" multiline rows={2} placeholder="Gate code, parking, where the key is…" value={form.values.notes} onChange={(v) => form.setValue("notes", v)} />
        </>
      )
    },
  },
  {
    id: "review",
    title: "Review",
    description: "Check your answers. You can change anything before you send.",
    render: (form) => {
      const v = form.values
      const price = estimate(v)
      return (
        <>
          <MultiStepReview
            sections={[
              { step: "property", items: [
                { label: "Type", value: PROPERTY[v.propertyType as keyof typeof PROPERTY] ?? "–" },
                { label: "Size", value: \`\${v.sqft ? v.sqft.toLocaleString("en-US") : "–"} sq ft · \${v.bedrooms} bed · \${v.bathrooms} bath\` },
                { label: "ZIP code", value: v.zip || "–" },
              ] },
              { step: "services", items: [
                { label: "Clean", value: SERVICE[v.service as keyof typeof SERVICE]?.label ?? "–" },
                { label: "Extras", value: v.extras.length ? v.extras.map((e) => EXTRAS[e as keyof typeof EXTRAS].label).join(", ") : "None" },
                { label: "How often", value: FREQUENCY[v.frequency as keyof typeof FREQUENCY].label },
              ] },
              { step: "schedule", items: [
                { label: "First visit", value: \`\${longDate(v.date)}, \${WINDOW[v.window as keyof typeof WINDOW] ?? "–"}\` },
                { label: "Contact", value: \`\${v.name || "–"} · \${v.email || "–"}\` },
                { label: "Pets", value: v.pets ? "Yes, use pet-safe products" : "No" },
                ...(v.notes ? [{ label: "Access notes", value: v.notes }] : []),
              ] },
            ]}
          />
          {price ? (
            <div className="flex items-baseline justify-between gap-3 rounded-xl bg-primary/5 px-4 py-3 ring-1 ring-primary/15">
              <span className="text-sm text-muted-foreground">Estimated per visit</span>
              <span className="text-xl font-semibold tabular-nums tracking-tight">{money(price)}</span>
            </div>
          ) : null}
        </>
      )
    },
  },
]

export default function Example() {
  return (
    <div className="w-full max-w-2xl">
      <div className="mb-3 flex items-center gap-2.5">
        <span className="grid size-8 place-items-center rounded-lg bg-primary/10 text-primary"><Sparkles className="size-4" /></span>
        <div>
          <h3 className="text-sm font-semibold tracking-tight">Request a quote</h3>
          <p className="text-xs text-muted-foreground">Brightline Cleaning · San Antonio</p>
        </div>
      </div>
      <div className="overflow-hidden rounded-2xl border bg-card shadow-xs">
        <MultiStepForm
          steps={STEPS}
          initialValues={INITIAL}
          persistKey="senova-demo-cleaning-quote"
          submitLabel="Send request"
          onSubmit={() => new Promise((r) => setTimeout(r, 900)).then(() => { toast.success("Quote request sent", { description: "We'll reply within 2 business hours." }) })}
          renderSuccess={(v, reset) => (
            <Result
              status="success"
              className="px-6 py-10"
              title="Thanks, we've got it"
              description={<>We'll email {v.email} a confirmed price for {longDate(v.date)} within 2 business hours.{estimate(v) ? <> Your estimate is <b className="font-semibold text-foreground">{money(estimate(v)!)}</b> per visit.</> : null}</>}
              actions={<Button variant="outline" onPress={reset}><RotateCcw />Request another quote</Button>}
            />
          )}
        />
      </div>
      <Toaster />
    </div>
  )
}
`;export{e as default};