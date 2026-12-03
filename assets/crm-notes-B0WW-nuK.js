var e=`// SPDX-License-Identifier: MIT
// Copyright (c) 2026 Senova Systems LLC and contributors
"use client"
import * as React from "react"
import { AtSign, Bold, SquareCheck as CheckSquare, Hash, Heading2, Italic, Link2, List, Lock, Pin, Plus, Search, Trash2, Users } from "@/components/ui/icons"
import { ListBox as AriaListBox, ListBoxItem as AriaListBoxItem } from "react-aria-components"
import { SplitView, SplitViewList, SplitViewDetail, SplitViewBackButton } from "@/components/ui/split-view"
import { Avatar } from "@/components/ui/avatar"
import { Badge } from "@/components/ui/badge"
import { Button } from "@/components/ui/button"
import { SearchField } from "@/components/ui/search-field"
import { cn } from "@/lib/utils"
import type { Meta } from "@/lib/meta"

export const meta = {
  title: "Notes: list and editor with @mentions",
  description: "A notes workspace: searchable list with pinned notes and linked records, and an editor pane with a formatting bar, linked-record chips and @mention suggestions as you type.",
  category: "CRM",
  tags: ["crm", "notes", "editor", "mentions", "knowledge", "split view", "collaboration"],
  agent: "Use as /notes or inside a record. Replace NOTES and PEOPLE. Typing @ opens mention suggestions; Enter or click inserts. Content is plain text in state; swap in a rich-text editor if needed.",
  height: 780,
} satisfies Meta

interface Note { id: string; title: string; body: string; author: string; updated: string; record: string; pinned?: boolean; private?: boolean }

const PEOPLE = ["Maya Chen", "Diego Alvarez", "Priya Raman", "Tom Becker", "Lucía Ortega", "Ken Adeyemi"]

const NOTES: Note[] = [
  { id: "n1", title: "Halcyon — onboarding plan", record: "Halcyon Coworking", author: "Diego Alvarez", updated: "10:42", pinned: true, body: "Start date Jan 4. Nightly 7pm–12am, floors 2–4.\\n\\n@Tom Becker please order 3 extra backpack vacs before the 28th.\\n\\nKeys: two fobs from Renee at the front desk. Alarm code to be shared in person only.\\n\\nOpen questions:\\n- Recycling pickup is Tuesdays — do we stage bins?\\n- Phone booths: wipe daily or weekly?" },
  { id: "n2", title: "Rachel Kim — first visit notes", record: "Rachel Kim", author: "Priya Raman", updated: "Yesterday", body: "Two friendly dogs (Miso & Pepper). Eco products only, fragrance-free.\\nPrimary bath has a natural stone counter — no acidic cleaners.\\n@Lucía Ortega you're lead on this one." },
  { id: "n3", title: "Pricing review — commercial 2027", record: "Internal", author: "Maya Chen", updated: "Nov 25", private: true, body: "Labor up ~6% after the Jan wage adjustment. Proposed: +4.5% on renewals, absorb the rest via route density.\\nTalk to @Diego Alvarez about consolidating the North routes." },
  { id: "n4", title: "Oakridge — move-out checklist", record: "Oakridge Apartments", author: "Tom Becker", updated: "Nov 21", body: "Landlord checklist: inside oven, fridge, cabinets, baseboards, blinds, window tracks.\\nCarpet extraction billed separately at $60/room." },
  { id: "n5", title: "Supply vendor comparison", record: "Lonestar Janitorial", author: "Maya Chen", updated: "Nov 14", body: "Lonestar: net 30, free delivery over $400.\\nCleanCo: 8% cheaper on microfiber, slower delivery." },
]

function Body({ text }: { text: string }) {
  const parts = text.split(new RegExp(\`(@(?:\${PEOPLE.map((p) => p.replace(/[.*+?^\${}()|[\\]\\\\]/g, "\\\\$&")).join("|")}))\`, "g"))
  return <>{parts.map((p, i) => (p.startsWith("@") && PEOPLE.includes(p.slice(1)) ? <span key={i} className="rounded bg-primary/10 px-1 font-medium text-primary">{p}</span> : <React.Fragment key={i}>{p}</React.Fragment>))}</>
}

export default function CrmNotes() {
  const [notes, setNotes] = React.useState(NOTES)
  const [selected, setSelected] = React.useState<string | null>("n1")
  const [query, setQuery] = React.useState("")
  const [mention, setMention] = React.useState<{ q: string; start: number } | null>(null)
  const [active, setActive] = React.useState(0)
  const ref = React.useRef<HTMLTextAreaElement>(null)

  const note = notes.find((n) => n.id === selected)
  const list = notes
    .filter((n) => \`\${n.title} \${n.body} \${n.record}\`.toLowerCase().includes(query.toLowerCase()))
    .sort((a, b) => Number(!!b.pinned) - Number(!!a.pinned))
  const suggestions = mention ? PEOPLE.filter((p) => p.toLowerCase().includes(mention.q.toLowerCase())).slice(0, 5) : []
  const mentioned = note ? PEOPLE.filter((p) => note.body.includes(\`@\${p}\`)) : []

  const update = (patch: Partial<Note>) => note && setNotes((all) => all.map((n) => (n.id === note.id ? { ...n, ...patch, updated: "Just now" } : n)))

  const onBodyChange = (value: string, caret: number) => {
    update({ body: value })
    const before = value.slice(0, caret)
    const m = /(^|\\s)@([\\w]*)$/.exec(before)
    setMention(m ? { q: m[2]!, start: caret - m[2]!.length - 1 } : null)
    setActive(0)
  }

  const insertMention = (name: string) => {
    if (!note || !mention || !ref.current) return
    const caret = ref.current.selectionStart
    const value = note.body.slice(0, mention.start) + \`@\${name} \` + note.body.slice(caret)
    update({ body: value })
    setMention(null)
    const pos = mention.start + name.length + 2
    requestAnimationFrame(() => { ref.current?.focus(); ref.current?.setSelectionRange(pos, pos) })
  }

  const newNote = () => {
    const id = \`n\${Date.now()}\`
    setNotes((all) => [{ id, title: "Untitled note", body: "", author: "Maya Chen", updated: "Just now", record: "No record" }, ...all])
    setSelected(id)
  }

  return (
    <div className="flex h-[780px] flex-col bg-background text-foreground">
      <SplitView hasSelection={!!note} onBack={() => setSelected(null)} listWidth="20rem" className="min-h-0 flex-1">
        <SplitViewList className="bg-muted/30">
          <div className="flex items-center justify-between gap-2 px-4 pb-2 pt-4">
            <h1 className="text-lg font-semibold tracking-tight">Notes</h1>
            <Button size="icon-sm" variant="outline" aria-label="New note" onPress={newNote}><Plus /></Button>
          </div>
          <div className="px-4 pb-3"><SearchField aria-label="Search notes" placeholder="Search notes" size="sm" value={query} onChange={setQuery} /></div>
          <AriaListBox
            aria-label="Notes"
            items={list}
            selectionMode="single"
            selectedKeys={selected ? [selected] : []}
            onSelectionChange={(k) => { const v = [...k][0]; if (v) { setSelected(String(v)); setMention(null) } }}
            className="flex flex-col gap-1 px-2 pb-4 outline-none"
            renderEmptyState={() => <div className="flex flex-col items-center gap-2 p-8 text-sm text-muted-foreground"><Search className="size-5" />No notes found</div>}
          >
            {(n) => (
              <AriaListBoxItem id={n.id} textValue={n.title} className="cursor-default rounded-lg px-3 py-2.5 outline-none transition-colors data-[hovered]:bg-background data-[selected]:bg-background data-[selected]:shadow-sm data-[selected]:ring-1 data-[selected]:ring-border data-[focus-visible]:ring-2 data-[focus-visible]:ring-ring">
                <div className="flex items-center gap-1.5">
                  {n.pinned ? <Pin className="size-3 shrink-0 fill-current text-primary" /> : null}
                  {n.private ? <Lock className="size-3 shrink-0 text-muted-foreground" /> : null}
                  <span className="truncate text-sm font-medium">{n.title}</span>
                  <span className="ml-auto shrink-0 text-[11px] text-muted-foreground">{n.updated}</span>
                </div>
                <p className="mt-0.5 break-words text-xs text-muted-foreground">{n.body ? (n.body.length > 90 ? \`\${n.body.slice(0, 90).trimEnd()}…\` : n.body) : "Empty note"}</p>
                <div className="mt-1.5 flex items-center gap-1.5 text-[11px] text-muted-foreground"><Hash className="size-3" />{n.record}</div>
              </AriaListBoxItem>
            )}
          </AriaListBox>
        </SplitViewList>

        <SplitViewDetail>
          {note ? (
            <div className="flex min-h-full flex-col">
              <div className="flex flex-wrap items-center gap-2 border-b px-4 py-2 sm:px-6">
                <SplitViewBackButton />
                <div className="flex items-center gap-0.5">
                  {[{ i: <Heading2 />, l: "Heading" }, { i: <Bold />, l: "Bold" }, { i: <Italic />, l: "Italic" }, { i: <List />, l: "Bulleted list" }, { i: <CheckSquare />, l: "Checklist" }, { i: <Link2 />, l: "Link" }].map((b) => (
                    <Button key={b.l} variant="ghost" size="icon-xs" aria-label={b.l}>{b.i}</Button>
                  ))}
                  <Button variant="ghost" size="xs" onPress={() => { update({ body: note.body + (note.body.endsWith(" ") || !note.body ? "@" : " @") }); setMention({ q: "", start: note.body.length + (note.body.endsWith(" ") || !note.body ? 0 : 1) }); ref.current?.focus() }}><AtSign /> Mention</Button>
                </div>
                <div className="ml-auto flex items-center gap-1">
                  <Button variant="ghost" size="icon-xs" aria-label={note.pinned ? "Unpin" : "Pin"} onPress={() => update({ pinned: !note.pinned })}><Pin className={cn(note.pinned && "fill-current text-primary")} /></Button>
                  <Button variant="ghost" size="icon-xs" aria-label="Delete note" onPress={() => { setNotes((all) => all.filter((n) => n.id !== note.id)); setSelected(null) }}><Trash2 /></Button>
                </div>
              </div>

              <div className="mx-auto flex w-full max-w-2xl flex-1 flex-col px-4 py-6 sm:px-8">
                <input
                  aria-label="Note title"
                  value={note.title}
                  onChange={(e) => update({ title: e.target.value })}
                  className="w-full bg-transparent text-2xl font-semibold tracking-tight outline-none"
                />
                <div className="mt-3 flex flex-wrap items-center gap-2 text-xs text-muted-foreground">
                  <span className="inline-flex items-center gap-1.5"><Avatar name={note.author} size="xs" />{note.author}</span>
                  <span>· Edited {note.updated}</span>
                  <Badge variant="outline" size="sm"><Hash /> {note.record}</Badge>
                  {note.private ? <Badge variant="secondary" size="sm"><Lock /> Only you</Badge> : <Badge variant="secondary" size="sm"><Users /> Team</Badge>}
                </div>

                <div className="relative mt-6 flex-1">
                  <textarea
                    ref={ref}
                    aria-label="Note body"
                    value={note.body}
                    placeholder="Start writing… type @ to mention a teammate"
                    onChange={(e) => onBodyChange(e.target.value, e.target.selectionStart)}
                    onKeyDown={(e) => {
                      if (!mention || !suggestions.length) return
                      if (e.key === "ArrowDown") { e.preventDefault(); setActive((a) => (a + 1) % suggestions.length) }
                      else if (e.key === "ArrowUp") { e.preventDefault(); setActive((a) => (a - 1 + suggestions.length) % suggestions.length) }
                      else if (e.key === "Enter" || e.key === "Tab") { e.preventDefault(); insertMention(suggestions[active]!) }
                      else if (e.key === "Escape") setMention(null)
                    }}
                    className="h-56 w-full resize-none bg-transparent text-[15px] leading-7 outline-none placeholder:text-muted-foreground/60"
                  />
                  {mention && suggestions.length ? (
                    <div role="listbox" aria-label="Mention suggestions" className="absolute left-0 top-full z-10 mt-1 w-64 animate-zoom-in rounded-xl border bg-popover p-1 shadow-lg">
                      <div className="px-2 py-1 text-[11px] font-medium text-muted-foreground">Mention a teammate</div>
                      {suggestions.map((p, i) => (
                        <div
                          key={p}
                          role="option"
                          aria-selected={i === active}
                          onMouseDown={(e) => { e.preventDefault(); insertMention(p) }}
                          onMouseEnter={() => setActive(i)}
                          className={cn("flex cursor-default items-center gap-2 rounded-md px-2 py-1.5 text-sm", i === active && "bg-accent")}
                        >
                          <Avatar name={p} size="xs" />{p}
                        </div>
                      ))}
                    </div>
                  ) : null}
                </div>

                <div className="mt-6 rounded-xl border bg-muted/30 p-4">
                  <div className="text-xs font-medium uppercase tracking-wider text-muted-foreground">Preview</div>
                  <div className="mt-2 whitespace-pre-wrap text-sm leading-relaxed"><Body text={note.body || "Nothing yet."} /></div>
                  {mentioned.length ? (
                    <div className="mt-3 flex items-center gap-2 border-t pt-3 text-xs text-muted-foreground">
                      <div className="flex -space-x-1.5">{mentioned.map((p) => <Avatar key={p} name={p} size="xs" className="rounded-full ring-2 ring-muted" />)}</div>
                      {mentioned.length === 1 ? \`\${mentioned[0]} will be notified\` : \`\${mentioned.length} teammates will be notified\`}
                    </div>
                  ) : null}
                </div>
              </div>
            </div>
          ) : (
            <div className="flex flex-1 items-center justify-center text-sm text-muted-foreground">Select or create a note</div>
          )}
        </SplitViewDetail>
      </SplitView>
    </div>
  )
}
`;export{e as default};