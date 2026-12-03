var e=`// SPDX-License-Identifier: MIT
// Copyright (c) 2026 Senova Systems LLC and contributors
import * as React from "react"
import { BadgeCheck } from "@/components/ui/icons"
import { Avatar } from "@/components/ui/avatar"
import { cn } from "@/lib/utils"
import type { Meta } from "@/lib/meta"

export const meta = {
  title: "Testimonials: two-row marquee",
  description: "Two infinitely scrolling rows of review cards moving in opposite directions, with faded edges and pause on hover.",
  category: "Marketing",
  tags: ["testimonials", "marquee", "scrolling", "carousel", "reviews", "animated"],
  agent: "Use as a lively social-proof strip. Edit ROW_A and ROW_B (6+ each so the loop is seamless). Animation pauses on hover and respects reduced motion.",
  height: 740,
} satisfies Meta

type Review = { name: string; role: string; text: string }

const ROW_A: Review[] = [
  { name: "Priya Shah", role: "Founder, Loomcraft", text: "Moved our store to Basalt in a weekend. Checkout conversion is up 18%." },
  { name: "Daniel Kim", role: "CTO, Hatchery", text: "Edge rendering made our product pages instant everywhere. Lighthouse 100 across the board." },
  { name: "Emma Novak", role: "Ecom lead, Marlow & Co", text: "Inventory sync across three warehouses with zero oversells since launch." },
  { name: "Lucas Moreau", role: "Dev, Petal Studio", text: "The headless API is so well-typed I barely open the docs." },
  { name: "Zara Ahmed", role: "Owner, Kiln Ceramics", text: "I run a 6-figure shop alone. Basalt is the reason that's possible." },
  { name: "Theo Lindqvist", role: "Growth, Sundial", text: "Subscriptions just work. Churn dropped once dunning emails got smart." },
]

const ROW_B: Review[] = [
  { name: "Maya Johnson", role: "Head of Digital, Cobalt", text: "Black Friday: 41k orders in an hour, p99 under 300ms. Slept fine." },
  { name: "Ravi Patel", role: "Engineer, Northbound", text: "Webhooks with replay and signed payloads. Whoever designed this has been on call." },
  { name: "Sofia Rossi", role: "Brand, Verdant", text: "Our themes look custom-built, but we started from their starter in a day." },
  { name: "Kenji Watanabe", role: "Ops, Tsuru Tea", text: "Multi-currency and local taxes for 30 countries without a single plugin." },
  { name: "Olivia Brown", role: "CEO, Hearth Goods", text: "Support helped us migrate 12,000 SKUs. Felt like an extension of our team." },
  { name: "Felix Wagner", role: "Freelancer", text: "I recommend Basalt to every client now. Fewer support calls for me, too." },
]

function Card({ r }: { r: Review }) {
  return (
    <figure className="w-[300px] shrink-0 rounded-2xl border bg-card p-5 shadow-xs sm:w-[340px]">
      <blockquote className="text-sm leading-relaxed">{r.text}</blockquote>
      <figcaption className="mt-4 flex items-center gap-3">
        <Avatar name={r.name} size="sm" />
        <div className="min-w-0">
          <p className="flex items-center gap-1 text-sm font-medium">{r.name}<BadgeCheck className="size-3.5 text-info" aria-label="Verified customer" /></p>
          <p className="truncate text-xs text-muted-foreground">{r.role}</p>
        </div>
      </figcaption>
    </figure>
  )
}

function Row({ items, reverse, duration }: { items: Review[]; reverse?: boolean; duration: string }) {
  return (
    <div className="group flex overflow-hidden [--marquee-gap:1rem] [mask-image:linear-gradient(to_right,transparent,black_10%,black_90%,transparent)]">
      <div
        className={cn("flex w-max animate-marquee gap-4 group-hover:[animation-play-state:paused]", reverse && "[animation-direction:reverse]")}
        style={{ "--marquee-duration": duration } as React.CSSProperties}
      >
        {[...items, ...items].map((r, i) => (
          <div key={i} aria-hidden={i >= items.length || undefined}><Card r={r} /></div>
        ))}
      </div>
    </div>
  )
}

export default function TestimonialsMarquee() {
  return (
    <section className="overflow-hidden bg-background py-20 sm:py-28">
      <div className="mx-auto max-w-3xl px-4 text-center sm:px-6">
        <h2 className="text-balance text-4xl font-semibold tracking-tight sm:text-5xl">
          The commerce platform <span className="bg-gradient-to-r from-brand-from to-brand-to bg-clip-text text-transparent">merchants switch to</span>
        </h2>
        <p className="mt-4 text-lg text-muted-foreground">38,000 brands sell on Basalt. Here's why they stay.</p>
      </div>
      <div className="mt-14 flex flex-col gap-4">
        <Row items={ROW_A} duration="60s" />
        <Row items={ROW_B} duration="70s" reverse />
      </div>
    </section>
  )
}
`;export{e as default};