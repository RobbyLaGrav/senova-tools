var e=`// SPDX-License-Identifier: MIT
// Copyright (c) 2026 Senova Systems LLC and contributors
"use client"
import * as React from "react"
import { Link as AriaLink } from "react-aria-components"
import { Rss } from "@/components/ui/icons"
import { Avatar } from "@/components/ui/avatar"
import { Button } from "@/components/ui/button"
import { Tabs, TabList, Tab } from "@/components/ui/tabs"
import { cn } from "@/lib/utils"
import { Toaster, toast } from "@/components/ui/toast"
import type { Meta } from "@/lib/meta"

export const meta = {
  title: "Blog: card grid with categories",
  description: "Blog index with category tabs, generative cover art per post, author and read time, and a load-more button.",
  category: "Content",
  tags: ["blog", "articles", "posts", "news", "grid", "categories", "journal"],
  agent: "Use as a blog index page. Replace POSTS (title, excerpt, category, author, date, minutes, art). Covers are generated from \`art\` (pattern + hue); swap <Cover> for real images. Tabs filter by category; Load more reveals the rest.",
  height: 1260,
} satisfies Meta

type Category = "Engineering" | "Product" | "Design" | "Company"
interface Post { slug: string; title: string; excerpt: string; category: Category; author: string; date: string; minutes: number; art: { kind: "rings" | "grid" | "waves" | "bars"; hue: number } }

const POSTS: Post[] = [
  { slug: "p1", title: "How we cut cold-start time by 71% with lazy hydration", excerpt: "A tour through the profiler traces, the dead ends, and the one-line change that mattered most.", category: "Engineering", author: "Owen Bennett", date: "Nov 24, 2026", minutes: 9, art: { kind: "bars", hue: 250 } },
  { slug: "p2", title: "Introducing Canvas: a whiteboard that thinks in documents", excerpt: "Drag any note onto an infinite canvas, connect ideas, and turn the result back into a doc in one click.", category: "Product", author: "Amara Okafor", date: "Nov 19, 2026", minutes: 5, art: { kind: "rings", hue: 25 } },
  { slug: "p3", title: "The case for fewer colours in your design system", excerpt: "We deleted 140 tokens and our product got easier to build and easier to look at.", category: "Design", author: "Hana Kobayashi", date: "Nov 12, 2026", minutes: 7, art: { kind: "grid", hue: 145 } },
  { slug: "p4", title: "We're profitable. Here's what changes (not much)", excerpt: "A letter to customers on independence, pricing promises and what we'll build next.", category: "Company", author: "Ines Albrecht", date: "Nov 4, 2026", minutes: 4, art: { kind: "waves", hue: 290 } },
  { slug: "p5", title: "Building a CRDT you can actually debug", excerpt: "Time-travel tooling, deterministic replays and the visualiser our whole team now lives in.", category: "Engineering", author: "Tomás Reyes", date: "Oct 28, 2026", minutes: 12, art: { kind: "grid", hue: 200 } },
  { slug: "p6", title: "Shortcuts for everything: designing a keyboard-first app", excerpt: "Discoverability, conflicts and the cheat sheet nobody needs to open.", category: "Design", author: "Mateo Silva", date: "Oct 21, 2026", minutes: 6, art: { kind: "rings", hue: 330 } },
  { slug: "p7", title: "Offline mode, three years later", excerpt: "What we got right, what we'd redo, and the bug report that taught us the most.", category: "Engineering", author: "Priya Raman", date: "Oct 9, 2026", minutes: 10, art: { kind: "waves", hue: 50 } },
  { slug: "p8", title: "AI summaries that cite their sources", excerpt: "Every generated sentence now links back to the note it came from. Here's why that took six months.", category: "Product", author: "Noor Haddad", date: "Oct 2, 2026", minutes: 6, art: { kind: "bars", hue: 165 } },
  { slug: "p9", title: "Our 2026 offsite, in 40 photos and one spreadsheet", excerpt: "Eleven people, one farmhouse in the Dolomites and a surprisingly competitive pasta night.", category: "Company", author: "Leah Fischer", date: "Sep 26, 2026", minutes: 3, art: { kind: "grid", hue: 75 } },
]
const CATS: ("All" | Category)[] = ["All", "Engineering", "Product", "Design", "Company"]

function Cover({ art, className }: { art: Post["art"]; className?: string }) {
  const h = art.hue
  const fg = \`oklch(0.98 0.02 \${h} / 0.55)\`
  return (
    <div aria-hidden className={cn("relative overflow-hidden", className)} style={{ background: \`linear-gradient(135deg, oklch(0.72 0.13 \${h}), oklch(0.45 0.15 \${(h + 35) % 360}))\` }}>
      <svg viewBox="0 0 400 225" preserveAspectRatio="xMidYMid slice" className="absolute inset-0 size-full">
        {art.kind === "rings" && Array.from({ length: 7 }, (_, i) => <circle key={i} cx="300" cy="170" r={30 + i * 32} fill="none" stroke={fg} strokeWidth="1.5" />)}
        {art.kind === "grid" && Array.from({ length: 60 }, (_, i) => <rect key={i} x={20 + (i % 12) * 32} y={20 + Math.floor(i / 12) * 40} width="18" height="18" rx="4" fill={fg} opacity={((i * 37) % 10) / 10} />)}
        {art.kind === "waves" && Array.from({ length: 9 }, (_, i) => <path key={i} d={\`M0 \${60 + i * 20} C 100 \${20 + i * 20}, 200 \${110 + i * 20}, 400 \${50 + i * 20}\`} fill="none" stroke={fg} strokeWidth="1.5" />)}
        {art.kind === "bars" && Array.from({ length: 16 }, (_, i) => { const hh = 30 + ((i * 53) % 140); return <rect key={i} x={16 + i * 24} y={205 - hh} width="14" height={hh} rx="3" fill={fg} /> })}
      </svg>
    </div>
  )
}

export default function ContentBlogGrid() {
  const [cat, setCat] = React.useState<string>("All")
  const [showAll, setShowAll] = React.useState(false)
  const posts = POSTS.filter((p) => cat === "All" || p.category === cat)
  const visible = showAll ? posts : posts.slice(0, 6)

  return (
    <section className="bg-background px-4 py-20 sm:px-6 lg:py-24">
      <div className="mx-auto max-w-6xl">
        <div className="flex flex-col gap-6 sm:flex-row sm:items-end sm:justify-between">
          <div>
            <h2 className="text-4xl font-semibold tracking-tight sm:text-5xl">The Halcyon Journal</h2>
            <p className="mt-3 max-w-xl text-lg text-muted-foreground">Engineering deep-dives, product news and the occasional opinion from the team.</p>
          </div>
          <Button variant="outline" size="sm" onPress={() => { void navigator.clipboard?.writeText("https://blog.example.com/rss.xml").catch(() => {}); toast.success("RSS feed URL copied", { description: "Paste it into your feed reader." }) }}><Rss />Subscribe via RSS</Button>
        </div>

        <Tabs selectedKey={cat} onSelectionChange={(k) => { setCat(String(k)); setShowAll(false) }} className="mt-10">
          <TabList aria-label="Categories">
            {CATS.map((c) => <Tab key={c} id={c} count={c === "All" ? POSTS.length : POSTS.filter((p) => p.category === c).length}>{c}</Tab>)}
          </TabList>
        </Tabs>

        <ul className="mt-10 grid gap-x-6 gap-y-12 sm:grid-cols-2 lg:grid-cols-3">
          {visible.map((p) => (
            <li key={p.slug} className="animate-fade-in">
              <AriaLink href="#" onPress={() => toast(\`Opening “\${p.title}”\`, { description: \`\${p.minutes} min read\` })} className="group flex h-full flex-col outline-none">
                <div className="overflow-hidden rounded-2xl ring-offset-2 ring-offset-background group-data-[focus-visible]:ring-2 group-data-[focus-visible]:ring-ring">
                  <Cover art={p.art} className="aspect-[16/9] transition-transform duration-500 ease-out-expo group-data-[hovered]:scale-[1.04]" />
                </div>
                <div className="mt-5 flex items-center gap-2 text-xs">
                  <span className="font-medium text-primary">{p.category}</span>
                  <span className="text-muted-foreground">· {p.minutes} min read</span>
                </div>
                <h3 className="mt-2 text-balance text-lg font-semibold leading-snug tracking-tight decoration-foreground/30 underline-offset-4 group-data-[hovered]:underline">{p.title}</h3>
                <p className="mt-2 line-clamp-2 text-sm text-muted-foreground">{p.excerpt}</p>
                <div className="mt-auto flex items-center gap-2.5 pt-5">
                  <Avatar name={p.author} size="xs" />
                  <span className="text-sm font-medium">{p.author}</span>
                  <span className="ml-auto text-xs text-muted-foreground">{p.date}</span>
                </div>
              </AriaLink>
            </li>
          ))}
        </ul>

        {posts.length > 6 && !showAll ? (
          <div className="mt-14 flex justify-center">
            <Button variant="outline" onPress={() => setShowAll(true)}>Load {posts.length - 6} more articles</Button>
          </div>
        ) : null}
      </div>
      <Toaster />
    </section>
  )
}
`;export{e as default};