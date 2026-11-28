// SPDX-License-Identifier: MIT
// Copyright (c) 2026 Senova Systems LLC and contributors
import * as React from "react"
import { ArrowRight, Bot, Braces, Check, Globe2, Hand, Keyboard, Languages, LayoutTemplate, MousePointerClick, Palette, Plug, ScanEye, Sparkles, Terminal, Wand2, Zap } from "@/components/ui/icons"
import { components, blocks, all, sourceCount, REGISTRY_URL, type Entry } from "@site/registry"
import { Render, CopyButton } from "@site/parts/preview"
import { THEMES, useTheme, CtaPill, GhostPill } from "@site/parts/shell"
import { A } from "@site/router"
import { withBase } from "@site/router"
import { LinkButton } from "@/components/ui/button"
import { icons } from "@/components/ui/icons"
import { Theater, Ic } from "@site/parts/theater"
import { cn } from "@/lib/utils"

const pick = (list: Entry[], slugs: string[]) => slugs.map((s) => list.find((e) => e.slug === s)).filter(Boolean) as Entry[]
const hookCount = components.filter((c) => c.meta.category === "Hooks").length
const blockCount = blocks.length
const total = all.length

function useInView<T extends Element>(opts?: IntersectionObserverInit) {
  const ref = React.useRef<T>(null)
  const [seen, setSeen] = React.useState(false)
  React.useEffect(() => {
    const el = ref.current
    if (!el) return
    const io = new IntersectionObserver(([e]) => { if (e?.isIntersecting) { setSeen(true); io.disconnect() } }, opts ?? { rootMargin: "-10% 0px" })
    io.observe(el)
    return () => io.disconnect()
  }, [])
  return [ref, seen] as const
}

function Counter({ to, suffix = "" }: { to: number; suffix?: string }) {
  const [ref, seen] = useInView<HTMLSpanElement>()
  const [v, setV] = React.useState(0)
  React.useEffect(() => {
    if (!seen) return
    let raf = 0; const t0 = performance.now()
    const tick = (t: number) => { const p = Math.min(1, (t - t0) / 1400); setV(Math.round(to * (1 - Math.pow(1 - p, 4)))); if (p < 1) raf = requestAnimationFrame(tick) }
    raf = requestAnimationFrame(tick)
    return () => cancelAnimationFrame(raf)
  }, [seen, to])
  return <span ref={ref} className="tabular-nums">{v}{suffix}</span>
}

function Install() {
  const cmd = `npx shadcn@latest add ${REGISTRY_URL}/theme.json`
  return (
    <div className="mx-auto flex w-full max-w-xl items-center gap-3 rounded-xl border bg-card/80 py-1.5 pl-3.5 pr-1.5 font-mono text-[12.5px] shadow-xs backdrop-blur">
      <span className="text-primary">$</span>
      <span className="flex-1 truncate text-left">{cmd}</span>
      <CopyButton text={cmd} />
    </div>
  )
}

const BINARY = Array.from({ length: 11 }, (_, r) => Array.from({ length: 22 }, (_, c) => ((r * 7 + c * 13 + (r * c) % 5) % 3 === 0 ? "1" : "0")).join(" "))

/** Soft crimson silk ribbons sweeping across the hero (pure SVG + blur, no images). */
function Silk() {
  return (
    <div aria-hidden className="pointer-events-none absolute inset-0 overflow-hidden opacity-[0.72] dark:opacity-60">
      <svg viewBox="0 0 1600 1000" preserveAspectRatio="xMidYMid slice" className="absolute inset-0 h-full w-full animate-[silk-drift_18s_ease-in-out_infinite_alternate]">
        <defs>
          <linearGradient id="silk-a" x1="0" y1="1" x2="1" y2="0"><stop offset="0" stopColor="var(--brand-to)" stopOpacity="0" /><stop offset="0.35" stopColor="var(--brand-to)" stopOpacity="0.55" /><stop offset="0.7" stopColor="var(--brand-from)" stopOpacity="0.5" /><stop offset="1" stopColor="var(--brand-to)" stopOpacity="0.9" /></linearGradient>
          <linearGradient id="silk-b" x1="0" y1="1" x2="1" y2="0"><stop offset="0" stopColor="var(--brand-to)" stopOpacity="0.5" /><stop offset="0.5" stopColor="var(--brand-to)" stopOpacity="0.15" /><stop offset="1" stopColor="var(--brand-from)" stopOpacity="0.6" /></linearGradient>
          <filter id="silk-blur" x="-20%" y="-20%" width="140%" height="140%"><feGaussianBlur stdDeviation="28" /></filter>
          <filter id="silk-soft" x="-20%" y="-20%" width="140%" height="140%"><feGaussianBlur stdDeviation="9" /></filter>
        </defs>
        <g filter="url(#silk-blur)">
          <path d="M-100 980 C 300 760 520 820 820 560 S 1300 120 1720 -60" stroke="url(#silk-a)" strokeWidth="190" fill="none" />
          <path d="M-200 760 C 200 640 480 700 760 520 S 1250 200 1700 160" stroke="url(#silk-b)" strokeWidth="90" fill="none" />
        </g>
        <g filter="url(#silk-soft)" opacity="0.85">
          <path d="M1180 -40 C 1300 160 1380 300 1640 380" stroke="var(--brand-to)" strokeOpacity="0.5" strokeWidth="46" fill="none" />
          <path d="M1260 -60 C 1380 140 1470 260 1680 300" stroke="white" strokeOpacity="0.55" strokeWidth="10" fill="none" />
          <path d="M-60 830 C 260 700 520 760 760 600" stroke="white" strokeOpacity="0.5" strokeWidth="8" fill="none" />
        </g>
      </svg>
    </div>
  )
}

