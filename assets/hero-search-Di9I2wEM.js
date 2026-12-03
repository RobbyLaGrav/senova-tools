var e=`// SPDX-License-Identifier: MIT
// Copyright (c) 2026 Senova Systems LLC and contributors
"use client"
import * as React from "react"
import { Button as AriaButton, SearchField, Input as AriaInput } from "react-aria-components"
import { ArrowRight, BookOpen, Box, CornerDownLeft, LayoutTemplate, Palette, Puzzle, Search, Type, X } from "@/components/ui/icons"
import { cn } from "@/lib/utils"
import type { Meta } from "@/lib/meta"
import { Toaster, toast } from "@/components/ui/toast"

export const meta = {
  title: "Hero: search-first marketplace",
  description: "Search-led hero for a marketplace or docs site with a large search field, live result preview, trending queries and category tiles.",
  category: "Marketing",
  tags: ["hero", "search", "marketplace", "docs", "templates", "discovery"],
  agent: "Hero for marketplaces, template galleries and docs. Replace ITEMS, TRENDING and CATEGORIES; wire the search to your index. Results filter live as you type.",
  height: 760,
} satisfies Meta

const ITEMS = [
  { name: "Ledger — fintech dashboard kit", by: "Studio Nord", kind: "UI kit", price: "$49" },
  { name: "Atlas landing page template", by: "Mara Ilić", kind: "Template", price: "Free" },
  { name: "Grotesk Variable font", by: "Typelab", kind: "Font", price: "$29" },
  { name: "Onboarding flows for SaaS", by: "Kit & Co", kind: "UI kit", price: "$39" },
  { name: "Pastel 3D icon set (480)", by: "Blob Studio", kind: "Icons", price: "$24" },
  { name: "Docs site starter", by: "Fieldnote", kind: "Template", price: "Free" },
  { name: "Mobile banking app kit", by: "Studio Nord", kind: "UI kit", price: "$59" },
]
const TRENDING = ["dashboard", "landing page", "icons", "pricing table", "mobile app"]
const CATEGORIES = [
  { label: "UI kits", count: "8.2k", icon: Box, tone: "text-chart-1 bg-chart-1/10" },
  { label: "Templates", count: "5.6k", icon: LayoutTemplate, tone: "text-chart-2 bg-chart-2/10" },
  { label: "Fonts", count: "1.9k", icon: Type, tone: "text-chart-3 bg-chart-3/10" },
  { label: "Illustrations", count: "3.4k", icon: Palette, tone: "text-chart-5 bg-chart-5/10" },
  { label: "Figma plugins", count: "740", icon: Puzzle, tone: "text-chart-4 bg-chart-4/10" },
  { label: "Guides", count: "312", icon: BookOpen, tone: "text-foreground bg-foreground/5" },
]

export default function HeroSearch() {
  const [q, setQ] = React.useState("kit")
  const results = q.trim() ? ITEMS.filter((i) => (i.name + i.kind + i.by).toLowerCase().includes(q.trim().toLowerCase())).slice(0, 4) : []
  return (
    <section className="relative isolate overflow-hidden bg-background px-4 py-20 sm:px-6 sm:py-24">
      <div aria-hidden className="absolute inset-x-0 top-0 -z-10 h-72 bg-gradient-to-b from-chart-2/10 to-transparent" />
      <div aria-hidden className="absolute inset-0 -z-10 opacity-50 [background-image:linear-gradient(var(--color-border)_1px,transparent_1px)] [background-size:100%_48px] [mask-image:linear-gradient(to_bottom,black,transparent_60%)]" />
      <div className="mx-auto max-w-3xl text-center">
        <p className="text-sm font-medium text-muted-foreground"><span className="font-semibold text-foreground">Shelf</span> · 20,418 design resources from 3,100 independent makers</p>
        <h1 className="mt-4 text-balance text-4xl font-semibold tracking-tight sm:text-6xl">Find the piece your design is missing</h1>

        <div className="relative mx-auto mt-10 text-left">
          <SearchField value={q} onChange={setQ} aria-label="Search resources" className="group">
            <div className="flex h-14 items-center gap-3 rounded-2xl border bg-card px-4 shadow-lg ring-primary/20 transition-shadow group-data-[focus-within]:ring-4 sm:h-16 sm:px-5">
              <Search className="size-5 shrink-0 text-muted-foreground" />
              <AriaInput placeholder="Search kits, templates, fonts…" className="min-w-0 flex-1 bg-transparent text-base outline-none placeholder:text-muted-foreground sm:text-lg [&::-webkit-search-cancel-button]:hidden" />
              <AriaButton className="grid size-7 place-items-center rounded-md text-muted-foreground outline-none data-[hovered]:bg-accent group-data-[empty]:hidden"><X className="size-4" /></AriaButton>
              <kbd className="hidden rounded-md border bg-muted px-1.5 py-0.5 font-mono text-xs text-muted-foreground sm:block">⌘K</kbd>
            </div>
          </SearchField>
          {results.length > 0 ? (
            <ul className="mt-2 overflow-hidden rounded-2xl border bg-card shadow-md">
              {results.map((r, i) => (
                <li key={r.name} className={cn("flex items-center gap-3 px-4 py-3 text-sm", i > 0 && "border-t", i === 0 && "bg-accent/60")}>
                  <span className="size-9 shrink-0 rounded-lg bg-gradient-to-br from-brand-from/60 to-brand-to/60" style={{ filter: \`hue-rotate(\${i * 60}deg)\` }} />
                  <span className="min-w-0 flex-1"><span className="block truncate font-medium">{r.name}</span><span className="block truncate text-xs text-muted-foreground">{r.kind} · by {r.by}</span></span>
                  <span className="text-xs font-medium">{r.price}</span>
                  {i === 0 ? <CornerDownLeft className="hidden size-4 text-muted-foreground sm:block" /> : null}
                </li>
              ))}
            </ul>
          ) : q.trim() ? <p className="mt-3 px-2 text-sm text-muted-foreground">No results for “{q}”. Try a broader word.</p> : null}
        </div>

        <div className="mt-6 flex flex-wrap items-center justify-center gap-2 text-sm">
          <span className="text-muted-foreground">Trending:</span>
          {TRENDING.map((t) => (
            <AriaButton key={t} onPress={() => setQ(t)} className="rounded-full border bg-background px-3 py-1 text-xs outline-none transition-colors data-[hovered]:border-foreground/30 data-[focus-visible]:ring-2 data-[focus-visible]:ring-ring">{t}</AriaButton>
          ))}
        </div>
      </div>

      <div className="mx-auto mt-16 grid max-w-5xl grid-cols-2 gap-3 sm:grid-cols-3 lg:grid-cols-6">
        {CATEGORIES.map((c) => (
          <a key={c.label} href="#" onClick={go(\`/browse\${path(c.label)}\`)} className="group flex flex-col gap-3 rounded-xl border bg-card p-4 transition-all hover:-translate-y-0.5 hover:shadow-md">
            <span className={cn("grid size-9 place-items-center rounded-lg", c.tone)}><c.icon className="size-4" /></span>
            <span><span className="block text-sm font-medium">{c.label}</span><span className="flex items-center justify-between text-xs text-muted-foreground">{c.count} items<ArrowRight className="size-3 opacity-0 transition-opacity group-hover:opacity-100" /></span></span>
          </a>
        ))}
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