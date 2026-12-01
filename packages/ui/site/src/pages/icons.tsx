// SPDX-License-Identifier: MIT
// Copyright (c) 2026 Senova Systems LLC and contributors
import * as React from "react"
import { createIcon, type Icon } from "@/components/ui/icons"
import type { IconSet } from "../../../src/icons/types"
import { CopyButton, Code } from "@site/parts/preview"
import { cn } from "@/lib/utils"

const sets = import.meta.glob<IconSet>(["../../../src/icons/*.ts", "!../../../src/icons/types.ts"], { eager: true, import: "default" })
interface Row { name: string; component: string; category: string; tags: string[]; body: string; Icon: Icon }
const pascal = (n: string) => n.split("-").map((p) => p[0]!.toUpperCase() + p.slice(1)).join("")
const ROWS: Row[] = []
const seen = new Set<string>()
for (const [path, set] of Object.entries(sets)) {
  if (path.endsWith("types.ts") || !set?.icons) continue
  for (const [name, def] of Object.entries(set.icons)) {
    if (seen.has(name)) continue
    seen.add(name)
    ROWS.push({ name, component: pascal(name), category: def.category ?? set.category, tags: def.tags ?? [], body: def.body, Icon: createIcon(name, def.body) })
  }
}
ROWS.sort((a, b) => a.category.localeCompare(b.category) || a.name.localeCompare(b.name))
export const iconCount = ROWS.length

const svgOf = (r: Row, sw: number, duo: boolean) => {
  const body = duo ? r.body.replace(/\sdata-duo/g, ' fill="currentColor" fill-opacity="0.16" stroke="none"') : r.body.replace(/<[a-z]+[^>]*data-duo[^>]*\/>/g, "")
  return `<svg xmlns="http://www.w3.org/2000/svg" width="24" height="24" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="${sw}" stroke-linecap="round" stroke-linejoin="round">${body.replace(/\sdata-fill/g, ' fill="currentColor" stroke="none"')}</svg>`
}