function WindowCard({ title, className, children }: { title: string; className?: string; children: React.ReactNode }) {
  return (
    <div className={cn("absolute hidden w-[230px] rounded-2xl border border-border/70 bg-background/80 p-3 shadow-[0_24px_60px_-24px_rgb(0_0_0/0.35)] backdrop-blur-md lg:block", className)}>
      <div className="mb-2.5 flex items-center gap-1.5">
        <span className="size-1.5 rounded-full bg-border" /><span className="size-1.5 rounded-full bg-border" /><span className="size-1.5 rounded-full bg-border" />
        <span className="ml-2 font-hand text-[15px] leading-none text-muted-foreground">{title}</span>
      </div>
      {children}
    </div>
  )
}

function Hero() {
  const checks: [string, boolean][] = [["Theme installed", true], ["Sidebar + shell", true], ["Data grid wired", true], ["Ship it", false]]
  return (
    <section className="noise relative -mt-[4.75rem] overflow-hidden pt-[4.75rem]">
      <Silk />
      <div aria-hidden className="pointer-events-none absolute inset-0 bg-grid opacity-60 [mask-image:radial-gradient(ellipse_at_50%_30%,black,transparent_70%)]" />
      <pre aria-hidden className="pointer-events-none absolute left-[2%] top-[14%] hidden select-none font-mono text-[10px] leading-[1.35] text-foreground/[0.14] [mask-image:radial-gradient(closest-side,black,transparent)] md:block">{BINARY.join("\n")}</pre>

      <WindowCard title="ship-checklist" className="right-[7%] top-[9%] rotate-[4deg] animate-float">
        <div className="flex items-center justify-between text-[11px] text-muted-foreground"><span>Ready to ship</span><span className="tabular-nums">3/4</span></div>
        <div className="mt-1.5 h-1 rounded-full bg-muted"><div className="h-full w-3/4 rounded-full bg-foreground" /></div>
        <ul className="mt-2.5 grid gap-1.5 text-[12.5px]">
          {checks.map(([t, done]) => (
            <li key={t} className="flex items-center gap-2">
              {done ? <span className="flex size-4 items-center justify-center rounded-full bg-primary text-primary-foreground"><Check className="size-2.5" strokeWidth={3.5} /></span> : <span className="size-4 rounded-full border" />}
              <span className={done ? "text-muted-foreground line-through decoration-primary/60" : "font-medium"}>{t}</span>
            </li>
          ))}
        </ul>
      </WindowCard>
      <WindowCard title="agent-session" className="left-[10%] top-[47%] -rotate-[4deg] animate-float [animation-delay:-3s]">
        <div className="ml-auto w-fit max-w-[90%] rounded-2xl rounded-br-md bg-foreground px-3 py-1.5 text-[11.5px] font-medium text-background">Add a booking page?</div>
        <div className="mt-2 w-fit max-w-[92%] rounded-2xl rounded-bl-md bg-muted px-3 py-1.5 text-[11.5px]">Done: scheduling-page + calendar, wired to your data.</div>
        <div className="mt-2.5 flex items-center justify-between rounded-full border px-3 py-1.5 text-[11px] text-muted-foreground">Ask for another screen<ArrowRight className="size-3" /></div>
      </WindowCard>

      <div className="relative mx-auto max-w-5xl px-4 pb-10 pt-20 text-center sm:px-6 sm:pt-28">
        <A href="/agents" className="group inline-flex animate-rise items-center gap-2 rounded-full border border-border/80 bg-background/70 py-1 pl-1 pr-3 text-xs font-medium shadow-xs backdrop-blur transition hover:border-primary/40">
          <span className="rounded-full bg-gradient-to-r from-brand-from to-brand-to px-2 py-0.5 text-[11px] font-semibold text-white">MCP</span>
          Plug it into Klyroe, Claude Code or Cursor
          <ArrowRight className="size-3 transition group-hover:translate-x-0.5" />
        </A>
        <h1 className="mx-auto mt-7 max-w-[15ch] animate-rise text-[clamp(2.4rem,7vw,5.6rem)] font-bold leading-[0.98] tracking-[-0.045em] [animation-delay:80ms] sm:max-w-none">
          The UI library your
          <br className="hidden sm:block" />{" "}
          <span className="bg-gradient-to-r from-brand-from via-brand-to to-brand-to bg-clip-text pb-1 text-transparent">agent already knows</span>
        </h1>
        <p className="mx-auto mt-6 max-w-[38rem] animate-rise text-[17px] leading-relaxed text-muted-foreground [animation-delay:160ms] sm:text-lg">
          {total}+ accessible components, blocks and full app templates, {Object.keys(icons).length} animated icons and an MCP server, for people and coding agents building sites, dashboards and CRMs.
        </p>
        <div className="mt-9 flex animate-rise flex-wrap items-center justify-center gap-3 [animation-delay:240ms]">
          <CtaPill href="/docs/installation">Get started</CtaPill>
          <GhostPill href="#theater">See it build</GhostPill>
        </div>
        <p className="mt-4 animate-rise font-hand text-[19px] text-muted-foreground [animation-delay:300ms]">free and MIT licensed. copy it, own it.</p>
      </div>

      <div className="relative select-none px-4 text-center" aria-hidden>
        <div className="bg-gradient-to-b from-brand-from via-brand-to to-brand-to/0 bg-clip-text text-[clamp(4.5rem,17vw,15rem)] font-black leading-[0.8] tracking-[-0.06em] text-transparent [mask-image:linear-gradient(to_bottom,black_55%,transparent)]">SENOVA UI</div>
      </div>
      <div className="relative mx-auto flex max-w-[1120px] items-end justify-between gap-6 px-4 pb-6 pt-6 sm:px-6">
        <p className="text-lg font-medium leading-snug sm:text-[22px]">Components, blocks and icons,<br /><span className="text-muted-foreground">built by people who build with agents.</span></p>
        <a href="#parts" className="hidden shrink-0 font-hand text-xl text-muted-foreground transition hover:text-foreground sm:block">What&rsquo;s inside ↓</a>
      </div>
      <div className="relative mx-auto h-px max-w-[1120px] bg-gradient-to-r from-transparent via-brand-to/60 to-transparent" />
    </section>
  )
}

