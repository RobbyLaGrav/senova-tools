// SPDX-License-Identifier: MIT
// Copyright (c) 2026 Senova Systems LLC and contributors
"use client"
import { ArrowRight, ChevronRight } from "@/components/ui/icons"
import { LinkButton } from "@/components/ui/button"
import type { Meta } from "@/lib/meta"

export const meta = {
  title: "Hero: announcement with gradient mesh",
  description: "Launch-day hero with a 'New' announcement pill, massive tight type, two CTAs and an animated multi-stop gradient mesh with grain.",
  category: "Marketing",
  tags: ["hero", "announcement", "launch", "gradient mesh", "big type", "logistics"],
  agent: "Hero for a launch or major release. Replace ANNOUNCEMENT and headline. The mesh is CSS radial gradients on brand and chart tokens.",
  height: 700,
} satisfies Meta

const ANNOUNCEMENT = { tag: "New", text: "Northwind Autopilot: carrier booking that negotiates for you", href: "#" }

export default function HeroAnnouncement() {
  return (
    <section className="relative isolate flex min-h-[700px] items-center overflow-hidden bg-background px-4 py-20 sm:px-6">
      <div aria-hidden className="absolute inset-0 -z-20 bg-[radial-gradient(at_12%_18%,color-mix(in_oklch,var(--color-brand-from)_55%,transparent)_0px,transparent_45%),radial-gradient(at_88%_8%,color-mix(in_oklch,var(--color-chart-4)_50%,transparent)_0px,transparent_45%),radial-gradient(at_78%_86%,color-mix(in_oklch,var(--color-brand-to)_50%,transparent)_0px,transparent_50%),radial-gradient(at_8%_92%,color-mix(in_oklch,var(--color-chart-2)_45%,transparent)_0px,transparent_50%)] bg-[length:140%_140%] animate-gradient" />
      <div aria-hidden className="absolute inset-0 -z-10 opacity-[0.18] mix-blend-overlay [background-image:url('data:image/svg+xml;utf8,<svg xmlns=%22http://www.w3.org/2000/svg%22 width=%22160%22 height=%22160%22><filter id=%22n%22><feTurbulence type=%22fractalNoise%22 baseFrequency=%220.9%22 numOctaves=%223%22/></filter><rect width=%22100%25%22 height=%22100%25%22 filter=%22url(%23n)%22/></svg>')]" />
      <div aria-hidden className="absolute inset-x-0 bottom-0 -z-10 h-40 bg-gradient-to-t from-background to-transparent" />

      <div className="mx-auto w-full max-w-6xl">
        <a href={ANNOUNCEMENT.href} className="group inline-flex max-w-full items-center gap-2 rounded-full border border-foreground/10 bg-background/60 py-1 pl-1 pr-3 text-sm shadow-sm backdrop-blur-md transition-colors hover:bg-background/80">
          <span className="rounded-full bg-foreground px-2.5 py-0.5 text-xs font-semibold text-background">{ANNOUNCEMENT.tag}</span>
          <span className="truncate">{ANNOUNCEMENT.text}</span>
          <ChevronRight className="size-4 shrink-0 text-muted-foreground transition-transform group-hover:translate-x-0.5" />
        </a>
        <h1 className="mt-8 max-w-5xl text-[3.25rem] font-semibold leading-[0.9] tracking-[-0.055em] sm:text-7xl lg:text-[7.5rem]">
          Freight, minus<br className="hidden sm:block" /> the phone calls.
        </h1>
        <div className="mt-10 flex flex-col gap-8 sm:flex-row sm:items-end sm:justify-between">
          <p className="max-w-md text-pretty text-lg text-foreground/75">Northwind quotes, books and tracks every shipment across 9,000 carriers. Your ops team handles exceptions, not spreadsheets.</p>
          <div className="flex flex-col gap-3 sm:flex-row">
            <LinkButton href="#" size="xl" className="rounded-full bg-foreground text-background data-[hovered]:bg-foreground/90">Book a shipment<ArrowRight /></LinkButton>
            <LinkButton href="#" size="xl" variant="glass" className="rounded-full border-foreground/15 bg-background/40">See how Autopilot works</LinkButton>
          </div>
        </div>
      </div>
    </section>
  )
}
