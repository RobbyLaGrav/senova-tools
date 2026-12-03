var e=`// SPDX-License-Identifier: MIT
// Copyright (c) 2026 Senova Systems LLC and contributors
"use client"
import * as React from "react"
import { Button as AriaButton } from "react-aria-components"
import { Bell, Check, Command, Sparkles, Wrench, Zap } from "@/components/ui/icons"
import { Avatar, AvatarGroup } from "@/components/ui/avatar"
import { Button } from "@/components/ui/button"
import { Input } from "@/components/ui/text-field"
import { cn } from "@/lib/utils"
import { Toaster, toast } from "@/components/ui/toast"
import type { Meta } from "@/lib/meta"

export const meta = {
  title: "Changelog: versioned entries",
  description: "Product changelog with a sticky version rail, New/Improved/Fixed tags, a filter, rich entries with CSS product mockups and contributor avatars, and an email subscribe.",
  category: "Content",
  tags: ["changelog", "release notes", "updates", "versions", "whats new", "product"],
  agent: "Use as a /changelog page. Replace ENTRIES (version, date, title, body, tag, items, visual, authors). Visuals are small CSS mockups keyed by \`visual\`; replace with screenshots. The tag filter and subscribe are client-side.",
  height: 1700,
} satisfies Meta

type Tag = "New" | "Improved" | "Fixed"
interface Entry { version: string; date: string; title: string; body: string; tags: Tag[]; items: string[]; visual?: "palette" | "ai" | "perf"; authors: string[] }

const ENTRIES: Entry[] = [
  { version: "4.8", date: "Nov 26, 2026", title: "Command palette, rebuilt from scratch", body: "The palette now searches everything: issues, docs, people, settings and actions, ranked by what you use most. It opens in under 16ms.", tags: ["New", "Improved"], items: ["Fuzzy matching across 40+ action types", "Recent and pinned commands", "Run actions on the current selection with ⌘↵"], visual: "palette", authors: ["Owen Bennett", "Hana Kobayashi"] },
  { version: "4.7", date: "Nov 12, 2026", title: "Ask Orbit: answers with citations", body: "Ask a question about your workspace and get an answer that links to the exact issues and docs it came from.", tags: ["New"], items: ["Works across projects you can access", "Every sentence is cited", "Admins can disable per workspace"], visual: "ai", authors: ["Noor Haddad", "Priya Raman", "Kenji Moreau"] },
  { version: "4.6.2", date: "Nov 4, 2026", title: "Faster boards on large projects", body: "Boards with more than 5,000 issues now load 3.4× faster thanks to virtualised columns and incremental sync.", tags: ["Improved", "Fixed"], items: ["Virtualised columns", "Fixed: drag preview flicker in Safari", "Fixed: filters reset after reconnecting"], visual: "perf", authors: ["Tomás Reyes"] },
  { version: "4.6", date: "Oct 22, 2026", title: "Small things, all the way down", body: "Thirty-one paper cuts fixed, chosen by votes on our public roadmap.", tags: ["Fixed", "Improved"], items: ["Copy issue link with ⌘⇧C", "Due dates respect your working days", "Fixed: emoji picker clipped on small screens", "Fixed: Markdown tables lose alignment on paste"], authors: ["Mateo Silva", "Felix Novak"] },
]

const tagStyle: Record<Tag, { cls: string; icon: React.ReactNode }> = {
  New: { cls: "bg-primary/10 text-primary", icon: <Sparkles /> },
  Improved: { cls: "bg-info/12 text-info", icon: <Zap /> },
  Fixed: { cls: "bg-success/12 text-success", icon: <Wrench /> },
}

function Visual({ kind }: { kind: NonNullable<Entry["visual"]> }) {
  if (kind === "palette")
    return (
      <div aria-hidden className="relative overflow-hidden rounded-2xl border bg-gradient-to-br from-muted to-background p-6 sm:p-10">
        <div className="mx-auto max-w-md overflow-hidden rounded-xl border bg-popover shadow-xl">
          <div className="flex items-center gap-2 border-b px-4 py-3 text-sm"><Command className="size-4 text-muted-foreground" /><span>assign to me</span><span className="ml-0.5 h-4 w-px animate-blink bg-foreground" /></div>
          <div className="p-1.5 text-sm">
            {["Assign to me", "Assign to…", "Move to In Progress", "Copy issue link"].map((t, i) => (
              <div key={t} className={cn("flex items-center justify-between rounded-md px-3 py-2", i === 0 && "bg-accent")}>
                <span>{t}</span>
                {i === 0 ? <kbd className="rounded border bg-background px-1.5 font-mono text-[10px]">↵</kbd> : null}
              </div>
            ))}
          </div>
        </div>
      </div>
    )
  if (kind === "ai")
    return (
      <div aria-hidden className="rounded-2xl border bg-card p-5 sm:p-6">
        <div className="ml-auto w-fit max-w-[80%] rounded-2xl rounded-br-sm bg-primary px-4 py-2 text-sm text-primary-foreground">Why did the October release slip?</div>
        <div className="mt-3 flex gap-3">
          <span className="grid size-7 shrink-0 place-items-center rounded-full bg-gradient-to-br from-brand-from to-brand-to text-white"><Sparkles className="size-3.5" /></span>
          <div className="space-y-2 text-sm">
            <p>Two blockers held it up: the billing migration <span className="rounded bg-muted px-1 font-mono text-xs">ORB-1182</span> ran 9 days over, and QA found a sync regression <span className="rounded bg-muted px-1 font-mono text-xs">ORB-1204</span>.</p>
            <div className="flex gap-1.5">{["Release retro", "ORB-1182", "ORB-1204"].map((c, i) => <span key={c} className="rounded-full border px-2 py-0.5 text-[11px] text-muted-foreground">[{i + 1}] {c}</span>)}</div>
          </div>
        </div>
      </div>
    )
  return (
    <div aria-hidden className="grid grid-cols-2 gap-3 rounded-2xl border bg-card p-5 sm:p-6">
      {[{ l: "Before", v: "2.9s", w: "100%", c: "bg-muted-foreground/40" }, { l: "After", v: "0.85s", w: "29%", c: "bg-success" }].map((r) => (
        <div key={r.l} className="col-span-2 grid grid-cols-[4rem_1fr_3.5rem] items-center gap-3 text-sm">
          <span className="text-muted-foreground">{r.l}</span>
          <span className="h-3 rounded-full bg-muted"><span className={cn("block h-full rounded-full", r.c)} style={{ width: r.w }} /></span>
          <span className="text-right font-mono text-xs">{r.v}</span>
        </div>
      ))}
    </div>
  )
}

export default function ContentChangelog() {
  const [filter, setFilter] = React.useState<Tag | "All">("All")
  const [email, setEmail] = React.useState("")
  const [subscribed, setSubscribed] = React.useState(false)
  const [refresh, setRefresh] = React.useState(0)
  const entries = ENTRIES.filter((e) => filter === "All" || e.tags.includes(filter))

  return (
    <section className="bg-background px-4 py-20 sm:px-6 lg:py-24">
      <div className="mx-auto max-w-5xl">
        <div className="flex flex-col gap-8 md:flex-row md:items-end md:justify-between">
          <div>
            <h2 className="text-4xl font-semibold tracking-tight sm:text-5xl">Changelog</h2>
            <p className="mt-3 max-w-md text-lg text-muted-foreground">New features, improvements and fixes, shipped every week to Orbit.</p>
          </div>
          <form
            onSubmit={(e) => { e.preventDefault(); if (/^[^@\\s]+@[^@\\s]+\\.[^@\\s]+$/.test(email)) { setSubscribed(true); toast.success("Subscribed to the changelog", { description: \`Updates go to \${email}.\` }) } else toast.error("Enter a valid email address", { description: "For example you@company.com" }) }}
            className="flex w-full max-w-sm gap-2"
          >
            {subscribed ? (
              <p className="flex h-9 items-center gap-2 text-sm text-success"><Check className="size-4" /> You'll get the next update in your inbox.</p>
            ) : (
              <>
                <Input aria-label="Email address" type="email" placeholder="you@company.com" value={email} onChange={(e) => setEmail(e.target.value)} className="flex-1" />
                <Button type="submit"><Bell />Subscribe</Button>
              </>
            )}
          </form>
        </div>

        <div role="group" aria-label="Filter updates" className="mt-10 flex gap-1.5">
          {(["All", "New", "Improved", "Fixed"] as const).map((t) => (
            <AriaButton key={t} onPress={() => { setFilter(t); setRefresh((n) => n + 1) }} aria-pressed={filter === t} className={cn("h-8 rounded-full border px-3 text-sm font-medium outline-none transition-colors data-[focus-visible]:ring-2 data-[focus-visible]:ring-ring", filter === t ? "border-transparent bg-foreground text-background" : "text-muted-foreground data-[hovered]:text-foreground")}>
              {t}
            </AriaButton>
          ))}
        </div>

        <ol key={refresh} className="mt-12">
          {entries.map((e, i) => (
            <li key={e.version} className="relative grid animate-fade-in gap-4 pb-16 md:grid-cols-[11rem_minmax(0,1fr)] md:gap-10">
              <div className="md:sticky md:top-8 md:self-start">
                <span className="inline-flex items-center rounded-md border bg-card px-2 py-0.5 font-mono text-sm font-semibold">v{e.version}</span>
                <p className="mt-2 text-sm text-muted-foreground">{e.date}</p>
              </div>
              <div className={cn("relative md:border-l md:pl-10", i === entries.length - 1 && "md:border-l-transparent")}>
                <span aria-hidden className="absolute -left-[5px] top-2 hidden size-[9px] rounded-full bg-primary ring-4 ring-background md:block" />
                <div className="flex flex-wrap gap-1.5">
                  {e.tags.map((t) => <span key={t} className={cn("inline-flex items-center gap-1 rounded-full px-2 py-0.5 text-xs font-medium [&_svg]:size-3", tagStyle[t].cls)}>{tagStyle[t].icon}{t}</span>)}
                </div>
                <h3 className="mt-3 text-2xl font-semibold tracking-tight">{e.title}</h3>
                <p className="mt-2 max-w-2xl text-pretty text-muted-foreground">{e.body}</p>
                {e.visual ? <div className="mt-6"><Visual kind={e.visual} /></div> : null}
                <ul className="mt-6 space-y-2">
                  {e.items.map((it) => (
                    <li key={it} className="flex items-start gap-2.5 text-sm"><Check className="mt-0.5 size-4 shrink-0 text-muted-foreground" />{it}</li>
                  ))}
                </ul>
                <div className="mt-6 flex items-center gap-2 text-xs text-muted-foreground">
                  {e.authors.length > 1 ? <AvatarGroup people={e.authors.map((name) => ({ name }))} size="xs" /> : <Avatar name={e.authors[0]} size="xs" />}
                  Shipped by {e.authors.join(", ")}
                </div>
              </div>
            </li>
          ))}
        </ol>
      </div>
      <Toaster />
    </section>
  )
}
`;export{e as default};