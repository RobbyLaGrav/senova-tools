// SPDX-License-Identifier: AGPL-3.0-or-later
// Copyright (c) 2026 Senova Systems LLC and contributors
import * as React from "react"
import { ArrowRight, Bot, Braces, Check, Globe2, Hand, Keyboard, Languages, LayoutTemplate, MousePointerClick, Palette, Plug, ScanEye, Sparkles, Terminal, Wand2, Zap } from "lucide-react"
import { components, blocks, all, sourceCount, REGISTRY_URL, type Entry } from "@site/registry"
import { Render, CopyButton } from "@site/parts/preview"
import { THEMES, useTheme } from "@site/parts/shell"
import { A } from "@site/router"
import { LinkButton } from "@/components/ui/button"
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
    <div className="mx-auto mt-8 flex w-full max-w-xl items-center gap-3 rounded-2xl border bg-card/80 py-2 pl-4 pr-2 font-mono text-[13px] shadow-sm backdrop-blur">
      <span className="text-primary">$</span>
      <span className="flex-1 truncate text-left">{cmd}</span>
      <CopyButton text={cmd} />
    </div>
  )
}

function Hero() {
  return (
    <section className="relative overflow-hidden">
      <div aria-hidden className="pointer-events-none absolute inset-0 bg-grid [mask-image:radial-gradient(ellipse_at_top,black_20%,transparent_70%)]" />
      <div aria-hidden className="pointer-events-none absolute -top-40 left-1/2 h-[520px] w-[900px] -translate-x-1/2 rounded-full bg-gradient-to-r from-brand-from/20 via-brand-to/20 to-brand-from/10 blur-3xl" />
      <div className="relative mx-auto max-w-5xl px-4 pb-16 pt-20 text-center sm:px-6 sm:pt-28">
        <A href="/agents" className="group inline-flex animate-rise items-center gap-2 rounded-full border bg-background/70 py-1 pl-1 pr-3 text-xs font-medium shadow-xs backdrop-blur transition hover:border-primary/40">
          <span className="rounded-full bg-gradient-to-r from-brand-from to-brand-to px-2 py-0.5 text-[11px] font-semibold text-white">New</span>
          MCP server and llms.txt for coding agents
          <ArrowRight className="size-3 transition group-hover:translate-x-0.5" />
        </A>
        <h1 className="mt-7 animate-rise text-[clamp(2.6rem,7vw,5.4rem)] font-semibold leading-[0.98] tracking-[-0.045em] [animation-delay:80ms]">
          Ship the whole product,
          <br />
          <span className="font-display font-normal italic tracking-[-0.02em] text-gradient">not just the buttons.</span>
        </h1>
        <p className="mx-auto mt-6 max-w-2xl animate-rise text-lg leading-relaxed text-muted-foreground [animation-delay:160ms] sm:text-xl">
          {total}+ accessible React components, layouts and full app blocks: sidebars, data grids, kanban, charts, CRM screens, landing pages. Built on React Aria and Tailwind. Made so you, and your coding agent, can build a great app in an afternoon.
        </p>
        <div className="mt-9 flex animate-rise flex-wrap items-center justify-center gap-3 [animation-delay:240ms]">
          <LinkButton href="/components" size="xl" className="px-7">Browse components <ArrowRight /></LinkButton>
          <LinkButton href="/agents" size="xl" variant="outline" className="bg-background/70 px-7 backdrop-blur"><Bot /> Connect your agent</LinkButton>
        </div>
        <div className="animate-rise [animation-delay:320ms]"><Install /></div>
        <div className="mt-6 flex animate-rise flex-wrap items-center justify-center gap-x-6 gap-y-2 text-xs text-muted-foreground [animation-delay:400ms]">
          {["React 19", "TypeScript", "React Aria", "Tailwind v4", "shadcn CLI compatible", "Dark mode", "RTL"].map((t) => (
            <span key={t} className="inline-flex items-center gap-1.5"><Check className="size-3.5 text-success" />{t}</span>
          ))}
        </div>
      </div>
    </section>
  )
}

const WALL = [
  ["date-range-picker", "calendar", "otp-field", "segmented-control"],
  ["line-chart", "kanban", "color-picker", "rating"],
  ["data-grid", "command", "slider", "tag-field"],
  ["donut-chart", "stepper", "password-field", "switch"],
]