function TheaterSection() {
  return (
    <section id="theater" className="relative mx-auto mt-24 max-w-6xl scroll-mt-24 px-4 sm:px-6">
      <div className="mb-10 text-center">
        <div className="font-hand text-xl text-primary">watch an agent build with it</div>
        <h2 className="mt-1 text-4xl font-bold tracking-[-0.035em] sm:text-5xl">Describe it. <span className="bg-gradient-to-r from-brand-from to-brand-to bg-clip-text text-transparent">It assembles.</span></h2>
      </div>
      <Theater />
    </section>
  )
}

type Tile = { slug: string; span: string; note: string }
const BENTO: Tile[] = [
  { slug: "kanban", span: "md:col-span-4 md:row-span-2", note: "Drag cards between columns, with keyboard too." },
  { slug: "date-range-picker", span: "md:col-span-2 md:row-span-2", note: "Presets, two months, every locale." },
  { slug: "line-chart", span: "md:col-span-3", note: "Hand-built SVG charts. Zero dependencies." },
  { slug: "command", span: "md:col-span-3", note: "⌘K palette with groups and shortcuts." },
  { slug: "otp-field", span: "md:col-span-2", note: "Paste a code, it just works." },
  { slug: "color-picker", span: "md:col-span-2", note: "Area, hue, hex, swatches." },
  { slug: "segmented-control", span: "md:col-span-2", note: "Animated selection pill." },
  { slug: "data-grid", span: "md:col-span-6 md:row-span-2", note: "Search, sort, select, bulk actions, column visibility, pagination." },
]

