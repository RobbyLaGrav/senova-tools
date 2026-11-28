// SPDX-License-Identifier: MIT
// Copyright (c) 2026 Senova Systems LLC and contributors
"use client"
import * as React from "react"
import { Star } from "@/components/ui/icons"
import { GitHubIcon } from "@/components/ui/brand-icons"
import { LinkButton } from "@/components/ui/button"
import type { Meta } from "@/lib/meta"

export const meta = {
  title: "Navbar: dark glass",
  description: "A dark, translucent navbar over a glowing hero with a hover spotlight that glides between links and a GitHub star counter.",
  category: "Marketing",
  tags: ["navbar", "dark", "glass", "developer", "open source", "github"],
  agent: "Use for developer tools and open-source projects. Always dark (scoped .dark tokens). Edit LINKS and the star count.",
  height: 520,
} satisfies Meta

const LINKS = ["Docs", "Showcase", "Templates", "Enterprise", "Blog"]

export default function NavbarDarkGlass() {
  const [hover, setHover] = React.useState<{ left: number; width: number } | null>(null)
  const navRef = React.useRef<HTMLElement>(null)
  const onEnter = (e: React.MouseEvent<HTMLAnchorElement> | React.FocusEvent<HTMLAnchorElement>) => {
    const nav = navRef.current
    if (!nav) return
    const a = e.currentTarget.getBoundingClientRect(), n = nav.getBoundingClientRect()
    setHover({ left: a.left - n.left, width: a.width })
  }

  return (
    <div className="dark relative isolate min-h-[520px] overflow-hidden bg-background text-foreground">
      <div aria-hidden className="absolute -top-40 left-1/2 -z-10 h-96 w-[60rem] max-w-[140%] -translate-x-1/2 rounded-full bg-[radial-gradient(closest-side,color-mix(in_oklch,var(--color-primary)_45%,transparent),transparent)]" />
      <div aria-hidden className="absolute inset-0 -z-10 opacity-70 [background-image:linear-gradient(to_right,var(--border)_1px,transparent_1px)] [background-size:80px_100%] [mask-image:linear-gradient(to_bottom,black,transparent_70%)]" />

      <header className="sticky top-0 z-20 border-b border-white/10 bg-background/40 backdrop-blur-xl">
        <div className="mx-auto flex h-14 max-w-6xl items-center gap-6 px-4 sm:px-6">
          <a href="#" className="flex items-center gap-2 font-semibold tracking-tight">
            <span className="grid size-6 place-items-center rounded-md bg-foreground text-background"><span className="size-2 rounded-full bg-primary" /></span>
            Nebula
          </a>
          <nav ref={navRef} aria-label="Main" className="relative hidden md:flex" onMouseLeave={() => setHover(null)}>
            <span
              aria-hidden
              className="absolute inset-y-0 rounded-md bg-white/[0.08] transition-all duration-300 ease-out-expo"
              style={{ left: hover?.left ?? 0, width: hover?.width ?? 0, opacity: hover ? 1 : 0 }}
            />
            {LINKS.map((l) => (
              <a key={l} href="#" onMouseEnter={onEnter} onFocus={onEnter} onBlur={() => setHover(null)} className="relative rounded-md px-3 py-1.5 text-sm text-muted-foreground outline-none transition-colors hover:text-foreground focus-visible:text-foreground">
                {l}
              </a>
            ))}
          </nav>
          <div className="ml-auto flex items-center gap-2">
            <a href="#" className="hidden h-8 items-center gap-2 rounded-lg border border-white/10 bg-white/5 px-2.5 text-xs text-muted-foreground transition-colors hover:text-foreground sm:flex">
              <GitHubIcon className="size-3.5" />
              <Star className="size-3 fill-current" /> 48.2k
            </a>
            <LinkButton href="#" size="sm" className="bg-foreground text-background shadow-none data-[hovered]:bg-foreground/90">Deploy</LinkButton>
          </div>
        </div>
      </header>

      <div className="mx-auto max-w-3xl px-4 pb-16 pt-20 text-center">
        <p className="mx-auto w-fit rounded-full border border-white/10 bg-white/5 px-3 py-1 font-mono text-xs text-muted-foreground">v5.0 · streaming SSR at the edge</p>
        <h1 className="mt-6 text-balance bg-gradient-to-b from-foreground to-foreground/55 bg-clip-text text-4xl font-semibold tracking-tight text-transparent sm:text-6xl">The framework for instant web apps</h1>
        <p className="mx-auto mt-5 max-w-lg text-muted-foreground">Ship full-stack apps that render in under 50ms, everywhere. Open source, MIT licensed.</p>
        <div className="mt-8 flex justify-center gap-3">
          <LinkButton href="#" size="lg">Get started</LinkButton>
          <LinkButton href="#" size="lg" variant="outline" className="border-white/15 bg-white/5 font-mono text-xs">npx create-nebula</LinkButton>
        </div>
      </div>
    </div>
  )
}
