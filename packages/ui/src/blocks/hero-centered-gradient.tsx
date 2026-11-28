// SPDX-License-Identifier: AGPL-3.0-or-later
// Copyright (c) 2026 Senova Systems LLC and contributors
"use client"
import { ArrowRight, Sparkles } from "lucide-react"
import { LinkButton } from "@/components/ui/button"
import { AvatarGroup } from "@/components/ui/avatar"
import type { Meta } from "@/lib/meta"

export const meta = {
  title: "Hero: centered with gradient glow",
  description: "Centered hero with a soft brand-gradient aura, gradient-ink headline, dual CTAs and social proof under a fading grid.",
  category: "Marketing",
  tags: ["hero", "landing", "gradient", "centered", "headline", "cta"],
  agent: "Top of a landing page. Replace HERO copy, CTA hrefs and CUSTOMERS. The glow uses brand-from/brand-to so it follows the theme.",
  height: 680,
} satisfies Meta

const HERO = {
  eyebrow: "Lumen 3.0 is here",
  title: ["Analytics that answer", "before you ask"],
  body: "Lumen watches every metric in your warehouse and tells you what changed, why it changed, and who should care. No dashboards to babysit.",
  primary: { label: "Start free trial", href: "#" },
  secondary: { label: "Book a demo", href: "#" },
}

const CUSTOMERS = [
  { name: "Priya Raman" }, { name: "Diego Alvarez" }, { name: "Hana Sato" }, { name: "Tom Becker" }, { name: "Ola Nwosu" },
]

export default function HeroCenteredGradient() {
  return (
    <section className="relative isolate overflow-hidden bg-background px-4 py-24 sm:px-6 sm:py-32">
      <div aria-hidden className="absolute inset-0 -z-10 [background-image:linear-gradient(to_right,var(--color-border)_1px,transparent_1px),linear-gradient(to_bottom,var(--color-border)_1px,transparent_1px)] [background-size:56px_56px] [mask-image:radial-gradient(ellipse_60%_55%_at_50%_0%,black,transparent)] opacity-70" />
      <div aria-hidden className="absolute left-1/2 top-[-12rem] -z-10 h-[34rem] w-[60rem] max-w-[160vw] -translate-x-1/2 rounded-full bg-gradient-to-r from-brand-from/40 via-brand-to/30 to-chart-2/30 blur-3xl animate-pulse-soft" />
      <div aria-hidden className="absolute left-1/2 top-24 -z-10 h-64 w-64 -translate-x-[140%] rounded-full bg-brand-to/20 blur-3xl" />

      <div className="mx-auto flex max-w-3xl flex-col items-center text-center">
        <a href="#" className="group inline-flex items-center gap-2 rounded-full border bg-background/70 py-1 pl-1 pr-3 text-xs font-medium shadow-xs backdrop-blur animate-rise">
          <span className="inline-flex items-center gap-1 rounded-full bg-gradient-to-r from-brand-from to-brand-to px-2 py-0.5 text-white"><Sparkles className="size-3" />New</span>
          {HERO.eyebrow}
          <ArrowRight className="size-3 text-muted-foreground transition-transform group-hover:translate-x-0.5" />
        </a>
        <h1 className="mt-8 text-balance text-4xl font-semibold tracking-tighter sm:text-6xl lg:text-7xl animate-rise [animation-delay:40ms]">
          {HERO.title[0]}{" "}
          <span className="bg-gradient-to-r from-brand-from via-brand-to to-chart-5 bg-clip-text text-transparent">{HERO.title[1]}</span>
        </h1>
        <p className="mt-6 max-w-xl text-pretty text-base text-muted-foreground sm:text-lg animate-rise [animation-delay:80ms]">{HERO.body}</p>
        <div className="mt-10 flex w-full flex-col items-stretch gap-3 sm:w-auto sm:flex-row sm:items-center">
          <LinkButton href={HERO.primary.href} variant="gradient" size="xl">{HERO.primary.label}<ArrowRight /></LinkButton>
          <LinkButton href={HERO.secondary.href} variant="outline" size="xl">{HERO.secondary.label}</LinkButton>
        </div>
        <div className="mt-12 flex flex-col items-center gap-3 sm:flex-row">
          <AvatarGroup people={CUSTOMERS} max={5} size="sm" />
          <p className="text-sm text-muted-foreground"><span className="font-semibold text-foreground">4,800+ data teams</span> stopped refreshing dashboards</p>
        </div>
      </div>
    </section>
  )
}
