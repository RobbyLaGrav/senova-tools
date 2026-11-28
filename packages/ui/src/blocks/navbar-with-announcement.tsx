// SPDX-License-Identifier: MIT
// Copyright (c) 2026 Senova Systems LLC and contributors
"use client"
import * as React from "react"
import { Button as AriaButton } from "react-aria-components"
import { ArrowRight, Menu, Sparkles, X } from "@/components/ui/icons"
import { LinkButton } from "@/components/ui/button"
import type { Meta } from "@/lib/meta"

export const meta = {
  title: "Navbar: with announcement bar",
  description: "A gradient announcement strip with a dismiss button above a standard navbar; dismissing it collapses smoothly.",
  category: "Marketing",
  tags: ["navbar", "announcement", "banner", "promo", "header", "launch"],
  agent: "Use during launches or events. Edit ANNOUNCEMENT and LINKS. Persist the dismissed state (e.g. localStorage) in production.",
  height: 420,
} satisfies Meta

const ANNOUNCEMENT = { tag: "Launch week", text: "Halcyon Agents can now fix failing builds on their own.", cta: "Read the announcement" }
const LINKS = ["Platform", "Integrations", "Enterprise", "Pricing", "Docs"]

export default function NavbarWithAnnouncement() {
  const [show, setShow] = React.useState(true)
  return (
    <div className="min-h-[420px] bg-background">
      <div className={`grid transition-[grid-template-rows] duration-300 ease-out-expo ${show ? "grid-rows-[1fr]" : "grid-rows-[0fr]"}`}>
        <div className="overflow-hidden">
          <div role="region" aria-label="Announcement" className="relative bg-gradient-to-r from-brand-from to-brand-to text-white">
            <div className="mx-auto flex min-h-11 max-w-6xl items-center justify-center gap-3 px-12 py-2 text-center text-sm">
              <span className="hidden items-center gap-1 rounded-full bg-white/20 px-2 py-0.5 text-xs font-medium sm:inline-flex"><Sparkles className="size-3" /> {ANNOUNCEMENT.tag}</span>
              <span className="text-pretty">{ANNOUNCEMENT.text}</span>
              <a href="#" className="hidden shrink-0 items-center gap-1 font-semibold underline-offset-4 hover:underline md:inline-flex">{ANNOUNCEMENT.cta} <ArrowRight className="size-3.5" /></a>
            </div>
            <AriaButton aria-label="Dismiss announcement" onPress={() => setShow(false)} className="absolute right-3 top-1/2 grid size-7 -translate-y-1/2 place-items-center rounded-md outline-none data-[hovered]:bg-white/20 data-[focus-visible]:ring-2 data-[focus-visible]:ring-white">
              <X className="size-4" />
            </AriaButton>
          </div>
        </div>
      </div>

      <header className="border-b">
        <div className="mx-auto flex h-16 max-w-6xl items-center gap-8 px-4 sm:px-6">
          <a href="#" className="flex items-center gap-2 font-semibold tracking-tight">
            <svg viewBox="0 0 24 24" className="size-6" aria-hidden><path d="M12 2 21 7v10l-9 5-9-5V7l9-5Z" className="fill-foreground" /><path d="M12 7l4.5 2.5v5L12 17l-4.5-2.5v-5L12 7Z" className="fill-primary" /></svg>
            Halcyon
          </a>
          <nav aria-label="Main" className="hidden gap-6 text-sm text-muted-foreground lg:flex">
            {LINKS.map((l) => <a key={l} href="#" className="transition-colors hover:text-foreground">{l}</a>)}
          </nav>
          <div className="ml-auto flex items-center gap-2">
            <LinkButton href="#" variant="ghost" size="sm" className="hidden sm:inline-flex">Log in</LinkButton>
            <LinkButton href="#" size="sm" variant="outline">Book a demo</LinkButton>
            <LinkButton href="#" size="sm" className="hidden sm:inline-flex">Start free</LinkButton>
            <AriaButton aria-label="Open menu" className="grid size-9 place-items-center rounded-lg outline-none data-[hovered]:bg-accent data-[focus-visible]:ring-2 data-[focus-visible]:ring-ring lg:hidden"><Menu className="size-5" /></AriaButton>
          </div>
        </div>
      </header>

      <div className="mx-auto max-w-6xl px-4 py-16 sm:px-6 sm:py-20">
        <div className="grid gap-10 md:grid-cols-[1.2fr_1fr] md:items-center">
          <div>
            <h1 className="text-balance text-4xl font-semibold tracking-tight sm:text-5xl">CI that fixes itself</h1>
            <p className="mt-4 max-w-md text-muted-foreground">Flaky test? Broken dependency? Halcyon Agents open a fix PR before you've finished your coffee.</p>
            {!show ? <AriaButton onPress={() => setShow(true)} className="mt-4 text-sm text-primary underline-offset-4 outline-none data-[hovered]:underline">Show announcement again</AriaButton> : null}
          </div>
          <div className="rounded-xl border bg-card p-4 font-mono text-xs shadow-sm">
            <p className="text-muted-foreground">#4812 · main</p>
            <p className="mt-3"><span className="text-destructive">✗</span> test/payments.spec.ts timed out</p>
            <p className="mt-1"><span className="text-primary">◆</span> agent: retry budget exceeded, bisecting…</p>
            <p className="mt-1"><span className="text-success">✓</span> fix PR #4813 opened · 2m 14s</p>
          </div>
        </div>
      </div>
    </div>
  )
}
