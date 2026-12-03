var e=`// SPDX-License-Identifier: MIT
// Copyright (c) 2026 Senova Systems LLC and contributors
import { ArrowDownRight, ArrowUpRight, Clock as Clock3, PackageCheck, Warehouse } from "@/components/ui/icons"
import { cn } from "@/lib/utils"
import type { Meta } from "@/lib/meta"

export const meta = {
  title: "Features: metrics split",
  description: "Split section where each feature is paired with a before/after metric bar, next to a sticky intro and customer attribution.",
  category: "Marketing",
  tags: ["features", "metrics", "results", "before after", "outcomes", "warehouse"],
  agent: "Outcome-led features section. FEATURES each carry before/after numbers; bars scale to the larger value. Replace copy and the customer line.",
  height: 760,
} satisfies Meta

const FEATURES = [
  { icon: Clock3, title: "Pick paths, optimised live", body: "Pickers get the next best bin, not the next row. Orders reshuffle as priorities change.", metric: "Minutes per order", before: 6.4, after: 2.1, unit: "min", better: "down" as const },
  { icon: PackageCheck, title: "Scan-to-verify packing", body: "Every item is checked against the order before the box closes. Mis-ships basically disappear.", metric: "Mis-ship rate", before: 1.8, after: 0.09, unit: "%", better: "down" as const },
  { icon: Warehouse, title: "Slotting that learns", body: "Fast movers drift to the front automatically, based on the last 90 days of velocity.", metric: "Orders per labor hour", before: 38, after: 71, unit: "", better: "up" as const },
]

export default function FeaturesMetricsSplit() {
  return (
    <section className="bg-background px-4 py-20 sm:px-6 sm:py-24">
      <div className="mx-auto grid max-w-6xl gap-14 lg:grid-cols-[0.9fr_1.1fr] lg:gap-20">
        <div className="lg:sticky lg:top-24 lg:self-start">
          <p className="text-sm font-semibold text-primary">Stackyard WMS</p>
          <h2 className="mt-3 text-balance text-3xl font-semibold tracking-tight sm:text-5xl">The numbers your ops review will actually brag about</h2>
          <p className="mt-4 max-w-md text-pretty text-muted-foreground sm:text-lg">Measured across 212 warehouses in their first 90 days on Stackyard, compared with the 90 days before.</p>
          <figure className="mt-10 rounded-2xl bg-muted/50 p-6">
            <blockquote className="text-pretty font-medium">“Peak season used to mean temps and overtime. This year we shipped 40% more with the same crew.”</blockquote>
            <figcaption className="mt-4 flex items-center gap-3 text-sm"><span className="grid size-9 place-items-center rounded-full bg-foreground text-xs font-semibold text-background">DK</span><span><span className="block font-medium">Dana Kowalski</span><span className="text-muted-foreground">VP Fulfilment, Parcelhaus</span></span></figcaption>
          </figure>
        </div>
        <div className="grid gap-4">
          {FEATURES.map((f) => {
            const max = Math.max(f.before, f.after)
            const change = f.better === "down" ? Math.round((1 - f.after / f.before) * 100) : Math.round((f.after / f.before - 1) * 100)
            return (
              <div key={f.title} className="rounded-2xl border p-6 sm:p-7">
                <div className="flex items-start justify-between gap-4">
                  <div className="flex gap-4">
                    <span className="grid size-10 shrink-0 place-items-center rounded-xl bg-primary/10 text-primary"><f.icon className="size-5" /></span>
                    <div><h3 className="font-semibold tracking-tight">{f.title}</h3><p className="mt-1 text-sm text-muted-foreground">{f.body}</p></div>
                  </div>
                  <span className="flex shrink-0 items-center gap-0.5 rounded-full bg-success/12 px-2 py-1 text-sm font-semibold text-success">
                    {f.better === "down" ? <ArrowDownRight className="size-4" /> : <ArrowUpRight className="size-4" />}{change}%
                  </span>
                </div>
                <div className="mt-6 grid gap-2.5 text-xs">
                  <p className="text-muted-foreground">{f.metric}</p>
                  {[["Before", f.before, "bg-muted-foreground/25"], ["After", f.after, "bg-primary"]].map(([label, v, c]) => (
                    <div key={label as string} className="flex items-center gap-3">
                      <span className="w-12 text-muted-foreground">{label}</span>
                      <div className="h-6 flex-1"><div className={cn("flex h-full min-w-16 items-center justify-end rounded-md px-2 font-mono font-medium", c as string, label === "After" && "text-primary-foreground")} style={{ width: \`\${((v as number) / max) * 100}%\` }}>{v}{f.unit}</div></div>
                    </div>
                  ))}
                </div>
              </div>
            )
          })}
        </div>
      </div>
    </section>
  )
}
`;export{e as default};