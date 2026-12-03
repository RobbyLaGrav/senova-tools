var e=`// SPDX-License-Identifier: MIT
// Copyright (c) 2026 Senova Systems LLC and contributors
"use client"
import * as React from "react"
import { ArrowRight, Clock, Gift, Leaf, Sparkles, Truck } from "@/components/ui/icons"
import { Link } from "react-aria-components"
import { Button, LinkButton } from "@/components/ui/button"
import { Toaster, toast } from "@/components/ui/toast"
import type { Meta } from "@/lib/meta"

export const meta = {
  title: "Promo grid: merchandising banners",
  description: "A merchandising section: a large seasonal hero banner with live countdown, two stacked promo tiles, a scrolling perks strip and three editorial collection cards.",
  category: "E-commerce",
  tags: ["ecommerce", "promo", "banners", "merchandising", "sale", "countdown", "collections"],
  agent: "Use on a storefront home or campaign landing. Replace PROMOS and EDITS copy, and SALE_ENDS. Banners are links; art is CSS so it themes in light and dark.",
  height: 980,
} satisfies Meta

const SALE_ENDS_HOURS = 53.5

const EDITS = [
  { kicker: "The edit", title: "Morning rituals", copy: "Pour-over kits, stoneware and beans for slow starts.", hue: 50 },
  { kicker: "New in", title: "Night kitchen", copy: "Low lamps, linen and candles for long dinners.", hue: 290 },
  { kicker: "Studio visit", title: "Made in Oaxaca", copy: "Black clay from the workshop of Doña Rosa.", hue: 25 },
]

function useCountdown(hours: number) {
  const [left, setLeft] = React.useState<number | null>(null)
  React.useEffect(() => {
    const end = Date.now() + hours * 3600000
    const tick = () => setLeft(Math.max(0, end - Date.now()))
    tick()
    const id = window.setInterval(tick, 1000)
    return () => window.clearInterval(id)
  }, [hours])
  const s = Math.floor((left ?? hours * 3600000) / 1000)
  return [Math.floor(s / 86400), Math.floor((s % 86400) / 3600), Math.floor((s % 3600) / 60), s % 60]
}

export default function CommercePromoBannerGrid() {
  const [d, h, m, s] = useCountdown(SALE_ENDS_HOURS)

  return (
    <section className="min-h-[980px] bg-background px-4 py-12 text-foreground sm:px-6 lg:px-8">
      <div className="mx-auto flex max-w-7xl flex-col gap-5">
        <div className="grid gap-5 lg:grid-cols-[minmax(0,1.6fr)_minmax(0,1fr)]">
          {/* Hero */}
          <div className="relative flex min-h-[440px] flex-col justify-end overflow-hidden rounded-3xl bg-[oklch(0.28_0.05_40)] p-6 text-white sm:p-10">
            <div aria-hidden className="absolute -right-24 -top-24 size-[420px] rounded-full bg-[oklch(0.62_0.17_40)] opacity-80 blur-2xl" />
            <div aria-hidden className="absolute right-8 top-8 hidden size-40 rounded-full border-[14px] border-[oklch(0.8_0.12_70)]/60 sm:block" />
            <div aria-hidden className="absolute right-16 top-20 hidden size-24 rounded-[42%] bg-[oklch(0.86_0.08_80)] shadow-2xl sm:block" />
            <div className="relative">
              <span className="inline-flex items-center gap-1.5 rounded-full bg-white/15 px-3 py-1 text-xs font-medium backdrop-blur"><Sparkles className="size-3.5" /> Winter Warehouse Sale</span>
              <h2 className="mt-4 max-w-md font-display text-5xl leading-[1.05] tracking-tight sm:text-6xl">Up to 40% off ceramics</h2>
              <p className="mt-3 max-w-sm text-white/75">Seconds, samples and last-of-the-kiln pieces. When they’re gone, they’re gone.</p>
              <div className="mt-6 flex flex-wrap items-center gap-4">
                <LinkButton href="#" onPress={() => toast("Winter Warehouse Sale", { description: "Opens 212 ceramics at up to 40% off." })} size="lg" className="bg-white text-neutral-900 data-[hovered]:bg-white/90">Shop the sale <ArrowRight /></LinkButton>
                <div className="flex items-center gap-2" aria-label="Sale ends in">
                  <Clock className="size-4 text-white/70" />
                  {[{ v: d, l: "d" }, { v: h, l: "h" }, { v: m, l: "m" }, { v: s, l: "s" }].map((t) => (
                    <span key={t.l} className="min-w-11 rounded-lg bg-white/10 px-2 py-1 text-center font-mono text-sm tabular-nums backdrop-blur">{String(t.v).padStart(2, "0")}<span className="text-white/60">{t.l}</span></span>
                  ))}
                </div>
              </div>
            </div>
          </div>

          <div className="grid gap-5 sm:grid-cols-2 lg:grid-cols-1">
            <Link href="#" onPress={() => toast("The Greenhouse", { description: "Opens the new celadon planters & vessels collection." })} className="group relative flex min-h-[210px] flex-col justify-between overflow-hidden rounded-3xl bg-[oklch(0.92_0.05_150)] p-6 text-neutral-900 outline-none data-[focus-visible]:ring-[3px] data-[focus-visible]:ring-ring">
              <div aria-hidden className="absolute -bottom-10 -right-6 flex items-end gap-2 transition-transform duration-500 ease-out-expo group-data-[hovered]:-translate-y-2">
                <span className="h-32 w-16 rounded-t-full bg-[oklch(0.55_0.09_150)]" /><span className="h-24 w-14 rounded-t-full bg-[oklch(0.7_0.08_150)]" /><span className="h-40 w-12 rounded-t-full bg-[oklch(0.45_0.08_150)]" />
              </div>
              <span className="flex items-center gap-1.5 text-xs font-semibold uppercase tracking-wider text-[oklch(0.4_0.08_150)]"><Leaf className="size-3.5" /> New collection</span>
              <div className="relative max-w-[60%]">
                <h3 className="text-2xl font-semibold tracking-tight">The Greenhouse</h3>
                <p className="mt-1 text-sm text-neutral-700">Planters & vessels in glazed celadon.</p>
                <span className="mt-3 inline-flex items-center gap-1 text-sm font-medium group-data-[hovered]:underline">Explore <ArrowRight className="size-4" /></span>
              </div>
            </Link>
            <Link href="#" onPress={() => toast("Gift cards", { description: "Pick an amount from $25 and we email it in seconds." })} className="group relative flex min-h-[210px] flex-col justify-between overflow-hidden rounded-3xl bg-gradient-to-br from-brand-from to-brand-to p-6 text-white outline-none data-[focus-visible]:ring-[3px] data-[focus-visible]:ring-ring">
              <Gift aria-hidden className="absolute -bottom-6 -right-6 size-44 rotate-12 text-white/15 transition-transform duration-500 group-data-[hovered]:rotate-0" />
              <span className="text-xs font-semibold uppercase tracking-wider text-white/80">Gift cards</span>
              <div className="relative">
                <h3 className="text-2xl font-semibold tracking-tight">Give them the shop</h3>
                <p className="mt-1 text-sm text-white/80">Delivered by email in seconds. Never expire.</p>
                <span className="mt-3 inline-flex items-center gap-1 text-sm font-medium group-data-[hovered]:underline">From $25 <ArrowRight className="size-4" /></span>
              </div>
            </Link>
          </div>
        </div>

        <div className="overflow-hidden rounded-2xl border bg-muted/40 py-3">
          <div className="flex w-max animate-marquee gap-10 whitespace-nowrap text-sm text-muted-foreground [animation-duration:30s]">
            {[0, 1].map((k) => (
              <div key={k} aria-hidden={k === 1} className="flex gap-10">
                <span className="flex items-center gap-2"><Truck className="size-4" /> Free shipping over $75</span>
                <span className="flex items-center gap-2"><Gift className="size-4" /> Free gift wrap through Dec 20</span>
                <span className="flex items-center gap-2"><Leaf className="size-4" /> Plastic-free packaging</span>
                <span className="flex items-center gap-2"><Sparkles className="size-4" /> 30-day happiness guarantee</span>
                <span className="flex items-center gap-2"><Clock className="size-4" /> Order by Dec 18 for holiday delivery</span>
              </div>
            ))}
          </div>
        </div>

        <div className="grid gap-5 md:grid-cols-3">
          {EDITS.map((e) => (
            <Link key={e.title} href="#" onPress={() => toast(\`\${e.kicker}: \${e.title}\`, { description: e.copy })} className="group flex flex-col overflow-hidden rounded-3xl border bg-card outline-none data-[focus-visible]:ring-[3px] data-[focus-visible]:ring-ring">
              <div className="relative aspect-[16/10] overflow-hidden" style={{ background: \`linear-gradient(160deg, oklch(0.93 0.04 \${e.hue}), oklch(0.75 0.09 \${e.hue}))\` }}>
                <span aria-hidden className="absolute bottom-6 left-1/2 h-28 w-20 -translate-x-[90%] rounded-t-[40px] rounded-b-xl transition-transform duration-500 group-data-[hovered]:-translate-y-2" style={{ background: \`oklch(0.5 0.1 \${e.hue})\` }} />
                <span aria-hidden className="absolute bottom-6 left-1/2 size-20 translate-x-[10%] rounded-full transition-transform delay-75 duration-500 group-data-[hovered]:-translate-y-3" style={{ background: \`oklch(0.65 0.09 \${e.hue})\` }} />
              </div>
              <div className="flex flex-1 flex-col p-5">
                <span className="text-xs font-medium uppercase tracking-wider text-muted-foreground">{e.kicker}</span>
                <h3 className="mt-1 font-display text-2xl tracking-tight">{e.title}</h3>
                <p className="mt-1 text-sm text-muted-foreground">{e.copy}</p>
                <span className="mt-4 inline-flex items-center gap-1 text-sm font-medium text-primary">Shop the edit <ArrowRight className="size-4 transition-transform group-data-[hovered]:translate-x-1" /></span>
              </div>
            </Link>
          ))}
        </div>
        <div className="flex justify-center"><Button variant="outline" onPress={() => toast("All collections", { description: "Opens the full collections index." })}>Browse all collections</Button></div>
      </div>
      <Toaster />
    </section>
  )
}
`;export{e as default};