// SPDX-License-Identifier: MIT
// Copyright (c) 2026 Senova Systems LLC and contributors
"use client"
// Ported from the Senova Systems site (src/site/site-nav.tsx): the floating pill nav with the Senova Systems logo,
// plain links, the ghost icon buttons and the gradient CTA pill. Senova UI's links replace the studio's services
// menu; search (⌘K), the theme picker and the dark-mode toggle sit where the site's theme toggle is.

import { motion } from "motion/react"
import { ArrowUpRight, Menu, Moon, Palette, Search, Sun } from "@/components/ui/icons"
import { Sheet, SheetContent, SheetHeader, SheetTitle } from "@/components/ui/sheet"
import { Button as AriaButton } from "react-aria-components"

import { cn } from "@/lib/utils"
import { A } from "@site/router"
import { SenovaLogo } from "@site/brand/senova-logo"

const ease = [0.16, 1, 0.3, 1] as const

export type NavItem = { href: string; label: string }

/** Lit on the section and its child pages (/components/button keeps Components lit). */
export function isActive(pathname: string, href: string) {
  return pathname === href || pathname.startsWith(`${href}/`)
}

const arrowSwap = "size-4 transition-transform duration-500 ease-[cubic-bezier(0.16,1,0.3,1)]"

const linkBase = "rounded-full px-3.5 py-2.5 text-sm font-medium whitespace-nowrap transition-colors"

// The site's ghost icon button (shadcn Button variant="ghost" size="icon").
const iconButton =
  "inline-flex size-8 shrink-0 items-center justify-center rounded-[0.625rem] outline-none transition-all hover:bg-muted hover:text-foreground focus-visible:ring-3 focus-visible:ring-ring/50 dark:hover:bg-muted/50 [&_svg]:pointer-events-none [&_svg]:size-4 [&_svg]:shrink-0"

export interface SiteNavProps {
  pathname: string
  items: readonly NavItem[]
  cta: NavItem
  dark: boolean
  onToggleDark: () => void
  onSearch: () => void
  theme: string
  themes: readonly string[]
  onTheme: (theme: string) => void
}

