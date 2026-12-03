var e=`// SPDX-License-Identifier: MIT
// Copyright (c) 2026 Senova Systems LLC and contributors
"use client"
import * as React from "react"
import { ToggleButton, ToggleButtonGroup, type Key } from "react-aria-components"
import { TrendingUp } from "@/components/ui/icons"
import { cn } from "@/lib/utils"
import type { Meta } from "@/lib/meta"

export const meta = {
  title: "Stats: area chart with summary",
  description: "Stats section with an inline SVG area chart (gridlines, axis labels, hover crosshair and tooltip), a range toggle and three summary numbers.",
  category: "Marketing",
  tags: ["stats", "chart", "area chart", "svg", "growth", "interactive", "metrics"],
  agent: "Growth story section. Replace SERIES (per range: labels + values) and SUMMARY. Pure SVG, no chart library; hover shows a tooltip; ToggleButtonGroup switches range.",
  height: 680,
} satisfies Meta

const SERIES: Record<string, { labels: string[]; values: number[] }> = {
  "12m": { labels: ["Dec", "Jan", "Feb", "Mar", "Apr", "May", "Jun", "Jul", "Aug", "Sep", "Oct", "Nov"], values: [1.9, 2.2, 2.4, 2.3, 2.9, 3.4, 3.6, 4.1, 4.0, 4.8, 5.6, 6.3] },
  "6m": { labels: ["Jun", "Jul", "Aug", "Sep", "Oct", "Nov"], values: [3.6, 4.1, 4.0, 4.8, 5.6, 6.3] },
  "3y": { labels: ["2024 H1", "2024 H2", "2025 H1", "2025 H2", "2026 H1", "2026 H2"], values: [0.4, 0.8, 1.3, 1.9, 3.6, 6.3] },
}
const SUMMARY = [
  { v: "$6.3M", l: "Monthly recurring revenue" },
  { v: "3.3×", l: "Growth in the last 12 months" },
  { v: "128%", l: "Net revenue retention" },
]
const W = 640, H = 240, PAD = { l: 36, r: 12, t: 16, b: 28 }

export default function StatsWithChart() {
  const [replay, setReplay] = React.useState(0)
  const [range, setRange] = React.useState<Set<Key>>(new Set(["12m"]))
  const key = ([...range][0] as string) ?? "12m"
  const { labels, values } = SERIES[key]
  const [hover, setHover] = React.useState<number | null>(null)
  const step = Math.ceil(Math.max(...values) / 4)
  const max = step * 4
  const x = (i: number) => PAD.l + (i / (values.length - 1)) * (W - PAD.l - PAD.r)
  const y = (v: number) => PAD.t + (1 - v / max) * (H - PAD.t - PAD.b)
  const line = values.map((v, i) => \`\${i ? "L" : "M"}\${x(i).toFixed(1)},\${y(v).toFixed(1)}\`).join(" ")
  const ticks = Array.from({ length: 5 }, (_, i) => step * i)
  const hi = hover ?? values.length - 1
  return (
    <section className="bg-background px-4 py-20 sm:px-6 sm:py-24">
      <div className="mx-auto grid max-w-6xl items-center gap-12 lg:grid-cols-[1fr_1.6fr]">
        <div>
          <p className="flex items-center gap-2 text-sm font-semibold text-success"><TrendingUp className="size-4" />Ledgerline Capital</p>
          <h2 className="mt-3 text-balance text-3xl font-semibold tracking-tight sm:text-4xl">Compounding, the boring way</h2>
          <p className="mt-4 text-pretty text-muted-foreground">No paid acquisition, no discounts. Just finance teams telling other finance teams.</p>
          <dl className="mt-10 grid gap-6">
            {SUMMARY.map((s) => (
              <div key={s.l} className="flex items-baseline justify-between gap-4 border-b pb-4">
                <dt className="text-sm text-muted-foreground">{s.l}</dt>
                <dd className="text-3xl font-semibold tabular-nums tracking-tight">{s.v}</dd>
              </div>
            ))}
          </dl>
        </div>

        <div className="rounded-3xl border bg-card p-5 shadow-sm sm:p-6">
          <div className="flex flex-wrap items-start justify-between gap-4">
            <div>
              <p className="text-sm text-muted-foreground">MRR · {labels[hi]}</p>
              <p className="text-3xl font-semibold tabular-nums tracking-tight">\${values[hi].toFixed(1)}M</p>
            </div>
            <ToggleButtonGroup aria-label="Range" selectionMode="single" disallowEmptySelection selectedKeys={range} onSelectionChange={(k) => { setRange(k); setHover(null) }} className="flex rounded-lg bg-muted p-1">
              {Object.keys(SERIES).map((k) => (
                <ToggleButton key={k} id={k} onPress={() => { if (range.has(k)) setReplay((r) => r + 1) }} className="rounded-md px-3 py-1 text-xs font-medium text-muted-foreground outline-none transition-colors data-[selected]:bg-background data-[selected]:text-foreground data-[selected]:shadow-xs data-[focus-visible]:ring-2 data-[focus-visible]:ring-ring">{k.toUpperCase()}</ToggleButton>
              ))}
            </ToggleButtonGroup>
          </div>
          <svg
            key={\`\${key}-\${replay}\`}
            viewBox={\`0 0 \${W} \${H}\`}
            className={cn("mt-6 h-auto w-full touch-none select-none", replay > 0 && "animate-fade-in")}
            role="img"
            aria-label={\`MRR from \${labels[0]} to \${labels[labels.length - 1]}, rising to $\${values[values.length - 1]}M\`}
            onPointerMove={(e) => {
              const r = e.currentTarget.getBoundingClientRect()
              const px = ((e.clientX - r.left) / r.width) * W
              const i = Math.round(((px - PAD.l) / (W - PAD.l - PAD.r)) * (values.length - 1))
              setHover(Math.max(0, Math.min(values.length - 1, i)))
            }}
            onPointerLeave={() => setHover(null)}
          >
            <defs>
              <linearGradient id="swc-fill" x1="0" x2="0" y1="0" y2="1"><stop offset="0" stopColor="var(--color-success)" stopOpacity=".28" /><stop offset="1" stopColor="var(--color-success)" stopOpacity="0" /></linearGradient>
            </defs>
            {ticks.map((t) => (
              <g key={t}>
                <line x1={PAD.l} x2={W - PAD.r} y1={y(t)} y2={y(t)} stroke="var(--color-border)" strokeDasharray={t === 0 ? undefined : "3 4"} />
                <text x={PAD.l - 8} y={y(t) + 4} textAnchor="end" fontSize="11" fill="var(--color-muted-foreground)">\${t.toFixed(0)}M</text>
              </g>
            ))}
            {labels.map((l, i) => (labels.length <= 6 || i % 2 === 1) ? <text key={l} x={x(i)} y={H - 8} textAnchor="middle" fontSize="11" fill="var(--color-muted-foreground)">{l}</text> : null)}
            <path d={\`\${line} L\${x(values.length - 1)},\${y(0)} L\${x(0)},\${y(0)} Z\`} fill="url(#swc-fill)" />
            <path d={line} fill="none" stroke="var(--color-success)" strokeWidth="2.5" strokeLinejoin="round" strokeLinecap="round" />
            <line x1={x(hi)} x2={x(hi)} y1={PAD.t} y2={y(0)} stroke="var(--color-foreground)" strokeOpacity=".2" />
            <circle cx={x(hi)} cy={y(values[hi])} r="9" fill="var(--color-success)" fillOpacity=".15" />
            <circle cx={x(hi)} cy={y(values[hi])} r="4.5" fill="var(--color-card)" stroke="var(--color-success)" strokeWidth="2.5" />
          </svg>
          <p className={cn("mt-2 text-xs text-muted-foreground")}>Hover the chart to inspect a period.</p>
        </div>
      </div>
    </section>
  )
}
`;export{e as default};