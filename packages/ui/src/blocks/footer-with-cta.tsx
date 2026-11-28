// SPDX-License-Identifier: MIT
// Copyright (c) 2026 Senova Systems LLC and contributors
import { ArrowRight } from "@/components/ui/icons"
import { GitHubIcon, LinkedInIcon, XIcon } from "@/components/ui/brand-icons"
import { LinkButton } from "@/components/ui/button"
import type { Meta } from "@/lib/meta"

export const meta = {
  title: "Footer: with CTA card",
  description: "A footer topped by a floating call-to-action card that overlaps the section above, followed by brand, link columns and socials.",
  category: "Marketing",
  tags: ["footer", "cta", "call to action", "overlap", "links"],
  agent: "Use as the last section of a landing page to combine the final CTA and footer. Edit the CTA copy and COLUMNS. The card overlaps via negative margin.",
  height: 520,
} satisfies Meta

const COLUMNS = [
  { title: "Product", links: ["Boards", "Docs", "Automations", "Templates"] },
  { title: "Company", links: ["About", "Customers", "Careers", "Blog"] },
  { title: "Legal", links: ["Privacy", "Terms", "DPA", "Security"] },
]

export default function FooterWithCta() {
  return (
    <div className="bg-background pt-24">
      <footer className="bg-muted/60">
        <div className="mx-auto max-w-6xl px-4 sm:px-6">
          <div className="relative isolate -translate-y-16 overflow-hidden rounded-3xl bg-foreground px-6 py-10 text-background shadow-xl sm:px-12 sm:py-12">
            <div aria-hidden className="absolute -right-10 -top-24 -z-10 size-72 rounded-full bg-gradient-to-br from-brand-from to-brand-to opacity-70 blur-3xl" />
            <div className="flex flex-col gap-8 md:flex-row md:items-center md:justify-between">
              <div>
                <h2 className="text-balance text-3xl font-semibold tracking-tight sm:text-4xl">Ready when your team is.</h2>
                <p className="mt-2 max-w-md opacity-70">Free for 14 days, then $8 per member. Bring your Asana or Notion boards with you.</p>
              </div>
              <div className="flex shrink-0 flex-col gap-3 sm:flex-row">
                <LinkButton href="#" size="lg" className="bg-background text-foreground data-[hovered]:bg-background/90">Start free trial <ArrowRight /></LinkButton>
                <LinkButton href="#" size="lg" variant="ghost" className="border border-background/25 text-background data-[hovered]:bg-background/10">Talk to sales</LinkButton>
              </div>
            </div>
          </div>

          <div className="-mt-4 grid gap-10 pb-10 md:grid-cols-[1.5fr_1fr_1fr_1fr]">
            <div>
              <a href="#" className="flex items-center gap-2 font-semibold tracking-tight">
                <svg viewBox="0 0 24 24" className="size-6 text-primary" aria-hidden><rect x="3" y="3" width="7" height="18" rx="2" fill="currentColor" /><rect x="14" y="3" width="7" height="11" rx="2" fill="currentColor" opacity=".55" /></svg>
                Trellis
              </a>
              <p className="mt-3 max-w-xs text-sm text-muted-foreground">Project boards that keep everyone in the loop, without the meetings.</p>
              <div className="mt-5 flex gap-4 text-muted-foreground">
                <a href="#" aria-label="X" className="hover:text-foreground"><XIcon className="size-4" /></a>
                <a href="#" aria-label="GitHub" className="hover:text-foreground"><GitHubIcon className="size-4" /></a>
                <a href="#" aria-label="LinkedIn" className="hover:text-foreground"><LinkedInIcon className="size-4" /></a>
              </div>
            </div>
            {COLUMNS.map((c) => (
              <nav key={c.title} aria-label={c.title}>
                <h3 className="text-sm font-medium">{c.title}</h3>
                <ul className="mt-3 space-y-2 text-sm text-muted-foreground">
                  {c.links.map((l) => <li key={l}><a href="#" className="hover:text-foreground">{l}</a></li>)}
                </ul>
              </nav>
            ))}
          </div>
          <p className="border-t py-6 text-xs text-muted-foreground">© 2026 Trellis Software Ltd. Registered in England & Wales.</p>
        </div>
      </footer>
    </div>
  )
}
