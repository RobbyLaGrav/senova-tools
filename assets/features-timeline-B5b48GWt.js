var e=`// SPDX-License-Identifier: MIT
// Copyright (c) 2026 Senova Systems LLC and contributors
import { Check, CircleDashed, Loader } from "@/components/ui/icons"
import { Badge } from "@/components/ui/badge"
import { cn } from "@/lib/utils"
import type { Meta } from "@/lib/meta"

export const meta = {
  title: "Features: roadmap timeline",
  description: "Public roadmap as a horizontal quarter timeline on desktop and a vertical rail on phones, with shipped, in-progress and planned states.",
  category: "Marketing",
  tags: ["features", "timeline", "roadmap", "changelog", "process", "milestones"],
  agent: "Roadmap or process section. Replace QUARTERS; each item status is shipped | building | planned. Horizontal track on lg, vertical rail below.",
  height: 760,
} satisfies Meta

type Status = "shipped" | "building" | "planned"
const QUARTERS: { q: string; label: string; status: Status; items: string[] }[] = [
  { q: "Q1 2026", label: "Foundations", status: "shipped", items: ["Multiplayer canvas", "Version history", "Figma import"] },
  { q: "Q2 2026", label: "Systems", status: "shipped", items: ["Design tokens", "Component variants", "Auto-layout 2.0"] },
  { q: "Q3 2026", label: "Handoff", status: "building", items: ["Dev mode with React output", "Storybook sync", "Annotations"] },
  { q: "Q4 2026", label: "Intelligence", status: "planned", items: ["AI layout suggestions", "Accessibility linting", "Offline mode"] },
]

const statusUi: Record<Status, { icon: React.ReactNode; badge: "success" | "warning" | "outline"; text: string; dot: string }> = {
  shipped: { icon: <Check className="size-3.5" />, badge: "success", text: "Shipped", dot: "bg-success text-success-foreground" },
  building: { icon: <Loader className="size-3.5 animate-spin-slow" />, badge: "warning", text: "Building", dot: "bg-warning text-warning-foreground" },
  planned: { icon: <CircleDashed className="size-3.5" />, badge: "outline", text: "Planned", dot: "border-2 border-dashed border-muted-foreground/40 bg-background text-muted-foreground" },
}

export default function FeaturesTimeline() {
  const progress = 62
  return (
    <section className="bg-background px-4 py-20 sm:px-6 sm:py-24">
      <div className="mx-auto max-w-6xl">
        <div className="flex flex-col justify-between gap-6 md:flex-row md:items-end">
          <div>
            <p className="font-mono text-xs uppercase tracking-[0.2em] text-muted-foreground">Public roadmap</p>
            <h2 className="mt-3 max-w-xl text-balance text-3xl font-semibold tracking-tight sm:text-5xl">Where Canvasly is going in 2026</h2>
          </div>
          <p className="max-w-sm text-sm text-muted-foreground">Voted on by 18,000 designers. Updated every Friday by the people building it.</p>
        </div>

        <ol className="relative mt-16 grid gap-10 lg:grid-cols-4 lg:gap-6">
          {/* horizontal track */}
          <div aria-hidden className="absolute inset-x-0 top-4 hidden h-0.5 rounded-full bg-border lg:block"><div className="h-full rounded-full bg-gradient-to-r from-success via-success to-warning" style={{ width: \`\${progress}%\` }} /></div>
          {/* vertical rail */}
          <div aria-hidden className="absolute bottom-2 left-4 top-2 w-0.5 -translate-x-1/2 rounded-full bg-border lg:hidden"><div className="w-full rounded-full bg-gradient-to-b from-success to-warning" style={{ height: \`\${progress}%\` }} /></div>
          {QUARTERS.map((q) => {
            const ui = statusUi[q.status]
            return (
              <li key={q.q} className="relative pl-12 lg:pl-0">
                <span className={cn("absolute left-0 top-0 grid size-8 place-items-center rounded-full ring-4 ring-background lg:static", ui.dot)}>{ui.icon}</span>
                <div className="lg:mt-6">
                  <div className="flex items-center gap-2"><span className="font-mono text-xs text-muted-foreground">{q.q}</span><Badge variant={ui.badge} size="sm">{ui.text}</Badge></div>
                  <h3 className="mt-2 text-xl font-semibold tracking-tight">{q.label}</h3>
                  <ul className={cn("mt-4 grid gap-2 rounded-2xl border p-4 text-sm", q.status === "building" && "border-warning/40 bg-warning/5", q.status === "planned" && "border-dashed")}>
                    {q.items.map((it, i) => (
                      <li key={it} className="flex items-center gap-2.5">
                        <span className={cn("size-1.5 rounded-full", q.status === "shipped" ? "bg-success" : q.status === "building" ? (i === 0 ? "bg-warning" : "bg-muted-foreground/40") : "bg-muted-foreground/30")} />
                        <span className={cn(q.status === "planned" && "text-muted-foreground")}>{it}</span>
                      </li>
                    ))}
                  </ul>
                </div>
              </li>
            )
          })}
        </ol>
      </div>
    </section>
  )
}
`;export{e as default};