// SPDX-License-Identifier: MIT
// Copyright (c) 2026 Senova Systems LLC and contributors
import { ArrowRight } from "@/components/ui/icons"
import { LinkButton } from "@/components/ui/button"
import type { Meta } from "@/lib/meta"

export const meta = {
  title: "CTA: centered gradient panel",
  description: "A bold, centered call to action on a slowly panning brand gradient with a dotted texture, concentric rings and two actions.",
  category: "Marketing",
  tags: ["cta", "call to action", "gradient", "centered", "signup"],
  agent: "Use as the closing section of a landing page. Edit the heading, copy and the two LinkButton hrefs. Gradient follows the theme's brand-from/brand-to.",
  height: 770,
} satisfies Meta

export default function CtaCenteredGradient() {
  return (
    <section className="bg-background px-4 py-16 sm:px-6 sm:py-24">
      <div className="relative isolate mx-auto max-w-6xl overflow-hidden rounded-[2rem] bg-gradient-to-br from-brand-from via-brand-to to-brand-from bg-[length:200%_200%] px-6 py-20 text-center text-white shadow-xl shadow-brand-to/20 animate-gradient sm:px-16 sm:py-24">
        <div aria-hidden className="absolute inset-0 -z-10 opacity-25 [background-image:radial-gradient(circle_at_1px_1px,white_1px,transparent_0)] [background-size:22px_22px] [mask-image:radial-gradient(ellipse_at_center,black,transparent_75%)]" />
        <div aria-hidden className="absolute left-1/2 top-1/2 -z-10 size-[44rem] -translate-x-1/2 -translate-y-1/2 rounded-full border border-white/15" />
        <div aria-hidden className="absolute left-1/2 top-1/2 -z-10 size-[30rem] -translate-x-1/2 -translate-y-1/2 rounded-full border border-white/20" />
        <div aria-hidden className="absolute left-1/2 top-1/2 -z-10 size-[16rem] -translate-x-1/2 -translate-y-1/2 rounded-full bg-white/10 blur-2xl" />

        <p className="mx-auto w-fit rounded-full border border-white/25 bg-white/10 px-3 py-1 text-xs font-medium backdrop-blur">Free for teams up to 10</p>
        <h2 className="mx-auto mt-6 max-w-3xl text-balance text-4xl font-semibold tracking-tight sm:text-6xl">Your roadmap, finally in one place</h2>
        <p className="mx-auto mt-5 max-w-xl text-pretty text-lg text-white/85">Stackwise connects planning, issues and releases so everyone knows what's shipping and why. Set up in five minutes.</p>
        <div className="mt-10 flex flex-col justify-center gap-3 sm:flex-row">
          <LinkButton href="#" size="xl" className="bg-white text-foreground shadow-lg data-[hovered]:bg-white/90">Get started free <ArrowRight /></LinkButton>
          <LinkButton href="#" size="xl" className="border border-white/30 bg-white/10 text-white backdrop-blur data-[hovered]:bg-white/20">Book a demo</LinkButton>
        </div>
        <p className="mt-6 text-sm text-white/70">No credit card · Import from Jira, Linear or Asana</p>
      </div>
    </section>
  )
}
