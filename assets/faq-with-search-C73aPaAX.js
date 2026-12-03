var e=`// SPDX-License-Identifier: MIT
// Copyright (c) 2026 Senova Systems LLC and contributors
"use client"
import * as React from "react"
import { Button as AriaButton, Disclosure, DisclosureGroup, DisclosurePanel, Heading, Input, Label, SearchField } from "react-aria-components"
import { Plus, Search, SearchX, X } from "@/components/ui/icons"
import { Badge } from "@/components/ui/badge"
import { Button } from "@/components/ui/button"
import type { Meta } from "@/lib/meta"

export const meta = {
  title: "FAQ: with live search",
  description: "A searchable FAQ: typing filters questions and answers instantly, highlights matches, shows a result count and a helpful empty state.",
  category: "Marketing",
  tags: ["faq", "search", "filter", "help center", "accordion"],
  agent: "Use when you have 8+ questions. Edit FAQS (tag is shown as a badge). Filtering is client-side on question + answer text.",
  height: 930,
} satisfies Meta

const FAQS = [
  { tag: "Booking", q: "How do people book time with me?", a: "Share your Sundial link or embed it on your site. Guests see only the times you're free across all connected calendars, in their own time zone." },
  { tag: "Calendars", q: "Which calendars can I connect?", a: "Google Calendar, Outlook and Microsoft 365, iCloud and any CalDAV calendar. Connect up to 6 on Pro and we'll check all of them for conflicts." },
  { tag: "Booking", q: "Can I add buffer time between meetings?", a: "Yes. Set buffers before and after each event type, a minimum notice period, and a daily limit so your calendar never fills up wall to wall." },
  { tag: "Teams", q: "How does round-robin scheduling work?", a: "Round-robin distributes bookings across your team by availability, priority or equal distribution. Perfect for sales demos and support calls." },
  { tag: "Payments", q: "Can I charge for bookings?", a: "Connect Stripe or PayPal to collect payment when someone books. Refunds happen automatically if you cancel." },
  { tag: "Calendars", q: "What happens with time zones?", a: "Sundial detects each guest's time zone automatically and shows times in it. Daylight saving changes are handled for you." },
  { tag: "Teams", q: "Can I route leads to the right person?", a: "Routing forms ask qualifying questions before booking and send each lead to the right teammate or event type based on the answers." },
  { tag: "Payments", q: "Do you take a cut of payments?", a: "Never. You only pay Stripe or PayPal's standard processing fees." },
]

const SUGGESTIONS = ["time zone", "Stripe", "buffer"]

function Highlight({ text, query }: { text: string; query: string }) {
  if (!query) return <>{text}</>
  const re = new RegExp(\`(\${query.replace(/[.*+?^\${}()|[\\]\\\\]/g, "\\\\$&")})\`, "ig")
  return <>{text.split(re).map((p, i) => (i % 2 ? <mark key={i} className="rounded-sm bg-warning/35 text-foreground">{p}</mark> : p))}</>
}

export default function FaqWithSearch() {
  const [query, setQuery] = React.useState("")
  const q = query.trim().toLowerCase()
  const results = FAQS.filter((f) => !q || f.q.toLowerCase().includes(q) || f.a.toLowerCase().includes(q))

  return (
    <section className="bg-muted/40 py-20 sm:py-28">
      <div className="mx-auto max-w-3xl px-4 sm:px-6">
        <div className="text-center">
          <h2 className="text-balance text-4xl font-semibold tracking-tight sm:text-5xl">How can we help?</h2>
          <p className="mt-4 text-lg text-muted-foreground">Search the Sundial FAQ or browse common questions below.</p>
        </div>

        <SearchField value={query} onChange={setQuery} className="group relative mt-10" aria-label="Search questions">
          <Label className="sr-only">Search questions</Label>
          <Search className="pointer-events-none absolute left-4 top-1/2 size-5 -translate-y-1/2 text-muted-foreground" />
          <Input
            placeholder="Search e.g. time zones, payments, buffers…"
            className="h-14 w-full rounded-2xl border border-input bg-card pl-12 pr-12 text-base shadow-sm outline-none transition-shadow placeholder:text-muted-foreground/70 data-[focused]:border-ring data-[focused]:ring-[3px] data-[focused]:ring-ring/40 [&::-webkit-search-cancel-button]:hidden"
          />
          <AriaButton className="absolute right-3 top-1/2 grid size-8 -translate-y-1/2 place-items-center rounded-lg text-muted-foreground outline-none data-[hovered]:bg-accent data-[focus-visible]:ring-2 data-[focus-visible]:ring-ring group-data-[empty]:hidden">
            <X className="size-4" />
          </AriaButton>
        </SearchField>
        <div className="mt-3 flex flex-wrap items-center justify-between gap-2 px-1">
          <p className="text-sm text-muted-foreground" aria-live="polite">
            {q ? \`\${results.length} \${results.length === 1 ? "result" : "results"} for "\${query.trim()}"\` : \`\${FAQS.length} questions\`}
          </p>
          <div className="flex flex-wrap items-center gap-1.5 text-xs text-muted-foreground">
            <span>Popular:</span>
            {SUGGESTIONS.map((s) => (
              <AriaButton key={s} onPress={() => setQuery(s)} className="rounded-full border bg-card px-2.5 py-1 font-medium text-foreground outline-none transition-colors data-[hovered]:border-foreground/25 data-[focus-visible]:ring-2 data-[focus-visible]:ring-ring">{s}</AriaButton>
            ))}
          </div>
        </div>

        {results.length ? (
          <DisclosureGroup key={q} className="mt-4 divide-y overflow-hidden rounded-2xl border bg-card">
            {results.map((f) => (
              <Disclosure key={f.q} id={f.q} className="group">
                <Heading>
                  <AriaButton slot="trigger" className="flex w-full items-center gap-4 px-5 py-4 text-left outline-none data-[hovered]:bg-muted/50 data-[focus-visible]:ring-2 data-[focus-visible]:ring-inset data-[focus-visible]:ring-ring">
                    <span className="flex-1 font-medium"><Highlight text={f.q} query={query.trim()} /></span>
                    <Badge variant="outline" size="sm" className="hidden text-muted-foreground sm:inline-flex">{f.tag}</Badge>
                    <Plus className="size-4 shrink-0 text-muted-foreground transition-transform duration-200 group-data-[expanded]:rotate-45" />
                  </AriaButton>
                </Heading>
                <DisclosurePanel>
                  <p className="px-5 pb-5 text-[15px] leading-relaxed text-muted-foreground"><Highlight text={f.a} query={query.trim()} /></p>
                </DisclosurePanel>
              </Disclosure>
            ))}
          </DisclosureGroup>
        ) : (
          <div className="mt-4 flex flex-col items-center rounded-2xl border border-dashed bg-card px-6 py-14 text-center">
            <span className="grid size-12 place-items-center rounded-full bg-muted"><SearchX className="size-5 text-muted-foreground" /></span>
            <p className="mt-4 font-medium">No questions match "{query.trim()}"</p>
            <p className="mt-1 text-sm text-muted-foreground">Try a different word, or ask our team directly.</p>
            <div className="mt-5 flex gap-2">
              <Button variant="outline" size="sm" onPress={() => setQuery("")}>Clear search</Button>
              <Button size="sm">Contact support</Button>
            </div>
          </div>
        )}
      </div>
    </section>
  )
}
`;export{e as default};