// SPDX-License-Identifier: AGPL-3.0-or-later
// Copyright (c) 2026 Senova Systems LLC and contributors
import * as React from "react"
import { components } from "@site/registry"
import { Render, Code } from "@site/parts/preview"
import { cn } from "@/lib/utils"

const PRESETS: Record<string, { h: number; c: number; l: number }> = {
  senova: { h: 33, c: 0.2, l: 0.63 }, ocean: { h: 250, c: 0.17, l: 0.58 }, forest: { h: 155, c: 0.13, l: 0.55 },
  violet: { h: 290, c: 0.22, l: 0.56 }, rose: { h: 5, c: 0.21, l: 0.6 }, amber: { h: 70, c: 0.16, l: 0.75 }, ink: { h: 60, c: 0.01, l: 0.22 },
}
const PREVIEW = ["button", "badge", "card", "text-field", "select", "switch", "slider", "checkbox", "tabs", "progress", "avatar", "segmented-control"]

function Range({ label, value, min, max, step, onChange, fmt }: { label: string; value: number; min: number; max: number; step: number; onChange: (n: number) => void; fmt?: (n: number) => string }) {
  return (
    <label className="grid gap-2 text-sm">
      <span className="flex justify-between"><span className="font-medium">{label}</span><span className="font-mono text-xs text-muted-foreground">{fmt ? fmt(value) : value}</span></span>
      <input type="range" min={min} max={max} step={step} value={value} onChange={(e) => onChange(Number(e.target.value))} className="accent-[var(--color-primary)]" />
    </label>
  )
}

export default function Themes() {
  const [p, setP] = React.useState(PRESETS.senova!)
  const [radius, setRadius] = React.useState(0.75)
  const [warmth, setWarmth] = React.useState(0.006)
  const fg = p.l > 0.7 ? "oklch(0.22 0.04 60)" : "oklch(0.99 0.005 60)"
  const vars = {
    "--primary": `oklch(${p.l} ${p.c} ${p.h})`, "--primary-foreground": fg, "--ring": `oklch(${p.l} ${p.c} ${p.h} / 0.5)`,
    "--brand-from": `oklch(${Math.min(p.l + 0.06, 0.85)} ${p.c} ${p.h + 6})`, "--brand-to": `oklch(${p.l - 0.02} ${p.c + 0.02} ${p.h - 40})`,
    "--chart-1": `oklch(${p.l} ${p.c} ${p.h})`, "--radius": `${radius}rem`,
    "--secondary": `oklch(0.96 ${warmth} 75)`, "--muted": `oklch(0.965 ${warmth} 75)`, "--accent": `oklch(0.955 ${warmth + 0.002} 70)`, "--border": `oklch(0.91 ${warmth + 0.001} 75)`,
  } as React.CSSProperties
  const css = `:root {\n${Object.entries(vars).map(([k, v]) => `  ${k}: ${v};`).join("\n")}\n}`
  const list = PREVIEW.map((s) => components.find((c) => c.slug === s)).filter(Boolean)
  return (
    <main className="mx-auto max-w-[1400px] px-4 py-14 sm:px-6">
      <h1 className="text-5xl font-semibold tracking-tight">Theme builder</h1>
      <p className="mt-3 max-w-2xl text-lg text-muted-foreground">Pick a starting point, tune it, copy the CSS. Every component reads these tokens, in light and dark mode.</p>
      <div className="mt-10 grid gap-8 lg:grid-cols-[320px_1fr]">
        <div className="flex flex-col gap-6 lg:sticky lg:top-20 lg:self-start">
          <div className="grid grid-cols-4 gap-2">
            {Object.entries(PRESETS).map(([k, v]) => (
              <button key={k} onClick={() => setP(v)} className={cn("flex flex-col items-center gap-1.5 rounded-xl border p-2 text-[11px] capitalize transition hover:bg-accent", p === v && "border-foreground")}>
                <span className="size-7 rounded-full" style={{ background: `oklch(${v.l} ${v.c} ${v.h})` }} />{k}
              </button>
            ))}
          </div>
          <Range label="Hue" value={p.h} min={0} max={360} step={1} onChange={(h) => setP({ ...p, h })} fmt={(n) => `${n}°`} />
          <Range label="Chroma" value={p.c} min={0} max={0.3} step={0.01} onChange={(c) => setP({ ...p, c })} />
          <Range label="Lightness" value={p.l} min={0.2} max={0.85} step={0.01} onChange={(l) => setP({ ...p, l })} />
          <Range label="Radius" value={radius} min={0} max={1.5} step={0.125} onChange={setRadius} fmt={(n) => `${n}rem`} />
          <Range label="Neutral warmth" value={warmth} min={0} max={0.03} step={0.002} onChange={setWarmth} />
          <Code code={css} title="theme.css" />
        </div>
        <div style={vars} className="grid content-start gap-4 rounded-3xl border bg-dots p-4 sm:grid-cols-2 sm:p-6 xl:grid-cols-3">
          {list.map((e) => (
            <div key={e!.slug} className="flex min-h-48 items-center justify-center overflow-hidden rounded-2xl border bg-background p-5"><Render entry={e!} /></div>
          ))}
        </div>
      </div>
    </main>
  )
}
