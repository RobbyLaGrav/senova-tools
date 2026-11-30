// SPDX-License-Identifier: MIT
// Copyright (c) 2026 Senova Systems LLC and contributors
// Direction A, "Workbench": the site is a dark product surface. The hero is a working playground: pick what you're
// building, watch the prompt type, and the real Senova parts for it render live beside the list of parts used.
import * as React from "react"
import { ArrowRight, ArrowUpRight, Search, Terminal } from "@/components/ui/icons"
import { COMPONENT_SECTIONS } from "@site/taxonomy"
import { SECTION_ICON } from "@site/pages/catalog"
import { A } from "@site/router"
import { CopyButton } from "@site/parts/preview"
import { cn } from "@/lib/utils"
import { COUNTS, Live, Mark, Screen, comp, useTyped } from "./shared"

const SCENES = [
  { id: "crm", label: "CRM pipeline", prompt: "A deal pipeline for a cleaning company, drag deals between stages", slug: "kanban" },
  { id: "book", label: "Booking flow", prompt: "A three-step booking form with an address and a review step", slug: "multi-step-form" },
  { id: "metrics", label: "Revenue report", prompt: "Revenue against target by month, with the trend on top", slug: "combo-chart" },
  { id: "share", label: "Share a file", prompt: "Invite people to a document and choose what they can do", slug: "share-dialog" },
  { id: "ai", label: "AI suggestion", prompt: "An assistant suggestion that shows its evidence before I accept", slug: "suggestion-card" },
]

const NAV = [["Components", "/components"], ["Blocks", "/blocks"], ["Templates", "/templates"], ["Icons", "/icons"], ["Docs", "/docs"]] as const

function Nav() {
  return (
    <header className="sticky top-0 z-40 border-b border-white/[0.07] bg-[oklch(0.13_0.006_20/.8)] backdrop-blur-xl">
      <div className="mx-auto flex h-14 max-w-[1440px] items-center gap-6 px-5">
        <A href="/lab/a" className="flex items-center gap-2.5 font-semibold tracking-tight"><Mark className="size-6" />Senova<span className="text-white/45">UI</span></A>
        <nav aria-label="Main" className="hidden items-center gap-1 text-[13px] md:flex">
          {NAV.map(([t, h]) => <A key={t} href={h} className="rounded-md px-2.5 py-1.5 text-white/60 transition hover:bg-white/[0.06] hover:text-white">{t}</A>)}
        </nav>
        <button type="button" className="ml-auto hidden h-8 w-64 items-center gap-2 rounded-lg border border-white/10 bg-white/[0.04] px-2.5 text-[13px] text-white/45 transition hover:border-white/20 lg:flex">
          <Search className="size-3.5" />Search {COUNTS.components} components…<kbd className="ml-auto rounded border border-white/10 px-1.5 text-[11px]">⌘K</kbd>
        </button>
        <A href="/docs/installation" className="ml-auto inline-flex h-8 items-center gap-1.5 rounded-lg bg-white px-3 text-[13px] font-medium text-[oklch(0.15_0.01_20)] transition hover:bg-white/90 lg:ml-0">Get started <ArrowRight className="size-3.5" /></A>
      </div>
    </header>
  )
}

