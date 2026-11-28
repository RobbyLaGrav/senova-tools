// SPDX-License-Identifier: AGPL-3.0-or-later
// Copyright (c) 2026 Senova Systems LLC and contributors
import { ArrowRight } from "lucide-react"
import { LinkButton } from "@/components/ui/button"
import type { Meta } from "@/lib/meta"

export const meta = {
  title: "Pricing: minimal list",
  description: "An editorial, type-led price list: each licence is a ruled row with a serif name, short terms and the price on the right.",
  category: "Marketing",
  tags: ["pricing", "minimal", "list", "editorial", "licenses", "serif"],
  agent: "Use for studios, type foundries and creative products that want a quiet, editorial price list. Edit LICENSES.",
  height: 760,
} satisfies Meta

const LICENSES = [
  { n: "01", name: "Desktop", terms: "Install on up to 5 computers. Print, packaging, logos and static images.", price: "$60" },
  { n: "02", name: "Web", terms: "Self-host on one domain, up to 250k monthly page views.", price: "$90" },
  { n: "03", name: "App", terms: "Embed in one iOS, Android or desktop application.", price: "$240" },
  { n: "04", name: "Studio", terms: "Desktop, web and app for teams of up to 20. Includes future weights.", price: "$680" },
  { n: "05", name: "Broadcast & Enterprise", terms: "Film, TV, unlimited users. Tailored to your organisation.", price: "Quote" },
]

export default function PricingMinimalList() {
  return (
    <section className="bg-background py-20 sm:py-28">
      <div className="mx-auto max-w-5xl px-4 sm:px-6">
        <div className="grid gap-6 md:grid-cols-[1fr_1fr] md:items-end">
          <div>
            <p className="text-sm text-muted-foreground">Atelier Type Co. · Grotto Sans</p>
            <h2 className="mt-3 font-display text-5xl leading-[0.95] tracking-tight sm:text-7xl">Licensing,<br /><em>plainly.</em></h2>
          </div>
          <p className="max-w-sm text-muted-foreground md:justify-self-end">One-time purchase, perpetual licence. All 14 styles, variable font and italics included in every tier.</p>
        </div>

        <ul className="mt-14 border-t border-foreground">
          {LICENSES.map((l) => (
            <li key={l.n} className="group border-b">
              <a href="#" className="grid grid-cols-[2rem_1fr_auto] items-baseline gap-x-4 gap-y-1 py-6 outline-none transition-colors focus-visible:bg-muted sm:grid-cols-[3rem_14rem_1fr_auto] sm:gap-x-8">
                <span className="font-mono text-xs text-muted-foreground">{l.n}</span>
                <span className="font-display text-2xl tracking-tight transition-transform duration-300 ease-out-expo group-hover:translate-x-1 sm:text-3xl">{l.name}</span>
                <span className="col-start-2 row-start-2 text-sm text-muted-foreground sm:col-start-3 sm:row-start-1">{l.terms}</span>
                <span className="col-start-3 row-start-1 flex items-center gap-3 text-xl font-medium tabular-nums sm:col-start-4">
                  {l.price}
                  <ArrowRight className="hidden size-4 -translate-x-2 opacity-0 transition-all duration-300 group-hover:translate-x-0 group-hover:opacity-100 sm:block" />
                </span>
              </a>
            </li>
          ))}
        </ul>

        <div className="mt-10 flex flex-col gap-4 sm:flex-row sm:items-center sm:justify-between">
          <p className="text-sm text-muted-foreground">Students and non-profits: 50% off any licence. Trial fonts are free for pitches.</p>
          <LinkButton href="#" variant="outline">Download trial fonts</LinkButton>
        </div>
      </div>
    </section>
  )
}
