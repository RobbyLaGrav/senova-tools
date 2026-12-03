var e=`// SPDX-License-Identifier: MIT
// Copyright (c) 2026 Senova Systems LLC and contributors
"use client"
import * as React from "react"
import { Button as AriaButton, Disclosure, DisclosureGroup, DisclosurePanel, Heading, type Key } from "react-aria-components"
import { ChevronDown } from "@/components/ui/icons"
import { cn } from "@/lib/utils"
import type { Meta } from "@/lib/meta"

export const meta = {
  title: "Features: accordion that swaps a visual",
  description: "Accordion of features on one side; opening an item cross-fades the matching visual on the other, with an auto-advance progress bar.",
  category: "Marketing",
  tags: ["features", "accordion", "disclosure", "media", "interactive", "ai"],
  agent: "Use for 3-5 features that each deserve a visual. Built on React Aria DisclosureGroup. Replace ITEMS; visuals are keyed by item id in VISUALS.",
  height: 720,
} satisfies Meta

const ITEMS = [
  { id: "listen", title: "Listens to every call", body: "Echo joins Zoom, Meet and phone calls, transcribes in 38 languages and tags who said what." },
  { id: "summarize", title: "Writes the follow-up", body: "A clean recap with decisions and next steps lands in the deal record before you hang up." },
  { id: "coach", title: "Coaches each rep", body: "Talk ratio, filler words and missed objections, with clips of what great sounds like." },
  { id: "forecast", title: "Forecasts from reality", body: "Deal risk is scored from what buyers actually said, not what reps typed into the CRM." },
]

function Wave() {
  return (
    <div className="grid h-full content-center gap-4 p-8">
      {["Alex (Echo)", "Dana · Buyer"].map((who, r) => (
        <div key={who} className="flex items-center gap-4">
          <span className="w-24 shrink-0 text-xs text-muted-foreground">{who}</span>
          <div className="flex h-12 flex-1 items-center gap-[3px]">{Array.from({ length: 48 }).map((_, i) => <span key={i} className={cn("flex-1 rounded-full", r === 0 ? "bg-primary/70" : "bg-chart-2/70")} style={{ height: \`\${12 + Math.abs(Math.sin(i * (r ? 0.7 : 0.45)) * Math.cos(i * 0.13)) * 88}%\` }} />)}</div>
        </div>
      ))}
      <p className="rounded-xl border bg-background p-3 text-sm"><span className="font-medium">Dana:</span> “If you can do SSO by March, we can sign this quarter.”<span className="ml-2 rounded bg-warning/20 px-1.5 py-0.5 text-[10px] font-medium">Buying signal</span></p>
    </div>
  )
}
function Recap() {
  return (
    <div className="grid h-full content-center p-8">
      <div className="rounded-xl border bg-background p-5 text-sm shadow-sm">
        <p className="text-xs text-muted-foreground">Recap · Northwind × Acme · 32 min</p>
        <p className="mt-3 font-semibold">Decisions</p>
        <ul className="mt-1 list-disc pl-5 text-muted-foreground"><li>Pilot with 40 seats starting Feb 3</li><li>Security review owned by Dana’s team</li></ul>
        <p className="mt-3 font-semibold">Next steps</p>
        <ul className="mt-1 grid gap-1.5">{["Send SSO roadmap — Alex, Fri", "Draft order form — Priya, Mon"].map((s) => <li key={s} className="flex items-center gap-2"><span className="size-3.5 rounded border" />{s}</li>)}</ul>
      </div>
    </div>
  )
}
function Coach() {
  const m = [{ l: "Talk ratio", v: 43, t: "Great" }, { l: "Questions asked", v: 72, t: "18 · above team avg" }, { l: "Filler words", v: 22, t: "Down 31%" }]
  return (
    <div className="grid h-full content-center gap-5 p-8">
      {m.map((x) => (
        <div key={x.l}><div className="flex justify-between text-sm"><span>{x.l}</span><span className="text-muted-foreground">{x.t}</span></div><div className="mt-2 h-2.5 rounded-full bg-muted"><div className="h-full rounded-full bg-gradient-to-r from-brand-from to-brand-to" style={{ width: \`\${x.v}%\` }} /></div></div>
      ))}
    </div>
  )
}
function Forecast() {
  const deals = [{ n: "Acme Corp", v: "$84k", r: 18 }, { n: "Lumen Health", v: "$212k", r: 64 }, { n: "Orbit Labs", v: "$46k", r: 32 }, { n: "Quarry Inc", v: "$130k", r: 81 }]
  return (
    <div className="grid h-full content-center p-8">
      <div className="overflow-hidden rounded-xl border bg-background text-sm">
        {deals.map((d, i) => (
          <div key={d.n} className={cn("flex items-center gap-3 px-4 py-3", i > 0 && "border-t")}>
            <span className="flex-1 font-medium">{d.n}</span><span className="w-14 text-right font-mono text-xs">{d.v}</span>
            <span className={cn("w-20 rounded-full px-2 py-0.5 text-center text-[11px] font-medium", d.r > 60 ? "bg-destructive/10 text-destructive" : d.r > 30 ? "bg-warning/18 text-warning-foreground dark:text-warning" : "bg-success/12 text-success")}>{d.r > 60 ? "At risk" : d.r > 30 ? "Watch" : "On track"}</span>
          </div>
        ))}
      </div>
    </div>
  )
}
const VISUALS: Record<string, () => React.ReactNode> = { listen: Wave, summarize: Recap, coach: Coach, forecast: Forecast }

export default function FeaturesAccordionMedia() {
  const [expanded, setExpanded] = React.useState<Set<Key>>(new Set(["listen"]))
  const current = (([...expanded][0] as string | undefined) ?? "listen")
  const [paused, setPaused] = React.useState(false)
  React.useEffect(() => {
    if (paused) return
    const id = setTimeout(() => {
      const i = ITEMS.findIndex((x) => x.id === current)
      setExpanded(new Set([ITEMS[(i + 1) % ITEMS.length].id]))
    }, 6000)
    return () => clearTimeout(id)
  }, [current, paused])
  return (
    <section className="bg-background px-4 py-20 sm:px-6 sm:py-24">
      <div className="mx-auto max-w-6xl">
        <h2 className="max-w-2xl text-balance text-3xl font-semibold tracking-tight sm:text-5xl">Echo does the note-taking. <span className="text-muted-foreground">You do the selling.</span></h2>
        <div className="mt-14 grid gap-10 lg:grid-cols-[1fr_1.2fr] lg:gap-16" onPointerEnter={() => setPaused(true)} onPointerLeave={() => setPaused(false)}>
          <DisclosureGroup expandedKeys={expanded} onExpandedChange={(k) => k.size && setExpanded(new Set(k))} className="border-t">
            {ITEMS.map((it) => (
              <Disclosure key={it.id} id={it.id} className="group relative border-b">
                <Heading>
                  <AriaButton slot="trigger" className="flex w-full items-center justify-between gap-4 py-5 text-left text-lg font-medium tracking-tight outline-none data-[focus-visible]:ring-[3px] data-[focus-visible]:ring-ring">
                    <span className="transition-colors group-data-[expanded]:text-foreground text-muted-foreground">{it.title}</span>
                    <ChevronDown className="size-4 shrink-0 text-muted-foreground transition-transform duration-300 group-data-[expanded]:rotate-180" />
                  </AriaButton>
                </Heading>
                <DisclosurePanel className="h-[var(--disclosure-panel-height)] overflow-clip transition-[height] duration-300 ease-out-expo motion-reduce:transition-none">
                  <p className="pb-5 pr-8 text-pretty text-muted-foreground">{it.body}</p>
                  <div className="lg:hidden pb-5"><div className="h-64 overflow-hidden rounded-2xl border bg-muted/40">{VISUALS[it.id]()}</div></div>
                </DisclosurePanel>
                {current === it.id ? <span key={current + String(paused)} aria-hidden className={cn("absolute -bottom-px left-0 h-0.5 bg-primary", paused ? "w-full" : "w-0 animate-[grow_6s_linear_forwards]")} /> : null}
              </Disclosure>
            ))}
          </DisclosureGroup>
          <div className="relative hidden h-[420px] overflow-hidden rounded-3xl border bg-gradient-to-br from-muted/70 to-muted/20 lg:block">
            {ITEMS.map((it) => (
              <div key={it.id} className={cn("absolute inset-0 transition-all duration-500 ease-out-expo", current === it.id ? "translate-y-0 opacity-100" : "pointer-events-none translate-y-4 opacity-0")} aria-hidden={current !== it.id}>{VISUALS[it.id]()}</div>
            ))}
          </div>
        </div>
      </div>
      <style>{"@keyframes grow{to{width:100%}}"}</style>
    </section>
  )
}
`;export{e as default};