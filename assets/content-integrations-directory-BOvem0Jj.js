var e=`// SPDX-License-Identifier: MIT
// Copyright (c) 2026 Senova Systems LLC and contributors
"use client"
import * as React from "react"
import { Button as AriaButton } from "react-aria-components"
import { Check, Plus, SearchX, Sparkles } from "@/components/ui/icons"
import { SearchField } from "@/components/ui/search-field"
import { Button } from "@/components/ui/button"
import { cn } from "@/lib/utils"
import { Toaster, toast } from "@/components/ui/toast"
import type { Meta } from "@/lib/meta"

export const meta = {
  title: "Integrations: searchable directory",
  description: "Integrations marketplace with category navigation, instant search, featured badges, generated app marks, connect/connected toggles and an empty state that invites requests.",
  category: "Content",
  tags: ["integrations", "apps", "marketplace", "directory", "search", "plugins", "connectors"],
  agent: "Use for an /integrations page or in-app marketplace. Replace APPS (name, category, description, hue, glyph, featured). Category and search filter client-side; Connect toggles local state.",
  height: 1080,
} satisfies Meta

type Cat = "Communication" | "Developer" | "CRM & Sales" | "Productivity" | "Data" | "Finance"
interface App { name: string; cat: Cat; desc: string; hue: number; glyph: string; featured?: boolean; by?: string }

const APPS: App[] = [
  { name: "Chatter", cat: "Communication", desc: "Post updates to channels and create tasks from messages.", hue: 290, glyph: "#", featured: true },
  { name: "Meetly", cat: "Communication", desc: "Attach recordings and transcripts to projects automatically.", hue: 220, glyph: "M" },
  { name: "Postbox", cat: "Communication", desc: "Turn emails into tickets and reply from Northwind.", hue: 25, glyph: "@" },
  { name: "Gitforge", cat: "Developer", desc: "Link pull requests to issues and close them on merge.", hue: 260, glyph: "</>", featured: true },
  { name: "Pipeline CI", cat: "Developer", desc: "See build status on every issue and deploy from the board.", hue: 150, glyph: "▲" },
  { name: "Sentrylog", cat: "Developer", desc: "Create issues from errors with stack traces attached.", hue: 330, glyph: "!" },
  { name: "Dealflow", cat: "CRM & Sales", desc: "Sync accounts, contacts and deal stages both ways.", hue: 200, glyph: "D", featured: true },
  { name: "Hubline", cat: "CRM & Sales", desc: "Log activity and trigger sequences from project events.", hue: 15, glyph: "H" },
  { name: "Docsmith", cat: "Productivity", desc: "Embed live documents and spreadsheets in any task.", hue: 55, glyph: "¶" },
  { name: "Calendo", cat: "Productivity", desc: "Show due dates on your calendar and block focus time.", hue: 175, glyph: "31" },
  { name: "Warehouse", cat: "Data", desc: "Stream every event to your data warehouse in real time.", hue: 240, glyph: "◆", by: "Northwind" },
  { name: "Sheetly", cat: "Data", desc: "Two-way sync any view with a spreadsheet.", hue: 140, glyph: "▦" },
  { name: "Ledgerly", cat: "Finance", desc: "Track billable hours and push invoices to accounting.", hue: 95, glyph: "$" },
  { name: "Paydesk", cat: "Finance", desc: "Collect payments and see revenue per client project.", hue: 275, glyph: "¤" },
]
const CATS: ("All" | Cat)[] = ["All", "Communication", "Developer", "CRM & Sales", "Productivity", "Data", "Finance"]

function Mark({ app, className }: { app: App; className?: string }) {
  return (
    <span
      aria-hidden
      className={cn("grid shrink-0 place-items-center rounded-xl font-mono text-sm font-bold text-white shadow-sm ring-1 ring-black/5", className)}
      style={{ background: \`linear-gradient(140deg, oklch(0.72 0.15 \${app.hue}), oklch(0.5 0.17 \${(app.hue + 25) % 360}))\` }}
    >
      {app.glyph}
    </span>
  )
}

export default function ContentIntegrationsDirectory() {
  const [cat, setCat] = React.useState<(typeof CATS)[number]>("All")
  const [q, setQ] = React.useState("")
  const [refresh, setRefresh] = React.useState(0)
  const [connected, setConnected] = React.useState<Set<string>>(new Set(["Chatter", "Gitforge"]))

  const query = q.trim().toLowerCase()
  const apps = APPS.filter((a) => (cat === "All" || a.cat === cat) && (!query || a.name.toLowerCase().includes(query) || a.desc.toLowerCase().includes(query)))
  const toggle = (n: string) => setConnected((s) => { const x = new Set(s); if (x.has(n)) x.delete(n); else x.add(n); return x })

  return (
    <section className="bg-background px-4 py-20 sm:px-6 lg:py-24">
      <div className="mx-auto max-w-6xl">
        <div className="relative overflow-hidden rounded-3xl border bg-muted/40 px-6 py-10 sm:px-10">
          <div aria-hidden className="absolute right-10 top-1/2 hidden -translate-y-1/2 grid-cols-4 gap-3 md:grid">
            {APPS.slice(0, 8).map((a, i) => <Mark key={a.name} app={a} className={cn("size-14 text-base", i % 2 === 1 && "translate-y-5", i % 3 === 1 && "-rotate-6", i % 5 === 2 && "rotate-3")} />)}
          </div>
          <div className="relative max-w-lg">
            <h2 className="text-4xl font-semibold tracking-tight sm:text-5xl">Integrations</h2>
            <p className="mt-3 text-lg text-muted-foreground">Connect Northwind to the {APPS.length * 6}+ tools your team already uses. Most take under a minute.</p>
            <SearchField aria-label="Search integrations" placeholder="Search integrations" value={q} onChange={setQ} size="lg" className="mt-6 max-w-md" />
          </div>
        </div>

        <div className="mt-10 grid gap-8 lg:grid-cols-[13rem_minmax(0,1fr)]">
          <nav aria-label="Categories" className="flex gap-1 overflow-x-auto [scrollbar-width:none] lg:flex-col lg:self-start">
            {CATS.map((c) => {
              const n = c === "All" ? APPS.length : APPS.filter((a) => a.cat === c).length
              return (
                <AriaButton
                  key={c}
                  onPress={() => { setCat(c); setRefresh((n) => n + 1) }}
                  aria-pressed={cat === c}
                  className={cn("flex h-9 shrink-0 items-center justify-between gap-3 rounded-lg px-3 text-sm outline-none transition-colors data-[focus-visible]:ring-2 data-[focus-visible]:ring-ring", cat === c ? "bg-accent font-medium text-foreground" : "text-muted-foreground data-[hovered]:bg-accent/60 data-[hovered]:text-foreground")}
                >
                  {c}
                  <span className="text-xs tabular-nums text-muted-foreground">{n}</span>
                </AriaButton>
              )
            })}
          </nav>

          <div>
            <p className="mb-4 text-sm text-muted-foreground">{apps.length} {apps.length === 1 ? "integration" : "integrations"}{cat !== "All" ? \` in \${cat}\` : ""}</p>
            {apps.length === 0 ? (
              <div className="flex flex-col items-center rounded-2xl border border-dashed px-6 py-16 text-center">
                <SearchX className="size-8 text-muted-foreground" />
                <p className="mt-3 font-medium">No integrations match "{q}"</p>
                <p className="mt-1 max-w-sm text-sm text-muted-foreground">Tell us what you need. Popular requests get built, and our API lets you build your own today.</p>
                <Button variant="outline" size="sm" className="mt-5">Request an integration</Button>
              </div>
            ) : (
              <ul key={refresh} className={cn("grid gap-4 sm:grid-cols-2 xl:grid-cols-3", refresh > 0 && "animate-fade-in")}>
                {apps.map((a) => {
                  const on = connected.has(a.name)
                  return (
                    <li key={a.name} className="flex animate-fade-in flex-col rounded-2xl border bg-card p-5 transition-shadow hover:shadow-md">
                      <div className="flex items-start justify-between">
                        <Mark app={a} className="size-11" />
                        {a.featured ? <span className="flex items-center gap-1 rounded-full bg-primary/10 px-2 py-0.5 text-[11px] font-medium text-primary"><Sparkles className="size-3" />Featured</span> : null}
                      </div>
                      <p className="mt-4 font-semibold">{a.name}</p>
                      <p className="text-xs text-muted-foreground">{a.cat}{a.by ? \` · by \${a.by}\` : ""}</p>
                      <p className="mt-2 flex-1 text-sm text-muted-foreground">{a.desc}</p>
                      <Button
                        variant={on ? "secondary" : "outline"}
                        size="sm"
                        className="mt-5 w-full"
                        onPress={() => toggle(a.name)}
                        aria-label={on ? \`Disconnect \${a.name}\` : \`Connect \${a.name}\`}
                      >
                        {on ? <><Check className="text-success" />Connected</> : <><Plus />Connect</>}
                      </Button>
                    </li>
                  )
                })}
              </ul>
            )}
          </div>
        </div>
      </div>
      <Toaster />
    </section>
  )
}
`;export{e as default};