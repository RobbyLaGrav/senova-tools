var e=`// SPDX-License-Identifier: MIT
// Copyright (c) 2026 Senova Systems LLC and contributors
"use client"
import { Tab, TabList, TabPanel, Tabs } from "react-aria-components"
import { ArrowUpRight } from "@/components/ui/icons"
import { Avatar } from "@/components/ui/avatar"
import { LinkButton } from "@/components/ui/button"
import type { Meta } from "@/lib/meta"
import { Toaster, toast } from "@/components/ui/toast"

export const meta = {
  title: "Testimonials: quote with result metrics",
  description: "Case-study testimonials switchable by customer tab, each pairing a quote with three big before/after result metrics.",
  category: "Marketing",
  tags: ["testimonials", "metrics", "case study", "results", "tabs", "roi"],
  agent: "Use on B2B landing pages to prove ROI. Edit STORIES (quote + 3 metrics each). Tabs are React Aria (arrow-key navigation).",
  height: 730,
} satisfies Meta

const STORIES = [
  {
    id: "fernway",
    company: "Fernway",
    quote: "Ledgerline closed our books in two days instead of twelve. Our finance team finally does finance, not copy-paste.",
    name: "Grace Whitfield",
    role: "CFO, Fernway",
    metrics: [
      { value: "2 days", label: "Month-end close", from: "was 12 days" },
      { value: "$1.4M", label: "Cash found in duplicate spend", from: "first 90 days" },
      { value: "94%", label: "Transactions auto-reconciled", from: "was 0%" },
    ],
  },
  {
    id: "tidepool",
    company: "Tidepool",
    quote: "We went from 3 entities to 11 across Europe without hiring a single extra accountant. Consolidation just happens.",
    name: "Lukas Brenner",
    role: "VP Finance, Tidepool",
    metrics: [
      { value: "11", label: "Entities consolidated", from: "was 3" },
      { value: "0", label: "Accountants hired", from: "during expansion" },
      { value: "6h", label: "Saved per person per week", from: "across finance" },
    ],
  },
  {
    id: "kestrel",
    company: "Kestrel Health",
    quote: "Our auditors asked what changed. Every entry has a trail, every approval has a name. The audit took half the time.",
    name: "Nadia Haddad",
    role: "Controller, Kestrel Health",
    metrics: [
      { value: "-52%", label: "Audit duration", from: "year over year" },
      { value: "100%", label: "Entries with approval trail", from: "was ~60%" },
      { value: "18", label: "Spreadsheets retired", from: "and counting" },
    ],
  },
]

export default function TestimonialsWithMetrics() {
  return (
    <section className="bg-muted/40 py-20 sm:py-28">
      <div className="mx-auto max-w-6xl px-4 sm:px-6">
        <h2 className="max-w-2xl text-balance text-4xl font-semibold tracking-tight sm:text-5xl">Finance teams measure the difference</h2>

        <Tabs defaultSelectedKey="fernway" className="mt-10">
          <TabList aria-label="Customer stories" className="flex gap-6 overflow-x-auto border-b">
            {STORIES.map((s) => (
              <Tab
                key={s.id}
                id={s.id}
                className="relative -mb-px shrink-0 cursor-default whitespace-nowrap border-b-2 border-transparent pb-3 text-sm font-medium text-muted-foreground outline-none transition-colors data-[hovered]:text-foreground data-[selected]:border-foreground data-[selected]:text-foreground data-[focus-visible]:rounded-sm data-[focus-visible]:ring-2 data-[focus-visible]:ring-ring"
              >
                {s.company}
              </Tab>
            ))}
          </TabList>
          {STORIES.map((s) => (
            <TabPanel key={s.id} id={s.id} className="grid gap-10 pt-10 outline-none data-[entering]:animate-fade-in lg:grid-cols-[1.1fr_1fr] lg:gap-16">
              <figure className="flex flex-col justify-between">
                <blockquote className="text-balance text-2xl font-medium leading-snug tracking-tight sm:text-3xl">"{s.quote}"</blockquote>
                <figcaption className="mt-8 flex flex-wrap items-center justify-between gap-4">
                  <div className="flex items-center gap-3">
                    <Avatar name={s.name} size="md" />
                    <div>
                      <p className="font-semibold">{s.name}</p>
                      <p className="text-sm text-muted-foreground">{s.role}</p>
                    </div>
                  </div>
                  <LinkButton href="#" onPress={() => toast(\`Would open the \${s.company} story\`)} variant="link">Full story <ArrowUpRight /></LinkButton>
                </figcaption>
              </figure>
              <dl className="grid gap-px overflow-hidden rounded-2xl border bg-border sm:grid-cols-3 lg:grid-cols-1">
                {s.metrics.map((m) => (
                  <div key={m.label} className="flex flex-col justify-between gap-2 bg-card p-6 lg:flex-row lg:items-end">
                    <div>
                      <dt className="text-sm text-muted-foreground">{m.label}</dt>
                      <p className="mt-0.5 text-xs text-muted-foreground/70">{m.from}</p>
                    </div>
                    <dd className="bg-gradient-to-r from-brand-from to-brand-to bg-clip-text text-4xl font-semibold tracking-tight text-transparent lg:text-5xl">{m.value}</dd>
                  </div>
                ))}
              </dl>
            </TabPanel>
          ))}
        </Tabs>
      </div>
      <Toaster />
    </section>
  )
}
`;export{e as default};