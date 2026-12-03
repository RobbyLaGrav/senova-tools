var e=`// SPDX-License-Identifier: MIT
// Copyright (c) 2026 Senova Systems LLC and contributors
import * as React from "react"
import { Plus, X } from "@/components/ui/icons"
import { Button } from "@/components/ui/button"
import { StickyNote, type StickyNoteColor } from "@/components/ui/sticky-note"
import type { Meta } from "@/lib/meta"

export const meta = {
  title: "Sticky Note",
  description: "A handwritten sticky note with tinted paper texture, a slight tilt, a strip of tape and a curled corner.",
  category: "Signature",
  tags: ["post-it", "note", "handwritten", "moodboard", "paper", "tape", "sketch"],
  agent: "Use for friendly asides, tips, retro boards and moodboards. Props: color (yellow, pink, blue, green, orange, violet), rotate (deg), tape ('top' | 'corner' | false), curl, title. Text is handwritten via --font-hand. For real content or warnings use Card, Callout or Alert.",
} satisfies Meta

type Note = { id: number; color: StickyNoteColor; title?: string; text: string; rotate: number; tape: "top" | "corner" }

const START: Note[] = [
  { id: 1, color: "yellow", title: "Friday", text: "ship the pricing page before the launch email goes out", rotate: -3, tape: "top" },
  { id: 2, color: "pink", text: "ask Maya about the onboarding copy (the second step is confusing)", rotate: 2, tape: "corner" },
  { id: 3, color: "blue", title: "Ideas", text: "dark mode screenshots for the changelog", rotate: -1, tape: "top" },
]
const MORE: Omit<Note, "id">[] = [
  { color: "green", text: "retro moved to Thursday 3pm", rotate: 3, tape: "top" },
  { color: "violet", title: "Remember", text: "renew the domain before Dec 12", rotate: -2, tape: "corner" },
  { color: "orange", text: "order pizza for the demo day", rotate: 1.5, tape: "top" },
]

export default function Example() {
  const [notes, setNotes] = React.useState(START)
  const [next, setNext] = React.useState(0)
  const add = () => {
    const n = MORE[next % MORE.length]!
    setNotes((list) => [...list, { ...n, id: Date.now() }].slice(-4))
    setNext((i) => i + 1)
  }
  return (
    <div className="flex w-full max-w-[860px] flex-col items-center gap-8 py-6">
      <div className="flex min-h-56 flex-wrap items-start justify-center gap-7">
        {notes.map((n) => (
          <StickyNote key={n.id} color={n.color} rotate={n.rotate} tape={n.tape} title={n.title} className="w-44 animate-zoom-in">
            {n.text}
            <Button
              variant="ghost"
              size="icon-xs"
              aria-label="Remove note"
              onPress={() => setNotes((list) => list.filter((x) => x.id !== n.id))}
              className="absolute top-1.5 right-1.5 text-current opacity-0 group-hover/note:opacity-70 data-[focus-visible]:opacity-100 data-[hovered]:bg-black/5"
            >
              <X />
            </Button>
          </StickyNote>
        ))}
      </div>
      <Button variant="outline" size="sm" onPress={add}><Plus /> Add a note</Button>
    </div>
  )
}
`;export{e as default};