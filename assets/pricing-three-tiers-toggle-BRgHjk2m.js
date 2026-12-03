var e=`// SPDX-License-Identifier: MIT
// Copyright (c) 2026 Senova Systems LLC and contributors
"use client"
import * as React from "react"
import { ToggleButton, ToggleButtonGroup, type Key } from "react-aria-components"
import { Check, Sparkles, CircleCheck } from "@/components/ui/icons"
import { Badge } from "@/components/ui/badge"
import { Button } from "@/components/ui/button"
import { cn } from "@/lib/utils"
import type { Meta } from "@/lib/meta"
import { DialogContent, DialogDescription, DialogHeader, DialogTitle } from "@/components/ui/dialog"
import { Form } from "@/components/ui/form"
import { TextField } from "@/components/ui/text-field"

export const meta = {
  title: "Pricing: three tiers with toggle",
  description: "Three plan cards with a monthly/yearly switch, a live savings badge and an elevated, highlighted middle tier.",
  category: "Marketing",
  tags: ["pricing", "plans", "billing toggle", "tiers", "saas"],
  agent: "Use on a /pricing page for SaaS with 3 plans. Edit PLANS (monthly price; yearly is derived from YEARLY_DISCOUNT) and wire each CTA's onPress.",
  height: 1180,
} satisfies Meta

type Billing = "monthly" | "yearly"

const YEARLY_DISCOUNT = 0.2

const PLANS = [
  {
    name: "Starter",
    blurb: "For side projects and solo analysts getting their first dashboards live.",
    price: 0,
    cta: "Start for free",
    features: ["Up to 3 dashboards", "100k events / month", "7-day data retention", "Community support"],
  },
  {
    name: "Growth",
    blurb: "For product teams who live in their metrics and ship every week.",
    price: 49,
    cta: "Start 14-day trial",
    featured: true,
    features: ["Unlimited dashboards", "10M events / month", "13-month retention", "Funnels, cohorts & paths", "Slack & email alerts", "Priority support"],
  },
  {
    name: "Scale",
    blurb: "For data orgs that need governance, SSO and a warehouse sync.",
    price: 199,
    cta: "Talk to sales",
    features: ["Everything in Growth", "Unlimited events", "Warehouse sync (BigQuery, Snowflake)", "SAML SSO & SCIM", "Audit log", "Dedicated success manager"],
  },
]

export default function PricingThreeTiersToggle() {
  const [cta, setCta] = React.useState<Cta | null>(null)
  const [billing, setBilling] = React.useState<Billing>("yearly")
  const onChange = (keys: Set<Key>) => {
    const k = [...keys][0]
    if (k) setBilling(k as Billing)
  }

  return (
    <section className="relative overflow-hidden bg-background py-20 sm:py-28">
      <div aria-hidden className="pointer-events-none absolute inset-x-0 top-0 h-[480px] bg-[radial-gradient(ellipse_60%_50%_at_50%_0%,color-mix(in_oklch,var(--color-primary)_14%,transparent),transparent)]" />
      <div className="relative mx-auto max-w-6xl px-4 sm:px-6">
        <div className="mx-auto max-w-2xl text-center">
          <p className="text-sm font-medium text-primary">Pricing</p>
          <h2 className="mt-3 text-balance text-4xl font-semibold tracking-tight sm:text-5xl">Analytics that pays for itself</h2>
          <p className="mt-4 text-pretty text-lg text-muted-foreground">Lumen starts free and grows with your traffic. No per-seat fees, ever. Invite the whole company.</p>
        </div>

        <div className="mt-10 flex flex-col items-center gap-3">
          <ToggleButtonGroup
            aria-label="Billing period"
            selectionMode="single"
            disallowEmptySelection
            selectedKeys={[billing]}
            onSelectionChange={onChange}
            className="inline-flex rounded-full border bg-muted/60 p-1"
          >
            {(["monthly", "yearly"] as const).map((b) => (
              <ToggleButton
                key={b}
                id={b}
                className="relative flex h-9 cursor-default items-center gap-2 rounded-full px-5 text-sm font-medium capitalize text-muted-foreground outline-none transition-colors data-[hovered]:text-foreground data-[selected]:bg-background data-[selected]:text-foreground data-[selected]:shadow-sm data-[focus-visible]:ring-[3px] data-[focus-visible]:ring-ring"
              >
                {b}
                {b === "yearly" ? <Badge variant="success" size="sm">-{YEARLY_DISCOUNT * 100}%</Badge> : null}
              </ToggleButton>
            ))}
          </ToggleButtonGroup>
          <p className="h-5 text-xs text-muted-foreground" aria-live="polite">
            {billing === "yearly" ? "Billed annually. You save up to $478 a year on Scale." : "Billed monthly. Switch to yearly any time."}
          </p>
        </div>

        <div className="mt-10 grid items-stretch gap-6 lg:mt-14 lg:grid-cols-3 lg:gap-0">
          {PLANS.map((plan, i) => {
            const monthly = billing === "yearly" ? Math.round(plan.price * (1 - YEARLY_DISCOUNT)) : plan.price
            return (
              <div
                key={plan.name}
                className={cn(
                  "relative flex flex-col rounded-2xl p-7 sm:p-8",
                  plan.featured
                    ? "z-10 bg-card shadow-xl ring-2 ring-primary lg:-my-6 lg:py-12"
                    : cn("border bg-card/60", i === 0 ? "lg:rounded-r-none lg:border-r-0" : "lg:rounded-l-none lg:border-l-0"),
                )}
              >
                {plan.featured ? (
                  <div className="absolute -top-3.5 left-1/2 -translate-x-1/2">
                    <Badge variant="gradient" size="lg" className="shadow-md"><Sparkles /> Most popular</Badge>
                  </div>
                ) : null}
                <h3 className="text-lg font-semibold tracking-tight">{plan.name}</h3>
                <p className="mt-2 min-h-10 text-sm text-muted-foreground">{plan.blurb}</p>
                <div className="mt-6 flex items-end gap-1.5">
                  <span className="text-5xl font-semibold tracking-tighter tabular-nums">\${monthly}</span>
                  <span className="mb-1.5 text-sm text-muted-foreground">/ month</span>
                </div>
                <p className="mt-1 h-4 text-xs text-muted-foreground">
                  {plan.price === 0 ? "Free forever" : billing === "yearly" ? <><s className="opacity-70">\${plan.price}</s> billed \${monthly * 12} yearly</> : "billed monthly"}
                </p>
                <Button variant={plan.featured ? "default" : "outline"} size="lg" className="mt-7 w-full" onPress={() => setCta(plan.price === 0 ? { title: "Start for free", text: "Free forever for small teams. We'll send a link to set up your workspace.", submit: "Create account", done: "Check your inbox" } : plan.cta === "Talk to sales" ? { title: "Talk to sales", text: "Tell us where to reach you and our team will reply within one business day.", submit: "Contact sales", done: "Thanks, we'll be in touch" } : { title: \`\${plan.cta} of \${plan.name}\`, text: \`14 days free, then $\${monthly}/mo billed \${billing}.\`, submit: "Start free trial", done: "Your trial has started" })}>{plan.cta}</Button>
                <ul className="mt-8 space-y-3 border-t pt-8 text-sm">
                  {plan.features.map((f) => (
                    <li key={f} className="flex gap-3">
                      <Check className={cn("mt-0.5 size-4 shrink-0", plan.featured ? "text-primary" : "text-muted-foreground")} />
                      <span>{f}</span>
                    </li>
                  ))}
                </ul>
              </div>
            )
          })}
        </div>
        <p className="mt-14 text-center text-sm text-muted-foreground">Prices in USD. Nonprofits and education get 50% off. <a href="#" onClick={(e) => { e.preventDefault(); setCta({ title: "Apply for 50% off", text: "For nonprofits and education. Use your organisation email and we'll verify it.", submit: "Apply", done: "Application received" }) }} className="font-medium text-foreground underline underline-offset-4">Apply here</a>.</p>
      </div>
      <CtaDialog cta={cta} onClose={() => setCta(null)} />
    </section>
  )
}

type Cta = { title: string; text: string; submit: string; done: string }

/** Demo: a call to action opens a short email form that ends in a success state. Point onSubmit at your sign-up or sales endpoint. */
function CtaDialog({ cta, onClose }: { cta: Cta | null; onClose: () => void }) {
  const [sent, setSent] = React.useState(false)
  const last = React.useRef(cta)
  if (cta) last.current = cta
  const c = last.current
  return (
    <DialogContent size="sm" isOpen={!!cta} onOpenChange={(open) => { if (!open) { onClose(); setSent(false) } }}>
      {!c ? null : sent ? (
        <div className="flex flex-col items-center gap-2 py-4 text-center">
          <CircleCheck className="mb-1 size-10 text-success" />
          <DialogTitle>{c.done}</DialogTitle>
          <DialogDescription>We sent the next step to your inbox.</DialogDescription>
        </div>
      ) : (
        <Form className="grid gap-4" onSubmit={(e) => { e.preventDefault(); setSent(true) }}>
          <DialogHeader>
            <DialogTitle>{c.title}</DialogTitle>
            <DialogDescription>{c.text}</DialogDescription>
          </DialogHeader>
          <TextField name="email" type="email" label="Work email" placeholder="you@company.com" isRequired autoFocus />
          <Button type="submit" className="w-full">{c.submit}</Button>
        </Form>
      )}
    </DialogContent>
  )
}
`;export{e as default};