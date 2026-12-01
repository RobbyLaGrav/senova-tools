// SPDX-License-Identifier: MIT
// Copyright (c) 2026 Senova Systems LLC and contributors
// Direction D, "Atelier": a quiet, typographic site. Warm paper (or deep ink in dark mode), one serif display face used
// sparingly at a large size, hairline rules, figure captions, and the real product presented like a printed plate.
// One idea per section, a lot of space, crimson only where it means something.
import * as React from "react"
import { ArrowRight, ArrowUpRight } from "@/components/ui/icons"
import { A } from "@site/router"
import { CopyButton } from "@site/parts/preview"
import { COMPONENT_SECTIONS } from "@site/taxonomy"
import { daylightPhoto } from "@/components/blocks/template-daylight-crm"
import { cn } from "@/lib/utils"
import { COUNTS, Live, Mark, Screen } from "./shared"

const CSS = `
.atl{--paper:oklch(0.982 0.004 80);--paper-2:oklch(0.958 0.006 80);--ink:oklch(0.19 0.01 40);--ink-2:oklch(0.46 0.012 50);--ink-3:oklch(0.62 0.01 60);--rule:oklch(0.19 0.01 40/.12);--crimson:oklch(0.5 0.19 18);--plate:0 1px 0 rgb(255 255 255/.7) inset,0 0 0 1px oklch(0.19 0.01 40/.08),0 2px 6px -2px rgb(40 20 10/.08),0 50px 100px -40px rgb(60 20 10/.35)}
.dark .atl{--paper:oklch(0.155 0.006 40);--paper-2:oklch(0.19 0.007 40);--ink:oklch(0.95 0.006 80);--ink-2:oklch(0.72 0.01 70);--ink-3:oklch(0.56 0.01 60);--rule:oklch(0.95 0.006 80/.1);--crimson:oklch(0.7 0.17 18);--plate:0 1px 0 rgb(255 255 255/.06) inset,0 0 0 1px rgb(255 255 255/.08),0 60px 120px -40px rgb(0 0 0/.8)}
.atl{background:var(--paper);color:var(--ink);font-feature-settings:"ss01","cv11"}
.atl .serif{font-family:"Instrument Serif",Georgia,serif;font-weight:400;letter-spacing:-0.02em}
.atl .label{font-family:"Geist Mono",ui-monospace,monospace;font-size:11px;letter-spacing:.14em;text-transform:uppercase;color:var(--ink-3)}
.atl .rule{border-color:var(--rule)}
@keyframes atl-rise{from{opacity:0;transform:translateY(14px)}to{opacity:1;transform:none}}
.atl .rise{animation:atl-rise .9s cubic-bezier(.2,.7,.1,1) both}
@media (prefers-reduced-motion:reduce){.atl .rise{animation:none}}
`

const FEATURED: Record<string, string> = {
  Actions: "split-button", Inputs: "otp-field", Pickers: "date-range-picker", Forms: "multi-step-form", Overlays: "command",
  Navigation: "stepper", Layout: "bento-grid", "Data Display": "kanban", Feedback: "checklist", Charts: "combo-chart",
  Media: "image-compare", Typography: "pull-quote", Motion: "number-ticker", AI: "approval-card", Collaboration: "comment-thread",
  Signature: "gradient-border-card", Mobile: "notification-banner",
}
const SECTIONS = COMPONENT_SECTIONS.filter((s) => FEATURED[s.name]).map((s) => ({ ...s, count: s.groups.reduce((n, g) => n + g.items.length, 0), slug: FEATURED[s.name]! }))

function Nav() {
  return (
    <nav aria-label="Main" className="rule mx-auto flex h-16 max-w-[1360px] items-center gap-10 border-b px-6 lg:px-10">
      <A href="/lab/d" className="flex items-center gap-2 text-[15px] font-medium tracking-tight"><Mark className="size-[22px]" />Senova<span className="text-[var(--ink-3)]">UI</span></A>
      <div className="hidden items-center gap-7 text-[13.5px] text-[var(--ink-2)] md:flex">
        {[["Components", "/components"], ["Blocks", "/blocks"], ["Templates", "/templates"], ["Themes", "/themes"], ["Docs", "/docs"]].map(([t, h]) => <A key={t} href={h} className="transition-colors hover:text-[var(--ink)]">{t}</A>)}
      </div>
      <div className="ml-auto flex items-center gap-5 text-[13.5px]">
        <span className="hidden items-center gap-2 text-[var(--ink-3)] sm:flex">Search <kbd className="rule rounded border px-1.5 font-sans text-[11px]">⌘K</kbd></span>
        <A href="/docs/installation" className="inline-flex h-9 items-center gap-1.5 rounded-full bg-[var(--ink)] px-4 font-medium text-[var(--paper)] transition hover:opacity-85">Get started <ArrowRight className="size-3.5" /></A>
      </div>
    </nav>
  )
}