export function SiteNav({ pathname, items, cta, dark, onToggleDark, onSearch, theme, themes, onTheme }: SiteNavProps) {
  // The header sits at the top of the page and scrolls away with it (no sticky, no hide-on-scroll).
  return (
    <motion.header
      className="site-brand site-nav relative z-50 px-3 pt-3 text-ink sm:px-6 sm:pt-4"
      initial={{ y: -24, opacity: 0 }}
      animate={{ y: 0, opacity: 1 }}
      transition={{ duration: 0.5, ease }}
    >
      <nav
        aria-label="Main"
        className="mx-auto flex h-16 max-w-[1280px] items-center gap-2 rounded-full border border-hairline bg-site/85 py-2 pr-2 pl-3 shadow-[0_8px_30px_-12px_rgb(0_0_0/0.15)] backdrop-blur-md"
      >
        <A href="/" aria-label="Senova UI home" className="flex items-center gap-2.5 rounded-full pr-2">
          <SenovaLogo className="h-10" />
        </A>

        <ul className="ml-auto hidden items-center gap-0.5 lg:flex">
          {items.map((item) => (
            <li key={item.href}>
              <A
                href={item.href}
                aria-current={isActive(pathname, item.href) ? "page" : undefined}
                className={cn(linkBase, isActive(pathname, item.href) ? "bg-ink/5" : "hover:bg-ink/5")}
              >
                {item.label}
              </A>
            </li>
          ))}
        </ul>

        <div className="ml-auto flex items-center gap-1 lg:ml-2">
          <button type="button" aria-label="Search (⌘K)" title="Search  ⌘K" onClick={onSearch} className={cn(iconButton, "xl:hidden")}>
            <Search strokeWidth={2} />
          </button>
          <button
            type="button"
            aria-label="Search (⌘K)"
            onClick={onSearch}
            className="mr-1 hidden h-9 w-44 items-center gap-2 rounded-full border border-hairline bg-ink/[0.03] pr-1.5 pl-3 text-sm text-ink-muted outline-none transition-colors hover:border-ink/20 hover:text-ink focus-visible:ring-2 focus-visible:ring-brand-blue xl:flex"
          >
            <Search className="size-3.5" strokeWidth={2} />
            <span className="flex-1 text-left">Search</span>
            <kbd className="rounded-md border border-hairline bg-site px-1.5 py-0.5 font-sans text-[11px] text-ink-muted">⌘K</kbd>
          </button>
          <label className={cn(iconButton, "relative")} title="Theme">
            <Palette strokeWidth={2} />
            <select aria-label="Theme" value={theme} onChange={(e) => onTheme(e.target.value)} className="absolute inset-0 cursor-pointer opacity-0">
              {themes.map((t) => (
                <option key={t} value={t}>
                  {t}
                </option>
              ))}
            </select>
          </label>
          <button type="button" aria-label="Toggle dark mode" onClick={onToggleDark} className={iconButton}>
            {dark ? <Moon strokeWidth={2} /> : <Sun strokeWidth={2} />}
          </button>
          <A
            href={cta.href}
            aria-current={pathname === cta.href ? "page" : undefined}
            className="group hidden items-center gap-2.5 rounded-full bg-brand-gradient py-1.5 pr-1.5 pl-5 text-sm font-medium text-white shadow-[0_10px_24px_-12px_rgb(59_91_255/0.7)] transition-transform duration-200 active:scale-[0.97] focus-visible:ring-2 focus-visible:ring-scribble-blue focus-visible:ring-offset-2 focus-visible:ring-offset-site focus-visible:outline-none sm:flex"
          >
            {cta.label}
            <span className="relative grid size-9 place-items-center overflow-hidden rounded-full bg-white text-[var(--brand-navy)]">
              <ArrowUpRight aria-hidden="true" strokeWidth={2} className={cn(arrowSwap, "group-hover:translate-x-5 group-hover:-translate-y-5")} />
              <ArrowUpRight aria-hidden="true" strokeWidth={2} className={cn(arrowSwap, "absolute -translate-x-5 translate-y-5 group-hover:translate-x-0 group-hover:translate-y-0")} />
            </span>
          </A>
          <MobileMenu pathname={pathname} items={items} cta={cta} />
        </div>
      </nav>
    </motion.header>
  )
}

function MobileMenu({ pathname, items, cta }: { pathname: string; items: readonly NavItem[]; cta: NavItem }) {
  return (
    <Sheet>
      <AriaButton className="grid size-11 place-items-center rounded-full bg-ink/5 outline-none data-[focus-visible]:ring-2 data-[focus-visible]:ring-scribble-blue lg:hidden" aria-label="Open menu">
        <Menu className="size-5" strokeWidth={2} />
      </AriaButton>
      <SheetContent side="top" aria-label="Menu" className="site-brand max-h-svh overflow-y-auto rounded-none border-hairline bg-site text-ink">
        {({ close }) => (
          <>
            <SheetHeader className="border-b-0">
              <SheetTitle className="font-display">Senova UI</SheetTitle>
            </SheetHeader>
            <div className="px-4 pb-6">
              <ul className="flex flex-col">
                {items.map((item) => (
                  <li key={item.href}>
                    <A
                      href={item.href}
                      onClick={close}
                      aria-current={isActive(pathname, item.href) ? "page" : undefined}
                      className="block border-b border-hairline py-4 font-display text-3xl font-semibold"
                    >
                      {item.label}
                    </A>
                  </li>
                ))}
              </ul>
              <A
                href={cta.href}
                onClick={close}
                className="mt-6 flex items-center justify-between rounded-full bg-brand-gradient py-1.5 pr-1.5 pl-6 text-base font-medium text-white focus-visible:ring-2 focus-visible:ring-scribble-blue focus-visible:ring-offset-2 focus-visible:ring-offset-site focus-visible:outline-none"
              >
                {cta.label}
                <span className="grid size-10 place-items-center rounded-full bg-white text-[var(--brand-navy)]">
                  <ArrowUpRight aria-hidden="true" className="size-4" strokeWidth={2} />
                </span>
              </A>
            </div>
          </>
        )}
      </SheetContent>
    </Sheet>
  )
}
