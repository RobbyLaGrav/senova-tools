// SPDX-License-Identifier: MIT
// Copyright (c) 2026 Senova Systems LLC and contributors
"use client"
import * as React from "react"
import { Button as AriaButton } from "react-aria-components"
import { ArrowRight, Menu, X } from "@/components/ui/icons"
import { Badge } from "@/components/ui/badge"
import { LinkButton } from "@/components/ui/button"
import { cn } from "@/lib/utils"
import type { Meta } from "@/lib/meta"

export const meta = {
  title: "Navbar: simple",
  description: "A clean top navigation bar with logo, centered links with an active state, sign in and primary CTA, collapsing to a dropdown panel on phones.",
  category: "Marketing",
  tags: ["navbar", "header", "navigation", "top bar", "responsive"],
  agent: "Default site header. Edit LINKS (mark the current page with `current`). The mobile panel is a simple toggled region with aria-expanded.",
  height: 420,
} satisfies Meta

const LINKS = [
  { label: "Product", href: "#", current: true },
  { label: "Customers", href: "#" },
  { label: "Pricing", href: "#" },
  { label: "Changelog", href: "#" },
  { label: "Docs", href: "#" },
]

export default function NavbarSimple() {
  const [open, setOpen] = React.useState(false)
  return (
    <div className="min-h-[420px] bg-background">
      <header className="relative z-20 border-b bg-background/80 backdrop-blur">
        <div className="mx-auto flex h-16 max-w-6xl items-center gap-8 px-4 sm:px-6">
          <a href="#" className="flex items-center gap-2 font-semibold tracking-tight">
            <span className="size-6 rounded-md bg-gradient-to-br from-brand-from to-brand-to" />
            Lumen
          </a>
          <nav aria-label="Main" className="mx-auto hidden items-center gap-1 md:flex">
            {LINKS.map((l) => (
              <a
                key={l.label}
                href={l.href}
                aria-current={l.current ? "page" : undefined}
                className={cn(
                  "rounded-md px-3 py-1.5 text-sm transition-colors hover:bg-accent hover:text-foreground",
                  l.current ? "font-medium text-foreground" : "text-muted-foreground",
                )}
              >
                {l.label}
              </a>
            ))}
          </nav>
          <div className="ml-auto hidden items-center gap-2 md:ml-0 md:flex">
            <LinkButton href="#" variant="ghost" size="sm">Sign in</LinkButton>
            <LinkButton href="#" size="sm">Get started</LinkButton>
          </div>
          <AriaButton
            aria-label={open ? "Close menu" : "Open menu"}
            aria-expanded={open}
            aria-controls="navbar-simple-panel"
            onPress={() => setOpen((o) => !o)}
            className="ml-auto grid size-9 place-items-center rounded-lg border outline-none data-[hovered]:bg-accent data-[focus-visible]:ring-[3px] data-[focus-visible]:ring-ring md:hidden"
          >
            {open ? <X className="size-4" /> : <Menu className="size-4" />}
          </AriaButton>
        </div>
        {open ? (
          <div id="navbar-simple-panel" className="absolute inset-x-0 top-full border-b bg-background px-4 pb-5 pt-2 shadow-lg animate-slide-in-top md:hidden">
            <nav aria-label="Mobile" className="grid">
              {LINKS.map((l) => (
                <a key={l.label} href={l.href} className="rounded-lg px-3 py-2.5 text-[15px] font-medium hover:bg-accent">{l.label}</a>
              ))}
            </nav>
            <div className="mt-4 grid grid-cols-2 gap-2">
              <LinkButton href="#" variant="outline">Sign in</LinkButton>
              <LinkButton href="#">Get started</LinkButton>
            </div>
          </div>
        ) : null}
      </header>

      <div className="mx-auto max-w-6xl px-4 pt-16 text-center sm:px-6 sm:pt-24">
        <Badge variant="outline" className="gap-2"><span className="size-1.5 rounded-full bg-success" /> Lumen 3.0 is live</Badge>
        <h1 className="mx-auto mt-5 max-w-2xl text-balance text-4xl font-semibold tracking-tight sm:text-5xl">Product analytics without the SQL</h1>
        <p className="mx-auto mt-4 max-w-lg text-muted-foreground">Answer any question about your users in seconds. Then share it with your team.</p>
        <LinkButton href="#" variant="link" className="mt-4">See it in action <ArrowRight /></LinkButton>
      </div>
    </div>
  )
}