function Bento() {
  const fallback = components.filter((c) => !["Hooks", "Utilities", "Typography"].includes(c.meta.category))
  let fi = 0
  const tiles = BENTO.map((t) => {
    let e = components.find((c) => c.slug === t.slug)
    while (!e && fi < fallback.length) { const f = fallback[fi++]!; if (!BENTO.some((b) => b.slug === f.slug)) e = f }
    return e ? { ...t, e } : null
  }).filter(Boolean) as (Tile & { e: Entry })[]
  return (
    <section id="parts" className="mx-auto mt-28 max-w-[1300px] scroll-mt-24 px-4 sm:px-6">
      <div className="reveal flex flex-col justify-between gap-6 md:flex-row md:items-end">
        <div className="max-w-2xl">
          <div className="font-mono text-xs uppercase tracking-[0.2em] text-primary">01 · The parts</div>
          <h2 className="mt-3 text-4xl font-semibold tracking-tight sm:text-5xl">Every piece is <span className="font-display font-normal italic">live.</span></h2>
          <p className="mt-4 text-lg text-muted-foreground">Not screenshots. Click, type, drag and tab through the real components below.</p>
        </div>
        <LinkButton href="/components" variant="outline">All {components.length - hookCount} components <ArrowRight /></LinkButton>
      </div>
      <div className="mt-10 grid auto-rows-[minmax(210px,auto)] gap-3 md:grid-cols-6">
        {tiles.map((t) => (
          <div key={t.e.slug} className={cn("reveal-scale group relative flex flex-col overflow-hidden rounded-3xl border bg-card", t.span)}>
            <div className="flex items-start justify-between gap-3 px-5 pt-4">
              <div><div className="text-sm font-medium">{t.e.meta.title}</div><div className="text-xs text-muted-foreground">{t.note}</div></div>
              <A href={`/components/${t.e.slug}`} className="rounded-full border px-2.5 py-0.5 text-[11px] text-muted-foreground transition hover:border-primary/40 hover:text-foreground">Code</A>
            </div>
            <div className="flex flex-1 items-center justify-center overflow-hidden p-5 [&>*]:max-w-full"><Render entry={t.e} /></div>
          </div>
        ))}
      </div>
    </section>
  )
}

const FEATURED_ICONS = ["bell", "heart", "settings", "sparkles", "arrow-right", "rocket", "trash-2", "check-circle-2", "search", "mail", "zap", "calendar-days"]

function IconsShowcase() {
  const names = Object.keys(icons)
  const featured = FEATURED_ICONS.filter((n) => names.includes(n))
  const grid = names.filter((n) => !featured.includes(n)).slice(0, 72)
  return (
    <section className="mx-auto mt-32 max-w-[1300px] px-4 sm:px-6">
      <div className="noise relative overflow-hidden rounded-[32px] border bg-[oklch(0.17_0.01_60)] p-6 text-white sm:p-12">
        <div aria-hidden className="absolute -right-32 -top-32 size-[520px] rounded-full bg-[radial-gradient(closest-side,color-mix(in_oklch,var(--color-brand-to)_45%,transparent),transparent)]" />
        <div className="relative grid gap-12 lg:grid-cols-[1fr_1.2fr] lg:items-center">
          <div className="reveal">
            <div className="font-mono text-xs uppercase tracking-[0.2em] text-[oklch(0.78_0.14_35)]">03 · Senova Icons</div>
            <h2 className="mt-3 text-4xl font-semibold tracking-tight sm:text-5xl">{names.length}+ icons that <span className="font-display font-normal italic">move.</span></h2>
            <p className="mt-4 max-w-md text-lg text-white/65">Drawn from scratch on one grid. Outline and duotone. Every icon knows its own motion: bells ring, hearts beat, gears turn, arrows lean in, the rest draw themselves. Hover them.</p>
            <div className="mt-8 flex flex-wrap gap-3">
              {featured.slice(0, 6).map((n) => (
                <span key={n} className="group flex size-16 items-center justify-center rounded-2xl bg-white/[0.06] text-[oklch(0.8_0.15_35)] ring-1 ring-white/10 transition hover:bg-white/10"><Ic name={n} size={30} variant="duotone" animate trigger="loop" /></span>
              ))}
            </div>
            <div className="mt-8 flex gap-3">
              <LinkButton href="/icons" className="bg-white text-[oklch(0.2_0.01_60)] data-[hovered]:bg-white/90">Browse icons <ArrowRight /></LinkButton>
              <span className="self-center font-mono text-xs text-white/50">{"<Bell animate />"}</span>
            </div>
          </div>
          <div className="grid grid-cols-6 gap-1.5 sm:grid-cols-9">
            {grid.map((n) => (
              <A key={n} href={`/icons?q=${n}`} title={n} className="group flex aspect-square items-center justify-center rounded-xl text-white/70 ring-1 ring-white/[0.06] transition hover:bg-white/[0.08] hover:text-white">
                <Ic name={n} size={22} strokeWidth={1.6} animate />
              </A>
            ))}
          </div>
        </div>
      </div>
    </section>
  )
}

