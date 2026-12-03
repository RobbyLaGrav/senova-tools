var e=`// SPDX-License-Identifier: MIT
// Copyright (c) 2026 Senova Systems LLC and contributors
import { Marquee } from "@/components/ui/marquee"
import { Avatar } from "@/components/ui/avatar"
import type { Meta } from "@/lib/meta"

export const meta = {
  title: "Marquee",
  description: "Seamless infinite scroll of logos or cards, horizontal or vertical, with faded edges and pause on hover.",
  category: "Motion",
  tags: ["ticker", "logo cloud", "carousel", "infinite scroll", "testimonials", "scrolling"],
  agent: "Wrap repeated items in <Marquee>. duration (seconds per loop), reverse, vertical (needs a height), gap, pauseOnHover (default true), fade (default true), repeat when content is narrower than the container. Stack two rows with reverse for testimonial walls.",
} satisfies Meta

const logos = ["Northwind", "Lumen", "Halcyon", "Fieldnote", "Orbit", "Acme", "Kestrel", "Juniper"]
const quotes = [
  { name: "Ines Duarte", role: "Founder, Kestrel", text: "Setup took eleven minutes. I timed it." },
  { name: "Marcus Lee", role: "Eng Manager, Orbit", text: "Our designers and engineers finally argue about the right things." },
  { name: "Hana Sato", role: "PM, Juniper", text: "The keyboard shortcuts alone saved my team a day a week." },
  { name: "Tomás Rivera", role: "CTO, Acme", text: "We deleted 14,000 lines of bespoke UI code." },
  { name: "Grace Kim", role: "Designer, Lumen", text: "Dark mode that actually looks designed." },
]

function Quote({ q }: { q: (typeof quotes)[number] }) {
  return (
    <figure className="w-64 rounded-xl border bg-card p-4 text-sm shadow-xs">
      <blockquote className="text-foreground/90">“{q.text}”</blockquote>
      <figcaption className="mt-3 flex items-center gap-2">
        <Avatar size="xs" name={q.name} aria-hidden />
        <span className="text-xs"><span className="font-medium">{q.name}</span> <span className="text-muted-foreground">· {q.role}</span></span>
      </figcaption>
    </figure>
  )
}

export default function Example() {
  return (
    <div className="grid w-full max-w-4xl items-center gap-6 @2xl:grid-cols-[minmax(0,1fr)_260px]">
      <div className="flex min-w-0 flex-col gap-4 overflow-hidden py-1">
        <p className="text-center text-xs font-medium uppercase tracking-[0.14em] text-muted-foreground">Trusted by teams at</p>
        <Marquee duration={30} gap="3rem">
          {logos.map((l) => (
            <span key={l} className="flex items-center gap-2 text-xl font-semibold tracking-tight text-muted-foreground/80">
              <span className="size-5 rounded-md bg-gradient-to-br from-brand-from to-brand-to opacity-80" />
              {l}
            </span>
          ))}
        </Marquee>
        <Marquee duration={45} className="mt-4">
          {quotes.map((q) => <Quote key={q.name} q={q} />)}
        </Marquee>
        <Marquee duration={45} reverse>
          {[...quotes].reverse().map((q) => <Quote key={q.name} q={q} />)}
        </Marquee>
      </div>
      <Marquee vertical duration={25} className="h-[240px] w-full max-w-[280px] justify-self-center @2xl:h-[340px]">
        {quotes.map((q) => <Quote key={q.name} q={q} />)}
      </Marquee>
    </div>
  )
}
`;export{e as default};