var e=`// SPDX-License-Identifier: MIT
// Copyright (c) 2026 Senova Systems LLC and contributors
"use client"
import * as React from "react"
import { Form } from "react-aria-components"
import { ArrowRight, Bell, Bug, Rss, Sparkles, Wrench, Zap } from "@/components/ui/icons"
import { Button } from "@/components/ui/button"
import { Badge } from "@/components/ui/badge"
import { Avatar } from "@/components/ui/avatar"
import { Input } from "@/components/ui/text-field"
import { ToggleGroup, ToggleGroupItem } from "@/components/ui/toggle-group"
import { cn } from "@/lib/utils"
import { Toaster, toast } from "@/components/ui/toast"
import type { Meta } from "@/lib/meta"

export const meta = {
  title: "Announcements: changelog feed with reactions",
  description: "A product changelog and announcements feed: dated timeline entries with type badges, visual hero cards, bullet changes, author, emoji reactions and a type filter plus subscribe box.",
  category: "Communication",
  tags: ["changelog", "announcements", "release notes", "updates", "feed", "reactions", "what's new"],
  agent: "Use as /changelog or an in-app What's new page. Replace POSTS (type, title, body, bullets, art) with your releases; reactions are local state, persist them via your API.",
  height: 900,
} satisfies Meta

type Kind = "feature" | "improvement" | "fix"
interface Post { id: number; date: string; version: string; kind: Kind; title: string; body: string; bullets?: string[]; art?: string; author: string; reactions: Record<string, number> }

const KINDS: Record<Kind, { label: string; icon: typeof Zap; badge: "soft" | "info" | "success" }> = {
  feature: { label: "New", icon: Sparkles, badge: "soft" },
  improvement: { label: "Improved", icon: Wrench, badge: "info" },
  fix: { label: "Fixed", icon: Bug, badge: "success" },
}
const POSTS: Post[] = [
  { id: 1, date: "Nov 26, 2026", version: "v4.12", kind: "feature", title: "Automations, now with branching", body: "Build workflows that take different paths based on any field. Route high-value leads to sales, everything else to nurture, in one automation.", art: "from-brand-from to-brand-to", author: "Maya Chen",
    bullets: ["If / else branches with up to 5 conditions", "Test runs show exactly which path each record took", "Templates for lead routing and ticket triage"], reactions: { "🎉": 48, "🔥": 31, "❤️": 12 } },
  { id: 2, date: "Nov 19, 2026", version: "v4.11", kind: "improvement", title: "Search is 4× faster", body: "We rebuilt search on a new index. Results now appear as you type, even in workspaces with millions of records.", author: "Jonas Weber",
    bullets: ["Median query time down from 380ms to 90ms", "Typo tolerance and synonyms", "Filter by owner and date right from the search bar"], reactions: { "⚡": 64, "🙌": 22 } },
  { id: 3, date: "Nov 12, 2026", version: "v4.10.2", kind: "fix", title: "Calendar sync and export fixes", body: "A round of reliability fixes based on your reports.", author: "Aisha Bello",
    bullets: ["Recurring events no longer duplicate after a timezone change", "CSV exports keep leading zeros in ZIP codes", "Fixed a crash when pasting tables from Excel"], reactions: { "👍": 19 } },
  { id: 4, date: "Nov 5, 2026", version: "v4.10", kind: "feature", title: "Dark mode, finally", body: "Easy on the eyes and carefully tuned for contrast. Follows your system setting or pick it in Preferences.", art: "from-zinc-700 to-zinc-950", author: "Diego Alvarez", reactions: { "🌙": 88, "🎉": 40, "❤️": 27 } },
]

export default function CommsAnnouncements() {
  const [filter, setFilter] = React.useState<Set<string>>(new Set(["all"]))
  const [mine, setMine] = React.useState<Record<string, boolean>>({ "1🎉": true })
  const [posts, setPosts] = React.useState(POSTS)
  const [subscribed, setSubscribed] = React.useState(false)
  const active = [...filter][0] ?? "all"
  const shown = posts.filter((p) => active === "all" || p.kind === active)

  const react = (id: number, e: string) => {
    const key = \`\${id}\${e}\`
    const on = !mine[key]
    setMine({ ...mine, [key]: on })
    setPosts((all) => all.map((p) => (p.id === id ? { ...p, reactions: { ...p.reactions, [e]: (p.reactions[e] ?? 0) + (on ? 1 : -1) } } : p)))
  }

  return (
    <div className="min-h-[900px] bg-background px-4 py-12 sm:px-8 sm:py-16">
      <div className="mx-auto max-w-3xl">
        <div className="flex flex-wrap items-end justify-between gap-4">
          <div>
            <p className="flex items-center gap-2 text-sm font-medium text-primary"><Bell className="size-4" />What's new at Orbit</p>
            <h1 className="mt-2 text-4xl font-semibold tracking-tight">Changelog</h1>
          </div>
          <Button variant="outline" size="sm" onPress={() => { void navigator.clipboard?.writeText("https://orbit.app/changelog/rss.xml").catch(() => {}); toast.success("RSS feed URL copied", { description: "Paste it into your feed reader." }) }}><Rss /> RSS</Button>
        </div>

        <div className="mt-8 flex flex-wrap items-center justify-between gap-4 rounded-2xl border bg-muted/40 p-4">
          <ToggleGroup aria-label="Filter by type" selectionMode="single" disallowEmptySelection selectedKeys={filter} onSelectionChange={(k) => setFilter(new Set([...k].map(String)))} className="max-w-full overflow-x-auto">
            <ToggleGroupItem id="all">All</ToggleGroupItem>
            <ToggleGroupItem id="feature">New</ToggleGroupItem>
            <ToggleGroupItem id="improvement">Improved</ToggleGroupItem>
            <ToggleGroupItem id="fix">Fixed</ToggleGroupItem>
          </ToggleGroup>
          {subscribed ? <p className="text-sm text-success">Subscribed. See you next release ✨</p> : (
            <Form onSubmit={(e) => { e.preventDefault(); setSubscribed(true) }} className="flex w-full gap-2 sm:w-auto">
              <Input aria-label="Email" type="email" required placeholder="you@company.com" className="h-8 sm:w-52" />
              <Button type="submit" size="sm">Subscribe</Button>
            </Form>
          )}
        </div>

        <ol className="relative mt-12">
          <span aria-hidden className="absolute bottom-0 left-[7px] top-2 w-px bg-border sm:left-[143px]" />
          {shown.map((p) => {
            const K = KINDS[p.kind]
            return (
              <li key={p.id} className="relative grid gap-3 pb-14 pl-8 last:pb-0 sm:grid-cols-[120px_1fr] sm:gap-12 sm:pl-0">
                <div className="sm:pt-0.5 sm:text-right">
                  <span aria-hidden className="absolute left-0 top-1.5 size-[15px] rounded-full border-4 border-background bg-primary sm:left-[136px]" />
                  <time className="text-sm font-medium">{p.date}</time>
                  <p className="font-mono text-xs text-muted-foreground">{p.version}</p>
                </div>
                <article className="min-w-0">
                  <Badge variant={K.badge}><K.icon />{K.label}</Badge>
                  <h2 className="mt-3 text-xl font-semibold tracking-tight sm:text-2xl">{p.title}</h2>
                  {p.art ? (
                    <div className={cn("relative mt-5 aspect-[16/8] overflow-hidden rounded-2xl bg-gradient-to-br p-5 shadow-sm", p.art)}>
                      <div className="absolute inset-x-6 bottom-0 top-8 rounded-t-xl border border-white/20 bg-white/10 p-4 backdrop-blur-sm sm:inset-x-12">
                        <div className="flex gap-1.5">{[0, 1, 2].map((i) => <span key={i} className="size-2 rounded-full bg-white/50" />)}</div>
                        <div className="mt-4 grid gap-2"><span className="h-2 w-1/3 rounded bg-white/60" /><span className="h-2 w-2/3 rounded bg-white/30" /><span className="h-2 w-1/2 rounded bg-white/30" /></div>
                        <div className="mt-4 flex gap-2"><span className="h-8 w-24 rounded-lg bg-white/25" /><ArrowRight className="mt-2 size-4 text-white/60" /><span className="h-8 w-20 rounded-lg bg-white/40" /></div>
                      </div>
                    </div>
                  ) : null}
                  <p className="mt-4 leading-relaxed text-muted-foreground">{p.body}</p>
                  {p.bullets ? <ul className="mt-3 grid gap-1.5 text-sm">{p.bullets.map((b) => <li key={b} className="flex gap-2"><span className="mt-2 size-1 shrink-0 rounded-full bg-foreground/50" />{b}</li>)}</ul> : null}
                  <div className="mt-5 flex flex-wrap items-center gap-2">
                    {Object.entries(p.reactions).filter(([, n]) => n > 0).map(([e, n]) => (
                      <Button key={e} size="xs" variant="outline" aria-pressed={!!mine[\`\${p.id}\${e}\`]} onPress={() => react(p.id, e)} className={cn("h-7 rounded-full px-2.5 font-normal tabular-nums", mine[\`\${p.id}\${e}\`] && "border-primary/40 bg-primary/10 text-primary")}>{e} {n}</Button>
                    ))}
                    <span className="ml-auto flex items-center gap-2 text-xs text-muted-foreground"><Avatar name={p.author} size="xs" />{p.author}</span>
                  </div>
                </article>
              </li>
            )
          })}
        </ol>
      </div>
      <Toaster />
    </div>
  )
}
`;export{e as default};