function Stats() {
  const stats = [
    { n: components.length - hookCount, s: "", label: "Components" },
    { n: blockCount, s: "", label: "Blocks and templates" },
    { n: hookCount, s: "", label: "Hooks" },
    { n: THEMES.length, s: "", label: "Themes, light and dark" },
  ]
  return (
    <section className="relative z-10 mx-auto mt-16 max-w-6xl px-4 sm:px-6">
      <div className="grid grid-cols-2 divide-border shadow-lg overflow-hidden rounded-3xl border bg-card md:grid-cols-4 md:divide-x">
        {stats.map((s, i) => (
          <div key={s.label} className={cn("p-8 text-center", i < 2 && "border-b md:border-b-0", i % 2 === 0 && "border-r")}>
            <div className="text-5xl font-semibold tracking-tighter"><Counter to={s.n} suffix={s.s} /></div>
            <div className="mt-2 text-sm text-muted-foreground">{s.label}</div>
          </div>
        ))}
      </div>
    </section>
  )
}

const AGENT_SCRIPT: { who: "user" | "tool" | "agent" | "out"; text: string }[] = [
  { who: "user", text: "Build me a CRM for a cleaning company: contacts, a deal pipeline and a dashboard." },
  { who: "tool", text: "senova-ui.get_recipe({ product: \"crm\" })" },
  { who: "tool", text: "senova-ui.search_components({ query: \"pipeline kanban deals\" })" },
  { who: "out", text: "→ kanban, crm-pipeline-board, data-grid, sidebar, chart-card" },
  { who: "tool", text: "npx shadcn add …/r/template-crm-app.json" },
  { who: "out", text: "✓ 23 files added · theme · sidebar · data-grid · kanban · charts" },
  { who: "agent", text: "Done. /contacts uses DataGrid with search and bulk actions, /pipeline is a drag-and-drop board, / shows revenue, win rate and recent activity." },
]

function AgentTerminal() {
  const [ref, seen] = useInView<HTMLDivElement>()
  const [n, setN] = React.useState(0)
  React.useEffect(() => {
    if (!seen) return
    if (n >= AGENT_SCRIPT.length) { const t = setTimeout(() => setN(0), 5000); return () => clearTimeout(t) }
    const t = setTimeout(() => setN((x) => x + 1), n === 0 ? 400 : 1100)
    return () => clearTimeout(t)
  }, [seen, n])
  return (
    <div ref={ref} className="overflow-hidden rounded-2xl border bg-[oklch(0.17_0.01_60)] text-[13px] text-white/90 shadow-2xl">
      <div className="flex items-center gap-1.5 border-b border-white/10 px-4 py-3">
        <span className="size-3 rounded-full bg-[#ff5f57]" /><span className="size-3 rounded-full bg-[#febc2e]" /><span className="size-3 rounded-full bg-[#28c840]" />
        <span className="ml-3 font-mono text-xs text-white/50">agent · senova-ui MCP</span>
      </div>
      <div className="flex min-h-[360px] flex-col gap-3 p-5 font-mono">
        {AGENT_SCRIPT.slice(0, n).map((l, i) => (
          <div key={i} className="animate-slide-in-bottom leading-relaxed">
            {l.who === "user" ? <div className="rounded-lg bg-white/8 p-3 font-sans text-sm text-white"><span className="mr-2 text-white/40">you</span>{l.text}</div> : null}
            {l.who === "tool" ? <div className="text-[oklch(0.78_0.14_200)]"><span className="text-white/40">⏺ </span>{l.text}</div> : null}
            {l.who === "out" ? <div className="pl-4 text-white/55">{l.text}</div> : null}
            {l.who === "agent" ? <div className="font-sans text-sm text-white"><span className="mr-2 bg-gradient-to-r from-brand-from to-brand-to bg-clip-text font-semibold text-transparent">agent</span>{l.text}</div> : null}
          </div>
        ))}
        {n < AGENT_SCRIPT.length ? <span className="h-4 w-2 animate-blink bg-white/70" /> : null}
      </div>
    </div>
  )
}

