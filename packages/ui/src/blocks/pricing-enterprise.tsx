// SPDX-License-Identifier: AGPL-3.0-or-later
// Copyright (c) 2026 Senova Systems LLC and contributors
import { ArrowRight, Building2, Check, Globe, Lock, Headset } from "lucide-react"
import { Button } from "@/components/ui/button"
import type { Meta } from "@/lib/meta"

export const meta = {
  title: "Pricing: tiers with enterprise band",
  description: "Two self-serve plans side by side with an inverted, full-width enterprise band underneath for custom contracts.",
  category: "Marketing",
  tags: ["pricing", "enterprise", "contact sales", "b2b", "plans"],
  agent: "Use for B2B pricing with self-serve tiers plus a sales-led tier. Edit TIERS, ENTERPRISE_POINTS and LOGOS; wire 'Contact sales'.",
  height: 920,
} satisfies Meta

const TIERS = [
  {
    name: "Pro",
    price: "$12",
    unit: "per editor / month",
    description: "For small teams publishing docs and help centers.",
    features: ["Unlimited readers", "Custom domain & SSL", "Versioned docs", "Search analytics"],
  },
  {
    name: "Business",
    price: "$32",
    unit: "per editor / month",
    description: "For companies with multiple products and review workflows.",
    features: ["Everything in Pro", "Multiple sites & locales", "Approval workflows", "AI answers from your docs", "Private docs with SSO"],
  },
]

const ENTERPRISE_POINTS = [
  { icon: Lock, label: "SOC 2 Type II, HIPAA & data residency" },
  { icon: Globe, label: "Unlimited sites, locales & custom roles" },
  { icon: Headset, label: "24/7 support with a 1-hour response SLA" },
]

const LOGOS = ["Northwind", "Kestrel", "Brightline", "Monoceros", "Parallax"]

export default function PricingEnterprise() {
  return (
    <section className="bg-background py-20 sm:py-28">
      <div className="mx-auto max-w-5xl px-4 sm:px-6">
        <div className="text-center">
          <h2 className="text-balance text-4xl font-semibold tracking-tight sm:text-5xl">Docs your customers actually read</h2>
          <p className="mx-auto mt-4 max-w-xl text-lg text-muted-foreground">Vantage plans for every stage, from your first API reference to a global knowledge base.</p>
        </div>

        <div className="mt-14 grid gap-px overflow-hidden rounded-t-3xl border border-b-0 bg-border md:grid-cols-2">
          {TIERS.map((t) => (
            <div key={t.name} className="flex flex-col bg-card p-8 sm:p-10">
              <div className="flex items-baseline justify-between gap-4">
                <h3 className="text-xl font-semibold tracking-tight">{t.name}</h3>
                <p className="text-right"><span className="text-3xl font-semibold tracking-tight">{t.price}</span></p>
              </div>
              <div className="mt-1 flex items-baseline justify-between gap-4 text-sm text-muted-foreground">
                <p>{t.description}</p>
                <p className="shrink-0 text-xs">{t.unit}</p>
              </div>
              <ul className="mt-8 flex-1 space-y-3 text-sm">
                {t.features.map((f) => <li key={f} className="flex items-center gap-3"><Check className="size-4 text-primary" />{f}</li>)}
              </ul>
              <Button variant={t.name === "Business" ? "default" : "outline"} size="lg" className="mt-10 w-full sm:w-fit">Start free trial</Button>
            </div>
          ))}
        </div>

        <div className="relative isolate overflow-hidden rounded-b-3xl bg-foreground p-8 text-background sm:p-10">
          <div aria-hidden className="absolute inset-0 -z-10 opacity-[0.07] [background-image:linear-gradient(currentColor_1px,transparent_1px),linear-gradient(90deg,currentColor_1px,transparent_1px)] [background-size:32px_32px]" />
          <div aria-hidden className="absolute -right-20 top-0 -z-10 h-full w-1/2 bg-gradient-to-l from-brand-to/40 to-transparent blur-2xl" />
          <div className="grid gap-8 lg:grid-cols-[1fr_auto] lg:items-center">
            <div>
              <div className="flex items-center gap-2 text-sm opacity-70"><Building2 className="size-4" /> Enterprise</div>
              <h3 className="mt-3 text-2xl font-semibold tracking-tight sm:text-3xl">Custom contracts for regulated teams</h3>
              <ul className="mt-6 grid gap-3 text-sm sm:grid-cols-3">
                {ENTERPRISE_POINTS.map(({ icon: Icon, label }) => (
                  <li key={label} className="flex gap-3 opacity-90"><Icon className="mt-0.5 size-4 shrink-0" />{label}</li>
                ))}
              </ul>
            </div>
            <Button size="lg" className="w-full bg-background text-foreground data-[hovered]:bg-background/90 sm:w-fit">Contact sales <ArrowRight /></Button>
          </div>
          <div className="mt-10 flex flex-wrap items-center gap-x-8 gap-y-3 border-t border-background/15 pt-6 text-sm font-semibold tracking-tight opacity-60">
            <span className="text-xs font-normal">Trusted by</span>
            {LOGOS.map((l) => <span key={l}>{l}</span>)}
          </div>
        </div>
      </div>
    </section>
  )
}
