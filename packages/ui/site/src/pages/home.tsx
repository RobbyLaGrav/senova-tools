// SPDX-License-Identifier: MIT
// Copyright (c) 2026 Senova Systems LLC and contributors
import * as React from "react"
import { ArrowRight, ArrowUpRight, Check, Copy } from "@/components/ui/icons"
import { components, blocks, all, sourceCount, REGISTRY_URL, installCommand, type Entry } from "@site/registry"
import { Render, Fit, ErrorBoundary } from "@site/parts/preview"

const Demos = React.lazy(() => import("@site/parts/wall-demos").then((m) => ({ default: ({ slug }: { slug: string }) => { const D = m.DEMOS[slug]; return D ? <D /> : null } })))
const hasDemo = new Set(["like-button","prompt-input","otp-field","knob","number-ticker","hold-button","activity-rings","tool-call-card","segmented-control","range-slider","text-rotate","voice-orb","color-swatch-picker","magnetic-button","tag-field","gauge","switch","shimmer-text","rating","approval-card","slider","bar-list","reactions-bar","typewriter","sparkline","progress-circle"])
import { THEMES, useTheme } from "@site/parts/shell"
import { HeroBackdrop } from "@site/brand/hero-backdrop"
import { A } from "@site/router"
import { icons } from "@/components/ui/icons"
import { Ic } from "@site/parts/theater"
import { cn } from "@/lib/utils"

/* The home page: the ribbon backdrop behind a short, centred hero, then the wall: real, live components you can
   press, drag and type into, filtered by what you do with them. Everything on the wall is the shipped code. */

const total = all.length
const iconCount = Object.keys(icons).length

type Verb = "press" | "drag" | "type" | "pick" | "data" | "ai" | "motion"
const VERBS: { id: Verb | "all"; label: string }[] = [
  { id: "all", label: "Everything" },
  { id: "press", label: "Press" },
  { id: "drag", label: "Drag" },
  { id: "type", label: "Type" },
  { id: "pick", label: "Pick" },
  { id: "data", label: "Data" },
  { id: "ai", label: "AI" },
  { id: "motion", label: "Motion" },
]

/** Each tile: which component, what you do with it, and how tall its stage is. */
type Tile = { slug: string; verb: Verb; h: number }
const WALL: Tile[] = [
  { slug: "like-button", verb: "press", h: 180 },
  { slug: "prompt-input", verb: "ai", h: 200 },
  { slug: "kanban", verb: "drag", h: 330 },
  { slug: "otp-field", verb: "type", h: 170 },
  { slug: "knob", verb: "drag", h: 220 },
  { slug: "number-ticker", verb: "motion", h: 190 },
  { slug: "hold-button", verb: "press", h: 160 },
  { slug: "activity-rings", verb: "data", h: 220 },
  { slug: "tool-call-card", verb: "ai", h: 230 },
  { slug: "segmented-control", verb: "press", h: 150 },
  { slug: "range-slider", verb: "drag", h: 170 },
  { slug: "text-rotate", verb: "motion", h: 190 },
  { slug: "voice-orb", verb: "ai", h: 250 },
  { slug: "color-swatch-picker", verb: "pick", h: 150 },
  { slug: "line-chart", verb: "data", h: 270 },
  { slug: "magnetic-button", verb: "press", h: 170 },
  { slug: "tag-field", verb: "type", h: 180 },
  { slug: "gauge", verb: "data", h: 220 },
  { slug: "switch", verb: "press", h: 180 },
  { slug: "command", verb: "type", h: 330 },
  { slug: "shimmer-text", verb: "motion", h: 150 },
  { slug: "rating", verb: "pick", h: 160 },
  { slug: "approval-card", verb: "ai", h: 350 },
  { slug: "slider", verb: "drag", h: 160 },
  { slug: "bar-list", verb: "data", h: 220 },
  { slug: "reactions-bar", verb: "press", h: 150 },
  { slug: "date-picker", verb: "pick", h: 380 },
  { slug: "typewriter", verb: "type", h: 160 },
  { slug: "sparkline", verb: "data", h: 170 },
  { slug: "progress-circle", verb: "data", h: 210 },
]

const tiles = WALL.map((t) => ({ ...t, e: components.find((c) => c.slug === t.slug) })).filter((t): t is Tile & { e: Entry } => !!t.e)

/* ---------------------------------------------------------------- hero */