function Agents() {
  const cards = [
    { icon: Plug, title: "MCP server", body: "search_components, get_component, get_recipe. Your agent reads the real source and usage rules instead of guessing.", href: "/agents" },
    { icon: Braces, title: "llms.txt + catalog.json", body: `Every one of the ${total} items, with exports, install command and a "when to use" note written for models.`, href: "/llms.txt" },
    { icon: Terminal, title: "shadcn-compatible registry", body: "npx shadcn add <url>. Dependencies resolve automatically. The code lands in your repo, yours to change.", href: "/docs/installation" },
  ]
  return (
    <section className="reveal mx-auto mt-32 max-w-[1400px] px-4 sm:px-6">
      <div className="grid items-center gap-12 lg:grid-cols-[1fr_1.1fr]">
        <div>
          <div className="font-mono text-xs uppercase tracking-[0.2em] text-primary">02 · Agent native</div>
          <h2 className="mt-5 text-4xl font-semibold leading-[1.05] tracking-tight sm:text-5xl">The library your coding agent <span className="font-display font-normal italic">already knows.</span></h2>
          <p className="mt-5 max-w-xl text-lg text-muted-foreground">Klyroe, Claude Code, Cursor, any MCP client. Point it at Senova UI and it composes production screens from tested, accessible parts, not a pile of one-off divs.</p>
          <div className="mt-8 grid gap-3">
            {cards.map((c) => (
              <A key={c.title} href={c.href} className="group flex gap-4 rounded-2xl border bg-card p-4 transition hover:border-primary/40 hover:shadow-md">
                <span className="flex size-10 shrink-0 items-center justify-center rounded-xl bg-gradient-to-br from-brand-from/15 to-brand-to/15 text-primary"><c.icon className="size-5" /></span>
                <span><span className="flex items-center gap-1 font-medium">{c.title}<ArrowRight className="size-3.5 opacity-0 transition group-hover:translate-x-0.5 group-hover:opacity-100" /></span><span className="mt-0.5 block text-sm text-muted-foreground">{c.body}</span></span>
              </A>
            ))}
          </div>
        </div>
        <AgentTerminal />
      </div>
    </section>
  )
}

const SHOWCASE: [string, string[]][] = [
  ["Templates", ["template-crm-app", "template-saas-dashboard", "template-ai-chat"]],
  ["Dashboard", ["dashboard-analytics", "dashboard-overview"]],
  ["CRM", ["crm-pipeline-board", "crm-contacts-table", "crm-contact-detail"]],
  ["Marketing", ["hero-app-mockup", "hero-dark-glow", "pricing-three-tiers-toggle"]],
  ["Auth", ["auth-login-split"]],
  ["AI", ["ai-chat-interface"]],
]

function Showcase() {
  const tabs = SHOWCASE.map(([cat, slugs]) => {
    const exact = pick(blocks, slugs)
    const more = blocks.filter((b) => b.meta.category === cat && !exact.includes(b))
    return { cat, entry: exact[0] ?? more[0] }
  }).filter((t) => t.entry)
  const [active, setActive] = React.useState(0)
  const cur = tabs[active]
  if (!cur) return null
  return (
    <section className="mx-auto mt-32 max-w-[1400px] px-4 sm:px-6">
      <div className="mx-auto max-w-3xl text-center">
        <div className="font-mono text-xs uppercase tracking-[0.2em] text-primary">04 · Blocks and templates</div>
        <h2 className="mt-3 text-4xl font-semibold tracking-tight sm:text-5xl">Whole screens, ready to <span className="font-display font-normal italic">ship.</span></h2>
        <p className="mt-4 text-lg text-muted-foreground">{blockCount} blocks: landing sections, app shells, dashboards, CRM, settings, commerce, auth and AI, plus complete app templates. Responsive from 390px up.</p>
      </div>
      <div className="mt-10 flex flex-wrap justify-center gap-2">
        {tabs.map((t, i) => (
          <button key={t.cat} onClick={() => setActive(i)} className={cn("rounded-full border px-4 py-1.5 text-sm transition", i === active ? "border-foreground bg-foreground text-background" : "bg-background text-muted-foreground hover:text-foreground")}>{t.cat}</button>
        ))}
      </div>
      <div className="mt-8 overflow-hidden rounded-[22px] border bg-card shadow-2xl">
        <div className="flex items-center gap-2 border-b bg-muted/40 px-4 py-2.5">
          <span className="size-2.5 rounded-full bg-border" /><span className="size-2.5 rounded-full bg-border" /><span className="size-2.5 rounded-full bg-border" />
          <span className="mx-auto truncate rounded-md bg-background px-3 py-0.5 font-mono text-xs text-muted-foreground">{cur.entry!.meta.title}</span>
          <A href={`/${cur.entry!.meta.category === "Templates" ? "templates" : "blocks"}/${cur.entry!.slug}`} className="text-xs font-medium text-primary">View code →</A>
        </div>
        <div className="relative h-[560px] overflow-hidden sm:h-[680px]">
          <iframe key={cur.entry!.slug} title={cur.entry!.meta.title} src={withBase(`/view/blocks/${cur.entry!.slug}`)} className="absolute inset-0 h-full w-full border-0" />
        </div>
      </div>
    </section>
  )
}