export default function Icons() {
  const params = new URLSearchParams(window.location.search)
  const [q, setQ] = React.useState(params.get("q") ?? "")
  const [cat, setCat] = React.useState(params.get("cat") ?? "All")
  const [sw, setSw] = React.useState(Number(params.get("stroke") ?? 1.75))
  const [size, setSize] = React.useState(Number(params.get("size") ?? 24))
  const [duo, setDuo] = React.useState(params.get("duo") === "1")
  const [anim, setAnim] = React.useState(params.get("anim") ?? "hover")
  const [sel, setSel] = React.useState<Row | null>(null)
  const cats = [...new Set(ROWS.map((r) => r.category))]
  const ql = q.toLowerCase()
  const list = ROWS.filter((r) => (cat === "All" || r.category === cat) && (!ql || r.name.includes(ql) || r.tags.some((t) => t.includes(ql))))
  return (
    <main className="mx-auto max-w-[1400px] px-4 py-14 sm:px-6">
      <div className="flex flex-wrap items-end justify-between gap-6">
        <div>
          <h1 className="text-5xl font-semibold tracking-tight">Senova Icons</h1>
          <p className="mt-3 max-w-2xl text-lg text-muted-foreground">{ROWS.length} original icons drawn on one 24px grid, in outline and duotone, each with its own motion: arrows nudge, bells ring, hearts beat, everything else draws itself. Familiar names, lucide-compatible props, MIT licensed. Click any icon to copy it.</p>
        </div>
        <div className="flex items-center gap-1 rounded-xl border bg-muted/40 p-1 text-sm">
          {[["Outline", false], ["Duotone", true]].map(([l, v]) => <button key={String(l)} onClick={() => setDuo(v as boolean)} className={cn("rounded-lg px-3 py-1", duo === v ? "bg-background dark:bg-input/40 font-medium shadow-sm" : "text-muted-foreground")}>{l as string}</button>)}
        </div>
      </div>
      <div className="sticky top-0 z-20 -mx-4 mt-8 flex flex-wrap items-center gap-4 border-b bg-background/85 px-4 py-3 backdrop-blur sm:-mx-6 sm:px-6">
        <input value={q} onChange={(e) => setQ(e.target.value)} placeholder={`Search ${ROWS.length} icons…`} className="h-10 w-full max-w-xs rounded-xl border bg-background px-3 text-sm outline-none focus:border-ring focus:ring-[3px] focus:ring-ring/40" />
        <label className="flex items-center gap-2 text-xs text-muted-foreground">Stroke <input type="range" min={1} max={2.5} step={0.25} value={sw} onChange={(e) => setSw(+e.target.value)} className="w-24 accent-[var(--color-primary)]" /><span className="w-8 font-mono">{sw}</span></label>
        <label className="flex items-center gap-2 text-xs text-muted-foreground">Size <input type="range" min={16} max={40} step={4} value={size} onChange={(e) => setSize(+e.target.value)} className="w-24 accent-[var(--color-primary)]" /><span className="w-8 font-mono">{size}</span></label>
        <div className="flex items-center gap-1 rounded-lg bg-muted p-0.5 text-xs">
          {[["off", "Static"], ["hover", "Animate on hover"], ["loop", "Loop"]].map(([v, l]) => <button key={v} onClick={() => setAnim(v!)} className={cn("rounded-md px-2.5 py-1", anim === v ? "bg-background dark:bg-input/40 font-medium shadow-sm" : "text-muted-foreground")}>{l}</button>)}
        </div>
        <span className="ml-auto text-xs text-muted-foreground">{list.length} shown</span>
      </div>
      <div className="mt-4 flex flex-wrap gap-1.5">
        {["All", ...cats].map((c) => <button key={c} onClick={() => setCat(c)} className={cn("rounded-full border px-3 py-1 text-xs", cat === c ? "border-foreground bg-foreground text-background" : "text-muted-foreground hover:text-foreground")}>{c}</button>)}
      </div>
      <div className="mt-6 grid grid-cols-[repeat(auto-fill,minmax(104px,1fr))] gap-2">
        {list.map((r) => (
          <button key={r.name} onClick={() => setSel(r)} title={r.name} className={cn("group flex aspect-square flex-col items-center justify-center gap-2 rounded-xl border bg-card p-2 text-foreground transition hover:-translate-y-0.5 hover:border-primary/40 hover:text-primary hover:shadow-md", sel?.name === r.name && "border-primary text-primary ring-[3px] ring-primary/20")}>
            <r.Icon size={size} strokeWidth={sw} variant={duo ? "duotone" : "outline"} animate={anim !== "off"} trigger={anim === "loop" ? "loop" : "hover"} />
            <span className="w-full truncate text-center text-[10.5px] text-muted-foreground group-hover:text-foreground">{r.name}</span>
          </button>
        ))}
      </div>
      {sel ? (
        <div className="fixed inset-x-3 bottom-3 z-40 mx-auto max-w-3xl animate-slide-in-bottom rounded-2xl border bg-popover p-4 shadow-xl sm:p-5">
          <div className="flex items-start gap-4">
            <div className="flex size-20 shrink-0 items-center justify-center rounded-xl border bg-dots text-primary"><sel.Icon size={40} strokeWidth={sw} variant={duo ? "duotone" : "outline"} animate trigger="loop" /></div>
            <div className="min-w-0 flex-1">
              <div className="flex items-center gap-2"><div className="font-semibold">{sel.component}</div><span className="rounded-full bg-muted px-2 py-0.5 text-[10px] text-muted-foreground">{sel.category}</span></div>
              <div className="mt-1 truncate text-xs text-muted-foreground">{sel.tags.join(", ")}</div>
              <div className="mt-3 flex flex-wrap gap-2 text-xs">
                {[["Copy SVG", svgOf(sel, sw, duo)], ["Copy JSX", `<${sel.component}${duo ? ' variant="duotone"' : ""}${anim !== "off" ? " animate" : ""} className="size-4" />`], ["Copy import", `import { ${sel.component} } from "@/components/ui/icons"`]].map(([l, t]) => (
                  <span key={l} className="inline-flex items-center gap-1 rounded-lg border bg-background py-0.5 pl-2.5 pr-1">{l}<CopyButton text={t!} /></span>
                ))}
              </div>
            </div>
            <button aria-label="Close" onClick={() => setSel(null)} className="rounded-md px-2 text-muted-foreground hover:text-foreground">✕</button>
          </div>
        </div>
      ) : null}
      <div className="mt-16 grid gap-6 lg:grid-cols-2">
        <Code title="Install" code={"npx shadcn@latest add https://robbylagrav.github.io/senova-tools/r/icons.json"} />
        <Code title="Use" code={'import { Search, Sparkles, Bell, ArrowRight, Settings } from "@/components/ui/icons"\n\n<Search className="size-4" />\n<Sparkles variant="duotone" size={20} label="AI" />\n<Bell animate />  // rings on hover\n<ArrowRight animate trigger="loop" />\n<Settings animate="spin" trigger="in-view" />'} />
      </div>
    </main>
  )
}
