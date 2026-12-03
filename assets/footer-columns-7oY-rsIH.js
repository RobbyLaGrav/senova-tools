var e=`// SPDX-License-Identifier: MIT
// Copyright (c) 2026 Senova Systems LLC and contributors
import * as React from "react"
import { GitHubIcon, LinkedInIcon, XIcon } from "@/components/ui/brand-icons"
import { Badge } from "@/components/ui/badge"
import type { Meta } from "@/lib/meta"
import { Toaster, toast } from "@/components/ui/toast"

export const meta = {
  title: "Footer: link columns",
  description: "The classic SaaS footer: brand, tagline and socials on the left, four link columns, and a bottom bar with a live status pill and legal links.",
  category: "Marketing",
  tags: ["footer", "columns", "links", "sitemap", "status"],
  agent: "Default footer for marketing sites. Edit COLUMNS, SOCIALS and the status pill (link it to your status page).",
  height: 430,
} satisfies Meta

const COLUMNS = [
  { title: "Product", links: ["Inbox", "Automations", "Analytics", "Integrations", "Changelog"] },
  { title: "Solutions", links: ["Support teams", "Sales teams", "Startups", "Enterprise"] },
  { title: "Resources", links: ["Docs", "API reference", "Guides", "Community", "Webinars"] },
  { title: "Company", links: ["About", "Careers", "Press", "Contact"], badge: { link: "Careers", text: "We're hiring" } },
]

const SOCIALS = [
  { label: "X", icon: XIcon },
  { label: "GitHub", icon: GitHubIcon },
  { label: "LinkedIn", icon: LinkedInIcon },
]

export default function FooterColumns() {
  return (
    <footer className="border-t bg-background">
      <div className="mx-auto max-w-6xl px-4 pb-8 pt-16 sm:px-6">
        <div className="grid gap-12 lg:grid-cols-[1.4fr_repeat(4,1fr)]">
          <div className="max-w-xs">
            <a href="#" onClick={go("/")} className="flex items-center gap-2 font-semibold tracking-tight">
              <span className="grid size-7 place-items-center rounded-lg bg-gradient-to-br from-brand-from to-brand-to text-xs font-bold text-white">N</span>
              Northwind
            </a>
            <p className="mt-4 text-sm leading-relaxed text-muted-foreground">The shared inbox for teams who'd rather talk to customers than manage tickets.</p>
            <div className="mt-6 flex gap-2">
              {SOCIALS.map(({ label, icon: Icon }) => (
                <a key={label} href="#" onClick={go(\`Northwind on \${label}\`)} aria-label={label} className="grid size-9 place-items-center rounded-lg border text-muted-foreground outline-none transition-colors hover:bg-accent hover:text-foreground focus-visible:ring-2 focus-visible:ring-ring">
                  <Icon className="size-4" />
                </a>
              ))}
            </div>
          </div>
          <div className="grid grid-cols-2 gap-8 sm:grid-cols-4 lg:col-span-4">
            {COLUMNS.map((col) => (
              <nav key={col.title} aria-label={col.title}>
                <h3 className="text-sm font-medium">{col.title}</h3>
                <ul className="mt-4 space-y-3">
                  {col.links.map((l) => (
                    <li key={l}>
                      <a href="#" onClick={go(path(l))} className="inline-flex items-center gap-2 text-sm text-muted-foreground transition-colors hover:text-foreground">
                        {l}
                        {col.badge?.link === l ? <Badge variant="soft" size="sm">{col.badge.text}</Badge> : null}
                      </a>
                    </li>
                  ))}
                </ul>
              </nav>
            ))}
          </div>
        </div>

        <div className="mt-16 flex flex-col gap-4 border-t pt-8 text-sm text-muted-foreground md:flex-row md:items-center md:justify-between">
          <div className="flex flex-wrap items-center gap-x-6 gap-y-3">
            <p>© 2026 Northwind Labs, Inc.</p>
            <a href="#" onClick={go("status.northwind.app")} className="inline-flex items-center gap-2 rounded-full border px-2.5 py-1 text-xs transition-colors hover:text-foreground">
              <span className="relative flex size-2"><span className="absolute inset-0 animate-ping-slow rounded-full bg-success" /><span className="relative size-2 rounded-full bg-success" /></span>
              All systems operational
            </a>
          </div>
          <div className="flex flex-wrap gap-x-6 gap-y-2">
            {["Privacy", "Terms", "Security", "Cookie settings"].map((l) => <a key={l} href="#" onClick={go(path(l))} className="transition-colors hover:text-foreground">{l}</a>)}
          </div>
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