var e=`// SPDX-License-Identifier: MIT
// Copyright (c) 2026 Senova Systems LLC and contributors
"use client"
import * as React from "react"
import { Link as AriaLink } from "react-aria-components"
import { ArrowLeft, BookOpen, Home, LifeBuoy, Newspaper } from "@/components/ui/icons"
import { LinkButton } from "@/components/ui/button"
import { SearchField } from "@/components/ui/search-field"
import type { Meta } from "@/lib/meta"

export const meta = {
  title: "404: eyes that follow you",
  description: "A playful not-found page where the zeros of 404 are googly eyes that follow the pointer and blink, with a search field and helpful destinations.",
  category: "Content",
  tags: ["404", "not found", "error", "playful", "empty", "page"],
  agent: "Use as the not-found route. Replace LINKS and copy; wire the search to your site search. Eyes track the pointer in an effect and stay still for reduced-motion users.",
  height: 760,
} satisfies Meta

const LINKS = [
  { icon: Home, label: "Homepage", hint: "Start from the top", href: "#" },
  { icon: BookOpen, label: "Documentation", hint: "Guides and API reference", href: "#" },
  { icon: Newspaper, label: "Blog", hint: "What we've been up to", href: "#" },
  { icon: LifeBuoy, label: "Support", hint: "Talk to a human", href: "#" },
]

function Eye({ look, blink }: { look: { x: number; y: number }; blink: boolean }) {
  return (
    <span className="relative grid aspect-square w-[0.24em] place-items-center overflow-hidden rounded-full border-[0.025em] border-foreground bg-card">
      <span
        className="block size-[0.11em] rounded-full bg-foreground transition-transform duration-150 ease-out"
        style={{ transform: \`translate(\${look.x * 0.045}em, \${look.y * 0.045}em)\` }}
      >
        <span className="ml-[0.022em] mt-[0.02em] block size-[0.03em] rounded-full bg-background" />
      </span>
      <span className="absolute inset-x-0 top-0 bg-foreground transition-[height] duration-100" style={{ height: blink ? "100%" : "0%" }} />
    </span>
  )
}

export default function Content404() {
  const ref = React.useRef<HTMLDivElement>(null)
  const [look, setLook] = React.useState({ x: 0, y: 0.3 })
  const [blink, setBlink] = React.useState(false)

  React.useEffect(() => {
    if (window.matchMedia("(prefers-reduced-motion: reduce)").matches) return
    const onMove = (e: PointerEvent) => {
      const r = ref.current?.getBoundingClientRect()
      if (!r) return
      const dx = e.clientX - (r.left + r.width / 2)
      const dy = e.clientY - (r.top + r.height / 2)
      const d = Math.max(1, Math.hypot(dx, dy))
      const k = Math.min(1, d / 300)
      setLook({ x: (dx / d) * k, y: (dy / d) * k })
    }
    window.addEventListener("pointermove", onMove)
    const t = setInterval(() => { setBlink(true); setTimeout(() => setBlink(false), 140) }, 3800)
    return () => { window.removeEventListener("pointermove", onMove); clearInterval(t) }
  }, [])

  return (
    <section className="relative isolate flex min-h-[760px] items-center overflow-hidden bg-background px-4 py-16 sm:px-6">
      <div aria-hidden className="absolute inset-0 -z-10 opacity-60 [mask-image:radial-gradient(60%_60%_at_50%_40%,black,transparent)]" style={{ backgroundImage: "radial-gradient(circle at 1px 1px, var(--color-border) 1px, transparent 0)", backgroundSize: "22px 22px" }} />
      <div className="mx-auto w-full max-w-3xl text-center">
        <div ref={ref} aria-hidden className="flex select-none items-center justify-center gap-[0.06em] text-[clamp(6rem,24vw,13rem)] font-semibold leading-none tracking-tighter">
          <span>4</span>
          <span className="relative flex h-[0.74em] w-[0.6em] flex-col items-center justify-center gap-[0.04em] rounded-[0.3em] border-[0.1em] border-foreground transition-transform duration-300 ease-spring hover:rotate-6">
            <span className="flex gap-[0.03em]">
              <Eye look={look} blink={blink} />
              <Eye look={look} blink={blink} />
            </span>
            <span className="h-[0.02em] w-[0.1em] rounded-full bg-foreground" style={{ transform: \`translateX(\${look.x * 0.03}em)\` }} />
          </span>
          <span>4</span>
        </div>
        <h1 className="mt-6 text-balance text-3xl font-semibold tracking-tight sm:text-4xl">We looked everywhere. Twice.</h1>
        <p className="mx-auto mt-3 max-w-md text-pretty text-muted-foreground">The page you're after has moved, been renamed, or never existed. Error 404, but no hard feelings.</p>
        <SearchField aria-label="Search the site" placeholder="Search Orbit…" size="lg" pill className="mx-auto mt-8 max-w-md" />
        <ul className="mx-auto mt-10 grid max-w-2xl grid-cols-2 gap-3 text-left sm:grid-cols-4">
          {LINKS.map((l) => (
            <li key={l.label}>
              <AriaLink href={l.href} className="group flex h-full flex-col rounded-xl border bg-card p-3.5 outline-none transition-all data-[hovered]:-translate-y-0.5 data-[hovered]:shadow-sm data-[focus-visible]:ring-2 data-[focus-visible]:ring-ring">
                <l.icon className="size-4 text-muted-foreground transition-colors group-data-[hovered]:text-primary" />
                <span className="mt-3 text-sm font-medium">{l.label}</span>
                <span className="text-xs text-muted-foreground">{l.hint}</span>
              </AriaLink>
            </li>
          ))}
        </ul>
        <LinkButton href="#" variant="ghost" className="mt-8"><ArrowLeft />Go back</LinkButton>
      </div>
    </section>
  )
}
`;export{e as default};