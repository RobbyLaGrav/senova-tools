var e=`// SPDX-License-Identifier: MIT
// Copyright (c) 2026 Senova Systems LLC and contributors
import { PatternBackground, type PatternVariant } from "@/components/ui/pattern-background"
import type { Meta } from "@/lib/meta"

export const meta = {
  title: "Pattern Background",
  description: "Grid, dot, line, cross and diagonal patterns with soft fade masks that take any token colour.",
  category: "Motion",
  tags: ["grid", "dots", "background", "pattern", "texture", "hero", "graph paper"],
  agent: "Drop <PatternBackground /> inside a \`relative\` container behind content. variant: grid, dots, lines, cross, diagonal. size (tile px), strokeWidth, fade: radial, top, bottom, edges, none. Colour with a text class (text-primary/20). animated pans the pattern.",
} satisfies Meta

const variants: { v: PatternVariant; fade: "radial" | "top" | "bottom" | "edges" | "none"; cls?: string; size?: number }[] = [
  { v: "dots", fade: "radial", size: 16 },
  { v: "lines", fade: "bottom" },
  { v: "cross", fade: "edges", size: 32, cls: "text-primary/40" },
  { v: "diagonal", fade: "top", size: 14 },
]

export default function Example() {
  return (
    <div className="grid w-full max-w-4xl gap-4 @2xl:grid-cols-[1.4fr_1fr]">
      <div className="relative flex min-h-[320px] flex-col items-center justify-center overflow-hidden rounded-2xl border bg-card px-6 text-center">
        <PatternBackground variant="grid" size={32} animated />
        <div className="relative">
          <p className="text-xs font-medium uppercase tracking-[0.14em] text-primary">Fieldnote Canvas</p>
          <h2 className="mt-3 text-balance text-4xl font-semibold tracking-tight">Think on an infinite grid</h2>
          <p className="mt-2 text-muted-foreground">Sketch flows, drop in docs, invite your team.</p>
        </div>
      </div>
      <div className="grid grid-cols-2 gap-4">
        {variants.map(({ v, fade, cls, size }) => (
          <div key={v} className="relative flex h-[152px] items-end overflow-hidden rounded-xl border bg-card p-3">
            <PatternBackground variant={v} fade={fade} size={size} className={cls} />
            <span className="relative rounded-md border bg-background/80 px-2 py-0.5 font-mono text-xs backdrop-blur">{v}</span>
          </div>
        ))}
      </div>
    </div>
  )
}
`;export{e as default};