function Index() {
  const [i, setI] = React.useState(7)
  const s = SECTIONS[i]!
  return (
    <section aria-labelledby="atl-index" className="mx-auto mt-40 max-w-[1360px] px-6 lg:px-10">
      <div className="grid gap-6 lg:grid-cols-12">
        <p className="label lg:col-span-3">§ 02 — The index</p>
        <div className="lg:col-span-9">
          <h2 id="atl-index" className="serif text-[clamp(2.6rem,5vw,4.6rem)] leading-[1]">Every part, in its place.</h2>
          <p className="mt-5 max-w-[520px] text-[16px] leading-relaxed text-[var(--ink-2)]">Seventeen sections, each a short shelf of related parts. Point at one to see a piece of it working.</p>
        </div>
      </div>
      <div className="mt-16 grid gap-10 lg:grid-cols-12">
        <ol className="rule border-t lg:col-span-6">
          {SECTIONS.map((x, k) => (
            <li key={x.name}>
              <A
                href="/components"
                onMouseEnter={() => setI(k)}
                onFocus={() => setI(k)}
                className={cn("rule group grid grid-cols-[3rem_1fr_auto] items-baseline gap-4 border-b py-4 outline-none transition-colors focus-visible:bg-[var(--paper-2)]", k === i ? "text-[var(--ink)]" : "text-[var(--ink-2)]")}
              >
                <span className="font-mono text-[11px] tabular-nums text-[var(--ink-3)]">{String(k + 1).padStart(2, "0")}</span>
                <span className="flex min-w-0 items-baseline gap-4">
                  <span className={cn("serif text-[26px] leading-none transition-transform duration-500", k === i && "translate-x-1.5")}>{x.name}</span>
                  <span className="hidden truncate text-[13px] text-[var(--ink-3)] xl:inline">{x.blurb}</span>
                </span>
                <span className={cn("text-[13px] tabular-nums", k === i ? "text-[var(--crimson)]" : "text-[var(--ink-3)]")}>{x.count}</span>
              </A>
            </li>
          ))}
        </ol>
        <figure className="lg:col-span-6">
          <div className="lg:sticky lg:top-10">
            <div className="relative aspect-[5/4] overflow-hidden rounded-[22px] bg-[var(--paper-2)] p-8 [box-shadow:inset_0_0_0_1px_var(--rule)]">
              <Live key={s.slug} slug={s.slug} className="rise size-full" minScale={0.55} />
            </div>
            <figcaption className="mt-4 flex items-baseline justify-between gap-4">
              <span className="text-[13px] text-[var(--ink-2)]"><span className="label mr-3">Fig. {String(i + 1).padStart(2, "0")}</span>{s.slug.replace(/-/g, " ")}, from {s.name}</span>
              <A href={`/components/${s.slug}`} className="inline-flex items-center gap-1 text-[13px] text-[var(--crimson)] hover:underline">Open <ArrowUpRight className="size-3.5" /></A>
            </figcaption>
          </div>
        </figure>
      </div>
    </section>
  )
}