function InstallLine({ cmd, label, className }: { cmd: string; label: string; className?: string }) {
  const [done, setDone] = React.useState(false)
  return (
    <button
      type="button"
      onClick={() => { navigator.clipboard?.writeText(cmd); setDone(true); setTimeout(() => setDone(false), 1400) }}
      className={cn("group flex w-full items-center gap-3 rounded-full border border-hairline bg-site/70 py-2 pl-4 pr-2 text-left wall-mono text-[13px] backdrop-blur-md transition hover:border-ink/25", className)}
      aria-label={`Copy: ${cmd}`}
    >
      <span className="text-[var(--brand-blue)]">$</span>
      <span className="min-w-0 flex-1 truncate">{label}</span>
      <span className="grid size-7 place-items-center rounded-full bg-ink text-site transition group-hover:scale-105">
        {done ? <Check className="size-3.5" /> : <Copy className="size-3.5" />}
      </span>
    </button>
  )
}

function Hero() {
  return (
    <section aria-labelledby="hero-title" className="site-brand relative -mt-24 overflow-x-clip pt-24">
      <HeroBackdrop />
      <div className="relative mx-auto flex min-h-[78svh] max-w-4xl flex-col items-center justify-center px-4 pb-20 pt-16 text-center sm:px-8">
        <A href="/components/car-display" className="hero-card-in inline-flex items-center gap-2 rounded-full border border-hairline bg-site/70 py-1 pl-1 pr-3 text-[13px] backdrop-blur-md transition hover:border-ink/25">
          <span className="rounded-full bg-ink px-2 py-0.5 text-[11px] font-semibold text-site">New</span>
          Drive mode for in-car screens
          <ArrowRight className="size-3.5" />
        </A>
        <h1 id="hero-title" className="hero-card-in mt-7 font-display text-[clamp(2.6rem,7.4vw,5.9rem)] font-semibold leading-[0.92] tracking-[-0.05em] text-balance" style={{ ["--delay" as string]: "80ms" }}>
          Press it. Drag it.
          <br />
          <span className="text-brand-gradient">Ship it.</span>
        </h1>
        <p className="hero-card-in hero-lead mt-6 max-w-xl text-base leading-relaxed text-ink-muted sm:text-lg" style={{ ["--delay" as string]: "160ms" }}>
          {total} open-source React components and blocks. Everything on the wall below is the real component, running.
          Copy the source, or let your coding agent install it.
        </p>
        <div className="hero-card-in mt-9 flex flex-wrap items-center justify-center gap-3" style={{ ["--delay" as string]: "240ms" }}>
          <A href="/docs/installation" className="btn-brand inline-flex items-center gap-2 rounded-full px-6 py-3 text-[15px] font-semibold">
            Get started <ArrowRight className="size-4" />
          </A>
          <a href="#wall" className="inline-flex items-center gap-2 rounded-full border border-hairline bg-site/70 px-6 py-3 text-[15px] font-medium backdrop-blur-md transition hover:border-ink/25">
            Try the wall
          </a>
        </div>
        <div className="hero-card-in mt-8 w-full max-w-md" style={{ ["--delay" as string]: "320ms" }}>
          <InstallLine cmd={`npx shadcn@latest add ${REGISTRY_URL}/theme.json`} label="npx shadcn@latest add senova-ui/theme" />
        </div>
      </div>
    </section>
  )
}

/* ---------------------------------------------------------------- the wall */

function useReveal<T extends Element>() {
  const ref = React.useRef<T>(null)
  const [on, setOn] = React.useState(false)
  React.useEffect(() => {
    const el = ref.current
    if (!el) return
    const io = new IntersectionObserver(([x]) => { if (x?.isIntersecting) { setOn(true); io.disconnect() } }, { rootMargin: "200px 0px" })
    io.observe(el)
    return () => io.disconnect()
  }, [])
  return [ref, on] as const
}

