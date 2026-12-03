var e=`// SPDX-License-Identifier: MIT
// Copyright (c) 2026 Senova Systems LLC and contributors
"use client"
import * as React from "react"
import { ToggleButton, ToggleButtonGroup, type Key } from "react-aria-components"
import { Check, Minus, CircleCheck } from "@/components/ui/icons"
import { Badge } from "@/components/ui/badge"
import { Button } from "@/components/ui/button"
import { cn } from "@/lib/utils"
import type { Meta } from "@/lib/meta"
import { DialogContent, DialogDescription, DialogHeader, DialogTitle } from "@/components/ui/dialog"
import { Form } from "@/components/ui/form"
import { TextField } from "@/components/ui/text-field"

export const meta = {
  title: "Pricing: feature comparison table",
  description: "A full feature matrix with grouped rows, checks, dashes and values, under a sticky plan header; collapses to a plan picker on phones.",
  category: "Marketing",
  tags: ["pricing", "comparison", "feature matrix", "table", "compare plans"],
  agent: "Place below pricing cards on /pricing. Edit PLANS and GROUPS; a cell is true (check), false (dash) or a string. The header sticks while scrolling.",
  height: 1400,
} satisfies Meta

type PlanId = "hobby" | "team" | "business" | "enterprise"
type Cell = boolean | string

const PLANS: { id: PlanId; name: string; price: string; cta: string; featured?: boolean }[] = [
  { id: "hobby", name: "Hobby", price: "$0", cta: "Start free" },
  { id: "team", name: "Team", price: "$20", cta: "Start trial", featured: true },
  { id: "business", name: "Business", price: "$60", cta: "Start trial" },
  { id: "enterprise", name: "Enterprise", price: "Custom", cta: "Contact us" },
]

const GROUPS: { name: string; rows: { feature: string; values: Record<PlanId, Cell> }[] }[] = [
  {
    name: "Pipelines",
    rows: [
      { feature: "Build minutes / month", values: { hobby: "2,000", team: "25,000", business: "100,000", enterprise: "Unlimited" } },
      { feature: "Concurrent jobs", values: { hobby: "1", team: "10", business: "40", enterprise: "Custom" } },
      { feature: "ARM & GPU runners", values: { hobby: false, team: true, business: true, enterprise: true } },
      { feature: "Remote build cache", values: { hobby: "1 GB", team: "50 GB", business: "500 GB", enterprise: "Unlimited" } },
      { feature: "Preview environments", values: { hobby: false, team: true, business: true, enterprise: true } },
    ],
  },
  {
    name: "Collaboration",
    rows: [
      { feature: "Seats", values: { hobby: "1", team: "Up to 25", business: "Unlimited", enterprise: "Unlimited" } },
      { feature: "Deploy approvals", values: { hobby: false, team: true, business: true, enterprise: true } },
      { feature: "Insights & flaky test detection", values: { hobby: false, team: false, business: true, enterprise: true } },
    ],
  },
  {
    name: "Security & support",
    rows: [
      { feature: "SAML SSO", values: { hobby: false, team: false, business: true, enterprise: true } },
      { feature: "Audit log retention", values: { hobby: false, team: "30 days", business: "1 year", enterprise: "Custom" } },
      { feature: "Self-hosted runners in your VPC", values: { hobby: false, team: false, business: false, enterprise: true } },
      { feature: "Uptime SLA", values: { hobby: false, team: false, business: "99.9%", enterprise: "99.99%" } },
      { feature: "Support", values: { hobby: "Community", team: "Email", business: "Priority", enterprise: "Dedicated TAM" } },
    ],
  },
]

function Value({ v }: { v: Cell }) {
  if (v === true) return <Check aria-label="Included" className="mx-auto size-4 text-primary" strokeWidth={2.5} />
  if (v === false) return <Minus aria-label="Not included" className="mx-auto size-4 text-muted-foreground/50" />
  return <span className="text-sm">{v}</span>
}

export default function PricingComparisonTable() {
  const [cta, setCta] = React.useState<Cta | null>(null)
  const [mobilePlan, setMobilePlan] = React.useState<PlanId>("team")
  const onPick = (keys: Set<Key>) => {
    const k = [...keys][0]
    if (k) setMobilePlan(k as PlanId)
  }

  return (
    <section className="bg-background py-20 sm:py-24">
      <div className="mx-auto max-w-6xl px-4 sm:px-6">
        <div className="max-w-2xl">
          <h2 className="text-balance text-3xl font-semibold tracking-tight sm:text-4xl">Compare every feature</h2>
          <p className="mt-3 text-muted-foreground">Halcyon CI plans scale with your build volume. Everything you need to ship confidently, nothing you'll never touch.</p>
        </div>

        {/* Phone: pick one plan to compare */}
        <ToggleButtonGroup
          aria-label="Plan to compare"
          selectionMode="single"
          disallowEmptySelection
          selectedKeys={[mobilePlan]}
          onSelectionChange={onPick}
          className="mt-8 grid grid-cols-4 gap-1 rounded-xl border bg-muted/60 p-1 md:hidden"
        >
          {PLANS.map((p) => (
            <ToggleButton key={p.id} id={p.id} className="h-9 rounded-lg text-xs font-medium text-muted-foreground outline-none data-[selected]:bg-background data-[selected]:text-foreground data-[selected]:shadow-sm data-[focus-visible]:ring-2 data-[focus-visible]:ring-ring">
              {p.name}
            </ToggleButton>
          ))}
        </ToggleButtonGroup>

        <table className="mt-6 w-full border-separate md:table-fixed border-spacing-0 md:mt-12">
          <caption className="sr-only">Plan feature comparison</caption>
          <thead>
            <tr>
              <th scope="col" className="sticky top-0 z-10 w-1/2 bg-background/90 pb-5 text-left align-bottom backdrop-blur md:w-[28%]">
                <span className="sr-only">Feature</span>
              </th>
              {PLANS.map((p) => (
                <th
                  key={p.id}
                  scope="col"
                  className={cn("sticky top-0 z-10 bg-background/90 px-2 pb-5 pt-4 text-left align-bottom font-normal backdrop-blur md:px-4", p.id !== mobilePlan && "hidden md:table-cell")}
                >
                  <div className={cn("rounded-xl p-3 md:p-4", p.featured && "bg-primary/[0.06] ring-1 ring-primary/30")}>
                    <div className="flex flex-wrap items-center gap-2">
                      <span className="font-semibold">{p.name}</span>
                      {p.featured ? <Badge variant="soft" size="sm">Popular</Badge> : null}
                    </div>
                    <p className="mt-1 text-2xl font-semibold tracking-tight">
                      {p.price}
                      {p.price.startsWith("$") ? <span className="text-sm font-normal text-muted-foreground"> /seat/mo</span> : null}
                    </p>
                    <Button size="sm" variant={p.featured ? "default" : "outline"} className="mt-3 w-full" onPress={() => setCta(p.id === "enterprise" ? { title: "Contact us", text: "Tell us where to reach you and our team will reply within one business day.", submit: "Contact sales", done: "Thanks, we'll be in touch" } : { title: \`\${p.cta}: \${p.name}\`, text: p.price === "$0" ? "Free forever for personal projects." : \`14 days free, then \${p.price} per seat each month.\`, submit: p.cta, done: "Check your inbox" })}>{p.cta}</Button>
                  </div>
                </th>
              ))}
            </tr>
          </thead>
          {GROUPS.map((g) => (
            <tbody key={g.name}>
              <tr>
                <th colSpan={5} scope="colgroup" className="border-b pb-3 pt-10 text-left text-sm font-semibold text-foreground">{g.name}</th>
              </tr>
              {g.rows.map((r) => (
                <tr key={r.feature} className="group">
                  <th scope="row" className="border-b py-3.5 pr-4 text-left text-sm font-normal text-muted-foreground group-hover:text-foreground">{r.feature}</th>
                  {PLANS.map((p) => (
                    <td key={p.id} className={cn("border-b px-2 py-3.5 text-center md:px-4", p.featured && "bg-primary/[0.03]", p.id !== mobilePlan && "hidden md:table-cell")}>
                      <Value v={r.values[p.id]} />
                    </td>
                  ))}
                </tr>
              ))}
            </tbody>
          ))}
        </table>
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