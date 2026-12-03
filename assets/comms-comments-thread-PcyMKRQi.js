var e=`// SPDX-License-Identifier: MIT
// Copyright (c) 2026 Senova Systems LLC and contributors
"use client"
import * as React from "react"
import { AtSign, Check, CheckCircle2, MessageSquarePlus, MoreHorizontal, RotateCcw, SendHorizontal, SmilePlus } from "@/components/ui/icons"
import { Button } from "@/components/ui/button"
import { Avatar, AvatarGroup } from "@/components/ui/avatar"
import { Badge } from "@/components/ui/badge"
import { TextareaAutosize } from "@/components/ui/textarea-autosize"
import { SegmentedControl, SegmentedControlItem } from "@/components/ui/segmented-control"
import { cn } from "@/lib/utils"
import type { Meta } from "@/lib/meta"

export const meta = {
  title: "Comments: document threads with mentions",
  description: "Document review with anchored comment threads: highlighted passages link to threads in a side rail with replies, @mention suggestions, reactions, resolve and reopen, and an open/resolved filter.",
  category: "Communication",
  tags: ["comments", "threads", "review", "mentions", "collaboration", "resolve", "docs"],
  agent: "Use beside any document or design for review comments. THREADS anchor to text via \`quote\`; replace with your comments API. Typing @ shows PEOPLE suggestions.",
  height: 820,
} satisfies Meta

interface Reply { author: string; text: string; time: string }
interface Thread { id: number; quote: string; resolved?: boolean; replies: Reply[]; likes?: number }

const PEOPLE = ["Maya Chen", "Jonas Weber", "Aisha Bello", "Diego Alvarez"]
const PARAGRAPHS = [
  "Fieldnote helps research teams capture interviews, tag insights and share findings without losing context. This spec covers the new tagging model shipping in Q1.",
  "Tags become first-class objects with owners, descriptions and colors. Any highlight can carry multiple tags, and tags can be nested up to three levels deep.",
  "We'll migrate existing free-text labels automatically. Labels used fewer than three times become suggestions instead of tags, so the taxonomy stays clean.",
  "Search gets a tag facet with counts, and saved views can filter by any combination of tags, owners and date ranges.",
]
const THREADS: Thread[] = [
  { id: 1, quote: "nested up to three levels deep", likes: 2, replies: [
    { author: "Jonas Weber", text: "Three levels feels arbitrary. Do we have evidence customers need more than two?", time: "2h" },
    { author: "Maya Chen", text: "@Jonas Weber 4 of our top 10 accounts already fake a 3rd level with prefixes like “UX/Onboarding/Pain”. Happy to share the export.", time: "1h" },
  ] },
  { id: 2, quote: "Labels used fewer than three times become suggestions", replies: [
    { author: "Aisha Bello", text: "Can admins override this per workspace? Some teams have intentionally rare labels.", time: "45m" },
  ] },
  { id: 3, quote: "saved views can filter", resolved: true, replies: [{ author: "Diego Alvarez", text: "Added the saved-views mock to Figma, page 3.", time: "Yesterday" }] },
]

export default function CommsCommentsThread() {
  const [threads, setThreads] = React.useState(THREADS)
  const [active, setActive] = React.useState<number | null>(1)
  const [view, setView] = React.useState("open")
  const [drafts, setDrafts] = React.useState<Record<number, string>>({})
  const shown = threads.filter((t) => (view === "open" ? !t.resolved : t.resolved))

  const update = (id: number, patch: Partial<Thread>) => setThreads((all) => all.map((t) => (t.id === id ? { ...t, ...patch } : t)))
  const reply = (t: Thread) => {
    const text = drafts[t.id]?.trim()
    if (!text) return
    update(t.id, { replies: [...t.replies, { author: "You", text, time: "now" }] })
    setDrafts({ ...drafts, [t.id]: "" })
  }

  const highlight = (p: string) => {
    for (const t of threads) {
      const i = p.indexOf(t.quote)
      if (i >= 0 && !t.resolved) {
        return <>{p.slice(0, i)}<mark onClick={() => { setActive(t.id); setView("open") }} className={cn("cursor-pointer rounded-sm bg-warning/25 px-0.5 text-inherit transition-colors", active === t.id && "bg-warning/50 ring-2 ring-warning/50")}>{t.quote}</mark>{p.slice(i + t.quote.length)}</>
      }
    }
    return p
  }

  const renderText = (s: string) => s.split(/(@[A-Z][a-z]+ [A-Z][a-z]+)/g).map((part, i) => (part.startsWith("@") ? <span key={i} className="rounded bg-primary/10 px-1 font-medium text-primary">{part}</span> : part))

  return (
    <div className="grid min-h-[820px] bg-background lg:grid-cols-[minmax(0,1fr)_400px]">
      <article className="px-5 py-10 sm:px-12 lg:py-14">
        <div className="mx-auto max-w-2xl">
          <div className="flex flex-wrap items-center gap-3 text-sm text-muted-foreground">
            <Badge variant="warning" dot>In review</Badge><span>Spec · Fieldnote</span>
            <AvatarGroup people={PEOPLE.map((name) => ({ name }))} size="xs" className="ml-auto" />
          </div>
          <h1 className="mt-5 text-3xl font-semibold tracking-tight sm:text-4xl">Tagging model v2</h1>
          <p className="mt-2 text-sm text-muted-foreground">Owner: Maya Chen · Updated 2 hours ago</p>
          <div className="mt-8 grid gap-5 text-[16px] leading-8 text-foreground/90">{PARAGRAPHS.map((p, i) => <p key={i}>{highlight(p)}</p>)}</div>
          <div className="mt-10 rounded-xl border border-dashed p-4 text-sm text-muted-foreground"><MessageSquarePlus className="mr-2 inline size-4" />Select any text to start a new comment thread.</div>
        </div>
      </article>

      <aside aria-label="Comments" className="border-t bg-muted/30 lg:border-l lg:border-t-0">
        <div className="sticky top-0 z-10 flex items-center justify-between gap-3 border-b bg-muted/60 px-4 py-3 backdrop-blur">
          <h2 className="font-semibold tracking-tight">Comments</h2>
          <SegmentedControl aria-label="Show" size="sm" value={view} onChange={setView}>
            <SegmentedControlItem value="open">Open {threads.filter((t) => !t.resolved).length}</SegmentedControlItem>
            <SegmentedControlItem value="resolved">Resolved</SegmentedControlItem>
          </SegmentedControl>
        </div>
        <div className="grid gap-3 p-4">
          {shown.map((t) => {
            const isActive = active === t.id
            const draft = drafts[t.id] ?? ""
            const mention = /@(\\w*)$/.exec(draft)
            const suggestions = mention ? PEOPLE.filter((p) => p.toLowerCase().startsWith(mention[1]!.toLowerCase())) : []
            return (
              <div key={t.id} onClick={() => setActive(t.id)} className={cn("rounded-2xl border bg-card p-4 shadow-xs transition-all", isActive && "border-primary/40 shadow-md ring-1 ring-primary/15")}>
                <div className="flex items-start gap-2">
                  <p className="min-w-0 flex-1 border-l-2 border-warning pl-2 text-xs italic text-muted-foreground line-clamp-2">“{t.quote}”</p>
                  {t.resolved ? (
                    <Button size="xs" variant="ghost" onPress={() => update(t.id, { resolved: false })}><RotateCcw /> Reopen</Button>
                  ) : (
                    <Button size="icon-xs" variant="ghost" aria-label="Resolve thread" onPress={() => update(t.id, { resolved: true })}><CheckCircle2 /></Button>
                  )}
                  <Button size="icon-xs" variant="ghost" aria-label="More"><MoreHorizontal /></Button>
                </div>
                <div className="mt-3 grid gap-4">
                  {t.replies.map((r, i) => (
                    <div key={i} className="flex gap-2.5">
                      <Avatar name={r.author === "You" ? "Sam Rivera" : r.author} size="xs" className="mt-0.5 [&>span]:size-7" />
                      <div className="min-w-0 flex-1">
                        <p className="text-xs"><span className="font-semibold">{r.author}</span> <span className="text-muted-foreground">{r.time}</span></p>
                        <p className="mt-0.5 text-sm leading-relaxed">{renderText(r.text)}</p>
                      </div>
                    </div>
                  ))}
                </div>
                {t.likes ? <Button size="xs" variant="outline" className="mt-3 h-6 rounded-full px-2 font-normal" onPress={() => update(t.id, { likes: (t.likes ?? 0) + 1 })}>👍 {t.likes}</Button> : null}
                {isActive && !t.resolved ? (
                  <div className="relative mt-4">
                    {suggestions.length ? (
                      <ul role="listbox" aria-label="Mention someone" className="absolute bottom-full left-0 z-10 mb-1 w-56 rounded-xl border bg-popover p-1 shadow-lg">
                        {suggestions.map((p) => (
                          <li key={p} role="option" aria-selected={false}><button type="button" onClick={() => setDrafts({ ...drafts, [t.id]: draft.replace(/@\\w*$/, \`@\${p} \`) })} className="flex w-full items-center gap-2 rounded-lg px-2 py-1.5 text-sm hover:bg-accent"><Avatar name={p} size="xs" />{p}</button></li>
                        ))}
                      </ul>
                    ) : null}
                    <div className="flex items-end gap-1 rounded-xl border bg-background p-1.5 focus-within:border-ring focus-within:ring-[3px] focus-within:ring-ring/30">
                      <TextareaAutosize aria-label="Reply" placeholder="Reply, or @ to mention" value={draft} onChange={(v) => setDrafts({ ...drafts, [t.id]: v })} minRows={1} maxRows={5} onKeyDown={(e) => { if (e.key === "Enter" && (e.metaKey || e.ctrlKey)) reply(t) }} className="flex-1" textAreaClassName="border-0 bg-transparent py-1.5 shadow-none data-[focused]:ring-0" />
                      <Button size="icon-xs" variant="ghost" aria-label="Mention" onPress={() => setDrafts({ ...drafts, [t.id]: draft + "@" })}><AtSign /></Button>
                      <Button size="icon-xs" variant="ghost" aria-label="React"><SmilePlus /></Button>
                      <Button size="icon-sm" aria-label="Send reply" isDisabled={!draft.trim()} onPress={() => reply(t)}><SendHorizontal /></Button>
                    </div>
                  </div>
                ) : null}
              </div>
            )
          })}
          {shown.length === 0 ? <div className="flex flex-col items-center gap-2 py-16 text-center text-sm text-muted-foreground"><Check className="size-5" />{view === "open" ? "No open threads. Nice work." : "Nothing resolved yet."}</div> : null}
        </div>
      </aside>
    </div>
  )
}
`;export{e as default};