function WallCard({ t, n, className }: { t: Tile & { e: Entry }; n: number; className?: string }) {
  const [ref, on] = useReveal<HTMLDivElement>()
  const [copied, setCopied] = React.useState(false)
  return (
    <article ref={ref} className={cn(className, "wall-card group relative mb-4 break-inside-avoid rounded-[26px] bg-[var(--wall-card)] p-1.5 ring-1 ring-[var(--wall-ring)] transition-[box-shadow,transform] duration-300 hover:shadow-[0_24px_60px_-30px_color-mix(in_oklab,var(--brand-blue)_55%,transparent)]")}>
      <span aria-hidden className="wall-tick left-3 top-3 border-l border-t" />
      <span aria-hidden className="wall-tick right-3 top-3 border-r border-t" />
      <span aria-hidden className="wall-tick bottom-[52px] left-3 border-b border-l" />
      <span aria-hidden className="wall-tick bottom-[52px] right-3 border-b border-r" />
      <div className="wall-stage relative overflow-hidden rounded-[20px]" style={{ height: t.h }}>
        {on ? (
          hasDemo.has(t.slug) ? (
            <div className="flex size-full items-center justify-center p-5">
              <ErrorBoundary name={t.slug}><React.Suspense fallback={null}><Demos slug={t.slug} /></React.Suspense></ErrorBoundary>
            </div>
          ) : (
            <Fit className="size-full" minLayoutWidth={420}>
              <div className="@container flex w-full justify-center p-5"><Render entry={t.e} /></div>
            </Fit>
          )
        ) : (
          <div className="size-full animate-pulse-soft" />
        )}
      </div>
      <div className="flex items-center gap-3 px-3 pb-1.5 pt-2.5">
        <span className="wall-mono text-[11px] tabular-nums text-muted-foreground">{String(n).padStart(2, "0")}</span>
        <A href={`/components/${t.e.slug}`} className="min-w-0 flex-1 truncate text-[14px] font-medium hover:underline">{t.e.meta.title}</A>
        <button
          type="button"
          onClick={() => { navigator.clipboard?.writeText(installCommand(t.e.slug)); setCopied(true); setTimeout(() => setCopied(false), 1400) }}
          aria-label={`Copy install command for ${t.e.meta.title}`}
          className="grid size-7 place-items-center rounded-full text-muted-foreground opacity-70 transition hover:bg-[var(--wall-ring)] hover:text-foreground group-hover:opacity-100"
        >
          {copied ? <Check className="size-3.5" /> : <Copy className="size-3.5" />}
        </button>
        <A href={`/components/${t.e.slug}`} aria-label={`Open ${t.e.meta.title}`} className="grid size-7 place-items-center rounded-full text-muted-foreground opacity-70 transition hover:bg-[var(--wall-ring)] hover:text-foreground group-hover:opacity-100">
          <ArrowUpRight className="size-3.5" />
        </A>
      </div>
    </article>
  )
}

function Wall() {
  const [verb, setVerb] = React.useState<Verb | "all">("all")
  const [more, setMore] = React.useState(false)
  const shown = verb === "all" ? tiles : tiles.filter((t) => t.verb === verb)
  const count = (v: Verb | "all") => (v === "all" ? tiles.length : tiles.filter((t) => t.verb === v).length)
  return (
    <section id="wall" aria-labelledby="wall-title" className="relative mx-auto max-w-[1360px] scroll-mt-20 px-4 sm:px-8">
      <div className="flex flex-col items-start justify-between gap-6 border-t border-[var(--wall-ring)] pt-10 md:flex-row md:items-end">
        <div>
          <div className="wall-mono text-[12px] uppercase tracking-[0.16em] text-[var(--brand-blue)]">The wall</div>
          <h2 id="wall-title" className="mt-2 wall-display text-[clamp(2rem,4.4vw,3.4rem)] font-semibold leading-none tracking-[-0.04em]">Nothing here is a screenshot.</h2>
        </div>
        <p className="max-w-sm text-[15px] leading-relaxed text-muted-foreground">Every tile runs the shipped component. Click, drag and type into them, then copy the install command from the corner.</p>
      </div>

      <div className="sticky top-3 z-20 mt-8 flex justify-center">
        <div role="tablist" aria-label="Filter the wall" className="flex max-w-full gap-1 overflow-x-auto rounded-full bg-site/80 p-1 ring-1 ring-[var(--wall-ring)] backdrop-blur-xl [scrollbar-width:none]">
          {VERBS.map((v) => (
            <button
              key={v.id}
              role="tab"
              aria-selected={verb === v.id}
              onClick={() => setVerb(v.id)}
              className={cn(
                "flex shrink-0 items-center gap-1.5 rounded-full px-3.5 py-1.5 text-[13px] font-medium transition",
                verb === v.id ? "bg-ink text-site" : "text-muted-foreground hover:text-foreground",
              )}
            >
              {v.label}
              <span className={cn("font-mono text-[10px] tabular-nums", verb === v.id ? "text-site/60" : "text-muted-foreground/60")}>{count(v.id)}</span>
            </button>
          ))}
        </div>
      </div>

      <div className="mt-8 columns-1 gap-4 sm:columns-2 lg:columns-3 2xl:columns-4">
        {shown.map((t, i) => <WallCard key={t.slug} t={t} n={i + 1} className={!more && i >= 8 ? "max-sm:hidden" : undefined} />)}
      </div>

      {!more && shown.length > 8 && (
        <div className="flex justify-center sm:hidden">
          <button type="button" onClick={() => setMore(true)} className="rounded-full px-5 py-2.5 text-[15px] font-medium ring-1 ring-[var(--wall-ring)]">Show {shown.length - 8} more</button>
        </div>
      )}
      <div className="mt-6 flex justify-center">
        <A href="/components" className="inline-flex items-center gap-2 rounded-full bg-ink px-6 py-3 text-[15px] font-medium text-site transition hover:opacity-90">
          See all {components.length} components <ArrowRight className="size-4" />
        </A>
      </div>
    </section>
  )
}

