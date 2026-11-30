// SPDX-License-Identifier: MIT
// Copyright (c) 2026 Senova Systems LLC and contributors
// Direction B, "Editorial": the approved Daylight language applied to the library's own site. Warm paper, a serif
// display face, real licensed photographs and the real product as the hero object, with Senova crimson as the accent.
import * as React from "react"
import { ArrowRight, Check } from "@/components/ui/icons"
import { A } from "@site/router"
import { CopyButton } from "@site/parts/preview"
import { daylightPhoto } from "@/components/blocks/template-daylight-crm"
import { COUNTS, Live, Mark, Screen } from "./shared"

const serif = "font-['Fraunces',serif] [font-variation-settings:'SOFT'_50,'opsz'_120]"

function Photo({ name, className, alt = "" }: { name: string; className?: string; alt?: string }) {
  return <img src={daylightPhoto(name)} alt={alt} loading="lazy" className={`object-cover ${className ?? ""}`} />
}

const WAYS = [
  { n: "01", t: "Components", d: "Buttons to data grids: the parts, accessible on every device.", href: "/components", slug: "date-range-picker", count: COUNTS.components },
  { n: "02", t: "Blocks", d: "Whole sections and screens: dashboards, CRM, settings, sign-in.", href: "/blocks", slug: "kpi-card", count: COUNTS.blocks },
  { n: "03", t: "Templates", d: "Finished apps to start from. Change the data and the copy.", href: "/templates", slug: "suggestion-card", count: COUNTS.templates },
]