function Playground() {
  const [i, setI] = React.useState(0)
  const [auto, setAuto] = React.useState(true)
  const scene = SCENES[i]!
  const typed = useTyped(scene.prompt, 22)
  const done = typed.length === scene.prompt.length
  React.useEffect(() => {
    if (!auto || !done) return
    const t = setTimeout(() => setI((x) => (x + 1) % SCENES.length), 5200)
    return () => clearTimeout(t)
  }, [auto, done, i])
  const e = comp(scene.slug)
  const uses = [scene.slug, ...(e?.meta.uses ?? []).filter((u) => u !== scene.slug && !["icons", "utils"].includes(u))].slice(0, 6)
  return (
    <div className="overflow-hidden rounded-2xl border border-white/10 bg-[oklch(0.17_0.008_20)] shadow-[0_40px_120px_-30px_rgb(0_0_0/.8),0_0_0_1px_rgb(255_255_255/.03)]">
      <div className="flex items-center gap-2 border-b border-white/[0.07] px-4 py-2.5">
        <span className="size-2.5 rounded-full bg-white/15" /><span className="size-2.5 rounded-full bg-white/15" /><span className="size-2.5 rounded-full bg-white/15" />
        <div role="tablist" aria-label="What are you building?" className="ml-3 flex gap-1 overflow-x-auto [scrollbar-width:none]">
          {SCENES.map((s, k) => (
            <button key={s.id} role="tab" aria-selected={k === i} onClick={() => { setI(k); setAuto(false) }} className={cn("shrink-0 rounded-md px-2.5 py-1 text-xs transition", k === i ? "bg-white/10 text-white" : "text-white/45 hover:text-white/80")}>{s.label}</button>
          ))}
        </div>
      </div>
      <div className="grid lg:grid-cols-[1fr_15rem]">
        <div className="min-w-0">
          <div className="flex items-center gap-2 border-b border-white/[0.07] px-4 py-3 font-mono text-[13px]">
            <span className="text-[oklch(0.72_0.19_15)]">›</span>
            <span className="truncate text-white/85">{typed}</span>
            {!done ? <span className="h-4 w-1.5 animate-blink bg-white/60" /> : null}
          </div>
          <div className="dark relative h-[440px] bg-background text-foreground">
            <div key={scene.slug} className={cn("absolute inset-0 p-5 transition-opacity duration-500", done ? "opacity-100" : "opacity-0")}>
              <Live slug={scene.slug} className="size-full" minScale={0.3} />
            </div>
          </div>
        </div>
        <aside className="hidden border-l border-white/[0.07] p-4 lg:block">
          <div className="text-[11px] font-medium uppercase tracking-wider text-white/40">Parts used</div>
          <ul className="mt-3 space-y-1.5">
            {uses.map((u, k) => (
              <li key={u} className={cn("flex items-center gap-2 rounded-md px-2 py-1.5 font-mono text-[12px] transition-all duration-300", done ? "translate-x-0 opacity-100" : "translate-x-2 opacity-0")} style={{ transitionDelay: `${k * 70}ms` }}>
                <span className="size-1.5 rounded-full bg-[oklch(0.68_0.2_15)]" />{u}
              </li>
            ))}
          </ul>
          <div className="mt-6 text-[11px] font-medium uppercase tracking-wider text-white/40">Install</div>
          <div className="mt-2 break-all rounded-md bg-black/30 p-2 font-mono text-[11px] leading-relaxed text-white/70">npx shadcn add senova/{scene.slug}</div>
          <A href={`/components/${scene.slug}`} className="mt-4 inline-flex items-center gap-1 text-xs text-white/60 hover:text-white">Open the docs <ArrowUpRight className="size-3" /></A>
        </aside>
      </div>
    </div>
  )
}

