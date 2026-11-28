// SPDX-License-Identifier: AGPL-3.0-or-later
// Copyright (c) 2026 Senova Systems LLC and contributors
"use client"
import { ArrowUpRight, ChevronRight } from "lucide-react"
import { LinkButton } from "@/components/ui/button"
import type { Meta } from "@/lib/meta"

export const meta = {
  title: "Hero: dark with glowing beam",
  description: "Always-dark hero with a perspective grid floor, a vertical light beam, a horizon glow and a region status strip.",
  category: "Marketing",
  tags: ["hero", "dark", "glow", "beam", "grid", "infrastructure", "developer"],
  agent: "Hero for infra or developer products. The section forces dark tokens with the `dark` class, so it stays dark in light mode. Replace copy and REGIONS.",
  height: 760,
} satisfies Meta

const REGIONS = [
  { code: "iad1", city: "Washington", ms: 12 },
  { code: "fra1", city: "Frankfurt", ms: 9 },
  { code: "sin1", city: "Singapore", ms: 14 },
  { code: "gru1", city: "São Paulo", ms: 18 },
  { code: "syd1", city: "Sydney", ms: 16 },
]

export default function HeroDarkGlow() {
  return (
    <section className="dark relative isolate overflow-hidden bg-background px-4 pb-20 pt-24 text-foreground sm:px-6 sm:pt-32">
      {/* perspective grid floor */}
      <div aria-hidden className="absolute inset-x-0 bottom-0 -z-10 h-[60%] [perspective:600px]">
        <div className="absolute inset-0 origin-bottom [transform:rotateX(62deg)] [background-image:linear-gradient(to_right,oklch(1_0_0/0.09)_1px,transparent_1px),linear-gradient(to_bottom,oklch(1_0_0/0.09)_1px,transparent_1px)] [background-size:64px_64px] [mask-image:linear-gradient(to_top,black_10%,transparent_85%)]" />
      </div>
      {/* horizon glow */}
      <div aria-hidden className="absolute left-1/2 top-[60%] -z-10 h-40 w-[70rem] max-w-[200vw] -translate-x-1/2 rounded-[100%] bg-brand-from/40 blur-[90px]" />
      <div aria-hidden className="absolute left-1/2 top-[64%] -z-10 h-px w-[46rem] max-w-full -translate-x-1/2 bg-gradient-to-r from-transparent via-brand-from to-transparent" />
      {/* vertical beam */}
      <div aria-hidden className="absolute left-1/2 top-0 -z-10 h-[64%] w-px -translate-x-1/2 bg-gradient-to-b from-transparent via-brand-from/70 to-brand-from" />
      <div aria-hidden className="absolute left-1/2 top-0 -z-10 h-[64%] w-24 -translate-x-1/2 bg-gradient-to-b from-transparent to-brand-from/25 blur-2xl" />
      {/* stars */}
      <div aria-hidden className="absolute inset-0 -z-10 opacity-40 [background-image:radial-gradient(oklch(1_0_0/0.5)_1px,transparent_1px)] [background-size:44px_44px] [mask-image:radial-gradient(ellipse_at_top,black,transparent_60%)]" />

      <div className="mx-auto flex max-w-4xl flex-col items-center text-center">
        <a href="#" className="inline-flex items-center gap-1.5 rounded-full border border-white/10 bg-white/5 px-3 py-1 text-xs text-muted-foreground backdrop-blur transition-colors hover:text-foreground">
          <span className="size-1.5 rounded-full bg-success shadow-[0_0_8px] shadow-success" />All 34 regions operational<ChevronRight className="size-3" />
        </a>
        <h1 className="mt-8 text-balance bg-gradient-to-b from-white to-white/55 bg-clip-text text-5xl font-semibold tracking-tighter text-transparent sm:text-7xl">Your backend, at the speed of light</h1>
        <p className="mt-6 max-w-xl text-pretty text-base text-muted-foreground sm:text-lg">Vector runs your functions, queues and Postgres in 34 regions with one deploy. Cold starts measured in microseconds, bills measured in cents.</p>
        <div className="mt-10 flex w-full flex-col gap-3 sm:w-auto sm:flex-row">
          <LinkButton href="#" size="xl" className="bg-white text-black shadow-[0_0_40px_-8px] shadow-brand-from data-[hovered]:bg-white/90">Deploy in 30 seconds</LinkButton>
          <LinkButton href="#" size="xl" variant="glass" className="text-white">Read the docs<ArrowUpRight /></LinkButton>
        </div>
      </div>

      <div className="mx-auto mt-24 grid max-w-4xl grid-cols-2 gap-px overflow-hidden rounded-2xl border border-white/10 bg-white/10 backdrop-blur-md sm:mt-32 sm:grid-cols-5">
        {REGIONS.map((r, i) => (
          <div key={r.code} className={"bg-background/70 px-4 py-4 text-left" + (i === 4 ? " col-span-2 sm:col-span-1" : "")}>
            <div className="flex items-center justify-between font-mono text-[11px] text-muted-foreground"><span>{r.code}</span><span className="size-1.5 rounded-full bg-success" /></div>
            <p className="mt-2 text-sm font-medium">{r.city}</p>
            <p className="font-mono text-xs text-brand-from">{r.ms}ms p50</p>
          </div>
        ))}
      </div>
    </section>
  )
}
