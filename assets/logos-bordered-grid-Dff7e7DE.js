var e=`// SPDX-License-Identifier: MIT
// Copyright (c) 2026 Senova Systems LLC and contributors
import * as React from "react"
import { ArrowUpRight } from "@/components/ui/icons"
import { cn } from "@/lib/utils"
import type { Meta } from "@/lib/meta"
import { Toaster, toast } from "@/components/ui/toast"

export const meta = {
  title: "Logo cloud: bordered grid with case studies",
  description: "Hairline-bordered grid of customer wordmarks; hovering a cell slides up a result and a 'Read case study' link.",
  category: "Marketing",
  tags: ["logos", "grid", "customers", "case studies", "bordered", "hover"],
  agent: "Customers section linking to case studies. Replace LOGOS (wordmark style, result, href). 2 columns on phones, 4 on lg.",
  height: 520,
} satisfies Meta

const LOGOS = [
  { name: "Meridian", className: "font-display text-3xl italic", result: "Closed books 6 days faster" },
  { name: "STACKYARD", className: "font-black tracking-[0.18em] text-lg", result: "−41% fulfilment cost" },
  { name: "kestrel", className: "font-mono text-2xl font-semibold", result: "2.3M users onboarded" },
  { name: "Parallax", className: "text-2xl font-light tracking-tight", result: "Shipped 3× more releases" },
  { name: "Brightline", className: "text-2xl font-extrabold tracking-[-0.06em]", result: "$4.1M ARR from upsells" },
  { name: "Cadence", className: "text-2xl font-semibold italic", result: "Meetings down 38%" },
  { name: "VAULTLINE", className: "text-lg font-medium tracking-[0.3em]", result: "SOC 2 in 9 weeks" },
  { name: "tessellate", className: "font-display text-3xl", result: "Design debt halved" },
]

export default function LogosBorderedGrid() {
  return (
    <section className="bg-background px-4 py-20 sm:px-6">
      <div className="mx-auto max-w-6xl">
        <div className="flex flex-col justify-between gap-4 sm:flex-row sm:items-end">
          <h2 className="max-w-md text-balance text-2xl font-semibold tracking-tight sm:text-4xl">The fastest teams already switched</h2>
          <a href="#" onClick={go("/customers")} className="inline-flex items-center gap-1 text-sm font-medium text-muted-foreground hover:text-foreground">All customer stories<ArrowUpRight className="size-4" /></a>
        </div>
        <div className="mt-10 grid grid-cols-2 border-l border-t lg:grid-cols-4">
          {LOGOS.map((l) => (
            <a key={l.name} href="#" onClick={go(\`/customers\${path(l.name)}\`)} className="group relative flex h-32 items-center justify-center overflow-hidden border-b border-r outline-none transition-colors hover:bg-muted/40 focus-visible:bg-muted/40 sm:h-40">
              <span className={cn("text-muted-foreground transition-all duration-300 ease-out-expo group-hover:-translate-y-4 group-hover:text-foreground group-focus-visible:-translate-y-4", l.className)}>{l.name}</span>
              <span className="absolute inset-x-0 bottom-3 flex translate-y-4 flex-col items-center gap-0.5 px-2 text-center opacity-0 transition-all duration-300 ease-out-expo group-hover:translate-y-0 group-hover:opacity-100 group-focus-visible:translate-y-0 group-focus-visible:opacity-100 sm:bottom-5">
                <span className="text-xs font-medium text-foreground">{l.result}</span>
                <span className="flex items-center gap-0.5 text-[11px] text-primary">Read case study<ArrowUpRight className="size-3" /></span>
              </span>
            </a>
          ))}
        </div>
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