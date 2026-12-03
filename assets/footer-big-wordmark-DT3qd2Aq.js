var e=`// SPDX-License-Identifier: MIT
// Copyright (c) 2026 Senova Systems LLC and contributors
import * as React from "react"
import { ArrowUpRight } from "@/components/ui/icons"
import type { Meta } from "@/lib/meta"
import { Toaster, toast } from "@/components/ui/toast"

export const meta = {
  title: "Footer: giant wordmark",
  description: "An editorial footer with contact details and link lists above a giant, edge-to-edge brand wordmark that fades into the page.",
  category: "Marketing",
  tags: ["footer", "wordmark", "big type", "editorial", "agency", "brand"],
  agent: "Use for agencies, studios and brand-forward sites. Edit WORDMARK (short words work best) and the link groups. Wordmark scales with viewport width.",
  height: 620,
} satisfies Meta

const WORDMARK = "halcyon"

const GROUPS = [
  { title: "Studio", links: ["Work", "Services", "About", "Journal"] },
  { title: "Follow", links: ["Instagram", "Dribbble", "LinkedIn", "Are.na"], external: true },
]

export default function FooterBigWordmark() {
  return (
    <footer className="overflow-hidden bg-background">
      <div className="mx-auto max-w-7xl px-4 pt-20 sm:px-6">
        <div className="grid gap-12 md:grid-cols-[1.5fr_1fr_1fr]">
          <div>
            <p className="text-sm text-muted-foreground">Have a project in mind?</p>
            <a href="#" onClick={(e) => { e.preventDefault(); navigator.clipboard?.writeText("hello@halcyon.studio").catch(() => {}); toast.success("Email address copied", { description: "hello@halcyon.studio" }) }} className="group mt-3 inline-flex items-center gap-3 text-3xl font-medium tracking-tight sm:text-4xl">
              hello@halcyon.studio
              <ArrowUpRight className="size-7 transition-transform duration-300 ease-out-expo group-hover:-translate-y-1 group-hover:translate-x-1" />
            </a>
            <p className="mt-6 max-w-sm text-sm text-muted-foreground">Independent brand & product design studio. Lisbon and New York. Currently booking from February.</p>
          </div>
          {GROUPS.map((g) => (
            <nav key={g.title} aria-label={g.title}>
              <h3 className="text-sm text-muted-foreground">{g.title}</h3>
              <ul className="mt-4 space-y-2 text-lg tracking-tight">
                {g.links.map((l) => (
                  <li key={l}>
                    <a href="#" onClick={go(g.external ? \`Halcyon on \${l}\` : path(l))} className="group inline-flex items-center gap-1.5 transition-colors hover:text-primary">
                      {l}{g.external ? <ArrowUpRight className="size-4 opacity-40 transition-opacity group-hover:opacity-100" /> : null}
                    </a>
                  </li>
                ))}
              </ul>
            </nav>
          ))}
        </div>
        <div className="mt-16 flex flex-col gap-2 border-t pt-6 text-xs text-muted-foreground sm:flex-row sm:justify-between">
          <p>© 2026 Halcyon Studio Lda.</p>
          <p>Lisbon 14:32 · New York 09:32</p>
        </div>
      </div>
      <div aria-hidden className="relative mt-6 select-none">
        <p className="-mb-[0.08em] text-center font-semibold leading-[0.8] tracking-[-0.06em] text-[25vw] min-[1600px]:text-[400px] bg-gradient-to-b from-foreground from-10% via-foreground/50 to-foreground/0 to-85% bg-clip-text text-transparent">
          {WORDMARK}
        </p>
      </div>
      <Toaster />
    </footer>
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