function A11y() {
  const items = [
    { icon: Keyboard, t: "Keyboard first", d: "Arrow keys, typeahead, Home/End, focus that goes where you expect and comes back when you close." },
    { icon: ScanEye, t: "Screen readers", d: "Correct roles, labels, live announcements, tested patterns from React Aria across VoiceOver, NVDA and JAWS." },
    { icon: Hand, t: "Touch and pointer", d: "Press events that behave the same on mouse, touch and pen. No sticky hover on phones." },
    { icon: Languages, t: "International", d: "Dates, numbers and calendars in 30+ locales and systems. Right-to-left layouts flip correctly." },
    { icon: Zap, t: "Reduced motion", d: "Motion is tasteful by default and steps aside entirely for people who ask the OS for less." },
    { icon: Palette, t: "Themable to the core", d: "Semantic tokens in OKLCH. Change one variable or a whole theme, light and dark, without touching components." },
  ]
  return (
    <section className="mx-auto mt-32 max-w-6xl px-4 sm:px-6">
      <div className="max-w-2xl">
        <h2 className="text-4xl font-semibold tracking-tight sm:text-5xl">Accessible by construction.</h2>
        <p className="mt-4 text-lg text-muted-foreground">Interactive components are built on Adobe's React Aria, the most rigorously tested accessibility layer for React. You get the behaviour for free and keep full control of the look.</p>
      </div>
      <div className="mt-12 grid gap-px overflow-hidden rounded-3xl border bg-border sm:grid-cols-2 lg:grid-cols-3">
        {items.map((it) => (
          <div key={it.t} className="bg-card p-7">
            <it.icon className="size-5 text-primary" />
            <div className="mt-4 font-medium">{it.t}</div>
            <div className="mt-1.5 text-sm leading-relaxed text-muted-foreground">{it.d}</div>
          </div>
        ))}
      </div>
    </section>
  )
}

function ThemeStrip() {
  const { theme, setTheme } = useTheme()
  const sw: Record<string, string> = { senova: "from-[oklch(0.47_0.18_16)] to-[oklch(0.67_0.21_14)]", ink: "from-[oklch(0.35_0.02_60)] to-[oklch(0.15_0.01_60)]", ocean: "from-[oklch(0.65_0.15_220)] to-[oklch(0.55_0.2_270)]", forest: "from-[oklch(0.7_0.15_140)] to-[oklch(0.5_0.1_180)]", violet: "from-[oklch(0.62_0.22_300)] to-[oklch(0.55_0.2_260)]", rose: "from-[oklch(0.68_0.2_10)] to-[oklch(0.58_0.22_340)]", amber: "from-[oklch(0.82_0.16_85)] to-[oklch(0.68_0.19_45)]" }
  return (
    <section className="mx-auto mt-32 max-w-6xl px-4 sm:px-6">
      <div className="relative overflow-hidden rounded-[28px] border bg-card p-8 sm:p-12">
        <div aria-hidden className="absolute -right-24 -top-24 size-80 rounded-full bg-gradient-to-br from-brand-from/30 to-brand-to/30 blur-3xl transition-colors duration-700" />
        <div className="relative grid gap-10 lg:grid-cols-2 lg:items-center">
          <div>
            <h2 className="text-4xl font-semibold tracking-tight">Your brand in one click.</h2>
            <p className="mt-4 text-muted-foreground">Seven themes ship in the box. Try one: this whole page recolours. Then make your own in the theme builder and paste the CSS.</p>
            <div className="mt-6 flex flex-wrap gap-2">
              {THEMES.map((t) => (
                <button key={t} onClick={() => setTheme(t)} aria-pressed={theme === t} className={cn("flex items-center gap-2 rounded-full border bg-background py-1 pl-1 pr-3 text-sm capitalize transition", theme === t ? "border-foreground shadow-sm" : "text-muted-foreground hover:text-foreground")}>
                  <span className={cn("size-6 rounded-full bg-gradient-to-br", sw[t])} />{t}
                </button>
              ))}
            </div>
            <LinkButton href="/themes" variant="outline" className="mt-8"><Wand2 /> Open the theme builder</LinkButton>
          </div>
          <div className="grid gap-3 rounded-2xl border bg-background p-5 shadow-lg">
            <div className="flex items-center justify-between"><div className="font-medium">Revenue</div><span className="rounded-full bg-success/12 px-2 py-0.5 text-xs font-medium text-success">+18.2%</span></div>
            <div className="text-4xl font-semibold tracking-tight">$128,430</div>
            <svg viewBox="0 0 300 80" className="h-20 w-full"><defs><linearGradient id="tg" x1="0" x2="0" y1="0" y2="1"><stop offset="0" stopColor="var(--color-primary)" stopOpacity="0.35" /><stop offset="1" stopColor="var(--color-primary)" stopOpacity="0" /></linearGradient></defs><path d="M0 60 C40 55 60 30 100 38 S160 20 200 26 S260 8 300 12 L300 80 L0 80Z" fill="url(#tg)" /><path d="M0 60 C40 55 60 30 100 38 S160 20 200 26 S260 8 300 12" fill="none" stroke="var(--color-primary)" strokeWidth="2.5" /></svg>
            <div className="flex gap-2"><span className="flex-1 rounded-lg bg-primary px-3 py-2 text-center text-sm font-medium text-primary-foreground">Upgrade</span><span className="flex-1 rounded-lg border px-3 py-2 text-center text-sm">Details</span></div>
          </div>
        </div>
      </div>
    </section>
  )
}

