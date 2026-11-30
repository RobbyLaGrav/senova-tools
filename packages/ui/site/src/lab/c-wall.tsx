// SPDX-License-Identifier: MIT
// Copyright (c) 2026 Senova Systems LLC and contributors
// Direction C, "The wall": the hero IS the library. Columns of real, running components drift past; type what you're
// building (or tap a suggestion) and the wall filters to the parts for it, with the count updating as you type.
import * as React from "react"
import { ArrowRight, Search, X } from "@/components/ui/icons"
import { components } from "@site/registry"
import { A } from "@site/router"
import { CopyButton } from "@site/parts/preview"
import { cn } from "@/lib/utils"
import { COUNTS, Live, Mark, Screen } from "./shared"

const WALL = [
  "kanban", "date-range-picker", "otp-field", "combo-chart", "suggestion-card", "share-dialog", "color-picker", "rating",
  "segmented-control", "kpi-card", "file-upload", "notification-banner", "calendar", "multi-step-form", "prompt-input", "grouped-list",
  "slider", "line-chart", "donut-chart", "command", "tag-group", "stepper", "switch", "bottom-sheet",
].filter((s) => components.some((c) => c.slug === s))

const IDEAS = [["a CRM", "crm deal pipeline contact kanban"], ["a booking app", "date calendar booking form time stepper"], ["an AI chat", "ai prompt assistant suggestion chat"], ["a dashboard", "chart kpi metric dashboard trend"], ["a phone app", "mobile sheet swipe phone banner"]] as const

const words = (s: string) => s.toLowerCase().split(/\s+/).filter(Boolean)
function score(slug: string, q: string) {
  const e = components.find((c) => c.slug === slug)!
  const hay = `${e.slug} ${e.meta.title} ${e.meta.description} ${(e.meta.tags ?? []).join(" ")} ${e.meta.category}`.toLowerCase()
  return words(q).filter((w) => hay.includes(w)).length
}

function Column({ slugs, dir, duration, paused }: { slugs: string[]; dir: 1 | -1; duration: number; paused: boolean }) {
  const loop = [...slugs, ...slugs]
  return (
    <div className="relative h-full overflow-hidden">
      <div className={cn("flex flex-col gap-4 motion-reduce:animate-none", dir === 1 ? "animate-[wall-up_linear_infinite]" : "animate-[wall-down_linear_infinite]")} style={{ animationDuration: `${duration}s`, animationPlayState: paused ? "paused" : "running" }}>
        {loop.map((s, i) => (
          <A key={`${s}-${i}`} href={`/components/${s}`} aria-hidden={i >= slugs.length || undefined} tabIndex={i >= slugs.length ? -1 : undefined} className="group block shrink-0 overflow-hidden rounded-2xl border bg-card shadow-sm transition hover:shadow-xl">
            <div className="h-52 bg-dots p-4"><Live slug={s} className="pointer-events-none size-full" inert /></div>
            <div className="flex items-center justify-between border-t px-4 py-2.5 text-sm font-medium">{components.find((c) => c.slug === s)!.meta.title}<ArrowRight className="size-3.5 -translate-x-1 opacity-0 transition group-hover:translate-x-0 group-hover:opacity-100" /></div>
          </A>
        ))}
      </div>
    </div>
  )
}

