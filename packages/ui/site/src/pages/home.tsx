// SPDX-License-Identifier: MIT
// Copyright (c) 2026 Senova Systems LLC and contributors
import * as React from "react"
import { ArrowRight, Braces, Globe2, Hand, Keyboard, Languages, LayoutTemplate, Palette, Plug, ScanEye, Sparkles, Terminal, Wand2, Zap } from "@/components/ui/icons"
import { components, blocks, all, sourceCount, REGISTRY_URL, type Entry } from "@site/registry"
import { Render, CopyButton, Fit } from "@site/parts/preview"
import { THEMES, useTheme } from "@site/parts/shell"
import { Hero } from "@site/brand/hero"
import { A } from "@site/router"
import { withBase } from "@site/router"
import { LinkButton } from "@/components/ui/button"
import { icons } from "@/components/ui/icons"
import { Theater, Ic } from "@site/parts/theater"
import { COMPONENT_SECTIONS } from "@site/taxonomy"
import { SECTION_ICON } from "@site/pages/catalog"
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

function TheaterSection() {
  return (
    <section id="theater" className="relative mx-auto mt-24 max-w-6xl scroll-mt-6 overflow-x-clip px-4 sm:px-6">
      <div className="mb-10 text-center">
        <div className="font-hand text-xl text-primary">watch an agent build with it</div>
        <h2 className="mt-1 text-4xl font-bold tracking-[-0.035em] sm:text-5xl">Describe it. <span className="bg-gradient-to-r from-brand-from to-brand-to bg-clip-text text-transparent">It assembles.</span></h2>
      </div>
      <Theater />
    </section>
  )
}

type Tile = { slug: string; span: string; note: string }
// Spans on a 6-column grid. Each tile renders its example at real size (scaled only by width, never by a fixed
// tile height), so text stays readable and nothing is cut off; rows grow to their tallest tile.
const BENTO: Tile[] = [
  { slug: "kanban", span: "md:col-span-6", note: "Drag cards between columns, with keyboard too." },
  { slug: "line-chart", span: "md:col-span-3", note: "Hand-built SVG charts. Zero dependencies." },
  { slug: "command", span: "md:col-span-3", note: "⌘K palette with groups and shortcuts." },
  { slug: "color-picker", span: "md:col-span-3", note: "Area, hue, hex, swatches." },
  { slug: "date-range-picker", span: "md:col-span-3", note: "Presets, two months, every locale." },
  { slug: "otp-field", span: "md:col-span-3", note: "Paste a code, it just works." },
  { slug: "segmented-control", span: "md:col-span-3", note: "Animated selection pill." },
  { slug: "data-grid", span: "md:col-span-6", note: "Search, sort, select, bulk actions, column visibility, pagination." },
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
    <section id="parts" className="mx-auto mt-28 max-w-[1300px] scroll-mt-6 px-4 sm:px-6">
      <div className="reveal flex flex-col justify-between gap-6 md:flex-row md:items-end">
        <div className="max-w-2xl">
          <div className="font-mono text-xs uppercase tracking-[0.2em] text-primary">01 · The parts</div>
          <h2 className="mt-3 text-4xl font-semibold tracking-tight sm:text-5xl">Every piece is <span className="font-display font-normal italic">live.</span></h2>
          <p className="mt-4 text-lg text-muted-foreground">Not screenshots. Click, type, drag and tab through the real components below.</p>
        </div>
        <LinkButton href="/components" variant="outline">All {components.length - hookCount} components <ArrowRight /></LinkButton>
      </div>
      <div className="mt-10 grid gap-3 md:grid-cols-6">
        {tiles.map((t) => (
          <div key={t.e.slug} className={cn("reveal-scale group relative flex flex-col overflow-hidden rounded-3xl border bg-card", t.span)}>
            <div className="flex items-start justify-between gap-3 px-5 pt-4">
              <div><div className="text-sm font-medium">{t.e.meta.title}</div><div className="text-xs text-muted-foreground">{t.note}</div></div>
              <A href={`/components/${t.e.slug}`} className="rounded-full border px-2.5 py-0.5 text-[11px] text-muted-foreground transition hover:border-primary/40 hover:text-foreground">Code</A>
            </div>
            <div className="flex flex-1 flex-col justify-center px-3 pb-4 pt-3 sm:px-5"><Fit mode="width" minHeight={140}><div className="@container flex w-full justify-center"><Render entry={t.e} /></div></Fit></div>
          </div>
        ))}
      </div>
    </section>
  )
}