function Library() {
  const sections = COMPONENT_SECTIONS.filter((s) => !["Utilities", "Hooks", "Signature"].includes(s.name))
  const [active, setActive] = React.useState(sections[0]!.name)
  const sec = sections.find((s) => s.name === active)!
  const items = sec.groups.flatMap((g) => g.items).filter((s) => comp(s)).slice(0, 6)
  return (
    <section className="mx-auto mt-32 max-w-[1440px] px-5">
      <div className="grid gap-10 lg:grid-cols-[18rem_1fr]">
        <div>
          <p className="font-mono text-xs text-[oklch(0.72_0.19_15)]">/library</p>
          <h2 className="mt-3 text-3xl font-semibold tracking-tight">Shelved by the job, not the name.</h2>
          <p className="mt-3 text-sm leading-relaxed text-white/55">{sections.length} sections. Pick one: these are the real components, running.</p>
          <ul className="mt-6 space-y-0.5">
            {sections.map((s) => {
              const Icon = SECTION_ICON[s.name]!
              const n = s.groups.reduce((a, g) => a + g.items.length, 0)
              return (
                <li key={s.name}>
                  <button onClick={() => setActive(s.name)} aria-pressed={active === s.name} className={cn("flex w-full items-center gap-2.5 rounded-lg px-2.5 py-2 text-left text-sm transition", active === s.name ? "bg-white/[0.08] text-white" : "text-white/55 hover:bg-white/[0.04] hover:text-white")}>
                    <Icon className="size-4 opacity-70" />{s.name}<span className="ml-auto font-mono text-[11px] text-white/35">{n}</span>
                  </button>
                </li>
              )
            })}
          </ul>
        </div>
        <div className="grid content-start gap-3 sm:grid-cols-2 xl:grid-cols-3">
          {items.map((slug) => (
            <A key={slug} href={`/components/${slug}`} className="group overflow-hidden rounded-xl border border-white/[0.08] bg-[oklch(0.17_0.008_20)] transition hover:border-white/20">
              <div className="dark h-56 bg-background p-4 text-foreground"><Live slug={slug} className="pointer-events-none size-full" inert /></div>
              <div className="flex items-center justify-between border-t border-white/[0.07] px-4 py-3 text-sm"><span>{comp(slug)!.meta.title}</span><ArrowUpRight className="size-3.5 text-white/30 transition group-hover:text-white" /></div>
            </A>
          ))}
        </div>
      </div>
    </section>
  )
}

const SCREENS = ["template-daylight-crm", "app-home-services", "dashboard-analytics", "crm-pipeline-board", "auth-daylight-sign-in", "app-crew-drive"]

function Screens() {
  return (
    <section className="mt-32">
      <div className="mx-auto flex max-w-[1440px] items-end justify-between gap-6 px-5">
        <div>
          <p className="font-mono text-xs text-[oklch(0.72_0.19_15)]">/blocks</p>
          <h2 className="mt-3 text-3xl font-semibold tracking-tight">{COUNTS.blocks} screens, already put together.</h2>
        </div>
        <A href="/blocks" className="hidden items-center gap-1 text-sm text-white/60 hover:text-white sm:flex">All blocks <ArrowRight className="size-3.5" /></A>
      </div>
      <div className="mt-8 flex snap-x gap-4 overflow-x-auto px-5 pb-4 [scrollbar-width:thin]">
        {SCREENS.map((s) => (
          <A key={s} href={`/blocks/${s}`} className="w-[min(560px,85vw)] shrink-0 snap-start">
            <Screen slug={s} scale={0.42} className="aspect-[16/10] rounded-xl border border-white/10" />
          </A>
        ))}
      </div>
    </section>
  )
}

function AgentBand() {
  const cmd = "claude mcp add senova-ui -- node ./node_modules/@senova/ui/mcp/server.ts"
  return (
    <section className="mx-auto mt-32 max-w-[1440px] px-5">
      <div className="grid gap-px overflow-hidden rounded-2xl border border-white/10 bg-white/10 lg:grid-cols-3">
        {[
          ["MCP server", "Your agent searches the catalog by intent and reads the real source and usage notes."],
          ["llms.txt and catalog.json", "Every component, block and hook with a note on when to use it, written for models."],
          ["shadcn registry", "npx shadcn add pulls the file and its dependencies into your repo. You own the code."],
        ].map(([t, d]) => (
          <div key={t} className="bg-[oklch(0.15_0.007_20)] p-7">
            <Terminal className="size-4 text-[oklch(0.72_0.19_15)]" />
            <h3 className="mt-4 font-medium">{t}</h3>
            <p className="mt-1.5 text-sm leading-relaxed text-white/55">{d}</p>
          </div>
        ))}
      </div>
      <div className="mt-4 flex items-center gap-3 rounded-xl border border-white/10 bg-black/30 py-2 pl-4 pr-2 font-mono text-[13px] text-white/75"><span className="text-[oklch(0.72_0.19_15)]">$</span><span className="flex-1 truncate">{cmd}</span><CopyButton text={cmd} /></div>
    </section>
  )
}

