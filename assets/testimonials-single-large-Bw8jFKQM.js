var e=`// SPDX-License-Identifier: MIT
// Copyright (c) 2026 Senova Systems LLC and contributors
import { ArrowRight } from "@/components/ui/icons"
import { LinkButton } from "@/components/ui/button"
import type { Meta } from "@/lib/meta"
import { Toaster, toast } from "@/components/ui/toast"

export const meta = {
  title: "Testimonials: single large quote",
  description: "One oversized editorial quote in a serif display face beside a stylised portrait card, with the customer's logo and a link to the case study.",
  category: "Marketing",
  tags: ["testimonial", "quote", "case study", "editorial", "portrait", "large"],
  agent: "Use for one flagship customer story. Edit QUOTE; the portrait is a CSS illustration with initials (swap for an <img> if you have one).",
  height: 670,
} satisfies Meta

const QUOTE = {
  text: "Halcyon didn't just speed up our builds. It changed how often we're willing to ship. We went from a nervous Thursday release to forty deploys a day.",
  name: "Imani Brooks",
  initials: "IB",
  role: "Director of Platform Engineering",
  company: "Meridian Bank",
  stat: "40×",
  statLabel: "more deploys per day",
}

function MeridianLogo() {
  return (
    <div className="flex items-center gap-2 text-foreground">
      <svg viewBox="0 0 24 24" className="size-6" aria-hidden>
        <path d="M3 20 L9 6 L12 13 L15 6 L21 20" fill="none" stroke="currentColor" strokeWidth="2.2" strokeLinejoin="round" strokeLinecap="round" />
      </svg>
      <span className="text-lg font-semibold tracking-tight">Meridian</span>
    </div>
  )
}

export default function TestimonialsSingleLarge() {
  return (
    <section className="overflow-hidden bg-background py-20 sm:py-28">
      <div className="mx-auto grid max-w-6xl items-center gap-12 px-4 sm:px-6 lg:grid-cols-[22rem_1fr] lg:gap-20">
        <div className="relative mx-auto w-full max-w-sm">
          <div aria-hidden className="absolute -inset-4 -z-0 rotate-3 rounded-[2rem] bg-gradient-to-br from-brand-from/25 to-brand-to/25" />
          <div className="relative isolate aspect-[4/5] overflow-hidden rounded-[1.75rem] bg-gradient-to-br from-brand-from to-brand-to shadow-xl">
            <div aria-hidden className="absolute inset-0 -z-10 overflow-hidden">
              <div className="absolute -right-16 -top-16 size-64 rounded-full border-[28px] border-white/10" />
              <div className="absolute -bottom-24 -left-10 size-72 rounded-full bg-black/15 blur-2xl" />
              <div className="absolute inset-0 opacity-20 [background-image:radial-gradient(circle_at_1px_1px,white_1px,transparent_0)] [background-size:18px_18px]" />
            </div>
            <span aria-hidden className="absolute left-7 top-5 font-display text-[9rem] leading-none text-white/95">{QUOTE.initials}</span>
            <div className="absolute inset-x-4 bottom-4 rounded-2xl border border-white/25 bg-white/15 p-4 text-white">
              <p className="text-3xl font-semibold tracking-tight">{QUOTE.stat}</p>
              <p className="text-sm text-white/85">{QUOTE.statLabel}</p>
            </div>
            <span className="sr-only">Portrait of {QUOTE.name}</span>
          </div>
        </div>

        <figure>
          <MeridianLogo />
          <blockquote className="mt-8 font-display text-3xl leading-[1.15] tracking-tight text-balance sm:text-4xl lg:text-5xl">
            <span className="text-primary">“</span>{QUOTE.text}<span className="text-primary">”</span>
          </blockquote>
          <figcaption className="mt-10 flex flex-col gap-6 border-t pt-6 sm:flex-row sm:items-center sm:justify-between">
            <div>
              <p className="font-semibold">{QUOTE.name}</p>
              <p className="text-sm text-muted-foreground">{QUOTE.role}, {QUOTE.company}</p>
            </div>
            <LinkButton href="#" onPress={() => toast(\`Would open the \${QUOTE.company} case study\`)} variant="outline" className="w-fit">Read the case study <ArrowRight /></LinkButton>
          </figcaption>
        </figure>
      </div>
      <Toaster />
    </section>
  )
}
`;export{e as default};