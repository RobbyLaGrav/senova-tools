var e=`// SPDX-License-Identifier: MIT
// Copyright (c) 2026 Senova Systems LLC and contributors
import * as React from "react"
import { BadgeCheck, Heart, MessageCircle, Repeat2, ThumbsUp } from "@/components/ui/icons"
import { Avatar } from "@/components/ui/avatar"
import { LinkedInIcon, XIcon } from "@/components/ui/brand-icons"
import type { Meta } from "@/lib/meta"
import { Toaster, toast } from "@/components/ui/toast"

export const meta = {
  title: "Testimonials: social posts",
  description: "Testimonials styled as real social posts (X and LinkedIn) with handles, verified ticks, timestamps, mentions and engagement counts.",
  category: "Marketing",
  tags: ["testimonials", "tweets", "social proof", "x", "linkedin", "posts"],
  agent: "Use for developer/consumer products with buzz on social. Edit POSTS; @mentions and #tags are auto-highlighted. Link each card to the original post.",
  height: 900,
} satisfies Meta

type Post = { network: "x" | "linkedin"; name: string; handle: string; verified?: boolean; date: string; text: string; likes: string; reposts: string; replies: string }

const POSTS: Post[] = [
  { network: "x", name: "Ada Okonkwo", handle: "@adaships", verified: true, date: "Oct 14", text: "Tried @driftdb on a whim for a side project. Branching my Postgres database like git is genuinely mind-bending. Preview deploys now get their own DB in 300ms.", likes: "2.4K", reposts: "312", replies: "88" },
  { network: "linkedin", name: "Martin Kowalski", handle: "Head of Platform at Northbound", date: "2w", text: "We moved 40 microservices to Driftdb last quarter. Storage bill down 61%, zero downtime, and our on-call rotation got noticeably quieter. Rare to see a migration go this smoothly.", likes: "1,208", reposts: "94", replies: "57" },
  { network: "x", name: "Kai Nakamura", handle: "@kai_nak", date: "Sep 30", text: "scale-to-zero databases are the best thing to happen to my personal AWS bill since I deleted my NAT gateway #devtools", likes: "861", reposts: "70", replies: "23" },
  { network: "x", name: "Rosa Delgado", handle: "@rosadelgado", verified: true, date: "Nov 2", text: "The @driftdb query insights panel found an N+1 we'd been shipping for two years. Two years!!", likes: "3.1K", reposts: "402", replies: "131" },
  { network: "linkedin", name: "Simone Achterberg", handle: "CTO at Pollenly", date: "5d", text: "Our test suite used to share one staging database and step on itself constantly. With per-branch databases, CI went from flaky to boring. Boring is the goal.", likes: "642", reposts: "31", replies: "19" },
  { network: "x", name: "Eli Brennan", handle: "@elibrennan", date: "Aug 8", text: "point-in-time restore saved my entire weekend. thank you @driftdb, I owe you a beer", likes: "512", reposts: "28", replies: "14" },
]

function Rich({ text }: { text: string }) {
  return (
    <>
      {text.split(/([@#][\\w_]+)/g).map((part, i) =>
        /^[@#]/.test(part) ? <span key={i} className="text-info">{part}</span> : part,
      )}
    </>
  )
}

function PostCard({ p }: { p: Post }) {
  const isX = p.network === "x"
  return (
    <a href="#" onClick={go(\`\${p.name}'s post on \${isX ? "X" : "LinkedIn"}\`)} className="block break-inside-avoid rounded-2xl border bg-card p-5 outline-none transition-colors hover:border-foreground/20 focus-visible:ring-[3px] focus-visible:ring-ring">
      <div className="flex items-start gap-3">
        <Avatar name={p.name} size="md" shape={isX ? "circle" : "square"} />
        <div className="min-w-0 flex-1">
          <p className="flex items-center gap-1 truncate text-sm font-semibold">
            {p.name}
            {p.verified ? <BadgeCheck className="size-4 shrink-0 fill-info text-card" aria-label="Verified" /> : null}
          </p>
          <p className="truncate text-xs text-muted-foreground">{p.handle} · {p.date}</p>
        </div>
        {isX ? <XIcon className="size-4 shrink-0" /> : <LinkedInIcon className="size-4 shrink-0 text-info" />}
      </div>
      <p className="mt-4 text-[15px] leading-relaxed"><Rich text={p.text} /></p>
      <div className="mt-4 flex items-center gap-5 text-xs text-muted-foreground tabular-nums">
        <span className="flex items-center gap-1.5"><MessageCircle className="size-3.5" />{p.replies}</span>
        <span className="flex items-center gap-1.5"><Repeat2 className="size-3.5" />{p.reposts}</span>
        <span className="flex items-center gap-1.5">{isX ? <Heart className="size-3.5" /> : <ThumbsUp className="size-3.5" />}{p.likes}</span>
      </div>
    </a>
  )
}

export default function TestimonialsSocialPosts() {
  return (
    <section className="bg-background py-20 sm:py-28">
      <div className="mx-auto max-w-6xl px-4 sm:px-6">
        <div className="mx-auto max-w-2xl text-center">
          <h2 className="text-balance text-4xl font-semibold tracking-tight sm:text-5xl">What developers are posting</h2>
          <p className="mt-4 text-lg text-muted-foreground">Unfiltered from the timeline. Driftdb is serverless Postgres with branching, built for how you actually ship.</p>
        </div>
        <div className="mt-14 columns-1 gap-4 space-y-4 md:columns-2 lg:columns-3">
          {POSTS.map((p) => <PostCard key={p.name} p={p} />)}
        </div>
      </div>
      <Toaster />
    </section>
  )
}

/** Demo: links say where they would go. Swap href="#" for your real routes. */
function go(to: string) {
  return (e: React.MouseEvent) => {
    e.preventDefault()
    toast(\`Would open \${to}\`)
  }
}
`;export{e as default};