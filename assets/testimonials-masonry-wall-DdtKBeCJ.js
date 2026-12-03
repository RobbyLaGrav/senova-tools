var e=`// SPDX-License-Identifier: MIT
// Copyright (c) 2026 Senova Systems LLC and contributors
"use client"
import * as React from "react"
import { ChevronDown } from "@/components/ui/icons"
import { Avatar } from "@/components/ui/avatar"
import { Button } from "@/components/ui/button"
import { cn } from "@/lib/utils"
import type { Meta } from "@/lib/meta"

export const meta = {
  title: "Testimonials: masonry wall of love",
  description: "A dense masonry 'wall of love' with mixed-length quotes in CSS columns, highlighted phrases, and a fade-out with a show-more button.",
  category: "Marketing",
  tags: ["testimonials", "masonry", "wall of love", "reviews", "columns"],
  agent: "Use on a landing page or /customers page. Edit WALL; wrap phrases in **double asterisks** to highlight them. Show more expands the clipped wall.",
  height: 1070,
} satisfies Meta

const WALL = [
  { name: "Sven Halvorsen", handle: "@svenh", text: "Quicklane replaced Spotlight, Alfred, my clipboard manager and two window tools. **My dock is empty now.**" },
  { name: "Leila Haddad", handle: "@leilacodes", text: "The snippet expansion with dynamic dates is criminally underrated." },
  { name: "Owen Park", handle: "@owenpark", text: "I timed it: opening a Linear issue from anywhere went from 11 seconds to under 2. Multiply that by forty times a day and **I got an hour of my week back**. Not exaggerating, I made a spreadsheet." },
  { name: "Grace Mbeki", handle: "@gracem", text: "Extensions API is beautifully designed. Shipped my first one in an evening." },
  { name: "Tomás Rivera", handle: "@tomasr", text: "Every Mac app should feel this fast. **It's the bar now.**" },
  { name: "Mia Johansson", handle: "@miaj", text: "Our whole design team switched in a week without anyone asking them to. That basically never happens with tooling." },
  { name: "Arjun Mehta", handle: "@arjunm", text: "AI commands that run on selected text are magic. Rewrite, translate, summarize, **without leaving the app I'm in**." },
  { name: "Chloe Martin", handle: "@chloebuilds", text: "Window management with hyperkey shortcuts finally clicked for me. My ultrawide is useful again." },
  { name: "Yusuf Demir", handle: "@yusufd", text: "Floating notes is the feature I didn't know I needed. Meeting notes live there now." },
  { name: "Nora Fischer", handle: "@norafischer", text: "Calendar integration shows my next meeting and **joins the call with one keystroke**. I'm never late anymore. My manager noticed." },
  { name: "Ben Carter", handle: "@bencarter", text: "Lightweight, gorgeous, and the team ships updates every week." },
  { name: "Ines Moreau", handle: "@inesm", text: "Clipboard history with search across 3 months saved me from retyping an entire contract clause. Worth it for that alone." },
]

function Rich({ text }: { text: string }) {
  return (
    <>
      {text.split("**").map((part, i) =>
        i % 2 ? <mark key={i} className="rounded bg-primary/12 px-0.5 font-medium text-foreground">{part}</mark> : <React.Fragment key={i}>{part}</React.Fragment>,
      )}
    </>
  )
}

export default function TestimonialsMasonryWall() {
  const [open, setOpen] = React.useState(false)
  return (
    <section className="bg-muted py-20 sm:py-28">
      <div className="mx-auto max-w-6xl px-4 sm:px-6">
        <div className="mx-auto max-w-2xl text-center">
          <p className="font-mono text-xs uppercase tracking-widest text-muted-foreground">Wall of love</p>
          <h2 className="mt-3 text-balance text-4xl font-semibold tracking-tight sm:text-5xl">Don't take our word for it</h2>
          <p className="mt-4 text-lg text-muted-foreground">Over 400,000 people start their day with Quicklane. Here's what a few of them say.</p>
        </div>

        <div className="relative mt-14">
          {/* Collapsed: show whole cards (3 on phones, 6 on tablets, 9 on desktop) instead of cutting text off mid-card. */}
          <div className="columns-1 gap-4 sm:columns-2 lg:columns-3">
            {(open ? WALL : WALL.slice(0, 9)).map((t, i) => (
              <figure key={t.handle} className={cn("mb-4 break-inside-avoid rounded-2xl", !open && i >= 3 && (i >= 6 ? "hidden lg:block" : "hidden sm:block"), "border bg-card p-5 shadow-xs transition-shadow hover:shadow-md")}>
                <figcaption className="flex items-center gap-3">
                  <Avatar name={t.name} size="sm" />
                  <div className="min-w-0">
                    <p className="truncate text-sm font-semibold">{t.name}</p>
                    <p className="truncate text-xs text-muted-foreground">{t.handle}</p>
                  </div>
                </figcaption>
                <blockquote className="mt-4 text-[15px] leading-relaxed text-muted-foreground"><Rich text={t.text} /></blockquote>
              </figure>
            ))}
          </div>
          {!open ? <div aria-hidden className="pointer-events-none absolute inset-x-0 bottom-0 h-24 bg-gradient-to-t from-muted via-muted/60 to-transparent" /> : null}
        </div>
        {!open ? (
          <div className="relative -mt-4 flex justify-center">
            <Button variant="outline" onPress={() => setOpen(true)} className="rounded-full">Show more love <ChevronDown /></Button>
          </div>
        ) : null}
      </div>
    </section>
  )
}
`;export{e as default};