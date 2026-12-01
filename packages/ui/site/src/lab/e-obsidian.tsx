// SPDX-License-Identifier: MIT
// Copyright (c) 2026 Senova Systems LLC and contributors
// Direction E, "Obsidian": a dark-first product site with precise sans type, one crimson horizon of light, and the real
// product rising out of it. Surfaces are near-black (pearl in light mode) with hairline borders and a top highlight;
// every tile holds a live component, never a picture of one.
import * as React from "react"
import { ArrowRight, ArrowUpRight } from "@/components/ui/icons"
import { A } from "@site/router"
import { CopyButton } from "@site/parts/preview"
import { cn } from "@/lib/utils"
import { COUNTS, Live, Mark, Screen } from "./shared"

const CSS = `
.obs{--bg:oklch(0.985 0.002 20);--surface:oklch(1 0 0);--surface-2:oklch(0.97 0.003 20);--ink:oklch(0.17 0.006 20);--ink-2:oklch(0.45 0.008 20);--ink-3:oklch(0.6 0.006 20);--line:oklch(0.17 0.006 20/.08);--hi:rgb(255 255 255/.9);--glow:oklch(0.62 0.21 18/.32);--horizon:oklch(0.6 0.22 18);--shadow:0 1px 2px rgb(30 10 10/.05),0 24px 60px -28px rgb(60 10 20/.25)}
.dark .obs{--bg:oklch(0.12 0.006 20);--surface:oklch(0.165 0.008 20);--surface-2:oklch(0.19 0.009 20);--ink:oklch(0.97 0.003 20);--ink-2:oklch(0.72 0.008 20);--ink-3:oklch(0.55 0.008 20);--line:rgb(255 255 255/.075);--hi:rgb(255 255 255/.06);--glow:oklch(0.6 0.22 18/.45);--horizon:oklch(0.72 0.19 18);--shadow:0 0 0 1px rgb(0 0 0/.4),0 40px 100px -30px rgb(0 0 0/.9)}
.obs{background:var(--bg);color:var(--ink);font-feature-settings:"ss01","cv11"}
.obs .h{letter-spacing:-0.045em;font-weight:600}
.obs .tile{background:var(--surface);border:1px solid var(--line);box-shadow:inset 0 1px 0 var(--hi),var(--shadow)}
.obs .fade-ink{background:linear-gradient(180deg,var(--ink) 30%,color-mix(in oklab,var(--ink) 55%,transparent));-webkit-background-clip:text;background-clip:text;color:transparent}
.obs .crimson-ink{background:linear-gradient(95deg,var(--ink) 0%,var(--horizon) 70%);-webkit-background-clip:text;background-clip:text;color:transparent}
.obs .horizon{position:absolute;pointer-events:none;mask-image:linear-gradient(180deg,#000 0,#000 18%,transparent 42%);left:50%;width:180%;aspect-ratio:1;translate:-50% 0;border-radius:50%;border-top:1px solid color-mix(in oklab,var(--horizon) 80%,white);box-shadow:0 -30px 120px -10px var(--glow),inset 0 40px 100px -40px var(--glow);background:var(--bg)}
.obs .btn-crimson{background:linear-gradient(180deg,oklch(0.6 0.21 18),oklch(0.5 0.2 16));box-shadow:inset 0 1px 0 rgb(255 255 255/.25),0 8px 24px -8px oklch(0.55 0.21 18/.6)}
@supports (animation-timeline: view()){
  @keyframes obs-tilt{from{transform:perspective(1600px) rotateX(22deg) scale(.92)}to{transform:none}}
  .obs .tilt{animation:obs-tilt linear both;animation-timeline:view();animation-range:entry 0% cover 45%;transform-origin:50% 0}
}
@media (prefers-reduced-motion:reduce){.obs .tilt{animation:none}}
`

const BENTO: { slug: string; t: string; d: string; cls: string }[] = [
  { slug: "command", t: "Command menu", d: "Search everything, keyboard first.", cls: "md:col-span-7 md:row-span-2" },
  { slug: "activity-rings", t: "Activity rings", d: "Goals at a glance.", cls: "md:col-span-5" },
  { slug: "otp-field", t: "One-time code", d: "Paste, autofill and resend.", cls: "md:col-span-5" },
  { slug: "combo-chart", t: "Charts", d: "Hand-built SVG with keyboard access.", cls: "md:col-span-5" },
  { slug: "date-range-picker", t: "Date ranges", d: "Presets, two months, any locale.", cls: "md:col-span-7" },
]