export default function Atelier() {
  const cmd = "npx shadcn@latest add senova-ui/theme"
  return (
    <div className="atl min-h-screen">
      <style>{CSS}</style>
      <Nav />

      {/* I. Statement */}
      <header className="mx-auto max-w-[1360px] px-6 pt-[clamp(3rem,9vh,7rem)] lg:px-10">
        <p className="label rise">Senova UI — an open-source React interface kit</p>
        <h1 className="serif rise mt-8 text-[clamp(3.6rem,10.5vw,10rem)] leading-[0.88] [animation-delay:80ms]">
          Interfaces,<br /><em className="text-[var(--crimson)] md:ml-[24%]">considered.</em>
        </h1>
        <div className="rule rise mt-12 grid gap-8 border-t pt-8 [animation-delay:160ms] md:grid-cols-12">
          <p className="max-w-[460px] text-[17px] leading-[1.6] text-[var(--ink-2)] md:col-span-6">
            Components, screens and finished apps for real work. Accessible in every detail, the source is yours to keep, and your coding agent can find the right part without guessing.
          </p>
          <div className="flex flex-wrap items-start gap-x-8 gap-y-4 md:col-span-6 md:justify-end">
            <A href="/templates" className="group inline-flex items-center gap-2 text-[15px] font-medium">See the templates <ArrowRight className="size-4 text-[var(--crimson)] transition group-hover:translate-x-1" /></A>
            <A href="/components" className="group inline-flex items-center gap-2 text-[15px] text-[var(--ink-2)] hover:text-[var(--ink)]">Browse components <ArrowRight className="size-4 transition group-hover:translate-x-1" /></A>
          </div>
        </div>
      </header>

      {/* Plate I: the real product */}
      <section aria-label="A finished template" className="mx-auto mt-16 max-w-[1440px] px-3 sm:px-6">
        <div className="mb-4 flex items-baseline justify-between px-3 lg:px-4">
          <span className="label">Plate I</span>
          <span className="label hidden sm:block">Daylight CRM · running live · try it</span>
        </div>
        <Screen slug="template-daylight-crm" scale={0.66} interactive className="aspect-[16/9.4] rounded-[22px] bg-[var(--paper-2)] [box-shadow:var(--plate)] max-sm:aspect-[3/4]" />
        <dl className="rule mx-3 mt-14 grid grid-cols-2 border-t md:grid-cols-4 lg:mx-4">
          {[[COUNTS.components, "Components"], [COUNTS.blocks, "Blocks and screens"], [COUNTS.templates, "Finished apps"], [COUNTS.icons, "Animated icons"]].map(([n, t], k) => (
            <div key={t} className={cn("rule border-b py-7 md:border-b-0", k > 0 && "md:border-l md:pl-8", k % 2 === 1 && "max-md:border-l max-md:pl-6")}>
              <dt className="label">{t}</dt>
              <dd className="serif mt-3 text-[clamp(2.8rem,4.6vw,4.2rem)] leading-none tabular-nums">{n}</dd>
            </div>
          ))}
        </dl>
      </section>

      <Index />

      {/* A photograph, given room */}
      <section aria-label="Made for real places" className="mt-40">
        <figure className="relative isolate h-[min(86vh,820px)] min-h-[520px] overflow-hidden">
          <img src={daylightPhoto("hero")} alt="" loading="lazy" className="absolute inset-0 -z-10 size-full object-cover object-[50%_60%]" />
          <div className="absolute inset-0 -z-10 bg-[linear-gradient(180deg,transparent_35%,rgb(10_6_4/.7))]" />
          <div className="mx-auto flex h-full max-w-[1360px] flex-col justify-end px-6 pb-12 text-white lg:px-10">
            <p className="label !text-white/70">§ 03 — Field notes</p>
            <h2 className="serif mt-4 max-w-[820px] text-[clamp(2.4rem,5.4vw,5rem)] leading-[1]">Made for work that happens somewhere.</h2>
            <p className="mt-5 max-w-[480px] text-[15px] leading-relaxed text-white/80">Crews on the road, clinics, buildings, studios. Every block ships its real states: empty, loading, offline, done.</p>
          </div>
          <figcaption className="absolute bottom-3 right-4 text-[10.5px] text-white/55">Photo: Dietmar Rabich, CC BY-SA 4.0, Wikimedia Commons</figcaption>
        </figure>
      </section>

      {/* Principles */}
      <section aria-labelledby="atl-principles" className="mx-auto mt-40 max-w-[1360px] px-6 lg:px-10">
        <div className="grid gap-6 lg:grid-cols-12">
          <p className="label lg:col-span-3">§ 04 — Principles</p>
          <h2 id="atl-principles" className="serif text-[clamp(2.6rem,5vw,4.6rem)] leading-[1] lg:col-span-9">Quiet where it should be.<br /><span className="text-[var(--ink-3)]">Careful everywhere.</span></h2>
        </div>
        <div className="rule mt-16 grid border-t sm:grid-cols-2 lg:grid-cols-4">
          {[["I", "Accessible", "Keyboard, screen readers, touch and right-to-left, built on React Aria."], ["II", "Yours to keep", "The source lands in your repo. No runtime package to fight or wait on."], ["III", "Agent ready", "An MCP server, llms.txt and a 'when to use' note on every part."], ["IV", "Themable", "OKLCH tokens, light and dark, one file to make it your brand."]].map(([n, t, d], k) => (
            <div key={t} className={cn("rule border-b py-9 pr-8 lg:border-b-0", k > 0 && "lg:border-l lg:pl-8")}>
              <span className="serif text-[22px] italic text-[var(--crimson)]">{n}</span>
              <h3 className="mt-6 text-[17px] font-medium">{t}</h3>
              <p className="mt-2 text-[14.5px] leading-relaxed text-[var(--ink-2)]">{d}</p>
            </div>
          ))}
        </div>
      </section>

      {/* Plate II: the parts, closer */}
      <section aria-label="Screens" className="mx-auto mt-40 max-w-[1360px] px-6 lg:px-10">
        <div className="grid gap-6 lg:grid-cols-12">
          <p className="label lg:col-span-3">§ 05 — Screens</p>
          <h2 className="serif text-[clamp(2.6rem,5vw,4.6rem)] leading-[1] lg:col-span-9">Start small, or start finished.</h2>
        </div>
        <div className="mt-16 grid gap-6 md:grid-cols-12">
          {[["app-home-services", "Home services", "md:col-span-7", "aspect-[4/3]", 0.42], ["app-crew-drive", "Crew, drive mode", "md:col-span-5", "aspect-[4/3] md:aspect-[5/5.71]", 0.44]].map(([slug, t, col, asp, sc]) => (
            <figure key={slug as string} className={col as string}>
              <Screen slug={slug as string} scale={sc as number} className={cn("rounded-[18px] bg-[var(--paper-2)] [box-shadow:var(--plate)]", asp as string)} />
              <figcaption className="mt-4 text-[13px] text-[var(--ink-2)]"><span className="label mr-3">Plate {slug === "app-home-services" ? "II" : "III"}</span>{t}</figcaption>
            </figure>
          ))}
        </div>
      </section>

      {/* Agents */}
      <section aria-labelledby="atl-agents" className="mx-auto mt-40 grid max-w-[1360px] gap-12 px-6 lg:grid-cols-12 lg:px-10">
        <div className="lg:col-span-5">
          <p className="label">§ 06 — For agents</p>
          <h2 id="atl-agents" className="serif mt-6 text-[clamp(2.4rem,4.4vw,4rem)] leading-[1]">Your agent reads the index too.</h2>
          <p className="mt-5 max-w-[420px] text-[15.5px] leading-relaxed text-[var(--ink-2)]">Every part carries a plain note on when to use it. The MCP server and llms.txt let a coding agent pick the right piece the first time.</p>
          <A href="/agents" className="group mt-8 inline-flex items-center gap-2 text-[15px] font-medium">How agents use it <ArrowRight className="size-4 text-[var(--crimson)] transition group-hover:translate-x-1" /></A>
        </div>
        <div className="rounded-[22px] bg-[oklch(0.17_0.008_40)] p-7 font-mono text-[13px] leading-[1.9] text-[oklch(0.86_0.01_70)] [box-shadow:var(--plate)] lg:col-span-7" data-no-trail>
          <div className="text-[oklch(0.6_0.01_60)]">// any MCP client</div>
          <div>{"{"} <span className="text-[oklch(0.8_0.08_60)]">"senova-ui"</span>: {"{"} <span className="text-[oklch(0.8_0.08_60)]">"command"</span>: "node",</div>
          <div className="pl-6"><span className="text-[oklch(0.8_0.08_60)]">"args"</span>: ["./node_modules/@senova/ui/mcp/server.ts"] {"} }"}</div>
          <div className="mt-5 text-[oklch(0.6_0.01_60)]">// then the agent asks, for example</div>
          <div><span className="text-[oklch(0.72_0.15_18)]">search_components</span>("booking page for a dental clinic")</div>
          <div className="mt-2 pl-4 text-[oklch(0.7_0.01_60)]">→ slot-picker · stepper · calendar · form · result</div>
        </div>
      </section>

      {/* Close */}
      <section className="mx-auto mt-48 max-w-[1360px] px-6 text-center lg:px-10">
        <h2 className="serif mx-auto max-w-[900px] text-[clamp(3rem,7vw,6.6rem)] leading-[0.95]">Begin with something <em className="text-[var(--crimson)]">finished.</em></h2>
        <div className="rule mx-auto mt-12 flex max-w-[460px] items-center gap-3 rounded-full border py-1.5 pl-5 pr-1.5 font-mono text-[13px]">
          <span className="text-[var(--crimson)]">$</span><span className="flex-1 truncate text-left">{cmd}</span><CopyButton text={cmd} />
        </div>
      </section>

      <footer className="rule mx-auto mt-40 grid max-w-[1360px] gap-10 border-t px-6 py-14 text-[13px] text-[var(--ink-2)] sm:grid-cols-2 lg:grid-cols-12 lg:px-10">
        <div className="lg:col-span-4">
          <A href="/lab/d" className="flex items-center gap-2 text-[15px] font-medium text-[var(--ink)]"><Mark className="size-[22px]" />Senova UI</A>
          <p className="mt-4 max-w-[280px] leading-relaxed">MIT licensed. © 2026 Senova Systems LLC.</p>
        </div>
        {[["Library", [["Components", "/components"], ["Blocks", "/blocks"], ["Templates", "/templates"], ["Icons", "/icons"]]], ["Guides", [["Installation", "/docs/installation"], ["Themes", "/themes"], ["For agents", "/agents"]]], ["Credits", [["Photo credits", "/docs"], ["Licence", "/docs"]]]].map(([h, ls]) => (
          <div key={h as string} className="lg:col-span-2">
            <p className="label">{h as string}</p>
            <ul className="mt-4 space-y-2.5">{(ls as string[][]).map(([t, href]) => <li key={t}><A href={href!} className="hover:text-[var(--ink)]">{t}</A></li>)}</ul>
          </div>
        ))}
      </footer>
    </div>
  )
}
