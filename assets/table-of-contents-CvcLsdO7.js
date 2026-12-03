var e=`// SPDX-License-Identifier: MIT
// Copyright (c) 2026 Senova Systems LLC and contributors
import * as React from "react"
import { TableOfContents } from "@/components/ui/table-of-contents"
import type { Meta } from "@/lib/meta"

export const meta = {
  title: "Table of Contents",
  description: "“On this page” navigation with scrollspy: a sliding marker follows the section in view, and links smooth-scroll to headings.",
  category: "Navigation",
  tags: ["toc", "table of contents", "scrollspy", "on this page", "anchor nav", "docs"],
  agent: "Use beside long articles, docs and policies. Pass items [{ id, label, level }] matching heading ids; for a scrollable panel pass its \`root\` ref (omit for window scroll). \`offset\` sets the activation line under sticky headers. useScrollSpy(ids, { root, offset }) is exported for custom UIs.",
} satisfies Meta

const SECTIONS = [
  { id: "toc-overview", label: "Overview", level: 2, body: "Halcyon syncs your product analytics into one warehouse-native model. This guide covers setup, permissions and the limits you should know before rolling it out to your team." },
  { id: "toc-install", label: "Installation", level: 2, body: "Install the SDK with your package manager, then add your project key to the environment. The SDK is under 9 kB gzipped and has no runtime dependencies." },
  { id: "toc-config", label: "Configuration", level: 3, body: "Pass a region, a flush interval and an optional sampling rate. Defaults are tuned for most apps: EU region, 5-second flush, 100% sampling." },
  { id: "toc-env", label: "Environments", level: 3, body: "Use separate keys for development, staging and production so test traffic never pollutes your dashboards." },
  { id: "toc-events", label: "Tracking events", level: 2, body: "Call track() with an event name and properties. Names should be past-tense verbs, like “Invoice Paid”, and properties should be flat JSON." },
  { id: "toc-identity", label: "Identifying users", level: 2, body: "Call identify() after sign-in to merge anonymous activity with the user's profile. Traits like plan and company are stored on the profile." },
  { id: "toc-limits", label: "Rate limits", level: 2, body: "Each project can ingest 2,000 events per second. Bursts above that are queued for up to 10 minutes, then dropped with a warning in your audit log." },
]

export default function Example() {
  const ref = React.useRef<HTMLDivElement>(null)
  return (
    <div className="flex h-[560px] w-full max-w-4xl flex-col overflow-hidden rounded-xl border bg-card shadow-xs @md:h-[400px] @md:flex-row">
      <div ref={ref} className="relative min-h-0 flex-1 overflow-y-auto px-5 py-6 [scrollbar-width:thin] @md:px-8">
        <h1 className="text-2xl font-semibold tracking-tight">Getting started with Halcyon</h1>
        <p className="mt-2 text-sm text-muted-foreground">Updated Nov 12, 2026 · 6 min read</p>
        {SECTIONS.map((s) =>
          s.level === 2 ? (
            <section key={s.id} className="mt-8">
              <h2 id={s.id} className="scroll-mt-6 text-lg font-semibold tracking-tight outline-none">{s.label}</h2>
              <p className="mt-2 text-sm leading-7 text-muted-foreground">{s.body} {s.body}</p>
            </section>
          ) : (
            <section key={s.id} className="mt-6">
              <h3 id={s.id} className="scroll-mt-6 text-base font-semibold tracking-tight outline-none">{s.label}</h3>
              <p className="mt-2 text-sm leading-7 text-muted-foreground">{s.body} {s.body}</p>
            </section>
          ),
        )}
        <div className="h-24" />
      </div>
      <aside className="order-first shrink-0 border-b px-5 py-4 @md:order-none @md:w-56 @md:border-b-0 @md:border-l @md:p-6">
        <TableOfContents root={ref} offset={48} items={SECTIONS.map(({ id, label, level }) => ({ id, label, level }))} />
      </aside>
    </div>
  )
}
`;export{e as default};