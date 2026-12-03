var e=`// SPDX-License-Identifier: MIT
// Copyright (c) 2026 Senova Systems LLC and contributors
import { WordReveal } from "@/components/ui/word-reveal"
import type { Meta } from "@/lib/meta"

export const meta = {
  title: "Word Reveal",
  description: "Reveal a paragraph word by word, on entering view or linked to scroll position for storytelling.",
  category: "Motion",
  tags: ["text reveal", "scroll", "scrollytelling", "words", "on view", "manifesto"],
  agent: "Pass the text as a string child. mode='view' (default) blurs words in one after another; mode='scroll' brightens each word as the user scrolls through it (works inside scroll containers). stagger ms per word; dimOpacity for unread words.",
} satisfies Meta

export default function Example() {
  return (
    <div className="grid w-full max-w-4xl gap-6 @2xl:grid-cols-2">
      <div className="flex flex-col justify-center rounded-2xl border bg-card p-8 shadow-xs">
        <p className="text-xs font-medium uppercase tracking-[0.14em] text-primary">On view</p>
        <WordReveal className="mt-3 text-3xl font-semibold leading-tight tracking-tight">
          Great tools disappear. What's left is the work, and the people doing it.
        </WordReveal>
      </div>
      <div className="relative h-[340px] overflow-y-auto rounded-2xl border bg-card px-8 shadow-xs">
        <p className="sticky top-0 z-10 -mx-8 bg-card/90 px-8 pb-2 pt-6 text-xs font-medium uppercase tracking-[0.14em] text-primary backdrop-blur">Scroll inside ↓</p>
        <div className="h-56" />
        <WordReveal mode="scroll" className="font-display text-3xl leading-snug">
          We started Fieldnote because every team we joined had the same problem. Knowledge lived in a hundred tabs, decisions vanished into chat, and the newest person always paid the price. So we built one quiet place to write things down, and made it fast enough that you actually would.
        </WordReveal>
        <div className="h-64" />
      </div>
    </div>
  )
}
`;export{e as default};