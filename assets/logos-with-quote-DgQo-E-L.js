var e=`// SPDX-License-Identifier: MIT
// Copyright (c) 2026 Senova Systems LLC and contributors
"use client"
import * as React from "react"
import { ToggleButton, ToggleButtonGroup, type Key } from "react-aria-components"
import { Avatar } from "@/components/ui/avatar"
import { cn } from "@/lib/utils"
import type { Meta } from "@/lib/meta"
import { Toaster, toast } from "@/components/ui/toast"

export const meta = {
  title: "Logo cloud: logos that switch a quote",
  description: "Large serif testimonial above a row of customer logos; selecting a logo swaps in that customer's quote and attribution.",
  category: "Marketing",
  tags: ["logos", "testimonial", "quote", "customers", "interactive", "social proof"],
  agent: "Combined testimonial + logo cloud. Logos are a React Aria ToggleButtonGroup (single selection, keyboard accessible). Replace CUSTOMERS.",
  height: 560,
} satisfies Meta

const CUSTOMERS = [
  { id: "northwind", logo: "Northwind", style: "font-bold tracking-tight", quote: "We moved 140 engineers onto Lattice in a week. Build times dropped from 19 minutes to 3, and nobody has asked to go back.", name: "Ingrid Solberg", role: "VP Engineering, Northwind" },
  { id: "halcyon", logo: "Halcyon", style: "font-display text-2xl italic", quote: "Lattice is the rare tool that made our senior engineers faster and our new hires productive on day two.", name: "Marcus Webb", role: "CTO, Halcyon" },
  { id: "quarry", logo: "QUARRY", style: "font-black tracking-[0.18em] text-base", quote: "Our monorepo was a liability. Now it’s the reason we can ship a cross-platform feature in a single PR.", name: "Aiko Tanaka", role: "Staff Engineer, Quarry" },
  { id: "lumen", logo: "lumen", style: "font-light lowercase tracking-[0.2em]", quote: "Remote caching alone paid for the contract in the first month. Everything else has been a bonus.", name: "Daniel Okoro", role: "Head of Platform, Lumen" },
]

export default function LogosWithQuote() {
  const [sel, setSel] = React.useState<Set<Key>>(new Set(["northwind"]))
  const c = CUSTOMERS.find((x) => sel.has(x.id)) ?? CUSTOMERS[0]
  return (
    <section className="bg-background px-4 py-20 sm:px-6 sm:py-24">
      <div className="mx-auto max-w-4xl text-center">
        <svg viewBox="0 0 40 30" className="mx-auto h-8 text-primary" aria-hidden><path d="M0 30V17C0 7 5 1 15 0v6c-5 1-7 4-7 9h7v15zm22 0V17c0-10 5-16 15-17v6c-5 1-7 4-7 9h7v15z" fill="currentColor" /></svg>
        <div key={c.id} className="animate-rise" aria-live="polite">
          <blockquote className="mt-8 text-balance font-display text-3xl leading-tight tracking-tight sm:text-5xl">{c.quote}</blockquote>
          <div className="mt-8 flex items-center justify-center gap-3">
            <Avatar name={c.name} size="md" />
            <div className="text-left"><p className="font-medium">{c.name}</p><p className="text-sm text-muted-foreground">{c.role}</p></div>
          </div>
        </div>
        <ToggleButtonGroup
          aria-label="Choose a customer"
          selectionMode="single"
          disallowEmptySelection
          selectedKeys={sel}
          onSelectionChange={setSel}
          className="mt-14 grid grid-cols-2 gap-2 border-t pt-8 sm:grid-cols-4"
        >
          {CUSTOMERS.map((x) => (
            <ToggleButton key={x.id} id={x.id} onPress={() => { if (sel.has(x.id)) toast(\`Would open the \${x.logo} case study\`) }} className={cn("relative flex h-14 items-center justify-center rounded-xl text-xl text-muted-foreground/60 outline-none transition-colors", "data-[hovered]:text-muted-foreground data-[selected]:text-foreground data-[focus-visible]:ring-[3px] data-[focus-visible]:ring-ring", x.style)}>
              {({ isSelected }) => (
                <>
                  {x.logo}
                  <span aria-hidden className={cn("absolute -top-[33px] left-1/2 h-0.5 -translate-x-1/2 rounded-full bg-primary transition-all duration-300", isSelected ? "w-16" : "w-0")} />
                </>
              )}
            </ToggleButton>
          ))}
        </ToggleButtonGroup>
      </div>
      <Toaster />
    </section>
  )
}
`;export{e as default};