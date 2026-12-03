var e=`// SPDX-License-Identifier: MIT
// Copyright (c) 2026 Senova Systems LLC and contributors
import { useScrollProgress } from "@/hooks/use-scroll-progress"
import type { Meta } from "@/lib/meta"

export const meta = {
  title: "useScrollProgress",
  description: "Scroll progress from 0 to 1 for the window or any scroll container, updated once per frame.",
  category: "Hooks",
  tags: ["scroll", "progress", "reading progress", "scroll position", "hook"],
  agent: "const [ref, progress] = useScrollProgress(). Leave ref unattached to track the window; attach it to a scrollable element to track that. Use for reading-progress bars and scroll-linked effects.",
} satisfies Meta

const paragraphs = [
  "Most teams don't have a documentation problem. They have a findability problem. The answer exists, written by someone thoughtful two years ago, buried four folders deep in a tool nobody opens.",
  "We spent a year watching how people actually look for information at work. They search chat first, then ask a colleague, then give up and rebuild the thing from scratch.",
  "So we flipped the model. Instead of asking people to file knowledge in the right place, Fieldnote watches where decisions happen and suggests a page when something is worth keeping.",
  "Pages link themselves. When a project is renamed, references update. When a doc goes stale, its owner gets a gentle nudge rather than a red banner.",
  "The result is a wiki that stays alive without a librarian, and a team that spends its Mondays building instead of searching.",
]

export default function Example() {
  const [ref, progress] = useScrollProgress()
  const pct = Math.round(progress * 100)
  return (
    <div className="relative w-full max-w-lg overflow-hidden rounded-2xl border bg-card shadow-xs">
      <div className="sticky top-0 z-10 border-b bg-card/90 px-5 py-3 backdrop-blur">
        <div className="flex items-center justify-between text-sm">
          <span className="font-medium">Why we built Fieldnote</span>
          <span className="tabular-nums text-muted-foreground">{pct}% · {Math.max(0, Math.ceil(4 * (1 - progress)))} min left</span>
        </div>
        <div className="absolute inset-x-0 bottom-0 h-0.5 origin-left bg-gradient-to-r from-brand-from to-brand-to" style={{ transform: \`scaleX(\${progress})\` }} />
      </div>
      <div ref={ref} className="h-64 space-y-4 overflow-y-auto px-5 py-4 text-[15px] leading-7 text-foreground/85">
        {paragraphs.map((p, i) => <p key={i}>{p}</p>)}
      </div>
    </div>
  )
}
`;export{e as default};