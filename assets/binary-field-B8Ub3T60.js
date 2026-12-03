var e=`// SPDX-License-Identifier: MIT
// Copyright (c) 2026 Senova Systems LLC and contributors
import { BinaryField } from "@/components/ui/binary-field"
import { Grain } from "@/components/ui/grain"
import { WordRise } from "@/components/ui/word-rise"
import type { Meta } from "@/lib/meta"

export const meta = {
  title: "Binary Field",
  description: "A canvas field of 0s and 1s that lights up under the cursor and fades behind it like a comet trail.",
  category: "Signature",
  tags: ["cursor trail", "binary", "matrix", "background", "canvas", "hero", "brand"],
  agent: "Drop inside any relative element (or set fixed for the whole page) behind hero content; it ignores pointer events. Tune density with cell (8-14), trail length with fade, colours with color and accentColor. ambient adds idle sparkle. For a non-interactive texture use PatternBackground or Grain instead.",
} satisfies Meta

const STATS = [
  { label: "events / sec", value: "48,210" },
  { label: "p95 latency", value: "41 ms" },
  { label: "regions", value: "12" },
]

export default function Example() {
  return (
    <div className="relative isolate flex h-[380px] w-full max-w-[860px] flex-col items-center justify-center overflow-hidden rounded-2xl border bg-card px-6 text-center shadow-sm">
      <BinaryField ambient={0.6} cell={12} radius={90} fade={0.95} color="color-mix(in oklch, var(--foreground) 60%, transparent)" className="-z-10" />
      <div aria-hidden className="pointer-events-none absolute inset-0 -z-10 bg-[radial-gradient(ellipse_at_center,var(--card)_10%,transparent_55%)]" />
      <p className="font-hand text-xl text-primary">move your cursor across the field</p>
      <WordRise as="h2" text="Every request leaves" accent="a trace." className="mt-1 font-display text-5xl tracking-tight sm:text-6xl" />
      <p className="mt-3 max-w-md text-sm text-muted-foreground">Halcyon streams every call through one pipeline, so nothing your users do goes unseen.</p>
      <dl className="mt-7 flex gap-8 font-mono text-xs">
        {STATS.map((s) => (
          <div key={s.label} className="flex flex-col items-center gap-1">
            <dd className="text-lg font-medium text-foreground tabular-nums">{s.value}</dd>
            <dt className="text-muted-foreground">{s.label}</dt>
          </div>
        ))}
      </dl>
      <Grain opacity={0.08} />
    </div>
  )
}
`;export{e as default};