/** Every section of the library as a tile: icon, count and the first few parts, one click from the right group. */
function SectionsGrid() {
  const bySlug = new Map(components.map((c) => [c.slug, c]))
  const tiles = COMPONENT_SECTIONS.filter((s) => s.name !== "Utilities" && s.name !== "Hooks").map((s) => {
    const items = s.groups.flatMap((g) => g.items).map((slug) => bySlug.get(slug)).filter(Boolean) as Entry[]
    return { s, items }
  })
  const id = (n: string) => n.toLowerCase().replace(/[^a-z0-9]+/g, "-")
  return (
    <section className="mx-auto mt-28 max-w-[1300px] px-4 sm:px-6">
      <div className="reveal flex flex-col justify-between gap-6 md:flex-row md:items-end">
        <div className="max-w-2xl">
          <div className="font-mono text-xs uppercase tracking-[0.2em] text-primary">02 · Find the part</div>
          <h2 className="mt-3 text-4xl font-semibold tracking-tight sm:text-5xl">{tiles.length} sections, <span className="font-display font-normal italic">one shelf each.</span></h2>
          <p className="mt-4 text-lg text-muted-foreground">Grouped by what you're building, not by what the component is called. Start from the job and pick the part.</p>
        </div>
      </div>
      <div className="mt-10 grid gap-3 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4">
        {tiles.map(({ s, items }) => {
          const Icon = SECTION_ICON[s.name] ?? Sparkles
          return (
            <A key={s.name} href={`/components#${id(s.name)}`} className="reveal group flex flex-col rounded-2xl border bg-card p-5 transition hover:-translate-y-0.5 hover:border-primary/35 hover:shadow-lg">
              <div className="flex items-center gap-3">
                <span className="grid size-10 place-items-center rounded-xl bg-gradient-to-br from-brand-from/12 to-brand-to/12 text-primary transition group-hover:from-brand-from group-hover:to-brand-to group-hover:text-white"><Icon className="size-5" /></span>
                <span className="font-medium">{s.name}</span>
                <span className="ml-auto rounded-full bg-muted px-2 py-0.5 text-xs tabular-nums text-muted-foreground">{items.length}</span>
              </div>
              <p className="mt-3 line-clamp-2 text-sm text-muted-foreground" title={s.blurb}>{s.blurb}</p>
              <div className="mt-4 flex flex-wrap gap-1.5">
                {items.slice(0, 4).map((e) => <span key={e.slug} className="rounded-md border bg-background px-2 py-0.5 text-xs text-foreground/80">{e.meta.title}</span>)}
                {items.length > 4 ? <span className="px-1 py-0.5 text-xs text-muted-foreground">+{items.length - 4}</span> : null}
              </div>
            </A>
          )
        })}
        {[
          { href: "/blocks", icon: LayoutTemplate, t: "Blocks", n: blocks.filter((b) => b.meta.category !== "Templates").length, d: "Whole sections and screens: heroes, dashboards, CRM, settings, auth, AI and phone apps." },
          { href: "/templates", icon: Globe2, t: "Templates", n: blocks.filter((b) => b.meta.category === "Templates").length, d: "Complete, working apps to start from. Swap the data and the copy." },
          { href: "/icons", icon: Sparkles, t: "Icons", n: Object.keys(icons).length, d: "Drawn on one grid, outline and duotone, each with its own motion." },
        ].map((x) => (
          <A key={x.t} href={x.href} className="reveal group flex flex-col rounded-2xl border border-dashed bg-background/60 p-5 transition hover:-translate-y-0.5 hover:border-primary/40 hover:bg-card hover:shadow-lg">
            <div className="flex items-center gap-3">
              <span className="grid size-10 place-items-center rounded-xl bg-foreground text-background"><x.icon className="size-5" /></span>
              <span className="font-medium">{x.t}</span>
              <span className="ml-auto rounded-full bg-muted px-2 py-0.5 text-xs tabular-nums text-muted-foreground">{x.n}</span>
            </div>
            <p className="mt-3 text-sm text-muted-foreground">{x.d}</p>
            <span className="mt-auto inline-flex items-center gap-1 pt-4 text-sm font-medium text-primary">Open {x.t.toLowerCase()} <ArrowRight className="size-3.5 transition group-hover:translate-x-0.5" /></span>
          </A>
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
            <div className="font-mono text-xs uppercase tracking-[0.2em] text-[oklch(0.78_0.14_35)]">05 · Senova Icons</div>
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
          <div className="font-mono text-xs uppercase tracking-[0.2em] text-primary">04 · Agent native</div>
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
        <div className="font-mono text-xs uppercase tracking-[0.2em] text-primary">03 · Blocks and templates</div>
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
      <Bento />
      <SectionsGrid />
      <TheaterSection />
      <Showcase />
      <Agents />
      <IconsShowcase />
      <ThemeStrip />
      <A11y />
      <FinalCta />
    </main>
  )
}
