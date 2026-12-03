var e=`// SPDX-License-Identifier: MIT
// Copyright (c) 2026 Senova Systems LLC and contributors
"use client"
import * as React from "react"
import { ArrowLeft, ArrowRight, Bell, Calendar, FileSpreadsheet, Languages, Mic, Sparkles } from "@/components/ui/icons"
import { Button } from "@/components/ui/button"
import { cn } from "@/lib/utils"
import type { Meta } from "@/lib/meta"

export const meta = {
  title: "Features: horizontal snap carousel",
  description: "Horizontally scrolling feature cards with CSS scroll-snap, gradient art per card, prev/next buttons and a progress indicator.",
  category: "Marketing",
  tags: ["features", "carousel", "slider", "scroll snap", "cards", "horizontal"],
  agent: "Use when there are 5+ features to browse. Native scroll with snap (touch/trackpad friendly); buttons scroll by one card. Replace CARDS.",
  height: 700,
} satisfies Meta

const CARDS = [
  { icon: Sparkles, title: "Ask your spreadsheet", body: "“Which region missed target in Q3?” Get the answer and the chart.", from: "from-chart-1/70", to: "to-chart-4/60" },
  { icon: FileSpreadsheet, title: "Formulas in plain English", body: "Describe the calculation; Tally writes and explains the formula.", from: "from-chart-2/70", to: "to-chart-3/60" },
  { icon: Languages, title: "Translate a whole sheet", body: "Localise product catalogs into 30 languages in one pass.", from: "from-chart-5/70", to: "to-chart-2/60" },
  { icon: Bell, title: "Alerts on any cell", body: "Get a Slack ping when inventory drops below safety stock.", from: "from-chart-4/70", to: "to-chart-1/60" },
  { icon: Calendar, title: "Scheduled refresh", body: "Pull from Postgres, Stripe or HubSpot every hour, on the hour.", from: "from-chart-3/70", to: "to-chart-5/60" },
  { icon: Mic, title: "Dictate data entry", body: "Walk the stockroom and talk; rows fill themselves in.", from: "from-brand-from/70", to: "to-brand-to/60" },
]

export default function FeaturesCarousel() {
  const ref = React.useRef<HTMLDivElement>(null)
  const [progress, setProgress] = React.useState(0)
  const [edges, setEdges] = React.useState({ start: true, end: false })
  const update = () => {
    const el = ref.current
    if (!el) return
    const max = el.scrollWidth - el.clientWidth
    setProgress(max > 0 ? el.scrollLeft / max : 0)
    setEdges({ start: el.scrollLeft <= 4, end: el.scrollLeft >= max - 4 })
  }
  React.useEffect(update, [])
  const scrollBy = (dir: 1 | -1) => {
    const el = ref.current
    const card = el?.querySelector("li")
    if (el && card) el.scrollBy({ left: dir * (card.getBoundingClientRect().width + 16), behavior: "smooth" })
  }
  return (
    <section className="overflow-hidden bg-background py-20 sm:py-24">
      <div className="mx-auto flex max-w-6xl flex-col gap-6 px-4 sm:flex-row sm:items-end sm:justify-between sm:px-6">
        <div>
          <p className="text-sm font-semibold text-primary">Tally AI</p>
          <h2 className="mt-3 max-w-xl text-balance text-3xl font-semibold tracking-tight sm:text-5xl">Six ways your spreadsheet got smarter this year</h2>
        </div>
        <div className="flex gap-2">
          <Button variant="outline" size="icon" aria-label="Previous" isDisabled={edges.start} onPress={() => scrollBy(-1)} className="rounded-full"><ArrowLeft /></Button>
          <Button variant="outline" size="icon" aria-label="Next" isDisabled={edges.end} onPress={() => scrollBy(1)} className="rounded-full"><ArrowRight /></Button>
        </div>
      </div>
      <div
        ref={ref}
        onScroll={update}
        className="mt-12 snap-x snap-mandatory overflow-x-auto scroll-smooth px-4 pb-4 [scrollbar-width:none] sm:px-6 [&::-webkit-scrollbar]:hidden lg:px-[max(1.5rem,calc((100vw-72rem)/2+1.5rem))]"
        style={{ scrollPaddingInline: "max(1rem, calc((100vw - 72rem) / 2 + 1.5rem))" }}
        tabIndex={0}
        aria-label="Feature cards"
      >
        <ul className="flex w-max gap-4">
          {CARDS.map((c, i) => (
            <li key={c.title} className="group w-[78vw] max-w-[320px] shrink-0 snap-start sm:w-[320px]">
              <div className="overflow-hidden rounded-3xl border bg-card transition-shadow hover:shadow-lg">
                <div className={cn("relative grid aspect-[4/3] place-items-center bg-gradient-to-br", c.from, c.to)}>
                  <div aria-hidden className="absolute inset-0 opacity-30 mix-blend-overlay [background-image:radial-gradient(white_1px,transparent_1px)] [background-size:12px_12px]" />
                  <span className="relative grid size-16 place-items-center rounded-2xl bg-background/90 shadow-lg backdrop-blur transition-transform duration-500 ease-spring group-hover:scale-110 group-hover:-rotate-6"><c.icon className="size-7" /></span>
                  <span className="absolute left-4 top-4 font-mono text-xs text-white/90">{String(i + 1).padStart(2, "0")}</span>
                </div>
                <div className="p-6">
                  <h3 className="font-semibold tracking-tight">{c.title}</h3>
                  <p className="mt-1.5 text-sm text-muted-foreground">{c.body}</p>
                </div>
              </div>
            </li>
          ))}
        </ul>
      </div>
      <div className="mx-auto mt-6 max-w-6xl px-4 sm:px-6">
        <div className="h-1 overflow-hidden rounded-full bg-muted"><div className="h-full rounded-full bg-foreground transition-[width] duration-150" style={{ width: \`\${20 + progress * 80}%\` }} /></div>
      </div>
    </section>
  )
}
`;export{e as default};