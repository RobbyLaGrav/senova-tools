var e=`// SPDX-License-Identifier: MIT
// Copyright (c) 2026 Senova Systems LLC and contributors
import { Quote, Star } from "@/components/ui/icons"
import { Avatar } from "@/components/ui/avatar"
import { cn } from "@/lib/utils"
import type { Meta } from "@/lib/meta"

export const meta = {
  title: "Testimonials: bento grid",
  description: "A bento-style testimonial grid with one large featured quote on a brand gradient and five supporting cards around it.",
  category: "Marketing",
  tags: ["testimonials", "reviews", "grid", "bento", "social proof", "quotes"],
  agent: "Use mid-page on a landing page. Edit FEATURED and QUOTES (keep 5 for a tidy grid). Rating summary in the header is static copy.",
  height: 850,
} satisfies Meta

const FEATURED = {
  quote: "We moved 140 people off spreadsheets and onto Lattice in one quarter. Review cycles that took six weeks now close in nine days, and managers actually look forward to them.",
  name: "Danielle Osei",
  role: "VP People, Kestrel Health",
}

const QUOTES = [
  { quote: "The calibration view alone saved our leadership team two full offsites a year.", name: "Marco Bianchi", role: "COO, Fernway" },
  { quote: "Finally an HR tool engineers don't complain about. The Slack check-ins get a 92% response rate.", name: "Aisha Rahman", role: "Head of Eng, Tidepool" },
  { quote: "Setup took an afternoon. Our HRIS sync just worked, which I've never been able to say before.", name: "Jonas Weber", role: "People Ops, Brightline" },
  { quote: "Goals finally connect to real work. I can see which OKRs are slipping before the quarter ends.", name: "Hannah Lee", role: "CEO, Monoceros" },
  { quote: "Support replied in four minutes on a Sunday. That's the whole review.", name: "Rafael Cruz", role: "HR Director, Parallax" },
]

function Stars({ className }: { className?: string }) {
  return (
    <div className={cn("flex gap-0.5", className)} aria-label="5 out of 5 stars">
      {Array.from({ length: 5 }, (_, i) => <Star key={i} className="size-3.5 fill-current" />)}
    </div>
  )
}

export default function TestimonialsGrid() {
  return (
    <section className="bg-background py-20 sm:py-28">
      <div className="mx-auto max-w-6xl px-4 sm:px-6">
        <div className="flex flex-col gap-6 md:flex-row md:items-end md:justify-between">
          <h2 className="max-w-xl text-balance text-4xl font-semibold tracking-tight sm:text-5xl">Loved by people teams at 3,000+ companies</h2>
          <div className="flex items-center gap-3">
            <span className="text-4xl font-semibold tracking-tight">4.8</span>
            <div>
              <Stars className="text-warning" />
              <p className="mt-1 text-xs text-muted-foreground">from 1,240 reviews on G2</p>
            </div>
          </div>
        </div>

        <div className="mt-12 grid gap-4 sm:grid-cols-2 lg:grid-cols-4 lg:grid-rows-2">
          <figure className="relative isolate flex flex-col justify-between overflow-hidden rounded-3xl bg-gradient-to-br from-brand-from to-brand-to p-8 text-white sm:col-span-2 lg:row-span-2">
            <Quote aria-hidden className="absolute -right-4 -top-4 -z-10 size-40 rotate-12 text-white/10" />
            <div aria-hidden className="absolute inset-0 -z-10 opacity-20 [background-image:radial-gradient(circle_at_1px_1px,white_1px,transparent_0)] [background-size:20px_20px] [mask-image:linear-gradient(to_bottom,transparent,black)]" />
            <blockquote className="text-balance text-xl font-medium leading-snug sm:text-2xl">"{FEATURED.quote}"</blockquote>
            <figcaption className="mt-10 flex items-center gap-3">
              <Avatar name={FEATURED.name} size="lg" className="rounded-full ring-2 ring-white/40" />
              <div>
                <p className="font-semibold">{FEATURED.name}</p>
                <p className="text-sm text-white/75">{FEATURED.role}</p>
              </div>
            </figcaption>
          </figure>

          {QUOTES.map((q, i) => (
            <figure key={q.name} className={cn("flex flex-col justify-between rounded-3xl border bg-card p-6", i === 4 && "sm:col-span-2 lg:hidden")}>
              <div>
                <Stars className="text-warning" />
                <blockquote className="mt-4 text-sm leading-relaxed">{q.quote}</blockquote>
              </div>
              <figcaption className="mt-6 flex items-center gap-3">
                <Avatar name={q.name} size="sm" />
                <div className="min-w-0">
                  <p className="truncate text-sm font-medium">{q.name}</p>
                  <p className="truncate text-xs text-muted-foreground">{q.role}</p>
                </div>
              </figcaption>
            </figure>
          ))}
        </div>
      </div>
    </section>
  )
}
`;export{e as default};