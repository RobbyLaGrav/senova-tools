var e=`// SPDX-License-Identifier: MIT
// Copyright (c) 2026 Senova Systems LLC and contributors
"use client"
import * as React from "react"
import { ArrowLeft, ArrowRight } from "@/components/ui/icons"
import { Avatar } from "@/components/ui/avatar"
import { Button } from "@/components/ui/button"
import { cn } from "@/lib/utils"
import type { Meta } from "@/lib/meta"

export const meta = {
  title: "Testimonials: carousel",
  description: "A one-at-a-time testimonial carousel with previous/next controls, a progress counter, clickable dots and a sliding track.",
  category: "Marketing",
  tags: ["testimonials", "carousel", "slider", "quotes", "prev next"],
  agent: "Use when you have 3-6 strong quotes and limited space. Edit SLIDES. Arrow keys work when the carousel has focus; announcements use aria-live.",
  height: 630,
} satisfies Meta

const SLIDES = [
  { quote: "Tessellate turned our design system from a Figma file nobody trusted into the source of truth for 60 engineers.", name: "Clara Jensen", role: "Design Systems Lead", company: "Fernway", hue: "from-chart-1/20" },
  { quote: "Tokens sync to code on every merge. We killed an entire category of 'that's the wrong grey' bugs.", name: "Abdul Karim", role: "Staff Frontend Engineer", company: "Tidepool", hue: "from-chart-2/20" },
  { quote: "Our rebrand shipped across web, iOS and Android in eleven days. Last time it took two quarters.", name: "Sophie Laurent", role: "VP Design", company: "Kestrel", hue: "from-chart-3/20" },
  { quote: "Usage analytics showed us 40% of our components were never used. We deleted them and nobody noticed.", name: "Mateo Silva", role: "Principal Designer", company: "Brightline", hue: "from-chart-5/20" },
]

export default function TestimonialsCarousel() {
  const [pulse, setPulse] = React.useState(0)
  const [index, setIndex] = React.useState(0)
  const go = (d: number) => setIndex((i) => (i + d + SLIDES.length) % SLIDES.length)
  const s = SLIDES[index]!

  return (
    <section className="bg-background py-20 sm:py-28">
      <div className="mx-auto max-w-5xl px-4 sm:px-6">
        <div className="flex items-end justify-between gap-6">
          <div>
            <p className="text-sm font-medium text-primary">Customer stories</p>
            <h2 className="mt-2 text-balance text-3xl font-semibold tracking-tight sm:text-4xl">Teams ship faster with Tessellate</h2>
          </div>
          <div className="hidden gap-2 sm:flex">
            <Button variant="outline" size="icon-lg" className="rounded-full" aria-label="Previous testimonial" onPress={() => go(-1)}><ArrowLeft /></Button>
            <Button variant="outline" size="icon-lg" className="rounded-full" aria-label="Next testimonial" onPress={() => go(1)}><ArrowRight /></Button>
          </div>
        </div>

        <div
          role="region"
          aria-roledescription="carousel"
          aria-label="Testimonials"
          tabIndex={0}
          onKeyDown={(e) => { if (e.key === "ArrowRight") go(1); if (e.key === "ArrowLeft") go(-1) }}
          className="mt-10 overflow-hidden rounded-3xl border bg-card outline-none focus-visible:ring-[3px] focus-visible:ring-ring"
        >
          <div className="grid">
            {SLIDES.map((sl, i) => (
              <figure
                key={sl.name}
                role="group"
                aria-roledescription="slide"
                aria-label={\`\${i + 1} of \${SLIDES.length}\`}
                aria-hidden={i !== index}
                className={cn("relative grid w-full gap-8 bg-gradient-to-br to-transparent p-8 transition-[opacity,scale,visibility] duration-500 ease-out-expo [grid-area:1/1] sm:p-12 md:grid-cols-[1fr_auto] md:items-end", i === index ? "visible opacity-100" : "invisible scale-[0.98] opacity-0", sl.hue)}
              >
                <span aria-hidden className="pointer-events-none absolute left-5 top-0 font-display text-[9rem] leading-none text-primary/15 sm:left-8">“</span>
                <blockquote key={i === index ? pulse : undefined} className={cn("relative pt-6 text-balance text-2xl font-medium leading-snug tracking-tight sm:text-3xl", pulse > 0 && i === index && "animate-rise")}>{sl.quote}</blockquote>
                <figcaption className="flex items-center gap-4 md:flex-col md:items-end md:text-right">
                  <Avatar name={sl.name} size="xl" className="rounded-full ring-4 ring-background" />
                  <div>
                    <p className="font-semibold">{sl.name}</p>
                    <p className="text-sm text-muted-foreground">{sl.role}</p>
                    <p className="text-sm font-medium">{sl.company}</p>
                  </div>
                </figcaption>
              </figure>
            ))}
          </div>
        </div>

        <div className="mt-6 flex items-center justify-between gap-4">
          <div className="flex items-center gap-2">
            {SLIDES.map((sl, i) => (
              <button
                key={sl.name}
                type="button"
                aria-label={\`Go to testimonial \${i + 1}\`}
                aria-current={i === index}
                onClick={() => { if (i === index) setPulse((p) => p + 1); else setIndex(i) }}
                className={cn("h-1.5 rounded-full transition-all duration-300 outline-none focus-visible:ring-2 focus-visible:ring-ring", i === index ? "w-8 bg-foreground" : "w-3 bg-border hover:bg-muted-foreground")}
              />
            ))}
          </div>
          <p className="font-mono text-sm tabular-nums text-muted-foreground" aria-live="polite">
            <span className="sr-only">Showing testimonial from {s.name}, </span>
            {String(index + 1).padStart(2, "0")} / {String(SLIDES.length).padStart(2, "0")}
          </p>
          <div className="flex gap-2 sm:hidden">
            <Button variant="outline" size="icon" className="rounded-full" aria-label="Previous testimonial" onPress={() => go(-1)}><ArrowLeft /></Button>
            <Button variant="outline" size="icon" className="rounded-full" aria-label="Next testimonial" onPress={() => go(1)}><ArrowRight /></Button>
          </div>
        </div>
      </div>
    </section>
  )
}
`;export{e as default};