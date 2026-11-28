// SPDX-License-Identifier: AGPL-3.0-or-later
// Copyright (c) 2026 Senova Systems LLC and contributors
"use client"
import { ArrowRight } from "lucide-react"
import { LinkButton } from "@/components/ui/button"
import type { Meta } from "@/lib/meta"

export const meta = {
  title: "Hero: editorial serif",
  description: "Magazine-style hero with a masthead rule, oversized serif headline with italic accent, drop-cap lede and a captioned cover plate.",
  category: "Marketing",
  tags: ["hero", "editorial", "serif", "magazine", "publishing", "typography"],
  agent: "Hero for publishing, writing, newsletter or premium brands. Uses font-display for the headline. Replace ISSUE, headline and lede. The cover plate is pure CSS.",
  height: 760,
} satisfies Meta

const ISSUE = { name: "Margin", number: "No. 14", season: "Winter 2026", section: "The writing platform for independent publishers" }

export default function HeroEditorialSerif() {
  return (
    <section className="bg-background px-4 py-14 sm:px-6 sm:py-20">
      <div className="mx-auto max-w-6xl">
        <div className="flex items-end justify-between border-b-2 border-foreground pb-3">
          <span className="font-display text-3xl italic tracking-tight sm:text-4xl">{ISSUE.name}</span>
          <span className="text-right font-mono text-[10.5px] uppercase tracking-[0.18em] text-muted-foreground">{ISSUE.number}<span className="hidden sm:inline"> · {ISSUE.season}</span></span>
        </div>
        <div className="flex justify-between border-b py-2 font-mono text-[10.5px] uppercase tracking-[0.18em] text-muted-foreground">
          <span className="truncate">{ISSUE.section}</span><span className="hidden md:inline">Est. 2019 · Brooklyn</span>
        </div>

        <div className="grid gap-10 pt-10 lg:grid-cols-12 lg:gap-12 lg:pt-14">
          <div className="lg:col-span-7">
            <h1 className="font-display text-[3.4rem] leading-[0.92] tracking-tight sm:text-[5.5rem] lg:text-[6.5rem]">
              Write like it <em className="text-primary">matters.</em> Publish like you own it.
            </h1>
            <div className="mt-10 grid gap-8 border-t pt-8 sm:grid-cols-2">
              <p className="text-pretty text-base leading-relaxed text-muted-foreground first-letter:float-left first-letter:mr-2 first-letter:font-display first-letter:text-6xl first-letter:leading-[0.85] first-letter:text-foreground">
                Margin gives writers a quiet editor, a beautiful reading experience and paid subscriptions without the platform tax. Your list, your domain, your archive, forever.
              </p>
              <div className="flex flex-col justify-between gap-6">
                <blockquote className="font-display text-2xl italic leading-snug">&ldquo;The first tool that treats a newsletter like literature.&rdquo;<footer className="mt-2 font-sans text-xs not-italic text-muted-foreground">The Paris Ledger</footer></blockquote>
                <div className="flex flex-wrap items-center gap-3">
                  <LinkButton href="#" size="lg" className="rounded-full">Start your publication<ArrowRight /></LinkButton>
                  <LinkButton href="#" variant="link" className="text-foreground">Read the manifesto</LinkButton>
                </div>
              </div>
            </div>
          </div>

          <figure className="lg:col-span-5">
            <div className="relative aspect-[4/5] overflow-hidden rounded-sm bg-gradient-to-br from-chart-4/50 via-brand-from/60 to-brand-to/70">
              <div aria-hidden className="absolute -left-10 top-10 size-72 rounded-full bg-background/25 blur-2xl" />
              <div aria-hidden className="absolute bottom-0 right-0 h-2/3 w-2/3 rounded-tl-[50%] bg-foreground/80 mix-blend-multiply" />
              <div aria-hidden className="absolute bottom-[18%] right-[14%] size-28 rounded-full bg-chart-4 shadow-[0_0_80px] shadow-chart-4/70" />
              <div aria-hidden className="absolute inset-0 opacity-25 mix-blend-overlay [background-image:radial-gradient(black_1px,transparent_1px)] [background-size:3px_3px]" />
              <div className="absolute left-5 top-5 right-5 flex justify-between font-mono text-[10px] uppercase tracking-[0.2em] text-white/90"><span>Cover story</span><span>p. 32</span></div>
              <p className="absolute bottom-6 left-6 max-w-[60%] font-display text-3xl leading-none text-white sm:text-4xl">The quiet return of the long read</p>
            </div>
            <figcaption className="mt-3 flex justify-between border-t pt-2 text-xs text-muted-foreground"><span>Illustration: Ines Okafor</span><span className="font-mono">Fig. 1</span></figcaption>
          </figure>
        </div>
      </div>
    </section>
  )
}
