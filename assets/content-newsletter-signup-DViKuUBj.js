var e=`// SPDX-License-Identifier: MIT
// Copyright (c) 2026 Senova Systems LLC and contributors
"use client"
import * as React from "react"
import { Form, ToggleButton } from "react-aria-components"
import { ArrowRight, Check, Inbox, MailCheck } from "@/components/ui/icons"
import { Button } from "@/components/ui/button"
import { Input } from "@/components/ui/text-field"
import { AvatarGroup } from "@/components/ui/avatar"
import { cn } from "@/lib/utils"
import { Toaster, toast } from "@/components/ui/toast"
import type { Meta } from "@/lib/meta"

export const meta = {
  title: "Newsletter: topic picker with issue preview",
  description: "Newsletter signup page with selectable topic lists, weekly/monthly frequency, a validated email form with success state, and a realistic preview of this week's issue in an inbox frame.",
  category: "Content",
  tags: ["newsletter", "subscribe", "email", "signup", "digest", "topics", "preferences"],
  agent: "Use as a dedicated newsletter page or a large section. Replace LISTS, the ISSUE preview and copy. Topic toggles and frequency are local state; send them with the email on submit.",
  height: 860,
} satisfies Meta

const LISTS = [
  { id: "product", label: "Product updates", detail: "Monthly" },
  { id: "eng", label: "Engineering deep-dives", detail: "2× a month" },
  { id: "design", label: "Design notes", detail: "Monthly" },
  { id: "events", label: "Events & webinars", detail: "As announced" },
]

const ISSUE = {
  number: 87,
  subject: "The 4-day sprint, faster search, and a field guide to estimates",
  items: [
    { tag: "Essay", title: "We tried 4-day sprints for a quarter. Here's the data." },
    { tag: "Product", title: "Search is now 3× faster and understands typos" },
    { tag: "Guide", title: "A field guide to estimates nobody hates" },
  ],
}

export default function ContentNewsletterSignup() {
  const [topics, setTopics] = React.useState<Set<string>>(new Set(["product", "eng"]))
  const [freq, setFreq] = React.useState<"weekly" | "monthly">("weekly")
  const [pulse, setPulse] = React.useState(0)
  const [done, setDone] = React.useState<string | null>(null)

  const toggle = (id: string, on: boolean) => setTopics((s) => { const n = new Set(s); if (on) n.add(id); else n.delete(id); return n })

  return (
    <section className="relative isolate overflow-hidden bg-background px-4 py-20 sm:px-6 lg:py-24">
      <div aria-hidden className="absolute inset-x-0 top-0 -z-10 h-[420px]" style={{ background: "radial-gradient(60% 100% at 50% 0%, color-mix(in oklab, var(--color-brand-from) 14%, transparent), transparent)" }} />
      <div className="mx-auto grid max-w-6xl items-center gap-14 lg:grid-cols-2">
        <div>
          <span className="inline-flex items-center gap-2 rounded-full border bg-card px-3 py-1 text-xs font-medium text-muted-foreground"><Inbox className="size-3.5" />Issue #{ISSUE.number} out Thursday</span>
          <h2 className="mt-5 text-balance font-display text-5xl leading-[1.02] tracking-tight sm:text-6xl">The Fieldnote Letter</h2>
          <p className="mt-4 max-w-md text-pretty text-lg text-muted-foreground">One thoughtful email about building calm, focused teams. No growth hacks, no tracking pixels, unsubscribe in one click.</p>

          {done ? (
            <div className="mt-10 animate-fade-in rounded-2xl border bg-card p-6">
              <MailCheck className="size-7 text-success" />
              <p className="mt-3 text-lg font-semibold tracking-tight">Check your inbox to confirm</p>
              <p className="mt-1 text-sm text-muted-foreground">We sent a confirmation link to <span className="font-medium text-foreground">{done}</span>. You chose {topics.size} {topics.size === 1 ? "list" : "lists"}, delivered {freq}.</p>
              <Button variant="ghost" size="sm" className="-ml-3 mt-4" onPress={() => setDone(null)}>Use a different email</Button>
            </div>
          ) : (
            <Form
              className="mt-10"
              onSubmit={(e) => { e.preventDefault(); setDone(String(new FormData(e.currentTarget).get("email"))) }}
            >
              <fieldset>
                <legend className="text-sm font-medium">Choose what you'd like to read</legend>
                <div className="mt-3 grid gap-2 sm:grid-cols-2">
                  {LISTS.map((l) => (
                    <ToggleButton
                      key={l.id}
                      isSelected={topics.has(l.id)}
                      onChange={(on) => toggle(l.id, on)}
                      className="group flex items-center gap-3 rounded-xl border bg-card px-3.5 py-3 text-left outline-none transition-colors data-[hovered]:border-foreground/25 data-[selected]:border-primary/50 data-[selected]:bg-primary/[0.04] data-[focus-visible]:ring-2 data-[focus-visible]:ring-ring"
                    >
                      <span className="grid size-5 shrink-0 place-items-center rounded-md border transition-colors group-data-[selected]:border-primary group-data-[selected]:bg-primary group-data-[selected]:text-primary-foreground">
                        <Check className="size-3.5 opacity-0 group-data-[selected]:opacity-100" />
                      </span>
                      <span className="min-w-0">
                        <span className="block text-sm font-medium">{l.label}</span>
                        <span className="block text-xs text-muted-foreground">{l.detail}</span>
                      </span>
                    </ToggleButton>
                  ))}
                </div>
              </fieldset>
              <div className="mt-5 flex flex-wrap items-center gap-3 text-sm">
                <span className="text-muted-foreground">Digest</span>
                <div role="radiogroup" aria-label="Frequency" className="flex rounded-lg bg-muted p-0.5">
                  {(["weekly", "monthly"] as const).map((f) => (
                    <button key={f} type="button" role="radio" aria-checked={freq === f} onClick={() => { setFreq(f); setPulse((p) => p + 1) }} className={cn("rounded-md px-3 py-1 text-sm font-medium capitalize outline-none transition-all focus-visible:ring-2 focus-visible:ring-ring", freq === f ? "bg-background shadow-sm" : "text-muted-foreground hover:text-foreground")}>
                      {f}
                    </button>
                  ))}
                </div>
                <span key={pulse} className={cn("text-xs text-muted-foreground", pulse > 0 && "animate-fade-in")}>{freq === "weekly" ? "Thursdays, 8am" : "First Monday of the month"}</span>
              </div>
              <div className="mt-6 flex flex-col gap-2 sm:flex-row">
                <Input name="email" type="email" required aria-label="Email address" placeholder="you@example.com" className="h-11 w-full sm:flex-1" />
                <Button type="submit" size="lg" className="h-11" isDisabled={topics.size === 0}>Subscribe<ArrowRight /></Button>
              </div>
              <div className="mt-5 flex items-center gap-3 text-sm text-muted-foreground">
                <AvatarGroup people={["Ana Duarte", "Ben Ito", "Cleo Park", "Dev Shah"].map((name) => ({ name }))} size="xs" />
                Read by 21,400 founders, designers and engineers
              </div>
            </Form>
          )}
        </div>

        <div className="relative">
          <div aria-hidden className="absolute -inset-4 -z-10 rotate-2 rounded-[2rem] bg-gradient-to-br from-brand-from/15 to-brand-to/20" />
          <div className="overflow-hidden rounded-2xl border bg-card shadow-xl">
            <div className="flex items-center gap-3 border-b px-5 py-4">
              <span className="grid size-9 place-items-center rounded-full bg-foreground font-display text-lg text-background">F</span>
              <div className="min-w-0 flex-1 text-sm">
                <p className="flex justify-between gap-2"><span className="font-semibold">The Fieldnote Letter</span><span className="text-xs text-muted-foreground">Thu 8:00</span></p>
                <p className="truncate text-muted-foreground">{ISSUE.subject}</p>
              </div>
            </div>
            <div className="p-6 sm:p-8">
              <p className="font-mono text-xs uppercase tracking-widest text-muted-foreground">Issue {ISSUE.number}</p>
              <p className="mt-3 font-display text-3xl leading-tight">Good morning. This week: slower sprints that shipped more.</p>
              <div aria-hidden className="mt-6 h-36 rounded-xl bg-gradient-to-br from-chart-2/40 via-chart-1/25 to-chart-4/30" />
              <ol className="mt-6 divide-y">
                {ISSUE.items.map((it, i) => (
                  <li key={it.title} className="flex items-baseline gap-4 py-3">
                    <span className="font-mono text-xs text-muted-foreground">0{i + 1}</span>
                    <span className="flex-1 text-sm font-medium">{it.title}</span>
                    <span className="rounded-full bg-muted px-2 py-0.5 text-[11px] text-muted-foreground">{it.tag}</span>
                  </li>
                ))}
              </ol>
            </div>
          </div>
        </div>
      </div>
      <Toaster />
    </section>
  )
}
`;export{e as default};