function Included() {
  const groups = [
    { icon: Sparkles, t: "Primitives", d: "Buttons, fields, pickers, calendars, colour tools, OTP, tags, sliders, rating, signature pad." },
    { icon: LayoutTemplate, t: "Layouts", d: "Sidebar system, app shell, resizable panes, split view, bento, masonry, dock, command bar." },
    { icon: Globe2, t: "Data", d: "Data grid, table, kanban, calendar and week views, timeline, gantt, org chart, JSON and diff viewers." },
    { icon: Zap, t: "Charts and motion", d: "Line, area, bar, donut, radar, heatmap, funnel, gauge. Marquee, tickers, spotlight, confetti." },
  ]
  return (
    <section className="mx-auto mt-32 max-w-6xl px-4 sm:px-6">
      <div className="grid gap-4 md:grid-cols-2 lg:grid-cols-4">
        {groups.map((g) => (
          <div key={g.t} className="rounded-2xl border bg-card p-6">
            <span className="flex size-9 items-center justify-center rounded-lg bg-muted"><g.icon className="size-4" /></span>
            <div className="mt-4 font-medium">{g.t}</div>
            <p className="mt-1.5 text-sm leading-relaxed text-muted-foreground">{g.d}</p>
          </div>
        ))}
      </div>
    </section>
  )
}

function FinalCta() {
  return (
    <section className="mx-auto my-32 max-w-5xl px-4 sm:px-6">
      <div className="relative overflow-hidden rounded-[32px] bg-gradient-to-br from-brand-from to-brand-to px-6 py-16 text-center text-white shadow-2xl sm:px-16 sm:py-20">
        <div aria-hidden className="absolute inset-0 opacity-25 [background-image:radial-gradient(circle_at_1px_1px,white_1px,transparent_0)] [background-size:22px_22px] [mask-image:radial-gradient(ellipse_at_center,black,transparent_75%)]" />
        <h2 className="relative text-4xl font-semibold tracking-tight sm:text-6xl">Start with something <span className="font-display font-normal italic">finished.</span></h2>
        <p className="relative mx-auto mt-5 max-w-xl text-lg text-white/85">Open source. Copy what you need, or hand the catalog to your agent and describe the app.</p>
        <div className="relative mt-9 flex flex-wrap justify-center gap-3">
          <LinkButton href="/docs/installation" size="xl" className="bg-white px-7 text-[oklch(0.25_0.02_30)] data-[hovered]:bg-white/90">Get started <ArrowRight /></LinkButton>
          <LinkButton href="/templates" size="xl" variant="glass" className="px-7 text-white">See templates</LinkButton>
        </div>
        <div className="relative mt-8 font-mono text-xs text-white/70">{total} items · {sourceCount} source files · MIT licence</div>
      </div>
    </section>
  )
}

export default function Home() {
  return (
    <main>
      <Hero />
      <TheaterSection />
      <Stats />
      <Bento />
      <Agents />
      <IconsShowcase />
      <Showcase />
      <Included />
      <A11y />
      <ThemeStrip />
      <FinalCta />
    </main>
  )
}
