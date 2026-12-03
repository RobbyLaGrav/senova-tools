var e=`// SPDX-License-Identifier: MIT
// Copyright (c) 2026 Senova Systems LLC and contributors
"use client"
import * as React from "react"
import { Bold, Check, CheckCheck, Heading2, Italic, Link2, List, Quote, Redo2, Sparkles, Undo2, Wand2, X } from "@/components/ui/icons"
import { Button } from "@/components/ui/button"
import { Toolbar, ToolbarButton, ToolbarGroup, ToolbarSeparator, ToolbarToggle } from "@/components/ui/toolbar"
import { ProgressCircle } from "@/components/ui/progress-circle"
import { Badge } from "@/components/ui/badge"
import { SegmentedControl, SegmentedControlItem } from "@/components/ui/segmented-control"
import { cn } from "@/lib/utils"
import { Toaster, toast } from "@/components/ui/toast"
import type { Meta } from "@/lib/meta"

export const meta = {
  title: "Writing assistant: editor with AI suggestions",
  description: "A document editor with inline highlighted issues and an AI suggestions sidebar: each card shows a word-level diff with accept or dismiss, a live writing score and tone goals.",
  category: "AI",
  tags: ["ai", "writing", "editor", "grammar", "suggestions", "diff", "copilot", "grammarly"],
  agent: "Use for AI-assisted editing. Replace SUGGESTIONS with your model's edits ({ find, replace, kind, reason }); accepting replaces the text in the document.",
  height: 800,
} satisfies Meta

type Kind = "Clarity" | "Grammar" | "Tone" | "Concision"
interface Suggestion { id: number; kind: Kind; find: string; replace: string; reason: string }

const DOC = [
  "Last quarter, our team have shipped the new onboarding flow, which in our opinion is basically a lot better than the old one.",
  "Activation went up from 31% to 44%, and we think that this is due to the fact that new users now see their first dashboard within two minutes.",
  "Going forward we want to try and utilize the same approach for the billing pages, which are honestly kind of confusing right now.",
]
const SUGGESTIONS: Suggestion[] = [
  { id: 1, kind: "Grammar", find: "our team have shipped", replace: "our team shipped", reason: "Use a singular verb with “team” and simple past for a finished action." },
  { id: 2, kind: "Concision", find: "which in our opinion is basically a lot better than", replace: "a clear improvement over", reason: "Hedging words weaken the claim. The numbers below already prove it." },
  { id: 3, kind: "Concision", find: "due to the fact that", replace: "because", reason: "Wordy phrase; “because” says the same thing." },
  { id: 4, kind: "Clarity", find: "try and utilize", replace: "use", reason: "“Utilize” is rarely clearer than “use”, and “try and” is informal." },
  { id: 5, kind: "Tone", find: "which are honestly kind of confusing right now", replace: "where users currently get stuck", reason: "More specific and less casual for a stakeholder update." },
]
const KIND_STYLE: Record<Kind, { badge: "info" | "destructive" | "warning" | "success"; mark: string }> = {
  Clarity: { badge: "info", mark: "decoration-info bg-info/10" },
  Grammar: { badge: "destructive", mark: "decoration-destructive bg-destructive/10" },
  Tone: { badge: "warning", mark: "decoration-warning bg-warning/15" },
  Concision: { badge: "success", mark: "decoration-success bg-success/10" },
}

type Fmt = { heading?: boolean; bold?: boolean; italic?: boolean; link?: boolean; list?: boolean; quote?: boolean }
type Snap = { doc: string[]; open: Suggestion[]; fmts: Record<number, Fmt> }

function Paragraph({ text, open, active, onFocus, fmt = {}, selected, onSelect }: { text: string; open: Suggestion[]; active: number | null; onFocus: (id: number) => void; fmt?: Fmt; selected?: boolean; onSelect?: () => void }) {
  const nodes: React.ReactNode[] = []
  let rest = text
  let k = 0
  while (rest) {
    const hits = open.map((s) => ({ s, i: rest.indexOf(s.find) })).filter((h) => h.i >= 0).sort((a, b) => a.i - b.i)
    const h = hits[0]
    if (!h) { nodes.push(rest); break }
    nodes.push(rest.slice(0, h.i))
    nodes.push(
      <mark
        key={k++}
        role="button"
        tabIndex={0}
        onClick={(e) => { e.stopPropagation(); onSelect?.(); onFocus(h.s.id) }}
        onKeyDown={(e) => { if (e.key === "Enter" || e.key === " ") { e.preventDefault(); onFocus(h.s.id) } }}
        className={cn("cursor-pointer rounded-sm text-inherit underline decoration-2 underline-offset-4 transition-colors", KIND_STYLE[h.s.kind].mark, active === h.s.id && "ring-2 ring-primary/40")}
      >
        {h.s.find}
      </mark>,
    )
    rest = rest.slice(h.i + h.s.find.length)
  }
  const cls = cn("leading-8 transition-colors", fmt.bold && "font-semibold text-foreground", fmt.italic && "italic", fmt.link && "text-primary underline decoration-primary/40 underline-offset-4", fmt.heading && "font-display text-2xl leading-snug tracking-tight text-foreground", selected && "-mx-2 rounded-md bg-primary/[0.04] px-2")
  const body = fmt.heading ? <h2 onClick={onSelect} className={cls}>{nodes}</h2> : <p onClick={onSelect} className={cls}>{nodes}</p>
  if (fmt.list) return <ul className="list-disc pl-6 marker:text-muted-foreground"><li>{body}</li></ul>
  if (fmt.quote) return <blockquote className="border-l-4 border-primary/40 pl-4 text-muted-foreground">{body}</blockquote>
  return body
}

export default function AiWritingAssistant() {
  const [doc, setDoc] = React.useState(DOC)
  const [open, setOpen] = React.useState(SUGGESTIONS)
  const [active, setActive] = React.useState<number | null>(1)
  const [goal, setGoal] = React.useState("formal")
  const [fmts, setFmts] = React.useState<Record<number, Fmt>>({})
  const [sel, setSel] = React.useState<number | null>(null)
  const [past, setPast] = React.useState<Snap[]>([])
  const [future, setFuture] = React.useState<Snap[]>([])
  const snap = (): Snap => ({ doc, open, fmts })
  const remember = () => { setPast((p) => [...p.slice(-49), snap()]); setFuture([]) }
  const restore = (s: Snap) => { setDoc(s.doc); setOpen(s.open); setFmts(s.fmts) }
  const undo = () => { const s = past[past.length - 1]; if (!s) return toast("Nothing to undo"); setFuture((f) => [snap(), ...f]); setPast((p) => p.slice(0, -1)); restore(s) }
  const redo = () => { const s = future[0]; if (!s) return toast("Nothing to redo"); setPast((p) => [...p, snap()]); setFuture((f) => f.slice(1)); restore(s) }
  const target = sel ?? 0
  const cur = fmts[target] ?? {}
  const format = (key: keyof Fmt) => {
    remember()
    setSel(target)
    setFmts((f) => {
      const was = f[target] ?? {}
      const next: Fmt = { ...was, [key]: !was[key] }
      if (key === "list" && next.list) next.quote = false
      if (key === "quote" && next.quote) next.list = false
      return { ...f, [target]: next }
    })
  }
  const resolved = SUGGESTIONS.length - open.length
  const score = 68 + resolved * 6

  const accept = (s: Suggestion) => {
    remember()
    setDoc((d) => d.map((p) => p.replace(s.find, s.replace)))
    setOpen((o) => o.filter((x) => x.id !== s.id))
  }
  const dismiss = (s: Suggestion) => { remember(); setOpen((o) => o.filter((x) => x.id !== s.id)) }
  const words = doc.join(" ").split(/\\s+/).length

  return (
    <div className="flex min-h-[800px] flex-col bg-background lg:flex-row">
      <div className="flex min-w-0 flex-1 flex-col">
        <div className="flex flex-wrap items-center gap-3 border-b px-4 py-3 sm:px-6">
          <span className="flex items-center gap-2 text-sm font-semibold tracking-tight"><span className="flex size-6 items-center justify-center rounded-md bg-primary text-primary-foreground"><Wand2 className="size-3.5" /></span>Quill</span>
          <span className="text-sm text-muted-foreground">/ Q3 product update</span>
          <Badge variant="outline" size="sm" className="ml-auto">Saved</Badge>
        </div>
        <div className="border-b px-3 py-2 sm:px-6">
          <Toolbar aria-label="Formatting" variant="ghost">
            <ToolbarGroup aria-label="History"><ToolbarButton tooltip="Undo" shortcut="⌘Z" onPress={undo}><Undo2 /></ToolbarButton><ToolbarButton tooltip="Redo" shortcut="⇧⌘Z" onPress={redo}><Redo2 /></ToolbarButton></ToolbarGroup>
            <ToolbarSeparator />
            <ToolbarGroup aria-label="Text"><ToolbarToggle tooltip="Heading" isSelected={!!cur.heading} onChange={() => format("heading")}><Heading2 /></ToolbarToggle><ToolbarToggle tooltip="Bold" shortcut="⌘B" isSelected={!!cur.bold} onChange={() => format("bold")}><Bold /></ToolbarToggle><ToolbarToggle tooltip="Italic" shortcut="⌘I" isSelected={!!cur.italic} onChange={() => format("italic")}><Italic /></ToolbarToggle></ToolbarGroup>
            <ToolbarSeparator />
            <ToolbarGroup aria-label="Insert"><ToolbarButton tooltip="Link" aria-pressed={!!cur.link} onPress={() => format("link")}><Link2 /></ToolbarButton><ToolbarButton tooltip="List" aria-pressed={!!cur.list} onPress={() => format("list")}><List /></ToolbarButton><ToolbarButton tooltip="Quote" aria-pressed={!!cur.quote} onPress={() => format("quote")}><Quote /></ToolbarButton></ToolbarGroup>
          </Toolbar>
        </div>
        <article className="mx-auto w-full max-w-2xl flex-1 px-5 py-10 sm:px-8 sm:py-14">
          <p className="text-xs font-medium uppercase tracking-wider text-muted-foreground">Internal memo · Nov 28, 2026</p>
          <h1 className="mt-3 font-display text-4xl tracking-tight">Onboarding results and what's next</h1>
          <div className="mt-8 grid gap-5 text-[17px] text-foreground/90">
            {doc.map((p, i) => <Paragraph key={i} text={p} open={open} active={active} onFocus={(id) => setActive((a) => (a === id ? null : id))} fmt={fmts[i]} selected={sel === i} onSelect={() => setSel(i)} />)}
          </div>
          <p className="mt-10 text-xs text-muted-foreground tabular-nums">{words} words · {Math.max(1, Math.round(words / 200))} min read</p>
        </article>
      </div>

      <aside aria-label="AI suggestions" className="flex w-full flex-col border-t bg-muted/30 lg:w-[380px] lg:border-l lg:border-t-0">
        <div className="flex items-center gap-4 border-b p-5">
          <ProgressCircle value={score} size="md" tone={score > 85 ? "success" : "primary"} aria-label="Writing score" />
          <div className="min-w-0 flex-1">
            <p className="font-semibold tracking-tight">Writing score</p>
            <p className="text-sm text-muted-foreground">{open.length ? \`\${open.length} suggestions left\` : "Looking sharp. No issues found."}</p>
          </div>
          {open.length ? <Button size="sm" variant="outline" onPress={() => open.forEach(accept)}><CheckCheck /> All</Button> : null}
        </div>
        <div className="border-b p-5">
          <p className="mb-2 text-xs font-medium text-muted-foreground">Tone goal</p>
          <SegmentedControl aria-label="Tone goal" size="sm" fullWidth value={goal} onChange={setGoal}>
            <SegmentedControlItem value="casual">Casual</SegmentedControlItem>
            <SegmentedControlItem value="formal">Formal</SegmentedControlItem>
            <SegmentedControlItem value="persuasive">Persuasive</SegmentedControlItem>
          </SegmentedControl>
        </div>
        <div className="grid gap-3 p-4">
          {open.map((s) => (
            <div
              key={s.id}
              onMouseEnter={() => setActive(s.id)}
              className={cn("rounded-xl border bg-card p-4 shadow-xs transition-all", active === s.id ? "border-primary/40 shadow-md" : "")}
            >
              <div className="flex items-center gap-2"><Badge size="sm" variant={KIND_STYLE[s.kind].badge}>{s.kind}</Badge><Sparkles className="ml-auto size-3.5 text-muted-foreground" /></div>
              <p className="mt-3 text-sm leading-relaxed">
                <del className="rounded bg-destructive/10 px-0.5 text-destructive decoration-destructive/60">{s.find}</del>{" "}
                <ins className="rounded bg-success/12 px-0.5 font-medium text-success no-underline">{s.replace}</ins>
              </p>
              {active === s.id ? <p className="mt-2 text-xs leading-relaxed text-muted-foreground">{s.reason}</p> : null}
              <div className="mt-3 flex gap-2">
                <Button size="xs" onPress={() => accept(s)}><Check /> Accept</Button>
                <Button size="xs" variant="ghost" onPress={() => dismiss(s)}><X /> Dismiss</Button>
              </div>
            </div>
          ))}
          {open.length === 0 ? (
            <div className="flex flex-col items-center gap-3 rounded-xl border border-dashed p-8 text-center">
              <span className="flex size-10 items-center justify-center rounded-full bg-success/12 text-success"><Check className="size-5" /></span>
              <p className="text-sm text-muted-foreground">All suggestions handled.</p>
              <Button size="sm" variant="outline" onPress={() => { setDoc(DOC); setOpen(SUGGESTIONS); setFmts({}); setPast([]); setFuture([]) }}>Reset demo</Button>
            </div>
          ) : null}
        </div>
      </aside>
      <Toaster />
    </div>
  )
}
`;export{e as default};