var e=`// SPDX-License-Identifier: MIT
// Copyright (c) 2026 Senova Systems LLC and contributors
import * as React from "react"
import { ArrowUpRight } from "@/components/ui/icons"
import { cn } from "@/lib/utils"
import type { Meta } from "@/lib/meta"
import { Toaster, toast } from "@/components/ui/toast"

export const meta = {
  title: "Logo cloud: customers with results",
  description: "Split logo section: headline and aggregate numbers on the left, a list of customer wordmarks each paired with its headline result on the right.",
  category: "Marketing",
  tags: ["logos", "stats", "results", "customers", "case studies", "proof"],
  agent: "Proof section for B2B pages. Replace TOTALS and CUSTOMERS (wordmark style, metric, label). Rows link to case studies.",
  height: 620,
} satisfies Meta

const TOTALS = [{ v: "3,400+", l: "health systems and clinics" }, { v: "41M", l: "patient visits a year" }, { v: "4.8/5", l: "average G2 rating" }]
const CUSTOMERS = [
  { logo: "Meridian Health", style: "font-semibold tracking-tight", metric: "−32%", label: "no-show rate in 6 months", glyph: "M" },
  { logo: "Cedar & Pine", style: "font-display text-2xl italic", metric: "11 hrs", label: "saved per clinician each week", glyph: "C" },
  { logo: "BAYVIEW", style: "font-black tracking-[0.2em] text-base", metric: "$2.8M", label: "recovered in denied claims", glyph: "B" },
  { logo: "Kindred Pediatrics", style: "font-medium", metric: "94", label: "patient NPS, up from 61", glyph: "K" },
]

export default function LogosWithStats() {
  return (
    <section className="bg-background px-4 py-20 sm:px-6 sm:py-24">
      <div className="mx-auto grid max-w-6xl gap-14 lg:grid-cols-[1fr_1.3fr] lg:gap-20">
        <div>
          <h2 className="text-balance text-3xl font-semibold tracking-tight sm:text-4xl">Care teams don’t switch EHR add-ons lightly. These ones did.</h2>
          <dl className="mt-10 grid grid-cols-3 gap-4 border-t pt-8 lg:grid-cols-1 lg:gap-8">
            {TOTALS.map((t) => (
              <div key={t.l}>
                <dt className="sr-only">{t.l}</dt>
                <dd className="text-3xl font-semibold tracking-tight sm:text-4xl">{t.v}</dd>
                <dd className="mt-1 text-xs text-muted-foreground sm:text-sm">{t.l}</dd>
              </div>
            ))}
          </dl>
        </div>
        <ul className="divide-y self-start border-y">
          {CUSTOMERS.map((c, i) => (
            <li key={c.logo}>
              <a href="#" onClick={go(\`/customers\${path(c.logo)}\`)} className="group grid grid-cols-[1fr_auto] items-center gap-4 py-6 sm:grid-cols-[1.1fr_1fr_auto] sm:gap-8">
                <span className={cn("flex items-center gap-3 text-xl text-foreground/80 transition-colors group-hover:text-foreground", c.style)}>
                  <span className="grid size-9 shrink-0 place-items-center rounded-lg font-sans text-sm font-bold not-italic tracking-normal text-background" style={{ background: \`var(--color-chart-\${i + 1})\` }}>{c.glyph}</span>
                  {c.logo}
                </span>
                <span className="col-start-1 row-start-2 sm:col-start-auto sm:row-start-auto">
                  <span className="text-2xl font-semibold tracking-tight">{c.metric}</span>
                  <span className="ml-2 text-sm text-muted-foreground">{c.label}</span>
                </span>
                <ArrowUpRight className="row-span-2 size-5 text-muted-foreground transition-transform group-hover:-translate-y-0.5 group-hover:translate-x-0.5 group-hover:text-foreground sm:row-span-1" />
              </a>
            </li>
          ))}
        </ul>
      </div>
      <Toaster />
    </section>
  )
}

/** Demo: links say where they would go. Swap href="#" for your real routes. */
function go(to: string) {
  return (e: React.MouseEvent) => {
    e.preventDefault()
    toast(\`Would open \${to}\`)
  }
}
const path = (label: string) => "/" + label.toLowerCase().replace(/&/g, "and").replace(/[^a-z0-9]+/g, "-").replace(/^-|-$/g, "")
`;export{e as default};