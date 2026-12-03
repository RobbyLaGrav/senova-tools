var e=`// SPDX-License-Identifier: MIT
// Copyright (c) 2026 Senova Systems LLC and contributors
"use client"
import * as React from "react"
import { Button as AriaButton } from "react-aria-components"
import { Compass, Feather, Handshake, Hourglass } from "@/components/ui/icons"
import { NumberTicker } from "@/components/ui/number-ticker"
import { cn } from "@/lib/utils"
import type { Meta } from "@/lib/meta"

export const meta = {
  title: "About: company story",
  description: "Company story page section: an editorial opening, animated headline numbers, an interactive milestone timeline with a detail card, and four values.",
  category: "Content",
  tags: ["about", "story", "company", "mission", "timeline", "values", "history"],
  agent: "Use on the About page. Replace STORY copy, NUMBERS, MILESTONES (year, title, body, metric) and VALUES. Clicking a year selects that milestone.",
  height: 1320,
} satisfies Meta

const NUMBERS = [
  { value: 38000, label: "teams on Fieldnote", suffix: "" },
  { value: 112, label: "countries", suffix: "" },
  { value: 4.2, label: "billion notes synced", suffix: "B" },
  { value: 46, label: "people, fully remote", suffix: "" },
]

const MILESTONES = [
  { year: "2019", title: "A notebook in a garage in Ghent", body: "Lotte and Jonas build a field notebook for their own research team: offline-first, because the farms they visited had no signal.", metric: "3 users" },
  { year: "2020", title: "The waitlist that wouldn't stop", body: "A single post on a research forum turns into 9,000 sign-ups in a week. We close the waitlist, hire two engineers and rewrite sync from scratch.", metric: "9k waitlist" },
  { year: "2022", title: "Seed round and the first 1,000 teams", body: "We raise €4M led by Point Nine and launch team workspaces with shared templates, comments and permissions.", metric: "1,000 teams" },
  { year: "2024", title: "Fieldnote goes multiplayer", body: "Real-time collaboration ships after 14 months of work on our CRDT engine. Teams can now edit the same note from a field and an office at once.", metric: "Series A" },
  { year: "2026", title: "38,000 teams and still small", body: "We're profitable, 46 people strong, and spend our time on the boring things that make software trustworthy: speed, privacy and support.", metric: "Profitable" },
]

const VALUES = [
  { icon: Feather, title: "Write it down", body: "Decisions live in documents, not in meetings. If it isn't written, it didn't happen." },
  { icon: Hourglass, title: "Patience compounds", body: "We'd rather ship the right thing in March than the wrong thing in January." },
  { icon: Handshake, title: "Customers are colleagues", body: "Everyone, including engineers, spends two hours a month answering support." },
  { icon: Compass, title: "Leave a map", body: "Every project ends with notes so the next person starts where we stopped." },
]

export default function ContentAboutStory() {
  const [active, setActive] = React.useState(MILESTONES.length - 1)
  const m = MILESTONES[active]

  return (
    <section className="bg-background px-4 py-20 sm:px-6 lg:py-28">
      <div className="mx-auto max-w-6xl">
        <div className="grid gap-10 lg:grid-cols-12">
          <p className="text-sm font-medium uppercase tracking-[0.18em] text-muted-foreground lg:col-span-3">Our story</p>
          <div className="lg:col-span-9">
            <h2 className="text-balance font-display text-5xl leading-[1.05] tracking-tight sm:text-6xl lg:text-7xl">
              We started Fieldnote because the best ideas happen <span className="italic text-primary">far from a desk.</span>
            </h2>
            <div className="mt-10 grid gap-6 text-pretty text-lg leading-relaxed text-muted-foreground md:grid-cols-2">
              <p>In 2019 we were researchers recording soil samples on paper, then retyping them at night. Every tool we tried assumed a fast connection and a big screen.</p>
              <p>So we built our own: a notebook that works anywhere, syncs when it can and never loses a word. Seven years later, it's how 38,000 teams think out loud.</p>
            </div>
          </div>
        </div>

        <dl className="mt-16 grid grid-cols-2 gap-px overflow-hidden rounded-2xl border bg-border lg:grid-cols-4">
          {NUMBERS.map((n) => (
            <div key={n.label} className="bg-background p-6 sm:p-8">
              <dt className="text-sm text-muted-foreground">{n.label}</dt>
              <dd className="mt-2 text-4xl font-semibold tracking-tight tabular-nums sm:text-5xl">
                <NumberTicker value={n.value} format={n.value % 1 ? { minimumFractionDigits: 1, maximumFractionDigits: 1 } : undefined} />
                {n.suffix}
              </dd>
            </div>
          ))}
        </dl>

        <div className="mt-24">
          <h3 className="text-2xl font-semibold tracking-tight">Milestones</h3>
          <div className="relative mt-8">
            <div aria-hidden className="absolute left-0 right-0 top-[15px] h-px bg-border" />
            <div
              aria-hidden
              className="absolute left-0 top-[15px] h-px bg-gradient-to-r from-brand-from to-brand-to transition-[width] duration-700 ease-out-expo"
              style={{ width: \`\${(active / (MILESTONES.length - 1)) * 100}%\` }}
            />
            <ol className="relative flex justify-between">
              {MILESTONES.map((ms, i) => (
                <li key={ms.year} className="flex">
                  <AriaButton onPress={() => setActive(i)} aria-pressed={active === i} aria-label={\`\${ms.year}: \${ms.title}\`} className="group flex flex-col items-center gap-3 outline-none">
                    <span
                      className={cn(
                        "grid size-[31px] place-items-center rounded-full border-2 bg-background transition-all group-data-[focus-visible]:ring-2 group-data-[focus-visible]:ring-ring",
                        i <= active ? "border-primary" : "border-border group-data-[hovered]:border-foreground/40",
                      )}
                    >
                      <span className={cn("size-2.5 rounded-full transition-all", i === active ? "scale-100 bg-primary" : i < active ? "scale-75 bg-primary/60" : "scale-50 bg-muted-foreground/40")} />
                    </span>
                    <span className={cn("text-sm font-semibold tabular-nums transition-colors", i === active ? "text-foreground" : "text-muted-foreground")}>{ms.year}</span>
                  </AriaButton>
                </li>
              ))}
            </ol>
          </div>
          <div key={m.year} className="mt-8 grid animate-fade-in gap-6 rounded-2xl border bg-card p-6 sm:p-8 md:grid-cols-[1fr_auto] md:items-center">
            <div>
              <p className="font-mono text-xs text-muted-foreground">{m.year}</p>
              <h4 className="mt-1 text-xl font-semibold tracking-tight sm:text-2xl">{m.title}</h4>
              <p className="mt-2 max-w-2xl text-pretty text-muted-foreground">{m.body}</p>
            </div>
            <div className="rounded-xl bg-gradient-to-br from-brand-from/10 to-brand-to/15 px-6 py-5 text-center">
              <p className="text-2xl font-semibold tracking-tight">{m.metric}</p>
              <p className="text-xs text-muted-foreground">milestone</p>
            </div>
          </div>
        </div>

        <div className="mt-24 grid gap-10 lg:grid-cols-12">
          <div className="lg:col-span-4">
            <h3 className="text-3xl font-semibold tracking-tight">What we value</h3>
            <p className="mt-3 text-muted-foreground">Four principles we hire for, promote on and occasionally argue about.</p>
          </div>
          <ul className="grid gap-px overflow-hidden rounded-2xl border bg-border sm:grid-cols-2 lg:col-span-8">
            {VALUES.map((v, i) => (
              <li key={v.title} className="group bg-background p-6 transition-colors hover:bg-muted/40">
                <div className="flex items-center justify-between">
                  <span className="grid size-10 place-items-center rounded-xl bg-primary/10 text-primary"><v.icon className="size-5" /></span>
                  <span className="font-mono text-xs text-muted-foreground">0{i + 1}</span>
                </div>
                <h4 className="mt-5 font-semibold">{v.title}</h4>
                <p className="mt-1.5 text-sm leading-relaxed text-muted-foreground">{v.body}</p>
              </li>
            ))}
          </ul>
        </div>
      </div>
    </section>
  )
}
`;export{e as default};