function Wall() {
  const cols = WALL.map((col) => pick(components, col))
  const fallback = components.filter((c) => !WALL.flat().includes(c.slug) && !["Hooks", "Utilities"].includes(c.meta.category)).slice(0, 16)
  let fi = 0
  const filled = cols.map((col) => { const out = [...col]; while (out.length < 3 && fi < fallback.length) out.push(fallback[fi++]!); return out })
  return (
    <section className="relative mx-auto max-w-[1400px] px-4 sm:px-6">
      <div className="relative overflow-hidden rounded-[28px] border bg-muted/30 p-3 shadow-xl sm:p-4">
        <div className="grid gap-3 sm:grid-cols-2 sm:gap-4 xl:grid-cols-4">
          {filled.map((col, i) => (
            <div key={i} className={cn("flex flex-col gap-3 sm:gap-4", i % 2 === 1 && "xl:pt-10")}>
              {col.map((e) => (
                <div key={e.slug} className="group relative overflow-hidden rounded-2xl border bg-background p-5 shadow-xs">
                  <A href={`/components/${e.slug}`} className="absolute right-3 top-3 z-10 rounded-full border bg-background/90 px-2 py-0.5 text-[10px] font-medium text-muted-foreground opacity-0 transition group-hover:opacity-100">{e.meta.title} →</A>
                  <div className="flex min-h-36 items-center justify-center overflow-hidden [&>*]:max-w-full"><Render entry={e} /></div>
                </div>
              ))}
            </div>
          ))}
        </div>
        <div aria-hidden className="pointer-events-none absolute inset-x-0 bottom-0 h-40 bg-gradient-to-t from-background to-transparent" />
      </div>
      <p className="mt-4 text-center text-xs text-muted-foreground"><MousePointerClick className="mr-1 inline size-3.5" />Everything above is live. Click, type, drag, tab through it.</p>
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
    <section className="mx-auto mt-28 max-w-6xl px-4 sm:px-6">
      <div className="grid grid-cols-2 divide-border overflow-hidden rounded-3xl border bg-card md:grid-cols-4 md:divide-x">
        {stats.map((s, i) => (
          <div key={s.label} className={cn("p-8 text-center", i < 2 && "border-b md:border-b-0", i % 2 === 0 && "border-r md:border-r-0")}>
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
    <section className="mx-auto mt-32 max-w-[1400px] px-4 sm:px-6">
      <div className="grid items-center gap-12 lg:grid-cols-[1fr_1.1fr]">
        <div>
          <div className="inline-flex items-center gap-2 rounded-full bg-primary/10 px-3 py-1 text-xs font-semibold text-primary"><Bot className="size-3.5" />Agent native</div>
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
        <h2 className="text-4xl font-semibold tracking-tight sm:text-5xl">Whole screens, ready to ship.</h2>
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
          <iframe key={cur.entry!.slug} title={cur.entry!.meta.title} src={`/view/blocks/${cur.entry!.slug}`} className="absolute inset-0 h-full w-full border-0" />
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
  const sw: Record<string, string> = { senova: "from-[oklch(0.68_0.21_35)] to-[oklch(0.6_0.22_350)]", ink: "from-[oklch(0.35_0.02_60)] to-[oklch(0.15_0.01_60)]", ocean: "from-[oklch(0.65_0.15_220)] to-[oklch(0.55_0.2_270)]", forest: "from-[oklch(0.7_0.15_140)] to-[oklch(0.5_0.1_180)]", violet: "from-[oklch(0.62_0.22_300)] to-[oklch(0.55_0.2_260)]", rose: "from-[oklch(0.68_0.2_10)] to-[oklch(0.58_0.22_340)]", amber: "from-[oklch(0.82_0.16_85)] to-[oklch(0.68_0.19_45)]" }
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
        <div className="relative mt-8 font-mono text-xs text-white/70">{total} items · {sourceCount} source files · AGPL-3.0</div>
      </div>
    </section>
  )
}

export default function Home() {
  return (
    <main>
      <Hero />
      <Wall />
      <Stats />
      <Agents />
      <Showcase />
      <Included />
      <A11y />
      <ThemeStrip />
      <FinalCta />
    </main>
  )
}
