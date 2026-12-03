var e=`// SPDX-License-Identifier: MIT
// Copyright (c) 2026 Senova Systems LLC and contributors
"use client"
import * as React from "react"
import { Button as AriaButton, Input, Link as AriaLink, SearchField } from "react-aria-components"
import { ArrowRight, CreditCard, FileText, Plug, Rocket, Search, ShieldCheck, Users, X, Zap } from "@/components/ui/icons"
import { AvatarGroup } from "@/components/ui/avatar"
import { cn, scrollWithin } from "@/lib/utils"
import { Toaster, toast } from "@/components/ui/toast"
import type { Meta } from "@/lib/meta"

export const meta = {
  title: "Help center: search, categories and popular articles",
  description: "Help center home with a large search hero and instant results, suggested queries, category cards with article counts and authors, and a ranked list of popular articles.",
  category: "Content",
  tags: ["help center", "support", "knowledge base", "docs", "search", "faq", "categories"],
  agent: "Use as a knowledge base home. Replace CATEGORIES and ARTICLES (title, category, views). Search filters ARTICLES client-side as you type; swap for your search API.",
  height: 1140,
} satisfies Meta

const CATEGORIES = [
  { id: "start", icon: Rocket, title: "Getting started", body: "Set up your workspace, invite your team and import data.", count: 24, authors: ["Maya Chen", "Theo Garcia"] },
  { id: "billing", icon: CreditCard, title: "Billing & plans", body: "Invoices, payment methods, upgrades and refunds.", count: 18, authors: ["Elena Rossi"] },
  { id: "teams", icon: Users, title: "Teams & permissions", body: "Roles, guests, groups and workspace administration.", count: 31, authors: ["Jonah Okafor", "Maya Chen", "Sofia Lind"] },
  { id: "integrations", icon: Plug, title: "Integrations", body: "Connect Slack, GitHub, Google Drive and 80+ tools.", count: 46, authors: ["Priya Patel", "Kenji Sato"] },
  { id: "automation", icon: Zap, title: "Automations", body: "Rules, triggers, webhooks and recurring workflows.", count: 22, authors: ["Kenji Sato"] },
  { id: "security", icon: ShieldCheck, title: "Security & privacy", body: "SSO, SCIM, audit logs, data residency and GDPR.", count: 15, authors: ["Noor Haddad", "Elena Rossi"] },
]

const ARTICLES = [
  { title: "How to import projects from Asana, Trello or a CSV", category: "Getting started", views: "48.2k" },
  { title: "Setting up SAML single sign-on with Okta", category: "Security & privacy", views: "31.9k" },
  { title: "Change your plan or number of seats", category: "Billing & plans", views: "27.4k" },
  { title: "Connect Slack and choose which updates to post", category: "Integrations", views: "22.0k" },
  { title: "Invite guests to a single project", category: "Teams & permissions", views: "19.6k" },
  { title: "Create a rule that assigns new tasks automatically", category: "Automations", views: "15.1k" },
  { title: "Download invoices and update billing details", category: "Billing & plans", views: "12.8k" },
  { title: "Export all workspace data", category: "Security & privacy", views: "9.4k" },
]

const SUGGESTIONS = ["SSO", "invoices", "import", "Slack"]

export default function ContentHelpCenter() {
  const [q, setQ] = React.useState("")
  const [topic, setTopic] = React.useState<string | null>(null)
  const listed = topic ? ARTICLES.filter((a) => a.category === topic) : ARTICLES.slice(0, 6)
  const openArticle = (a: { title: string; category: string }) => toast(\`Opening “\${a.title}”\`, { description: a.category })
  const contact = () => toast("Support chat opened", { description: "A support specialist will reply in under 2 hours." })
  const query = q.trim().toLowerCase()
  const results = query ? ARTICLES.filter((a) => a.title.toLowerCase().includes(query) || a.category.toLowerCase().includes(query)) : []

  return (
    <section className="bg-background">
      <div className="relative isolate overflow-hidden border-b bg-muted/40 px-4 pb-20 pt-16 sm:px-6 lg:pb-24 lg:pt-20">
        <svg aria-hidden className="absolute inset-0 -z-10 size-full text-border [mask-image:radial-gradient(70%_80%_at_50%_0%,black,transparent)]">
          <defs><pattern id="hc-grid" width="32" height="32" patternUnits="userSpaceOnUse"><path d="M32 0H0V32" fill="none" stroke="currentColor" /></pattern></defs>
          <rect width="100%" height="100%" fill="url(#hc-grid)" />
        </svg>
        <div className="mx-auto max-w-2xl text-center">
          <p className="text-sm font-medium text-primary">Acme Help Center</p>
          <h2 className="mt-3 text-balance text-4xl font-semibold tracking-tight sm:text-5xl">How can we help?</h2>
          <div className="relative mt-8 text-left">
            <SearchField value={q} onChange={setQ} aria-label="Search help articles" className="group relative">
              <Search className="pointer-events-none absolute left-4 top-1/2 size-5 -translate-y-1/2 text-muted-foreground" />
              <Input placeholder="Search 156 articles…" className="h-14 w-full rounded-2xl border border-input bg-card pl-12 pr-12 text-base shadow-lg shadow-foreground/5 outline-none placeholder:text-muted-foreground/70 data-[focused]:border-ring data-[focused]:ring-[3px] data-[focused]:ring-ring/30 [&::-webkit-search-cancel-button]:hidden" />
              <AriaButton className="absolute right-3 top-1/2 grid size-8 -translate-y-1/2 place-items-center rounded-lg text-muted-foreground outline-none data-[hovered]:bg-accent data-[focus-visible]:ring-2 data-[focus-visible]:ring-ring group-data-[empty]:hidden"><X className="size-4" /></AriaButton>
            </SearchField>
            {query ? (
              <div className="absolute inset-x-0 top-full z-10 mt-2 animate-fade-in overflow-hidden rounded-2xl border bg-popover shadow-xl">
                {results.length ? (
                  <ul className="max-h-72 overflow-y-auto p-1.5" aria-label="Search results">
                    {results.map((r) => (
                      <li key={r.title}>
                        <AriaLink href="#" onPress={() => openArticle(r)} className="flex items-center gap-3 rounded-lg px-3 py-2.5 text-sm outline-none data-[hovered]:bg-accent data-[focus-visible]:bg-accent">
                          <FileText className="size-4 shrink-0 text-muted-foreground" />
                          <span className="min-w-0 flex-1"><span className="block truncate font-medium">{r.title}</span><span className="text-xs text-muted-foreground">{r.category}</span></span>
                          <ArrowRight className="size-3.5 text-muted-foreground" />
                        </AriaLink>
                      </li>
                    ))}
                  </ul>
                ) : (
                  <p className="px-4 py-6 text-center text-sm text-muted-foreground">No articles for "{q}". Try different words or <AriaLink href="#" onPress={contact} className="font-medium text-primary">contact support</AriaLink>.</p>
                )}
              </div>
            ) : null}
          </div>
          <div className="mt-4 flex flex-wrap items-center justify-center gap-2 text-sm text-muted-foreground">
            Popular:
            {SUGGESTIONS.map((s) => (
              <AriaButton key={s} onPress={() => setQ(s)} className="rounded-full border bg-card px-2.5 py-0.5 text-xs font-medium text-foreground outline-none data-[hovered]:border-foreground/30 data-[focus-visible]:ring-2 data-[focus-visible]:ring-ring">{s}</AriaButton>
            ))}
          </div>
        </div>
      </div>

      <div className="mx-auto max-w-6xl px-4 py-16 sm:px-6 lg:py-20">
        <h3 className="text-xl font-semibold tracking-tight">Browse by topic</h3>
        <ul className="mt-6 grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
          {CATEGORIES.map((c) => (
            <li key={c.id}>
              <AriaLink href="#" onPress={() => { setTopic(topic === c.title ? null : c.title); setTimeout(() => scrollWithin(document.getElementById("help-articles"), "start", "smooth"), 0) }} aria-current={topic === c.title ? "true" : undefined} className="group flex h-full flex-col rounded-2xl data-[current]:border-primary/40 border bg-card p-6 outline-none transition-all data-[hovered]:border-primary/30 data-[hovered]:shadow-md data-[focus-visible]:ring-2 data-[focus-visible]:ring-ring">
                <span className="grid size-10 place-items-center rounded-xl bg-primary/10 text-primary transition-colors group-data-[hovered]:bg-primary group-data-[hovered]:text-primary-foreground"><c.icon className="size-5" /></span>
                <h4 className="mt-5 font-semibold">{c.title}</h4>
                <p className="mt-1 flex-1 text-sm text-muted-foreground">{c.body}</p>
                <div className="mt-5 flex items-center justify-between">
                  <AvatarGroup people={c.authors.map((name) => ({ name }))} size="xs" />
                  <span className="text-xs text-muted-foreground">{c.count} articles</span>
                </div>
              </AriaLink>
            </li>
          ))}
        </ul>

        <div className="mt-16 grid gap-10 lg:grid-cols-[1fr_20rem]">
          <div className="min-w-0">
            <h3 id="help-articles" className="flex items-center gap-3 text-xl font-semibold tracking-tight">{topic ?? "Popular articles"}{topic ? <AriaButton onPress={() => setTopic(null)} className="rounded-md px-2 py-0.5 text-sm font-normal text-muted-foreground outline-none data-[hovered]:bg-accent data-[focus-visible]:ring-2 data-[focus-visible]:ring-ring">Show popular</AriaButton> : null}</h3>
            <ol className="mt-4 divide-y rounded-2xl border">
              {listed.map((a, i) => (
                <li key={a.title}>
                  <AriaLink href="#" onPress={() => openArticle(a)} className="group flex items-center gap-4 px-5 py-4 outline-none data-[hovered]:bg-muted/50 data-[focus-visible]:bg-muted">
                    <span className={cn("w-5 text-sm font-semibold tabular-nums", i < 3 ? "text-primary" : "text-muted-foreground")}>{i + 1}</span>
                    <span className="min-w-0 flex-1">
                      <span className="block truncate text-sm font-medium group-data-[hovered]:underline">{a.title}</span>
                      <span className="text-xs text-muted-foreground">{a.category}</span>
                    </span>
                    <span className="hidden text-xs tabular-nums text-muted-foreground sm:block">{a.views} views</span>
                  </AriaLink>
                </li>
              ))}
            </ol>
          </div>
          <div className="flex flex-col justify-between self-start rounded-2xl bg-foreground p-6 text-background lg:mt-11">
            <div>
              <p className="text-lg font-semibold tracking-tight">Still stuck?</p>
              <p className="mt-2 text-sm text-background/70">Our support team answers in under 2 hours on weekdays, and in under 6 on weekends.</p>
            </div>
            <AriaLink href="#" onPress={contact} className="mt-8 inline-flex h-10 items-center justify-center gap-2 rounded-lg bg-background px-4 text-sm font-medium text-foreground outline-none data-[hovered]:opacity-90 data-[focus-visible]:ring-2 data-[focus-visible]:ring-ring">
              Contact support <ArrowRight className="size-4" />
            </AriaLink>
          </div>
        </div>
      </div>
      <Toaster />
    </section>
  )
}
`;export{e as default};