/* ---------------------------------------------------------------- for agents */

const MCP_JSON = `{
  "mcpServers": {
    "senova-ui": {
      "command": "node",
      "args": ["senova-tools/packages/ui/mcp/server.ts"]
    }
  }
}`

function Agents() {
  const lines = [
    { k: "llms.txt", v: `${total} items, each with a "when to use" note` },
    { k: "catalog.json", v: "exports, props and the install command" },
    { k: "/r/*.json", v: "shadcn registry: the source lands in your repo" },
  ]
  return (
    <section aria-labelledby="agents-title" className="mx-auto mt-32 max-w-[1360px] px-4 sm:px-8">
      <div className="grid gap-4 lg:grid-cols-[1fr_1.1fr]">
        <div className="flex flex-col justify-between rounded-[26px] bg-[var(--wall-card)] p-8 ring-1 ring-[var(--wall-ring)] sm:p-10">
          <div>
            <div className="wall-mono text-[12px] uppercase tracking-[0.16em] text-[var(--brand-blue)]">For coding agents</div>
            <h2 id="agents-title" className="mt-3 wall-display text-[clamp(2rem,4vw,3rem)] font-semibold leading-[0.98] tracking-[-0.04em]">Your agent reads the catalog. You describe the app.</h2>
            <p className="mt-4 max-w-md text-[15px] leading-relaxed text-muted-foreground">The whole library is written down for models as well as people, so an agent picks the right part instead of inventing one.</p>
          </div>
          <dl className="mt-10 grid gap-px overflow-hidden rounded-2xl bg-[var(--wall-ring)]">
            {lines.map((l) => (
              <div key={l.k} className="flex flex-wrap items-baseline gap-x-4 gap-y-1 bg-[var(--wall-card)] px-4 py-3">
                <dt className="w-32 font-mono text-[13px]">{l.k}</dt>
                <dd className="text-[14px] text-muted-foreground">{l.v}</dd>
              </div>
            ))}
          </dl>
          <A href="/agents" className="mt-8 inline-flex w-fit items-center gap-2 text-[15px] font-medium hover:underline">How agents use it <ArrowRight className="size-4" /></A>
        </div>
        <div className="relative overflow-hidden rounded-[26px] bg-[oklch(0.17_0.006_20)] p-2 text-white ring-1 ring-white/10">
          <div aria-hidden className="absolute -right-24 -top-24 size-80 rounded-full bg-[radial-gradient(closest-side,color-mix(in_oklab,var(--brand-blue)_55%,transparent),transparent)]" />
          <div className="relative flex items-center gap-2 px-4 py-3 text-[12px] text-white/50">
            <span className="size-2.5 rounded-full bg-white/15" /><span className="size-2.5 rounded-full bg-white/15" /><span className="size-2.5 rounded-full bg-white/15" />
            <span className="ml-3 font-mono">.cursor/mcp.json</span>
          </div>
          <pre className="relative overflow-x-auto rounded-[20px] bg-white/[0.04] p-6 font-mono text-[13px] leading-relaxed text-white/85 ring-1 ring-white/[0.06]">{MCP_JSON}</pre>
          <div className="relative grid gap-2 p-4 font-mono text-[12.5px] leading-relaxed">
            <div className="text-white/45">› build a pipeline board for deals</div>
            <div className="text-white/70">senova-ui.search_components("pipeline kanban deals")</div>
            <div className="text-[oklch(0.78_0.15_20)]">→ kanban · data-grid · chart-card</div>
            <div className="text-white/70">npx shadcn add …/r/kanban.json <span className="text-white/40">✓ source added</span></div>
          </div>
        </div>
      </div>
    </section>
  )
}

/* ---------------------------------------------------------------- themes + icons + numbers */

