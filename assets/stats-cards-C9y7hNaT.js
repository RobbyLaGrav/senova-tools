var e=`// SPDX-License-Identifier: MIT
// Copyright (c) 2026 Senova Systems LLC and contributors
import { ArrowDownRight, ArrowUpRight } from "@/components/ui/icons"
import { Card } from "@/components/ui/card"
import { cn } from "@/lib/utils"
import type { Meta } from "@/lib/meta"

export const meta = {
  title: "Stats: cards with sparklines",
  description: "Four stat cards, each with a delta chip, a period comparison and an inline SVG sparkline, on a soft muted band.",
  category: "Marketing",
  tags: ["stats", "cards", "sparkline", "kpi", "growth", "metrics"],
  agent: "Results section showing momentum. Replace STATS (series is 12 numbers; good=up|down sets the delta colour logic).",
  height: 520,
} satisfies Meta

const STATS = [
  { label: "Gross merchandise volume", value: "$8.4B", delta: 64, good: "up", note: "vs. 2025", series: [12, 14, 13, 17, 19, 18, 23, 26, 25, 30, 34, 38] },
  { label: "Active storefronts", value: "212,480", delta: 41, good: "up", note: "year over year", series: [20, 22, 25, 24, 28, 30, 31, 35, 37, 40, 42, 46] },
  { label: "Checkout conversion", value: "4.9%", delta: 18, good: "up", note: "platform median", series: [30, 31, 29, 33, 34, 33, 36, 37, 39, 38, 41, 43] },
  { label: "Chargeback rate", value: "0.07%", delta: -52, good: "down", note: "industry avg 0.6%", series: [40, 38, 36, 37, 31, 29, 27, 24, 22, 20, 18, 16] },
]

function Spark({ series, positive }: { series: number[]; positive: boolean }) {
  const min = Math.min(...series), max = Math.max(...series)
  const pts = series.map((v, i) => [(i / (series.length - 1)) * 120, 36 - ((v - min) / (max - min || 1)) * 30 - 3])
  const d = pts.map((p, i) => \`\${i ? "L" : "M"}\${p[0].toFixed(1)},\${p[1].toFixed(1)}\`).join(" ")
  const color = positive ? "var(--color-success)" : "var(--color-destructive)"
  const id = \`sc-\${series.join("")}\`
  return (
    <svg viewBox="0 0 120 36" className="h-10 w-full" preserveAspectRatio="none" aria-hidden>
      <defs><linearGradient id={id} x1="0" x2="0" y1="0" y2="1"><stop offset="0" stopColor={color} stopOpacity=".25" /><stop offset="1" stopColor={color} stopOpacity="0" /></linearGradient></defs>
      <path d={\`\${d} L120,36 L0,36 Z\`} fill={\`url(#\${id})\`} />
      <path d={d} fill="none" stroke={color} strokeWidth="1.75" vectorEffect="non-scaling-stroke" strokeLinejoin="round" />
      <circle cx={pts[pts.length - 1][0]} cy={pts[pts.length - 1][1]} r="2.5" fill={color} />
    </svg>
  )
}

export default function StatsCards() {
  return (
    <section className="bg-muted/40 px-4 py-20 sm:px-6">
      <div className="mx-auto max-w-6xl">
        <div className="max-w-xl">
          <p className="text-sm font-semibold text-primary">Basket · 2026 in review</p>
          <h2 className="mt-3 text-balance text-3xl font-semibold tracking-tight sm:text-4xl">Our merchants had a very good year</h2>
        </div>
        <div className="mt-10 grid gap-4 sm:grid-cols-2 lg:grid-cols-4">
          {STATS.map((s) => {
            const positive = (s.good === "up") === (s.delta > 0)
            return (
              <Card key={s.label} className="gap-0 p-5 transition-shadow hover:shadow-md">
                <p className="text-sm text-muted-foreground">{s.label}</p>
                <div className="mt-3 flex items-end justify-between gap-2">
                  <p className="text-3xl font-semibold tabular-nums tracking-tight">{s.value}</p>
                  <span className={cn("mb-1 inline-flex items-center gap-0.5 rounded-md px-1.5 py-0.5 text-xs font-semibold", positive ? "bg-success/12 text-success" : "bg-destructive/10 text-destructive")}>
                    {s.delta > 0 ? <ArrowUpRight className="size-3.5" /> : <ArrowDownRight className="size-3.5" />}{Math.abs(s.delta)}%
                  </span>
                </div>
                <div className="mt-5"><Spark series={s.series} positive={positive} /></div>
                <p className="mt-3 border-t pt-3 text-xs text-muted-foreground">{s.note}</p>
              </Card>
            )
          })}
        </div>
      </div>
    </section>
  )
}
`;export{e as default};