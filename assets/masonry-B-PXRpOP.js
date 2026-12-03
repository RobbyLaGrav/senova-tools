var e=`// SPDX-License-Identifier: MIT
// Copyright (c) 2026 Senova Systems LLC and contributors
import { Star } from "@/components/ui/icons"
import { Masonry } from "@/components/ui/masonry"
import { Avatar } from "@/components/ui/avatar"
import type { Meta } from "@/lib/meta"

export const meta = {
  title: "Masonry",
  description: "Pinterest-style layout with pure CSS columns: cards of any height pack tightly with no JavaScript measuring.",
  category: "Layout",
  tags: ["masonry", "pinterest", "columns", "testimonials", "gallery", "waterfall"],
  agent: "Use for testimonials walls, galleries and notes where item heights vary. Props: columns (number or { base, sm, md, lg }, default 1/2/3), gap (2|3|4|6|8). Items read top-to-bottom per column, so avoid it when order matters; use AutoGrid for equal-height cards.",
} satisfies Meta

const QUOTES = [
  ["Maya Okafor", "Head of Ops, Fieldnote", "We replaced six spreadsheets in a week. Monday reporting went from three hours to fifteen minutes."],
  ["Theo Lindqvist", "Founder, Orbit", "The sidebar alone saved us a sprint."],
  ["Priya Raman", "Design Lead, Lumen", "Finally a component library where dark mode isn't an afterthought. Every state looks considered, every focus ring is visible, and our accessibility audit came back clean on the first pass."],
  ["Daniel Cho", "CTO, Northwind", "Typed, composable, and it drops into our shadcn setup unchanged."],
  ["Amara Mensah", "PM, Halcyon", "Our agents build screens with it now. The docs are written for them too, which is wild and very useful."],
  ["Hana Sato", "Engineer, Acme", "Keyboard support everywhere. Our power users noticed on day one."],
]

export default function Example() {
  // A column width instead of breakpoints: as many ~10.5rem columns as the frame fits, so it reflows in any container.
  return (
    <Masonry className="w-full max-w-4xl columns-[10.5rem]" columns={1} gap={4}>
      {QUOTES.map(([name, role, quote]) => (
        <figure key={name} className="rounded-xl border bg-card p-5 shadow-xs">
          <div className="flex gap-0.5 text-warning" aria-label="5 out of 5 stars">
            {Array.from({ length: 5 }, (_, i) => <Star key={i} className="size-3.5 fill-current" />)}
          </div>
          <blockquote className="mt-3 text-sm leading-relaxed">“{quote}”</blockquote>
          <figcaption className="mt-4 flex items-center gap-2.5">
            <Avatar name={name} size="sm" />
            <div className="leading-tight">
              <div className="text-sm font-medium">{name}</div>
              <div className="text-xs text-muted-foreground">{role}</div>
            </div>
          </figcaption>
        </figure>
      ))}
    </Masonry>
  )
}
`;export{e as default};