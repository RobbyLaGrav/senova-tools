var e=`// SPDX-License-Identifier: MIT
// Copyright (c) 2026 Senova Systems LLC and contributors
import * as React from "react"
import { BarChart3, Bell, Lock, Zap } from "@/components/ui/icons"
import { Reveal } from "@/components/ui/reveal"
import { Button } from "@/components/ui/button"
import type { Meta } from "@/lib/meta"

export const meta = {
  title: "Reveal",
  description: "Fades, slides and un-blurs content as it scrolls into view, with optional stagger for lists and grids.",
  category: "Motion",
  tags: ["scroll animation", "fade in", "on view", "stagger", "entrance", "aos"],
  agent: "Wrap sections in <Reveal>. direction (up/down/left/right/none), distance, blur, zoom, delay, duration. stagger={80} animates each direct child in turn (each is wrapped in a div; use itemClassName for grid sizing). once (default true).",
} satisfies Meta

const items = [
  { icon: Zap, title: "Instant sync", text: "Changes appear for everyone in under 50ms." },
  { icon: Lock, title: "Granular access", text: "Share a page, a section or a single block." },
  { icon: BarChart3, title: "Usage insights", text: "See what's read, skimmed and ignored." },
  { icon: Bell, title: "Smart alerts", text: "Only the updates you actually care about." },
]

export default function Example() {
  const [run, setRun] = React.useState(0)
  return (
    <div className="flex w-full max-w-3xl flex-col items-center gap-6">
      <div key={run} className="flex w-full flex-col items-center gap-6">
        <Reveal className="text-center">
          <h2 className="text-3xl font-semibold tracking-tight">Everything your docs were missing</h2>
          <p className="mt-2 text-muted-foreground">Four small things that add up to a calmer week.</p>
        </Reveal>
        <Reveal stagger={110} delay={250} className="grid w-full gap-3 @lg:grid-cols-2">
          {items.map(({ icon: Icon, title, text }) => (
            <div key={title} className="flex h-full gap-3 rounded-xl border bg-card p-4 shadow-xs">
              <span className="flex size-9 shrink-0 items-center justify-center rounded-lg bg-primary/10 text-primary"><Icon className="size-4" /></span>
              <div>
                <p className="font-medium">{title}</p>
                <p className="text-sm text-muted-foreground">{text}</p>
              </div>
            </div>
          ))}
        </Reveal>
      </div>
      <Button variant="outline" size="sm" onPress={() => setRun((r) => r + 1)}>Replay</Button>
    </div>
  )
}
`;export{e as default};