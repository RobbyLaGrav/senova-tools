// SPDX-License-Identifier: AGPL-3.0-or-later
// Copyright (c) 2026 Senova Systems LLC and contributors
import { ArrowRight, Check } from "lucide-react"
import { Button } from "@/components/ui/button"
import type { Meta } from "@/lib/meta"

export const meta = {
  title: "Pricing: two plans",
  description: "A personal and a pro plan side by side: a quiet free card next to a bold inverted card with a gradient glow.",
  category: "Marketing",
  tags: ["pricing", "two plans", "free", "pro", "consumer"],
  agent: "Use when you sell exactly two plans (free + paid). Edit FREE and PRO; the pro card is inverted (bg-foreground) so it reads in both themes.",
  height: 760,
} satisfies Meta

const FREE = {
  name: "Personal",
  price: "$0",
  note: "Free forever, no card required",
  features: ["Unlimited notes on 2 devices", "Daily backlinks & graph view", "Web clipper", "Markdown export"],
}

const PRO = {
  name: "Fieldnote Pro",
  price: "$8",
  note: "per month, billed yearly ($10 monthly)",
  features: ["Unlimited devices with instant sync", "Offline-first, end-to-end encrypted", "AI search across every note", "Version history for 1 year", "Publish notes to the web", "Custom domains & themes"],
}

export default function PricingTwoPlans() {
  return (
    <section className="bg-background py-20 sm:py-28">
      <div className="mx-auto max-w-5xl px-4 sm:px-6">
        <div className="flex flex-col gap-4 md:flex-row md:items-end md:justify-between">
          <div className="max-w-xl">
            <h2 className="text-balance text-4xl font-semibold tracking-tight sm:text-5xl">
              Simple plans for a <span className="font-display font-normal italic">clearer</span> mind
            </h2>
          </div>
          <p className="max-w-sm text-muted-foreground">Start with Personal. Upgrade when your notes need to follow you everywhere.</p>
        </div>

        <div className="mt-12 grid gap-5 md:grid-cols-[1fr_1.25fr]">
          <div className="flex flex-col rounded-3xl border bg-card p-8">
            <h3 className="font-medium">{FREE.name}</h3>
            <p className="mt-6 text-5xl font-semibold tracking-tighter">{FREE.price}</p>
            <p className="mt-2 text-sm text-muted-foreground">{FREE.note}</p>
            <ul className="mt-8 flex-1 space-y-3 text-sm">
              {FREE.features.map((f) => (
                <li key={f} className="flex items-center gap-3"><Check className="size-4 text-muted-foreground" />{f}</li>
              ))}
            </ul>
            <Button variant="outline" size="lg" className="mt-10 w-full">Download for free</Button>
          </div>

          <div className="relative isolate flex flex-col overflow-hidden rounded-3xl bg-foreground p-8 text-background shadow-xl">
            <div aria-hidden className="absolute -right-24 -top-24 -z-10 size-72 rounded-full bg-gradient-to-br from-brand-from to-brand-to opacity-60 blur-3xl" />
            <div aria-hidden className="absolute -bottom-32 left-10 -z-10 size-64 rounded-full bg-brand-to opacity-25 blur-3xl" />
            <div className="flex items-center justify-between">
              <h3 className="font-medium">{PRO.name}</h3>
              <span className="rounded-full border border-background/20 px-2.5 py-1 text-xs">Save 20%</span>
            </div>
            <p className="mt-6 flex items-baseline gap-2"><span className="text-5xl font-semibold tracking-tighter">{PRO.price}</span><span className="text-sm opacity-70">/ mo</span></p>
            <p className="mt-2 text-sm opacity-70">{PRO.note}</p>
            <ul className="mt-8 grid flex-1 gap-3 text-sm sm:grid-cols-2">
              {PRO.features.map((f) => (
                <li key={f} className="flex gap-3">
                  <span className="mt-0.5 grid size-4 shrink-0 place-items-center rounded-full bg-gradient-to-br from-brand-from to-brand-to"><Check className="size-2.5 text-white" strokeWidth={3} /></span>
                  {f}
                </li>
              ))}
            </ul>
            <Button size="lg" className="mt-10 w-full bg-background text-foreground shadow-none data-[hovered]:bg-background/90">Get Pro <ArrowRight /></Button>
          </div>
        </div>
        <p className="mt-6 text-center text-sm text-muted-foreground">30-day refund, no questions. Students get Pro free with a .edu address.</p>
      </div>
    </section>
  )
}
