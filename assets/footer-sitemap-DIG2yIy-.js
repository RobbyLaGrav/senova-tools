var e=`// SPDX-License-Identifier: MIT
// Copyright (c) 2026 Senova Systems LLC and contributors
"use client"
import * as React from "react"
import { Button as AriaButton, Disclosure, DisclosurePanel, Heading } from "react-aria-components"
import { ChevronDown, ChevronRight, Globe } from "@/components/ui/icons"
import type { Meta } from "@/lib/meta"
import { Toaster, toast } from "@/components/ui/toast"

export const meta = {
  title: "Footer: full sitemap",
  description: "A dense, many-column sitemap footer for large sites with breadcrumb, region selector and collapsible sections on phones.",
  category: "Marketing",
  tags: ["footer", "sitemap", "mega footer", "many columns", "enterprise", "links"],
  agent: "Use on large product/company sites with many sections. Edit SITEMAP. On small screens each column becomes an accessible Disclosure.",
  height: 450,
} satisfies Meta

const SITEMAP = [
  { title: "Products", links: ["Acme Cloud", "Acme Data", "Acme AI Studio", "Acme Edge", "Acme Identity", "Acme Observe", "All products"] },
  { title: "Solutions", links: ["Financial services", "Healthcare", "Retail", "Public sector", "Media", "Manufacturing"] },
  { title: "Developers", links: ["Documentation", "API reference", "SDKs", "CLI", "Code samples", "Status", "Release notes"] },
  { title: "Resources", links: ["Blog", "Case studies", "Webinars", "Reports", "Events", "Training"] },
  { title: "Partners", links: ["Find a partner", "Become a partner", "Marketplace", "Partner portal"] },
  { title: "Support", links: ["Help center", "Contact sales", "Community", "Professional services", "Trust center"] },
  { title: "Company", links: ["About", "Leadership", "Careers", "Newsroom", "Investors", "Sustainability"] },
]

export default function FooterSitemap() {
  return (
    <footer className="bg-muted/50 text-sm">
      <div className="mx-auto max-w-7xl px-4 py-10 sm:px-6">
        <nav aria-label="Breadcrumb" className="flex items-center gap-1.5 border-b pb-4 text-xs text-muted-foreground">
          <a href="#" onClick={go("/")} className="font-semibold text-foreground">Acme</a>
          <ChevronRight className="size-3" />
          <a href="#" onClick={go("/products")} className="hover:text-foreground">Products</a>
          <ChevronRight className="size-3" />
          <span aria-current="page">Acme AI Studio</span>
        </nav>

        {/* Desktop: all columns */}
        <div className="mt-8 hidden gap-6 md:grid md:grid-cols-4 lg:grid-cols-7">
          {SITEMAP.map((s) => (
            <nav key={s.title} aria-label={s.title}>
              <h3 className="text-xs font-semibold">{s.title}</h3>
              <ul className="mt-3 space-y-2">
                {s.links.map((l) => <li key={l}><a href="#" onClick={go(path(l))} className="text-xs text-muted-foreground transition-colors hover:text-foreground hover:underline">{l}</a></li>)}
              </ul>
            </nav>
          ))}
        </div>

        {/* Phone: collapsible sections */}
        <div className="mt-4 md:hidden">
          {SITEMAP.map((s) => (
            <Disclosure key={s.title} className="group border-b">
              <Heading>
                <AriaButton slot="trigger" className="flex w-full items-center justify-between py-3.5 text-left text-sm font-medium outline-none data-[focus-visible]:ring-2 data-[focus-visible]:ring-ring">
                  {s.title}
                  <ChevronDown className="size-4 text-muted-foreground transition-transform group-data-[expanded]:rotate-180" />
                </AriaButton>
              </Heading>
              <DisclosurePanel>
                <ul className="grid grid-cols-2 gap-2 pb-4">
                  {s.links.map((l) => <li key={l}><a href="#" onClick={go(path(l))} className="text-muted-foreground hover:text-foreground">{l}</a></li>)}
                </ul>
              </DisclosurePanel>
            </Disclosure>
          ))}
        </div>

        <div className="mt-10 flex flex-col gap-4 border-t pt-6 text-xs text-muted-foreground lg:flex-row lg:items-center lg:justify-between">
          <div className="flex flex-col gap-3 sm:flex-row sm:items-center sm:gap-6">
            <p>Copyright © 2026 Acme Corporation. All rights reserved.</p>
            <div className="flex flex-wrap gap-x-4 gap-y-1">
              {["Privacy", "Terms of use", "Cookies", "Accessibility", "Modern Slavery Statement", "Sitemap"].map((l, i) => (
                <a key={l} href="#" onClick={go(path(l))} className="hover:text-foreground">{l}{i < 5 ? <span aria-hidden className="ml-4 hidden text-border sm:inline">|</span> : null}</a>
              ))}
            </div>
          </div>
          <a href="#" onClick={go("the region and language picker")} className="flex w-fit items-center gap-1.5 hover:text-foreground"><Globe className="size-3.5" /> United States (English)</a>
        </div>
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