var e=`// SPDX-License-Identifier: MIT
// Copyright (c) 2026 Senova Systems LLC and contributors
"use client"
import * as React from "react"
import { ArrowUpRight, Command, Keyboard, MousePointerClick, Palette, Puzzle, Zap } from "@/components/ui/icons"
import type { Meta } from "@/lib/meta"

export const meta = {
  title: "Features: spotlight hover cards",
  description: "Grid of feature cards with a cursor-following spotlight on the border and surface, plus a subtle icon lift on hover.",
  category: "Marketing",
  tags: ["features", "cards", "hover", "spotlight", "glow", "interactive", "launcher"],
  agent: "Feature grid with tactile hover. The spotlight follows the pointer via CSS variables set in onPointerMove. Replace FEATURES.",
  height: 700,
} satisfies Meta

const FEATURES = [
  { icon: Command, title: "One shortcut for everything", body: "Hit ⌥ Space to open apps, files, Jira tickets and Slack threads without touching the mouse.", kbd: "⌥ Space" },
  { icon: Zap, title: "Snippets that expand anywhere", body: "Type ;addr and your shipping address appears in any text field, in any app.", kbd: ";addr" },
  { icon: Puzzle, title: "1,400 community extensions", body: "GitHub, Linear, Figma, Notion, Spotify. Install in one keystroke, update automatically." },
  { icon: MousePointerClick, title: "Window management", body: "Halves, thirds and custom layouts, snapped instantly with hotkeys you choose.", kbd: "⌃ ⌥ ←" },
  { icon: Palette, title: "Themes you’ll keep", body: "Pick from 40 handcrafted themes or build your own with live preview." },
  { icon: Keyboard, title: "AI on the keyboard", body: "Ask, rewrite or translate the selected text in place. Your data never trains a model.", kbd: "⌘ ⇧ A" },
]

function SpotlightCard({ f }: { f: (typeof FEATURES)[number] }) {
  const ref = React.useRef<HTMLDivElement>(null)
  return (
    <div
      ref={ref}
      onPointerMove={(e) => {
        const r = e.currentTarget.getBoundingClientRect()
        e.currentTarget.style.setProperty("--x", \`\${e.clientX - r.left}px\`)
        e.currentTarget.style.setProperty("--y", \`\${e.clientY - r.top}px\`)
      }}
      className="group relative overflow-hidden rounded-2xl bg-border p-px [--x:50%] [--y:0%]"
    >
      <div aria-hidden className="pointer-events-none absolute inset-0 opacity-0 transition-opacity duration-300 group-hover:opacity-100 [background:radial-gradient(240px_circle_at_var(--x)_var(--y),var(--color-primary),transparent_70%)]" />
      <div className="relative h-full rounded-[calc(var(--radius-2xl)-1px)] bg-card p-6">
        <div aria-hidden className="pointer-events-none absolute inset-0 rounded-[inherit] opacity-0 transition-opacity duration-300 group-hover:opacity-100 [background:radial-gradient(360px_circle_at_var(--x)_var(--y),color-mix(in_oklch,var(--color-primary)_9%,transparent),transparent_70%)]" />
        <div className="relative flex items-start justify-between">
          <span className="grid size-10 place-items-center rounded-xl bg-muted text-foreground transition-all duration-300 ease-spring group-hover:-translate-y-0.5 group-hover:bg-primary group-hover:text-primary-foreground"><f.icon className="size-[18px]" /></span>
          {f.kbd ? <kbd className="rounded-md border bg-background px-1.5 py-0.5 font-mono text-[11px] text-muted-foreground">{f.kbd}</kbd> : <ArrowUpRight className="size-4 text-muted-foreground opacity-0 transition-opacity group-hover:opacity-100" />}
        </div>
        <h3 className="relative mt-6 font-semibold tracking-tight">{f.title}</h3>
        <p className="relative mt-2 text-sm leading-relaxed text-muted-foreground">{f.body}</p>
      </div>
    </div>
  )
}

export default function FeaturesHoverCards() {
  return (
    <section className="bg-background px-4 py-20 sm:px-6 sm:py-24">
      <div className="mx-auto max-w-6xl">
        <div className="mx-auto max-w-2xl text-center">
          <span className="inline-flex items-center gap-1.5 rounded-lg border bg-muted px-2 py-1 font-mono text-xs"><Command className="size-3" />Kestrel for Mac</span>
          <h2 className="mt-5 text-balance text-3xl font-semibold tracking-tight sm:text-5xl">Your Mac, at the speed of thought</h2>
          <p className="mt-4 text-pretty text-muted-foreground sm:text-lg">A launcher that replaces Spotlight, your clipboard manager, window snapper and half your browser tabs.</p>
        </div>
        <div className="mt-14 grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
          {FEATURES.map((f) => <SpotlightCard key={f.title} f={f} />)}
        </div>
      </div>
    </section>
  )
}
`;export{e as default};