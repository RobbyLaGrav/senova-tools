var e=`// SPDX-License-Identifier: MIT
// Copyright (c) 2026 Senova Systems LLC and contributors
"use client"
import * as React from "react"
import { Button as AriaButton } from "react-aria-components"
import { Menu, Search, ShoppingBag, User, X } from "@/components/ui/icons"
import type { Meta } from "@/lib/meta"
import { Toaster, toast } from "@/components/ui/toast"

export const meta = {
  title: "Navbar: centered logo",
  description: "An editorial, store-style header with links split either side of a centered serif wordmark, a utility strip and a bag counter.",
  category: "Marketing",
  tags: ["navbar", "centered logo", "ecommerce", "fashion", "editorial", "header"],
  agent: "Use for retail, hospitality and lifestyle brands. Edit LEFT/RIGHT links and the wordmark. Phones get menu - logo - bag with a toggled link list.",
  height: 480,
} satisfies Meta

const LEFT = ["New in", "Glassware", "Ceramics", "Lighting"]
const RIGHT = ["Journal", "Stores"]

export default function NavbarCenteredLogo() {
  const [open, setOpen] = React.useState(false)
  return (
    <div className="min-h-[480px] bg-background">
      <p className="bg-foreground py-2 text-center text-[11px] uppercase tracking-[0.2em] text-background">Complimentary shipping over €150<span className="hidden sm:inline"> · Hand-blown in Murano</span></p>
      <header className="border-b">
        <div className="mx-auto grid h-20 max-w-7xl grid-cols-[1fr_auto_1fr] items-center px-4 sm:px-8">
          <nav aria-label="Shop" className="hidden items-center gap-7 text-[13px] uppercase tracking-[0.14em] lg:flex">
            {LEFT.map((l) => <a key={l} href="#" onClick={go(path(l))} className="relative py-1 after:absolute after:inset-x-0 after:-bottom-0.5 after:h-px after:origin-left after:scale-x-0 after:bg-current after:transition-transform hover:after:scale-x-100">{l}</a>)}
          </nav>
          <AriaButton aria-label={open ? "Close menu" : "Open menu"} aria-expanded={open} onPress={() => setOpen((o) => !o)} className="-ml-2 grid size-10 place-items-center rounded-full outline-none data-[hovered]:bg-accent data-[focus-visible]:ring-2 data-[focus-visible]:ring-ring lg:hidden">
            {open ? <X className="size-5" /> : <Menu className="size-5" />}
          </AriaButton>

          <a href="#" onClick={go("/")} className="text-center font-display text-3xl italic tracking-tight sm:text-4xl">Maison Verre</a>

          <div className="flex items-center justify-end gap-7 text-[13px] uppercase tracking-[0.14em]">
            <nav aria-label="About" className="hidden items-center gap-7 lg:flex">
              {RIGHT.map((l) => <a key={l} href="#" onClick={go(path(l))} className="relative py-1 after:absolute after:inset-x-0 after:-bottom-0.5 after:h-px after:origin-left after:scale-x-0 after:bg-current after:transition-transform hover:after:scale-x-100">{l}</a>)}
            </nav>
            <div className="flex items-center gap-1 sm:gap-2">
              <a href="#" onClick={go("search")} aria-label="Search" className="hidden size-10 place-items-center rounded-full hover:bg-accent sm:grid"><Search className="size-[18px]" /></a>
              <a href="#" onClick={go("/account")} aria-label="Account" className="hidden size-10 place-items-center rounded-full hover:bg-accent sm:grid"><User className="size-[18px]" /></a>
              <a href="#" onClick={go("/bag")} aria-label="Bag, 2 items" className="relative grid size-10 place-items-center rounded-full hover:bg-accent">
                <ShoppingBag className="size-[18px]" />
                <span className="absolute right-1 top-1 grid size-4 place-items-center rounded-full bg-primary text-[9px] font-semibold text-primary-foreground">2</span>
              </a>
            </div>
          </div>
        </div>
        {open ? (
          <nav aria-label="Mobile" className="grid gap-1 border-t px-4 py-4 text-sm uppercase tracking-[0.14em] animate-slide-in-top lg:hidden">
            {[...LEFT, ...RIGHT].map((l) => <a key={l} href="#" onClick={go(path(l))} className="py-2">{l}</a>)}
          </nav>
        ) : null}
      </header>

      <div className="mx-auto grid max-w-7xl gap-6 px-4 py-10 sm:px-8 md:grid-cols-[1.4fr_1fr]">
        <div className="relative flex min-h-60 items-end overflow-hidden rounded-sm bg-gradient-to-br from-[oklch(0.86_0.05_200)] via-[oklch(0.8_0.06_180)] to-[oklch(0.62_0.08_220)] p-8">
          <div aria-hidden className="absolute right-[18%] top-[12%] h-40 w-24 rounded-t-full rounded-b-3xl border-[6px] border-white/50 bg-white/20 backdrop-blur-sm" />
          <div aria-hidden className="absolute right-[38%] top-[30%] h-28 w-16 rounded-t-full rounded-b-2xl border-[5px] border-white/40 bg-white/15" />
          <div className="relative text-white">
            <p className="text-[11px] uppercase tracking-[0.2em]">Autumn collection</p>
            <p className="mt-2 font-display text-4xl italic">The Laguna series</p>
          </div>
        </div>
        <div className="hidden flex-col justify-end rounded-sm bg-muted p-8 md:flex">
          <p className="text-[11px] uppercase tracking-[0.2em] text-muted-foreground">Journal</p>
          <p className="mt-2 font-display text-2xl leading-snug">Inside the furnace: a morning with our master glassblower</p>
        </div>
      </div>
      <Toaster />
    </div>
  )
}

/** Demo: links say where they would go. Swap href="#" for your real routes. */
function go(to: string) {
  return (e: React.MouseEvent) => {
    e.preventDefault()
    toast(\`Would open \${to}\`)
  }
}
const path = (label: string) => "/" + label.toLowerCase().replace(/&/g, "and").replace(/[^a-z0-9]+/g, "-").replace(/^-|-$/g, "")
`;export{e as default};