export default function Workbench() {
  const cmd = "npx shadcn@latest add senova-ui/theme"
  return (
    <div className="dark min-h-screen bg-[oklch(0.13_0.006_20)] text-white [color-scheme:dark]">
      <Nav />
      <main>
        <section className="relative mx-auto max-w-[1440px] px-5 pt-16 lg:pt-24">
          <div aria-hidden className="pointer-events-none absolute inset-x-0 -top-14 -z-10 h-[620px] bg-[radial-gradient(60%_50%_at_70%_20%,oklch(0.45_0.18_18/.35),transparent_70%)]" />
          <div className="grid items-center gap-12 lg:grid-cols-[0.85fr_1.15fr]">
            <div>
              <div className="inline-flex items-center gap-2 rounded-full border border-white/10 bg-white/[0.03] px-3 py-1 text-xs text-white/60"><span className="size-1.5 rounded-full bg-[oklch(0.7_0.2_15)]" />Open source · MIT · React Aria · Tailwind v4</div>
              <h1 className="mt-6 text-[clamp(2.4rem,4.2vw,4rem)] font-semibold leading-[1] tracking-[-0.045em]">Describe the screen.<br /><span className="text-white/40">Get the real parts.</span></h1>
              <p className="mt-6 max-w-md text-[17px] leading-relaxed text-white/60">{COUNTS.components} accessible React components, {COUNTS.blocks} blocks and {COUNTS.templates} full app templates that you, or your coding agent, can pick by what you're building.</p>
              <div className="mt-8 flex max-w-md items-center gap-3 rounded-xl border border-white/10 bg-white/[0.03] py-1.5 pl-4 pr-1.5 font-mono text-[13px] text-white/80"><span className="text-[oklch(0.72_0.19_15)]">$</span><span className="flex-1 truncate">{cmd}</span><CopyButton text={cmd} /></div>
              <div className="mt-5 flex gap-2">
                <A href="/components" className="inline-flex h-10 items-center gap-2 rounded-lg bg-gradient-to-r from-brand-from to-brand-to px-4 text-sm font-medium text-white shadow-[0_10px_30px_-10px_oklch(0.55_0.2_15)]">Browse components <ArrowRight className="size-4" /></A>
                <A href="/templates" className="inline-flex h-10 items-center rounded-lg border border-white/12 px-4 text-sm text-white/80 hover:bg-white/[0.05]">Templates</A>
              </div>
            </div>
            <Playground />
          </div>
          <dl className="mt-16 grid grid-cols-2 border-y border-white/[0.07] sm:grid-cols-4">
            {([["Components", COUNTS.components], ["Blocks", COUNTS.blocks], ["Templates", COUNTS.templates], ["Icons", COUNTS.icons]] as const).map(([l, n], k) => (
              <div key={l} className={cn("px-5 py-6", k > 0 && "sm:border-l sm:border-white/[0.07]")}><dd className="text-3xl font-semibold tabular-nums tracking-tight">{n}</dd><dt className="mt-1 text-xs text-white/45">{l}</dt></div>
            ))}
          </dl>
        </section>
        <Library />
        <Screens />
        <AgentBand />
      </main>
      <footer className="mx-auto mt-32 flex max-w-[1440px] items-center gap-3 border-t border-white/[0.07] px-5 py-8 text-xs text-white/40"><Mark className="size-5" />Senova UI · MIT · © 2026 Senova Systems LLC</footer>
    </div>
  )
}