function Kit() {
  const { theme, setTheme } = useTheme()
  const sw: Record<string, string> = { senova: "from-[oklch(0.47_0.18_16)] to-[oklch(0.67_0.21_14)]", ink: "from-[oklch(0.35_0.02_60)] to-[oklch(0.15_0.01_60)]", ocean: "from-[oklch(0.65_0.15_220)] to-[oklch(0.55_0.2_270)]", forest: "from-[oklch(0.7_0.15_140)] to-[oklch(0.5_0.1_180)]", violet: "from-[oklch(0.62_0.22_300)] to-[oklch(0.55_0.2_260)]", rose: "from-[oklch(0.68_0.2_10)] to-[oklch(0.58_0.22_340)]", amber: "from-[oklch(0.82_0.16_85)] to-[oklch(0.68_0.19_45)]" }
  const featured = ["bell", "heart", "settings", "sparkles", "rocket", "search", "mail", "zap"].filter((n) => n in icons)
  return (
    <section className="mx-auto mt-4 max-w-[1360px] px-4 sm:px-8">
      <div className="grid gap-4 md:grid-cols-3">
        <div className="rounded-[26px] bg-[var(--wall-card)] p-8 ring-1 ring-[var(--wall-ring)] md:col-span-2">
          <div className="wall-mono text-[12px] uppercase tracking-[0.16em] text-[var(--brand-blue)]">Themes</div>
          <h3 className="mt-3 wall-display text-3xl font-semibold tracking-[-0.03em]">Seven looks in the box. Tap one, this page changes.</h3>
          <div className="mt-6 flex flex-wrap gap-2">
            {THEMES.map((t) => (
              <button key={t} onClick={() => setTheme(t)} aria-pressed={theme === t} className={cn("flex items-center gap-2 rounded-full bg-background py-1 pl-1 pr-3.5 text-sm capitalize ring-1 transition", theme === t ? "ring-foreground" : "text-muted-foreground ring-[var(--wall-ring)] hover:text-foreground")}>
                <span className={cn("size-6 rounded-full bg-gradient-to-br", sw[t])} />{t}
              </button>
            ))}
          </div>
          <A href="/themes" className="mt-7 inline-flex items-center gap-2 text-[15px] font-medium hover:underline">Build your own theme <ArrowRight className="size-4" /></A>
        </div>
        <div className="rounded-[26px] bg-[var(--wall-card)] p-8 ring-1 ring-[var(--wall-ring)]">
          <div className="wall-mono text-[12px] uppercase tracking-[0.16em] text-[var(--brand-blue)]">Icons</div>
          <h3 className="mt-3 wall-display text-3xl font-semibold tracking-[-0.03em]">{iconCount}+ that move.</h3>
          <div className="mt-6 grid grid-cols-4 gap-2">
            {featured.map((n) => (
              <A key={n} href={`/icons?q=${n}`} title={n} className="grid aspect-square place-items-center rounded-2xl bg-background text-foreground ring-1 ring-[var(--wall-ring)] transition hover:text-[var(--brand-blue)]">
                <Ic name={n} size={24} animate />
              </A>
            ))}
          </div>
        </div>
      </div>
      <dl className="mt-4 grid grid-cols-2 gap-4 md:grid-cols-4">
        {[
          { n: components.length, l: "components" },
          { n: blocks.length, l: "blocks and templates" },
          { n: sourceCount, l: "source files you own" },
          { n: "MIT", l: "licence, free forever" },
        ].map((s) => (
          <div key={s.l} className="rounded-[26px] bg-[var(--wall-card)] px-6 py-7 ring-1 ring-[var(--wall-ring)]">
            <dt className="sr-only">{s.l}</dt>
            <dd className="wall-display text-4xl font-semibold tabular-nums tracking-[-0.04em]">{s.n}</dd>
            <dd className="mt-1 text-[14px] text-muted-foreground">{s.l}</dd>
          </div>
        ))}
      </dl>
    </section>
  )
}

/* ---------------------------------------------------------------- closing */

function Closing() {
  return (
    <section className="site-brand relative mt-32 overflow-hidden">
      <div className="relative mx-auto max-w-3xl px-4 pb-32 pt-10 text-center sm:px-8">
        <h2 className="font-display text-[clamp(2.4rem,6vw,4.6rem)] font-semibold leading-[0.95] tracking-[-0.05em]">
          Start with something <span className="text-brand-gradient">that already works.</span>
        </h2>
        <div className="mt-9 flex flex-wrap justify-center gap-3">
          <A href="/docs/installation" className="btn-brand inline-flex items-center gap-2 rounded-full px-6 py-3 text-[15px] font-semibold">Get started <ArrowRight className="size-4" /></A>
          <A href="/templates" className="inline-flex items-center gap-2 rounded-full border border-hairline px-6 py-3 text-[15px] font-medium transition hover:border-ink/25">See templates</A>
        </div>
      </div>
    </section>
  )
}

export default function Home() {
  return (
    <main className="home-wall">
      <Hero />
      <Wall />
      <Agents />
      <Kit />
      <Closing />
    </main>
  )
}