const LAYERS = [
  { k: "Components", n: COUNTS.components, d: "The parts. Buttons to data grids, each accessible on every device and screen reader.", slug: "kanban", kind: "live" as const },
  { k: "Blocks", n: COUNTS.blocks, d: "Whole sections and screens: sign-in, settings, pipelines, inboxes, schedules.", slug: "crm-daylight-schedule", kind: "screen" as const },
  { k: "Templates", n: COUNTS.templates, d: "Finished apps. Change the data and the words, keep everything else.", slug: "template-project-management", kind: "screen" as const },
]

function Nav() {
  return (
    <div className="sticky top-0 z-40 border-b border-[var(--line)] bg-[color-mix(in_oklab,var(--bg)_78%,transparent)] backdrop-blur-xl">
      <nav aria-label="Main" className="mx-auto flex h-14 max-w-[1240px] items-center gap-8 px-5">
        <A href="/lab/e" className="flex items-center gap-2 text-[14.5px] font-semibold tracking-tight"><Mark className="size-6" />Senova UI</A>
        <div className="hidden items-center gap-6 text-[13.5px] text-[var(--ink-2)] md:flex">
          {[["Components", "/components"], ["Blocks", "/blocks"], ["Templates", "/templates"], ["Themes", "/themes"], ["Docs", "/docs"]].map(([t, h]) => <A key={t} href={h} className="transition-colors hover:text-[var(--ink)]">{t}</A>)}
        </div>
        <div className="ml-auto flex items-center gap-3 text-[13px]">
          <button type="button" className="hidden h-8 items-center gap-6 rounded-lg border border-[var(--line)] bg-[var(--surface)] px-3 text-[var(--ink-3)] sm:flex">Search <kbd className="font-sans text-[11px]">⌘K</kbd></button>
          <A href="/docs/installation" className="inline-flex h-8 items-center rounded-lg bg-[var(--ink)] px-3.5 font-medium text-[var(--bg)] hover:opacity-90">Get started</A>
        </div>
      </nav>
    </div>
  )
}

function Layers() {
  const [i, setI] = React.useState(0)
  const l = LAYERS[i]!
  return (
    <section aria-labelledby="obs-layers" className="mx-auto mt-40 max-w-[1240px] px-5">
      <div className="text-center">
        <p className="text-[13px] font-medium text-[var(--horizon)]">Three ways in</p>
        <h2 id="obs-layers" className="h fade-ink mx-auto mt-3 max-w-[760px] text-[clamp(2.2rem,4.6vw,3.9rem)] leading-[1.02]">Start with a part, a screen or a finished app.</h2>
      </div>
      <div role="tablist" aria-label="Layers" className="mx-auto mt-12 flex w-fit gap-1 rounded-full border border-[var(--line)] bg-[var(--surface)] p-1">
        {LAYERS.map((x, k) => (
          <button key={x.k} role="tab" aria-selected={k === i} onClick={() => setI(k)} className={cn("rounded-full px-4 py-1.5 text-[13.5px] transition", k === i ? "bg-[var(--ink)] text-[var(--bg)]" : "text-[var(--ink-2)] hover:text-[var(--ink)]")}>
            {x.k} <span className="ml-1 tabular-nums opacity-60">{x.n}</span>
          </button>
        ))}
      </div>
      <div className="tile mt-8 overflow-hidden rounded-[24px] p-2">
        <div className="relative aspect-[16/9] overflow-hidden rounded-[18px] bg-[var(--surface-2)] max-sm:aspect-[4/5]">
          {l.kind === "live" ? <Live key={l.slug} slug={l.slug} className="size-full p-6" /> : <Screen key={l.slug} slug={l.slug} scale={0.6} className="absolute inset-0" />}
        </div>
      </div>
      <div className="mt-6 flex flex-wrap items-baseline justify-between gap-4 px-2">
        <p className="max-w-[560px] text-[15px] leading-relaxed text-[var(--ink-2)]">{l.d}</p>
        <A href={`/${l.k.toLowerCase()}`} className="inline-flex items-center gap-1.5 text-[14px] font-medium hover:text-[var(--horizon)]">All {l.k.toLowerCase()} <ArrowRight className="size-4" /></A>
      </div>
    </section>
  )
}