export default function Editorial() {
  const cmd = "npx shadcn@latest add senova-ui/theme"
  return (
    <div className="min-h-screen bg-[oklch(0.975_0.008_80)] text-[oklch(0.2_0.015_60)]">
      {/* Hero: photograph, serif headline, the product overlapping it */}
      <header className="relative isolate h-[min(820px,100svh)] min-h-[620px] overflow-hidden bg-[oklch(0.25_0.02_60)] text-white">
        <Photo name="hero" className="absolute inset-0 -z-10 size-full object-[50%_65%]" />
        <div className="absolute inset-0 -z-10 bg-[linear-gradient(95deg,rgb(18_12_10/.88)_0%,rgb(18_12_10/.6)_42%,rgb(18_12_10/.12)_80%)]" />
        <nav aria-label="Main" className="mx-auto flex max-w-[1280px] items-center gap-8 px-6 py-6">
          <A href="/lab/b" className="flex items-center gap-2.5 text-[17px] font-semibold"><Mark className="size-7" />Senova UI</A>
          <div className="hidden items-center gap-7 text-sm text-white/75 md:flex">{[["Components", "/components"], ["Blocks", "/blocks"], ["Templates", "/templates"], ["Docs", "/docs"]].map(([t, h]) => <A key={t} href={h} className="hover:text-white">{t}</A>)}</div>
          <A href="/docs/installation" className="ml-auto rounded-full bg-white px-4 py-2 text-sm font-medium text-black hover:bg-white/90">Get started</A>
        </nav>
        <div className="mx-auto max-w-[1280px] px-6 pt-[8svh]">
          <p className="text-[13px] font-medium uppercase tracking-[0.18em] text-white/70">Open-source React interface kit</p>
          <h1 className={`${serif} mt-5 max-w-[880px] text-[clamp(2.8rem,6.6vw,6rem)] font-light leading-[0.98]`}>Interfaces for the work people <em className="text-[oklch(0.78_0.13_20)]">actually</em> do.</h1>
          <p className="mt-7 max-w-[500px] text-[17px] leading-relaxed text-white/85">{COUNTS.components} components, {COUNTS.blocks} blocks and {COUNTS.templates} finished apps for the businesses that happen in real places. Accessible, yours to keep, and easy for your coding agent to find.</p>
          <div className="mt-8 flex flex-wrap items-center gap-3">
            <A href="/templates" className="inline-flex h-12 items-center gap-2 rounded-full bg-[oklch(0.55_0.2_18)] px-6 text-[15px] font-medium text-white shadow-lg hover:bg-[oklch(0.5_0.2_18)]">See the templates <ArrowRight className="size-4" /></A>
            <A href="/components" className="inline-flex h-12 items-center rounded-full px-6 text-[15px] text-white ring-1 ring-white/40 hover:bg-white/10">Browse components</A>
          </div>
        </div>
      </header>

      <section aria-label="The product" className="relative z-10 mx-auto -mt-[180px] max-w-[1320px] px-4 sm:px-6">
        <Screen slug="template-daylight-crm" scale={0.62} interactive className="aspect-[16/9.4] rounded-[18px] bg-white shadow-[0_2px_4px_rgb(0_0_0/.06),0_40px_90px_-24px_rgb(0_0_0/.45),0_0_0_1px_rgb(0_0_0/.08)]" />
        <p className="mt-4 text-center text-[13px] text-[oklch(0.45_0.02_60)]">A Senova UI template, running. Click around: it's the real thing.</p>
      </section>

      {/* Three ways in */}
      <section className="mx-auto mt-32 max-w-[1280px] px-6">
        <h2 className={`${serif} max-w-[720px] text-[clamp(2.2rem,4vw,3.6rem)] font-light leading-[1.04]`}>Start small, or start finished.</h2>
        <div className="mt-14 grid gap-12 md:grid-cols-3 md:gap-8">
          {WAYS.map((w) => (
            <A key={w.t} href={w.href} className="group block border-t border-[oklch(0.2_0.015_60/.18)] pt-6">
              <div className="flex items-baseline justify-between"><span className="font-mono text-xs text-[oklch(0.55_0.2_18)]">{w.n}</span><span className="text-sm tabular-nums text-[oklch(0.45_0.02_60)]">{w.count}</span></div>
              <h3 className={`${serif} mt-3 text-3xl`}>{w.t}</h3>
              <p className="mt-2 text-[15px] leading-relaxed text-[oklch(0.4_0.02_60)]">{w.d}</p>
              <div className="mt-6 h-56 overflow-hidden rounded-2xl bg-white p-4 ring-1 ring-black/5 transition group-hover:shadow-xl"><Live slug={w.slug} className="pointer-events-none size-full" inert /></div>
              <span className="mt-4 inline-flex items-center gap-1.5 text-sm font-medium text-[oklch(0.5_0.2_18)]">Open {w.t.toLowerCase()} <ArrowRight className="size-3.5 transition group-hover:translate-x-0.5" /></span>
            </A>
          ))}
        </div>
      </section>

      {/* Made for places: photo + screen pairs */}
      <section className="mx-auto mt-36 max-w-[1280px] px-6">
        <div className="flex flex-wrap items-end justify-between gap-6">
          <h2 className={`${serif} max-w-[640px] text-[clamp(2rem,3.6vw,3.2rem)] font-light leading-[1.06]`}>Made for work that happens somewhere.</h2>
          <p className="max-w-[380px] text-[15px] leading-relaxed text-[oklch(0.4_0.02_60)]">Crews, clinics, buildings and studios. The blocks come with real states: empty, loading, offline and done.</p>
        </div>
        <div className="mt-12 grid gap-5 lg:grid-cols-12">
          <figure className="lg:col-span-7">
            <div className="relative overflow-hidden rounded-[20px]">
              <Photo name="fieldwork" className="aspect-[4/3] w-full" />
              <Screen slug="app-crew-drive" scale={0.36} className="absolute bottom-5 right-5 aspect-[16/10] w-[58%] rounded-xl shadow-2xl ring-1 ring-black/10" />
            </div>
            <figcaption className="mt-3 text-sm text-[oklch(0.4_0.02_60)]"><b className="font-semibold text-[oklch(0.2_0.015_60)]">Crews on the road.</b> Drive mode, offline banners, swipe rows.</figcaption>
          </figure>
          <div className="grid gap-5 lg:col-span-5">
            {[["lumen", "app-home-services", "Clinics and home services.", "Booking flows, steppers and live status."], ["brightline", "crm-daylight-schedule", "Property and portfolios.", "Schedules, accounts and invoices."]].map(([p, s, t, d]) => (
              <figure key={p}>
                <div className="relative overflow-hidden rounded-[20px]">
                  <Photo name={p!} className="aspect-[16/9] w-full" />
                  <Screen slug={s!} scale={0.3} className="absolute bottom-4 right-4 aspect-[16/10] w-[52%] rounded-lg shadow-2xl ring-1 ring-black/10" />
                </div>
                <figcaption className="mt-3 text-sm text-[oklch(0.4_0.02_60)]"><b className="font-semibold text-[oklch(0.2_0.015_60)]">{t}</b> {d}</figcaption>
              </figure>
            ))}
          </div>
        </div>
      </section>

      {/* Promises */}
      <section className="mx-auto mt-36 grid max-w-[1280px] gap-14 px-6 lg:grid-cols-[1fr_1.2fr]">
        <h2 className={`${serif} text-[clamp(2rem,3.6vw,3.2rem)] font-light leading-[1.06]`}>Quiet where it should be. Careful everywhere.</h2>
        <ul className="grid gap-x-10 gap-y-8 sm:grid-cols-2">
          {[["Accessible by construction", "Keyboard, screen readers, touch and right-to-left, from React Aria."], ["Yours to keep", "The source lands in your repo. No runtime package to fight."], ["Agent ready", "An MCP server, llms.txt and a 'when to use' note on every part."], ["Themable", "OKLCH tokens, light and dark, one file to make it your brand."]].map(([t, d]) => (
            <li key={t} className="border-t border-[oklch(0.2_0.015_60/.18)] pt-5"><Check className="size-4 text-[oklch(0.55_0.2_18)]" /><div className="mt-3 font-semibold">{t}</div><p className="mt-1.5 text-[14.5px] leading-relaxed text-[oklch(0.4_0.02_60)]">{d}</p></li>
          ))}
        </ul>
      </section>

      {/* Close */}
      <section className="mx-auto mt-36 max-w-[1280px] px-6">
        <div className="relative isolate overflow-hidden rounded-[24px] bg-[oklch(0.25_0.02_60)] px-8 py-20 text-white sm:px-14">
          <Photo name="halcyon" className="absolute inset-0 -z-10 size-full opacity-50" />
          <div className="absolute inset-0 -z-10 bg-gradient-to-r from-black/85 via-black/55 to-transparent" />
          <h2 className={`${serif} max-w-[620px] text-[clamp(2.2rem,4.4vw,3.8rem)] font-light leading-[1.02]`}>Start with something finished.</h2>
          <div className="mt-8 flex max-w-md items-center gap-3 rounded-full bg-white/10 py-1.5 pl-5 pr-1.5 font-mono text-[13px] ring-1 ring-white/20 backdrop-blur"><span className="flex-1 truncate">{cmd}</span><CopyButton text={cmd} /></div>
        </div>
      </section>

      <footer className="mx-auto mt-20 flex max-w-[1280px] flex-wrap items-center gap-4 border-t border-[oklch(0.2_0.015_60/.14)] px-6 py-8 text-[13px] text-[oklch(0.45_0.02_60)]">
        <span className="font-semibold text-[oklch(0.2_0.015_60)]">Senova UI</span><span>MIT · © 2026 Senova Systems LLC</span>
        <span className="ml-auto">Photos: Wikimedia Commons contributors, CC BY / CC BY-SA</span>
      </footer>
    </div>
  )
}
