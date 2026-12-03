var e=`// SPDX-License-Identifier: MIT
// Copyright (c) 2026 Senova Systems LLC and contributors
"use client"
import * as React from "react"
import { Link as AriaLink } from "react-aria-components"
import { ArrowRight, ArrowUpRight, Clock } from "@/components/ui/icons"
import { Avatar } from "@/components/ui/avatar"
import { cn } from "@/lib/utils"
import { Toaster, toast } from "@/components/ui/toast"
import type { Meta } from "@/lib/meta"

export const meta = {
  title: "Blog: featured post with list",
  description: "Magazine-style blog front page: a large featured story with an immersive cover, a latest-posts list with thumbnails, and numbered editor's picks.",
  category: "Content",
  tags: ["blog", "featured", "magazine", "editorial", "news", "articles", "latest"],
  agent: "Use as a blog home where one story leads. Replace FEATURED, LATEST and PICKS. Covers are generated gradients from a hue; replace <Art> with images when you have them.",
  height: 1100,
} satisfies Meta

const FEATURED = {
  kicker: "Field report",
  title: "What 2,000 freight dispatchers taught us about software nobody wants to use",
  excerpt: "We spent six months riding along with dispatch teams in four countries. The result is the biggest redesign in Orbit's history, and a lot of humility.",
  author: "Clara Lindqvist",
  role: "Head of Research",
  date: "Nov 26, 2026",
  minutes: 14,
  hue: 255,
}

const LATEST = [
  { title: "Live ETAs now account for border wait times", tag: "Product", date: "Nov 22", minutes: 4, hue: 30 },
  { title: "The economics of the empty mile", tag: "Industry", date: "Nov 18", minutes: 8, hue: 160 },
  { title: "Inside our on-call rotation: fewer pages, better sleep", tag: "Engineering", date: "Nov 13", minutes: 7, hue: 300 },
  { title: "Orbit raises $48M to modernise European freight", tag: "Company", date: "Nov 6", minutes: 3, hue: 200 },
]

const PICKS = [
  { title: "A field guide to writing dispatch software", author: "Diego Ferreira" },
  { title: "Why we still print our roadmap on paper", author: "Hana Abara" },
  { title: "Twelve trucks, one spreadsheet and a lot of coffee", author: "Marcus Ode" },
]

function Art({ hue, className, children }: { hue: number; className?: string; children?: React.ReactNode }) {
  return (
    <div
      className={cn("relative isolate overflow-hidden", className)}
      style={{ background: \`radial-gradient(90% 120% at 85% 10%, oklch(0.78 0.12 \${hue}) 0%, oklch(0.5 0.16 \${hue}) 40%, oklch(0.22 0.07 \${(hue + 30) % 360}) 100%)\` }}
    >
      <svg aria-hidden viewBox="0 0 400 300" preserveAspectRatio="xMidYMid slice" className="absolute inset-0 -z-10 size-full opacity-50">
        {Array.from({ length: 14 }, (_, i) => (
          <path key={i} d={\`M-20 \${300 - i * 14} Q 200 \${180 - i * 22} 420 \${260 - i * 18}\`} fill="none" stroke="white" strokeOpacity={0.25} strokeWidth="1" />
        ))}
        <circle cx="320" cy="70" r="36" fill="white" fillOpacity="0.18" />
      </svg>
      {children}
    </div>
  )
}

export default function ContentBlogFeatured() {
  return (
    <section className="bg-background px-4 py-16 sm:px-6 lg:py-24">
      <div className="mx-auto max-w-6xl">
        <div className="flex items-baseline justify-between border-b pb-4">
          <h2 className="font-display text-4xl tracking-tight sm:text-5xl">Orbit Dispatch</h2>
          <p className="hidden text-sm text-muted-foreground sm:block">Stories from the people who move the world's freight</p>
        </div>

        <div className="mt-10 grid gap-10 lg:grid-cols-[minmax(0,1.6fr)_minmax(0,1fr)]">
          <AriaLink href="#" onPress={() => toast(\`Opening “\${FEATURED.title}”\`)} className="group block outline-none">
            <Art hue={FEATURED.hue} className="flex aspect-[4/5] flex-col justify-end rounded-3xl p-6 text-white ring-offset-4 ring-offset-background group-data-[focus-visible]:ring-2 group-data-[focus-visible]:ring-ring sm:aspect-[16/11] sm:p-10">
              <div aria-hidden className="absolute inset-0 -z-[5] bg-gradient-to-t from-black/70 via-black/20 to-transparent" />
              <span className="w-fit rounded-full bg-white/15 px-3 py-1 text-xs font-medium backdrop-blur-sm">{FEATURED.kicker}</span>
              <h3 className="mt-4 max-w-2xl text-balance text-3xl font-semibold leading-[1.1] tracking-tight sm:text-4xl lg:text-[2.75rem]">{FEATURED.title}</h3>
              <p className="mt-4 hidden max-w-xl text-pretty text-white/75 sm:block">{FEATURED.excerpt}</p>
              <div className="mt-6 flex items-center gap-3 text-sm">
                <Avatar name={FEATURED.author} size="sm" />
                <div className="leading-tight">
                  <p className="font-medium">{FEATURED.author}</p>
                  <p className="text-white/60">{FEATURED.date} · {FEATURED.minutes} min read</p>
                </div>
                <span className="ml-auto grid size-10 place-items-center rounded-full bg-white text-black transition-transform duration-300 group-data-[hovered]:-rotate-45">
                  <ArrowRight className="size-4" />
                </span>
              </div>
            </Art>
          </AriaLink>

          <div className="flex flex-col">
            <h3 className="text-xs font-semibold uppercase tracking-[0.16em] text-muted-foreground">Latest</h3>
            <ul className="mt-4 divide-y">
              {LATEST.map((p) => (
                <li key={p.title}>
                  <AriaLink href="#" onPress={() => toast(\`Opening “\${p.title}”\`)} className="group flex gap-4 py-4 outline-none data-[focus-visible]:ring-2 data-[focus-visible]:ring-ring">
                    <Art hue={p.hue} className="size-20 shrink-0 rounded-xl" />
                    <div className="min-w-0">
                      <p className="text-xs font-medium text-primary">{p.tag}</p>
                      <p className="mt-1 text-pretty font-semibold leading-snug tracking-tight decoration-foreground/30 underline-offset-4 group-data-[hovered]:underline">{p.title}</p>
                      <p className="mt-1.5 flex items-center gap-1.5 text-xs text-muted-foreground"><Clock className="size-3" />{p.minutes} min · {p.date}</p>
                    </div>
                  </AriaLink>
                </li>
              ))}
            </ul>
            <AriaLink href="#" onPress={() => toast("Opening all stories", { description: "128 stories from the Orbit team." })} className="mt-auto inline-flex items-center gap-1 pt-4 text-sm font-medium outline-none data-[hovered]:text-primary data-[focus-visible]:ring-2 data-[focus-visible]:ring-ring">
              View all stories <ArrowUpRight className="size-4" />
            </AriaLink>
          </div>
        </div>

        <div className="mt-16 rounded-3xl bg-muted/50 p-6 sm:p-10">
          <h3 className="text-xs font-semibold uppercase tracking-[0.16em] text-muted-foreground">Editor's picks</h3>
          <ol className="mt-6 grid gap-8 md:grid-cols-3">
            {PICKS.map((p, i) => (
              <li key={p.title}>
                <AriaLink href="#" onPress={() => toast(\`Opening “\${p.title}”\`, { description: \`by \${p.author}\` })} className="group flex gap-4 outline-none data-[focus-visible]:ring-2 data-[focus-visible]:ring-ring">
                  <span className="font-display text-5xl leading-none text-muted-foreground/50 transition-colors group-data-[hovered]:text-primary">{i + 1}</span>
                  <span>
                    <span className="block font-display text-2xl leading-tight">{p.title}</span>
                    <span className="mt-2 block text-sm text-muted-foreground">by {p.author}</span>
                  </span>
                </AriaLink>
              </li>
            ))}
          </ol>
        </div>
      </div>
      <Toaster />
    </section>
  )
}
`;export{e as default};