export default function Obsidian() {
  const cmd = "npx shadcn@latest add senova-ui/theme"
  return (
    <div className="obs min-h-screen overflow-x-clip">
      <style>{CSS}</style>
      <Nav />

      <header className="relative isolate overflow-clip pb-6">
        <div className="mx-auto max-w-[1240px] px-5 pt-[clamp(4rem,11vh,8rem)] text-center">
          <A href="/components/car-display" className="mx-auto inline-flex items-center gap-2 rounded-full border border-[var(--line)] bg-[var(--surface)] py-1 pl-1 pr-3 text-[12.5px] text-[var(--ink-2)] hover:text-[var(--ink)]">
            <span className="rounded-full bg-[var(--horizon)]/15 px-2 py-0.5 font-medium text-[var(--horizon)]">New</span> Drive mode, for in-car screens <ArrowRight className="size-3" />
          </A>
          <h1 className="h mx-auto mt-8 max-w-[1000px] text-[clamp(2.9rem,7.6vw,6.6rem)] leading-[0.96]">
            <span className="fade-ink">Every screen you need,</span><br /><span className="crimson-ink">already built.</span>
          </h1>
          <p className="mx-auto mt-7 max-w-[560px] text-[17px] leading-relaxed text-[var(--ink-2)]">
            {COUNTS.components} accessible React components, {COUNTS.blocks} blocks and {COUNTS.templates} finished apps. The source goes in your repo, and your coding agent knows every part.
          </p>
          <div className="mt-9 flex flex-wrap items-center justify-center gap-3">
            <A href="/docs/installation" className="btn-crimson inline-flex h-11 items-center gap-2 rounded-full px-6 text-[14.5px] font-medium text-white">Get started <ArrowRight className="size-4" /></A>
            <A href="/components" className="inline-flex h-11 items-center rounded-full border border-[var(--line)] bg-[var(--surface)] px-6 text-[14.5px] font-medium hover:bg-[var(--surface-2)]">Browse components</A>
          </div>
          <div className="mx-auto mt-6 flex w-fit items-center gap-2 font-mono text-[12.5px] text-[var(--ink-3)]">
            <span className="text-[var(--horizon)]">$</span> {cmd} <CopyButton text={cmd} className="scale-90" />
          </div>
        </div>

        {/* The horizon and the product rising from it */}
        <div className="relative mt-20">
          <div aria-hidden className="horizon top-[8%] -z-10" />
          <div className="mx-auto max-w-[1240px] px-3 sm:px-5">
            <div className="tilt tile rounded-[22px] p-1.5">
              <Screen slug="template-saas-dashboard" scale={0.62} interactive className="aspect-[16/9.2] rounded-[17px] bg-[var(--surface-2)] max-sm:aspect-[3/4]" />
            </div>
          </div>
        </div>
      </header>

      <p className="mx-auto mt-14 flex max-w-[1240px] flex-wrap justify-center gap-x-8 gap-y-2 px-5 text-[13px] text-[var(--ink-3)]">
        {["React 19", "React Aria", "Tailwind CSS v4", "shadcn registry", "MCP server", "MIT licence"].map((t) => <span key={t}>{t}</span>)}
      </p>

      {/* Bento of live parts */}
      <section aria-labelledby="obs-parts" className="mx-auto mt-40 max-w-[1240px] px-5">
        <div className="flex flex-wrap items-end justify-between gap-6">
          <h2 id="obs-parts" className="h fade-ink max-w-[620px] text-[clamp(2.2rem,4.6vw,3.9rem)] leading-[1.02]">Parts that feel finished the moment you add them.</h2>
          <p className="max-w-[340px] text-[15px] leading-relaxed text-[var(--ink-2)]">Every tile below is the real component, running. Click, type, drag.</p>
        </div>
        <div className="mt-14 grid gap-4 md:auto-rows-[300px] md:grid-cols-12">
          {BENTO.map((b) => (
            <article key={b.slug} className={cn("tile group relative flex flex-col overflow-hidden rounded-[22px] max-md:h-[340px]", b.cls)}>
              <Live slug={b.slug} className="min-h-0 flex-1 p-5" minScale={0.6} />
              <div className="flex items-end justify-between gap-4 border-t border-[var(--line)] px-5 py-4">
                <div><h3 className="text-[14.5px] font-medium">{b.t}</h3><p className="text-[13px] text-[var(--ink-3)]">{b.d}</p></div>
                <A href={`/components/${b.slug}`} aria-label={`Open ${b.t}`} className="grid size-8 place-items-center rounded-full border border-[var(--line)] text-[var(--ink-2)] transition group-hover:border-[var(--horizon)] group-hover:text-[var(--horizon)]"><ArrowUpRight className="size-3.5" /></A>
              </div>
            </article>
          ))}
        </div>
      </section>

      <Layers />

      {/* Numbers */}
      <section aria-label="In the library" className="mx-auto mt-40 grid max-w-[1240px] grid-cols-2 gap-px overflow-hidden rounded-[22px] border border-[var(--line)] bg-[var(--line)] px-0 md:grid-cols-4 [margin-inline:max(1.25rem,calc((100%-1240px)/2))]">
        {[[COUNTS.components, "Components"], [COUNTS.blocks, "Blocks"], [COUNTS.templates, "Templates"], [COUNTS.icons, "Animated icons"]].map(([n, t]) => (
          <div key={t} className="bg-[var(--bg)] p-8">
            <div className="h crimson-ink text-[clamp(2.6rem,4.4vw,3.8rem)] leading-none tabular-nums">{n}</div>
            <div className="mt-3 text-[13.5px] text-[var(--ink-3)]">{t}</div>
          </div>
        ))}
      </section>

      {/* Agents */}
      <section aria-labelledby="obs-agents" className="mx-auto mt-40 grid max-w-[1240px] items-center gap-12 px-5 lg:grid-cols-2">
        <div>
          <p className="text-[13px] font-medium text-[var(--horizon)]">For coding agents</p>
          <h2 id="obs-agents" className="h fade-ink mt-3 text-[clamp(2.2rem,4.2vw,3.6rem)] leading-[1.02]">Your agent picks the right part the first time.</h2>
          <p className="mt-5 max-w-[460px] text-[15.5px] leading-relaxed text-[var(--ink-2)]">An MCP server, llms.txt and a plain "when to use" note on every part. Ask for a screen and get the real pieces, with the install command.</p>
          <A href="/agents" className="mt-8 inline-flex items-center gap-1.5 text-[14px] font-medium hover:text-[var(--horizon)]">Set up your agent <ArrowRight className="size-4" /></A>
        </div>
        <div className="tile overflow-hidden rounded-[22px]" data-no-trail>
          <div className="flex items-center gap-1.5 border-b border-[var(--line)] px-4 py-3">{[0, 1, 2].map((k) => <span key={k} className="size-2.5 rounded-full bg-[var(--line)]" />)}<span className="ml-3 text-[12px] text-[var(--ink-3)]">mcp · senova-ui</span></div>
          <div className="space-y-1 p-6 font-mono text-[13px] leading-[1.8]">
            <div className="text-[var(--ink-3)]">// the agent asks, for example</div>
            <div><span className="text-[var(--horizon)]">search_components</span>(<span className="text-[var(--ink-2)]">"booking page for a dental clinic"</span>)</div>
            <div className="pt-3 text-[var(--ink-3)]">// and gets back real parts</div>
            {[["slot-picker", "Pick an open time"], ["stepper", "Steps through the booking"], ["form", "Patient details, validated"], ["result", "The confirmation"]].map(([s, d]) => (
              <div key={s} className="flex gap-4"><span className="w-28 shrink-0">{s}</span><span className="text-[var(--ink-3)]">{d}</span></div>
            ))}
          </div>
        </div>
      </section>

      {/* Close: the horizon again */}
      <section className="relative isolate mt-48 overflow-hidden pb-40 pt-28 text-center">
        <div aria-hidden className="horizon top-[45%] -z-10" />
        <h2 className="h fade-ink mx-auto max-w-[820px] px-5 text-[clamp(2.6rem,6vw,5.2rem)] leading-[0.98]">Build the part only you can build.</h2>
        <p className="mx-auto mt-6 max-w-[460px] px-5 text-[16px] text-[var(--ink-2)]">Everything else is already here, open source and yours to keep.</p>
        <div className="mt-9 flex flex-wrap items-center justify-center gap-3 px-5">
          <A href="/docs/installation" className="btn-crimson inline-flex h-11 items-center gap-2 rounded-full px-6 text-[14.5px] font-medium text-white">Get started <ArrowRight className="size-4" /></A>
          <A href="/templates" className="inline-flex h-11 items-center rounded-full border border-[var(--line)] bg-[var(--surface)] px-6 text-[14.5px] font-medium">See the templates</A>
        </div>
      </section>

      <footer className="border-t border-[var(--line)]">
        <div className="mx-auto grid max-w-[1240px] gap-10 px-5 py-14 text-[13px] text-[var(--ink-2)] sm:grid-cols-2 lg:grid-cols-5">
          <div className="lg:col-span-2"><A href="/lab/e" className="flex items-center gap-2 text-[14.5px] font-semibold text-[var(--ink)]"><Mark className="size-6" />Senova UI</A><p className="mt-4">MIT licensed. © 2026 Senova Systems LLC.</p></div>
          {[["Library", [["Components", "/components"], ["Blocks", "/blocks"], ["Templates", "/templates"], ["Icons", "/icons"]]], ["Guides", [["Installation", "/docs/installation"], ["Themes", "/themes"], ["For agents", "/agents"]]], ["Project", [["Licence", "/docs"], ["Changelog", "/docs"]]]].map(([h, ls]) => (
            <div key={h as string}><p className="font-medium text-[var(--ink)]">{h as string}</p><ul className="mt-4 space-y-2.5">{(ls as string[][]).map(([t, href]) => <li key={t}><A href={href!} className="hover:text-[var(--ink)]">{t}</A></li>)}</ul></div>
          ))}
        </div>
      </footer>
    </div>
  )
}