export default function Wall() {
  const [q, setQ] = React.useState("")
  const [hover, setHover] = React.useState(false)
  const hits = q.trim() ? components.filter((c) => c.meta.category !== "Hooks" && score(c.slug, q) > 0).sort((a, b) => score(b.slug, q) - score(a.slug, q)) : []
  const cols = [0, 1, 2, 3].map((k) => WALL.filter((_, i) => i % 4 === k))
  const cmd = "npx shadcn@latest add senova-ui/theme"
  return (
    <div className="min-h-screen bg-background text-foreground">
      <style>{"@keyframes wall-up{to{transform:translateY(-50%)}}@keyframes wall-down{from{transform:translateY(-50%)}to{transform:translateY(0)}}"}</style>
      <header className="fixed inset-x-0 top-4 z-40 flex justify-center px-4">
        <nav aria-label="Main" className="flex h-12 items-center gap-1 rounded-full border bg-background/80 p-1.5 pl-4 shadow-lg backdrop-blur-xl">
          <A href="/lab/c" className="mr-3 flex items-center gap-2 text-sm font-semibold"><Mark className="size-6" />Senova UI</A>
          {[["Components", "/components"], ["Blocks", "/blocks"], ["Templates", "/templates"], ["Docs", "/docs"]].map(([t, h]) => <A key={t} href={h} className="hidden rounded-full px-3 py-1.5 text-sm text-muted-foreground transition hover:bg-muted hover:text-foreground sm:block">{t}</A>)}
          <A href="/docs/installation" className="ml-2 rounded-full bg-foreground px-4 py-2 text-sm font-medium text-background">Start</A>
        </nav>
      </header>

      <section className="relative h-[100svh] min-h-[720px] overflow-hidden">
        {/* The wall */}
        <div className={cn("absolute inset-x-0 top-0 bottom-0 grid grid-cols-2 gap-4 px-4 transition-[opacity,filter] duration-500 md:grid-cols-3 xl:grid-cols-4", q.trim() && "opacity-25 blur-[2px]")} onMouseEnter={() => setHover(true)} onMouseLeave={() => setHover(false)}>
          {cols.map((c, k) => <div key={k} className={cn(k === 3 && "hidden xl:block", k === 2 && "hidden md:block")}><Column slugs={c} dir={k % 2 ? -1 : 1} duration={70 + k * 12} paused={hover} /></div>)}
        </div>
        <div aria-hidden className="pointer-events-none absolute inset-0 bg-[radial-gradient(ellipse_48%_42%_at_50%_50%,var(--color-background)_35%,color-mix(in_oklch,var(--color-background)_70%,transparent)_65%,transparent_100%)]" />
        <div aria-hidden className="pointer-events-none absolute inset-x-0 top-0 h-40 bg-gradient-to-b from-background to-transparent" />
        <div aria-hidden className="pointer-events-none absolute inset-x-0 bottom-0 h-40 bg-gradient-to-t from-background to-transparent" />

        {/* Centre: the question */}
        <div className="pointer-events-none absolute inset-0 grid place-items-center px-4">
          <div className="pointer-events-auto w-full max-w-2xl text-center">
            <h1 className="text-[clamp(2.6rem,6vw,5.2rem)] font-semibold leading-[0.95] tracking-[-0.05em]">What are you<br /><span className="bg-gradient-to-r from-brand-from to-brand-to bg-clip-text text-transparent">building?</span></h1>
            <div className="relative mx-auto mt-8 max-w-xl">
              <Search className="absolute left-5 top-1/2 size-5 -translate-y-1/2 text-muted-foreground" />
              <input value={q} onChange={(e) => setQ(e.target.value)} placeholder="a CRM for a cleaning company…" aria-label="What are you building?" className="h-16 w-full rounded-full border bg-card pl-14 pr-14 text-lg shadow-[0_20px_60px_-20px_rgb(0_0_0/.35)] outline-none transition focus:border-primary/50 focus:ring-4 focus:ring-primary/15" />
              {q ? <button type="button" aria-label="Clear" onClick={() => setQ("")} className="absolute right-4 top-1/2 grid size-8 -translate-y-1/2 place-items-center rounded-full text-muted-foreground hover:bg-muted"><X className="size-4" /></button> : null}
            </div>
            <div className="mt-4 flex flex-wrap justify-center gap-2">
              {IDEAS.map(([t, query]) => <button key={t} type="button" onClick={() => setQ(query)} className="rounded-full border bg-background/80 px-3.5 py-1.5 text-sm text-muted-foreground backdrop-blur transition hover:border-primary/40 hover:text-foreground">{t}</button>)}
            </div>
            {q.trim() ? (
              <div className="mt-6 rounded-3xl border bg-card/95 p-4 text-left shadow-2xl backdrop-blur" aria-live="polite">
                <div className="flex items-center justify-between px-1 text-sm"><span><b className="tabular-nums">{hits.length}</b> parts for that</span><A href="/components" className="text-primary">Open the library →</A></div>
                <div className="mt-3 grid max-h-[38svh] grid-cols-2 gap-2 overflow-y-auto sm:grid-cols-3">
                  {hits.slice(0, 18).map((h) => (
                    <A key={h.slug} href={`/components/${h.slug}`} className="rounded-xl border bg-background px-3 py-2.5 transition hover:border-primary/40">
                      <div className="truncate text-sm font-medium">{h.meta.title}</div>
                      <div className="truncate text-xs text-muted-foreground">{h.meta.category}</div>
                    </A>
                  ))}
                </div>
              </div>
            ) : (
              <p className="mt-6 text-muted-foreground">{COUNTS.components} components, {COUNTS.blocks} blocks, {COUNTS.templates} templates. Every card behind this is running.</p>
            )}
          </div>
        </div>
      </section>

      {/* Black band */}
      <section className="bg-[oklch(0.14_0.006_20)] text-white">
        <div className="mx-auto grid max-w-[1320px] gap-10 px-6 py-20 lg:grid-cols-[1.2fr_1fr] lg:items-center">
          <div>
            <h2 className="text-[clamp(2rem,4vw,3.4rem)] font-semibold leading-[1] tracking-[-0.04em]">Copy it. Own it.<br /><span className="text-white/40">Or let your agent pick it.</span></h2>
            <div className="mt-8 flex max-w-lg items-center gap-3 rounded-full border border-white/10 bg-white/[0.05] py-1.5 pl-5 pr-1.5 font-mono text-[13px] text-white/80"><span className="flex-1 truncate">{cmd}</span><CopyButton text={cmd} /></div>
          </div>
          <dl className="grid grid-cols-2 gap-px overflow-hidden rounded-2xl bg-white/10">
            {([["components", COUNTS.components], ["blocks", COUNTS.blocks], ["templates", COUNTS.templates], ["icons", COUNTS.icons]] as const).map(([l, n]) => (
              <div key={l} className="bg-[oklch(0.14_0.006_20)] p-6"><dd className="text-4xl font-semibold tabular-nums tracking-tight">{n}</dd><dt className="mt-1 text-sm text-white/50">{l}</dt></div>
            ))}
          </dl>
        </div>
      </section>

      {/* Templates, big */}
      <section className="mx-auto mt-28 max-w-[1320px] px-6">
        <div className="flex items-end justify-between gap-6">
          <h2 className="text-[clamp(2rem,4vw,3.2rem)] font-semibold leading-[1] tracking-[-0.04em]">Or skip to the finished app.</h2>
          <A href="/templates" className="hidden shrink-0 items-center gap-1 text-sm font-medium text-primary sm:flex">All templates <ArrowRight className="size-3.5" /></A>
        </div>
        <div className="mt-10 grid gap-6 md:grid-cols-2">
          {["template-daylight-crm", "template-saas-dashboard", "template-ai-chat", "template-daylight-site"].map((s) => (
            <A key={s} href={`/templates/${s}`} className="group block">
              <Screen slug={s} scale={0.45} className="aspect-[16/10] rounded-2xl border shadow-sm transition group-hover:shadow-2xl" />
            </A>
          ))}
        </div>
      </section>

      <footer className="mx-auto mt-28 flex max-w-[1320px] items-center gap-3 border-t px-6 py-8 text-xs text-muted-foreground"><Mark className="size-5" />Senova UI · MIT · © 2026 Senova Systems LLC</footer>
    </div>
  )
}
