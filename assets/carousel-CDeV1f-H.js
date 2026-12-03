var e=`// SPDX-License-Identifier: MIT
// Copyright (c) 2026 Senova Systems LLC and contributors
import { Quote } from "@/components/ui/icons"
import * as React from "react"
import { Carousel } from "@/components/ui/carousel"
import type { Meta } from "@/lib/meta"

export const meta = {
  title: "Carousel",
  description: "Accessible slider with prev/next, dots with autoplay progress, swipe and drag with snap, arrow keys, and autoplay that pauses on hover or focus.",
  category: "Media",
  tags: ["carousel", "slider", "slideshow", "swipe", "gallery", "testimonials"],
  agent: "Each child is a slide. Props: aria-label (required), slidesPerView, gap, loop, autoplay (true or ms; adds a pause button), showArrows, showDots, index/onIndexChange. Prefer a grid when every item must be seen.",
} satisfies Meta

const STORIES = [
  { company: "Northwind", quote: "We replaced three dashboards with one. Our weekly ops review went from ninety minutes to twenty.", name: "Priya Raman", role: "VP Operations", from: "from-brand-from", to: "to-brand-to" },
  { company: "Halcyon", quote: "Onboarding new analysts used to take a month. Now they ship their first report on day two.", name: "Marcus Holt", role: "Head of Data", from: "from-chart-2", to: "to-chart-5" },
  { company: "Fieldnote", quote: "The audit trail alone paid for it. Finance finally trusts the numbers in our board deck.", name: "Elena Sato", role: "CFO", from: "from-chart-3", to: "to-chart-2" },
  { company: "Orbit Freight", quote: "Dispatch sees delays before customers do. On-time delivery is up eleven points this year.", name: "Jonah Reyes", role: "Director of Logistics", from: "from-chart-4", to: "to-brand-from" },
]

const COLLECTIONS = [
  { title: "Field kit", count: "24 items", from: "from-chart-1/80", to: "to-chart-4/70" },
  { title: "Studio", count: "18 items", from: "from-chart-2/80", to: "to-chart-3/70" },
  { title: "Weekend", count: "31 items", from: "from-chart-5/80", to: "to-chart-1/60" },
  { title: "Travel", count: "12 items", from: "from-chart-3/80", to: "to-chart-2/60" },
  { title: "Workshop", count: "27 items", from: "from-chart-4/80", to: "to-chart-5/60" },
  { title: "Archive", count: "9 items", from: "from-brand-from/80", to: "to-brand-to/70" },
]

export default function Example() {
  const [story, setStory] = React.useState(1)
  // Fewer collection tiles per view when the preview is narrow (measured from the box, not the viewport).
  const box = React.useRef<HTMLDivElement>(null)
  const [perView, setPerView] = React.useState(3)
  React.useLayoutEffect(() => {
    const el = box.current
    if (!el) return
    const ro = new ResizeObserver(() => setPerView(el.clientWidth < 480 ? 2 : 3))
    ro.observe(el)
    return () => ro.disconnect()
  }, [])
  return (
    <div ref={box} className="grid w-full min-w-0 max-w-3xl gap-10">
      <Carousel aria-label="Customer stories" autoplay={6000} index={story} onIndexChange={setStory}>
        {STORIES.map((s) => (
          <div key={s.company} className={\`relative flex h-full min-h-56 flex-col justify-between gap-4 overflow-hidden rounded-xl bg-gradient-to-br \${s.from} \${s.to} px-12 py-7 text-white @md:px-16\`}>
            <div className="absolute -right-10 -top-10 size-48 rounded-full bg-white/10 blur-2xl" />
            <Quote aria-hidden className="size-6 opacity-70" />
            <p className="relative max-w-xl text-lg font-medium leading-snug tracking-tight @md:text-xl">“{s.quote}”</p>
            <p className="relative text-sm text-white/85">
              <span className="font-semibold text-white">{s.name}</span> · {s.role}, {s.company}
            </p>
          </div>
        ))}
      </Carousel>
      <div>
        <h3 className="mb-3 text-sm font-medium">Collections</h3>
        <Carousel aria-label="Collections" slidesPerView={perView} gap={12} showDots>
          {COLLECTIONS.map((c) => (
            <div key={c.title} className={\`flex aspect-[4/3] flex-col justify-end rounded-xl bg-gradient-to-br \${c.from} \${c.to} p-4\`}>
              <p className="font-semibold tracking-tight text-white">{c.title}</p>
              <p className="text-xs text-white/80">{c.count}</p>
            </div>
          ))}
        </Carousel>
      </div>
    </div>
  )
}
`;export{e as default};