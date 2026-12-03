var e=`// SPDX-License-Identifier: MIT
// Copyright (c) 2026 Senova Systems LLC and contributors
"use client"
import * as React from "react"
import { Button as AriaButton } from "react-aria-components"
import { ChevronUp, CircleDashed, Clock as Clock3, Lightbulb, MessageSquare, Rocket } from "@/components/ui/icons"
import { Button } from "@/components/ui/button"
import { Input } from "@/components/ui/text-field"
import { cn } from "@/lib/utils"
import type { Meta } from "@/lib/meta"

export const meta = {
  title: "Roadmap: public Now / Next / Later",
  description: "Public product roadmap in three columns with upvoting, comment counts, area labels, progress on in-flight work and an idea submission box.",
  category: "Content",
  tags: ["roadmap", "public roadmap", "feedback", "voting", "now next later", "feature requests"],
  agent: "Use on a public /roadmap page. Replace ITEMS (title, body, column, area, votes, comments, progress). Voting toggles locally and re-sorts by votes; submitted ideas are appended to Later. Wire to your feedback API.",
  height: 1080,
} satisfies Meta

type Col = "now" | "next" | "later"
interface Item { id: string; title: string; body: string; col: Col; area: string; votes: number; comments: number; progress?: number }

const COLUMNS: { id: Col; title: string; hint: string; icon: React.ReactNode; tone: string }[] = [
  { id: "now", title: "Now", hint: "In development", icon: <Rocket className="size-4" />, tone: "text-primary bg-primary/10" },
  { id: "next", title: "Next", hint: "Designing, starting soon", icon: <Clock3 className="size-4" />, tone: "text-info bg-info/12" },
  { id: "later", title: "Later", hint: "Exploring, needs your input", icon: <CircleDashed className="size-4" />, tone: "text-muted-foreground bg-muted" },
]

const ITEMS: Item[] = [
  { id: "1", title: "Recurring tasks", body: "Repeat any task daily, weekly or on custom rules, with smart skipping on holidays.", col: "now", area: "Tasks", votes: 842, comments: 61, progress: 70 },
  { id: "2", title: "Calendar two-way sync", body: "Edit Google and Outlook events from Tempo and see changes instantly.", col: "now", area: "Integrations", votes: 615, comments: 38, progress: 40 },
  { id: "3", title: "Offline mode on mobile", body: "Create and edit tasks with no signal; we'll sync when you're back.", col: "now", area: "Mobile", votes: 431, comments: 22, progress: 85 },
  { id: "4", title: "Shared templates", body: "Publish project templates to your team or the community gallery.", col: "next", area: "Projects", votes: 388, comments: 19 },
  { id: "5", title: "Time blocking", body: "Drag tasks onto your calendar to reserve focus time automatically.", col: "next", area: "Planning", votes: 512, comments: 44 },
  { id: "6", title: "Public API v2", body: "Webhooks, GraphQL and higher rate limits for building on Tempo.", col: "next", area: "Developers", votes: 207, comments: 12 },
  { id: "7", title: "Native Windows app", body: "A real desktop app with global quick-add and system notifications.", col: "later", area: "Desktop", votes: 356, comments: 30 },
  { id: "8", title: "Guest access", body: "Invite clients to a single project without a paid seat.", col: "later", area: "Teams", votes: 298, comments: 27 },
  { id: "9", title: "Habit tracking", body: "Streaks and gentle nudges for the things you do every day.", col: "later", area: "Tasks", votes: 154, comments: 9 },
]

export default function ContentRoadmapPublic() {
  const [items, setItems] = React.useState(ITEMS)
  const [voted, setVoted] = React.useState<Set<string>>(new Set(["5"]))
  const [idea, setIdea] = React.useState("")
  const [justAdded, setJustAdded] = React.useState<string | null>(null)

  const toggle = (id: string) => {
    const on = !voted.has(id)
    setVoted((s) => { const n = new Set(s); if (on) n.add(id); else n.delete(id); return n })
    setItems((list) => list.map((it) => (it.id === id ? { ...it, votes: it.votes + (on ? 1 : -1) } : it)))
  }
  const submit = (e: React.FormEvent) => {
    e.preventDefault()
    const title = idea.trim()
    if (!title) return
    const id = \`idea-\${Date.now()}\`
    setItems((l) => [...l, { id, title, body: "Submitted by you just now. We'll review it this week.", col: "later", area: "Idea", votes: 1, comments: 0 }])
    setVoted((s) => new Set(s).add(id))
    setJustAdded(id)
    setIdea("")
  }

  return (
    <section className="bg-muted/30 px-4 py-20 sm:px-6 lg:py-24">
      <div className="mx-auto max-w-6xl">
        <div className="grid gap-8 lg:grid-cols-[1fr_26rem] lg:items-end">
          <div>
            <p className="text-sm font-medium text-primary">Public roadmap</p>
            <h2 className="mt-3 text-balance text-4xl font-semibold tracking-tight sm:text-5xl">What we're building for Tempo</h2>
            <p className="mt-3 max-w-xl text-lg text-muted-foreground">Vote for what matters to you. The most-voted items move left faster; we update this page every Friday.</p>
          </div>
          <form onSubmit={submit} className="rounded-2xl border bg-card p-4 shadow-xs">
            <label htmlFor="rm-idea" className="flex items-center gap-2 text-sm font-medium"><Lightbulb className="size-4 text-warning" />Suggest a feature</label>
            <div className="mt-3 flex gap-2">
              <Input id="rm-idea" placeholder="e.g. Dark mode for the widget" value={idea} onChange={(e) => setIdea(e.target.value)} className="flex-1" />
              <Button type="submit" isDisabled={!idea.trim()}>Submit</Button>
            </div>
          </form>
        </div>

        <div className="mt-12 grid gap-5 md:grid-cols-3">
          {COLUMNS.map((c) => {
            const list = items.filter((i) => i.col === c.id).sort((a, b) => b.votes - a.votes)
            return (
              <div key={c.id} className="flex flex-col rounded-2xl border bg-background/60 p-2">
                <div className="flex items-center gap-3 px-3 py-3">
                  <span className={cn("grid size-8 place-items-center rounded-lg", c.tone)}>{c.icon}</span>
                  <div className="flex-1">
                    <h3 className="font-semibold leading-tight">{c.title}</h3>
                    <p className="text-xs text-muted-foreground">{c.hint}</p>
                  </div>
                  <span className="text-sm tabular-nums text-muted-foreground">{list.length}</span>
                </div>
                <ul className="flex flex-col gap-2">
                  {list.map((it) => {
                    const on = voted.has(it.id)
                    return (
                      <li key={it.id} className={cn("flex gap-3 rounded-xl border bg-card p-4 shadow-xs transition-shadow hover:shadow-sm", justAdded === it.id && "animate-rise ring-2 ring-primary/30")}>
                        <AriaButton
                          onPress={() => toggle(it.id)}
                          aria-pressed={on}
                          aria-label={\`\${on ? "Remove vote for" : "Upvote"} \${it.title}, \${it.votes} votes\`}
                          className={cn(
                            "flex h-14 w-12 shrink-0 flex-col items-center justify-center rounded-lg border text-xs font-semibold tabular-nums outline-none transition-all data-[pressed]:scale-95 data-[focus-visible]:ring-2 data-[focus-visible]:ring-ring",
                            on ? "border-primary bg-primary text-primary-foreground shadow-sm shadow-primary/30" : "data-[hovered]:border-primary/50 data-[hovered]:text-primary",
                          )}
                        >
                          <ChevronUp className="size-4" />
                          {it.votes}
                        </AriaButton>
                        <div className="min-w-0 flex-1">
                          <p className="font-medium leading-snug">{it.title}</p>
                          <p className="mt-1 text-sm text-muted-foreground">{it.body}</p>
                          {it.progress != null ? (
                            <div className="mt-3 flex items-center gap-2">
                              <div className="h-1.5 flex-1 overflow-hidden rounded-full bg-muted"><div className="h-full rounded-full bg-gradient-to-r from-brand-from to-brand-to" style={{ width: \`\${it.progress}%\` }} /></div>
                              <span className="text-[11px] tabular-nums text-muted-foreground">{it.progress}%</span>
                            </div>
                          ) : null}
                          <div className="mt-3 flex items-center gap-3 text-xs text-muted-foreground">
                            <span className="rounded-md bg-muted px-1.5 py-0.5 font-medium">{it.area}</span>
                            <span className="flex items-center gap-1"><MessageSquare className="size-3" />{it.comments}</span>
                          </div>
                        </div>
                      </li>
                    )
                  })}
                </ul>
              </div>
            )
          })}
        </div>
      </div>
    </section>
  )
}
`;export{e as default};