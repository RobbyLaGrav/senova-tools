// SPDX-License-Identifier: MIT
// Copyright (c) 2026 Senova Systems LLC and contributors
import * as React from "react"
import { Moon, Sun, Search, Palette, ArrowUpRight, ArrowRight, Menu } from "@/components/ui/icons"
import { A, usePath } from "@site/router"
import { withBase } from "@site/router"
import { cn } from "@/lib/utils"
import { CommandSearch } from "@site/parts/search"

export const THEMES = ["senova", "ink", "ocean", "forest", "violet", "rose", "amber"] as const

export function useMode() {
  const [dark, setDark] = React.useState(() => document.documentElement.classList.contains("dark"))
  const toggle = () => {
    const next = !dark
    const apply = () => { document.documentElement.classList.toggle("dark", next); setDark(next) }
    try { localStorage.setItem("senova-mode", next ? "dark" : "light") } catch {}
    const d = document as Document & { startViewTransition?: (cb: () => void) => void }
    if (d.startViewTransition) d.startViewTransition(apply); else apply()
  }
  return { dark, toggle }
}

export function useTheme() {
  const [theme, set] = React.useState(() => document.documentElement.dataset.theme || "senova")
  const setTheme = (t: string) => {
    if (t === "senova") delete document.documentElement.dataset.theme; else document.documentElement.dataset.theme = t
    try { localStorage.setItem("senova-theme", t) } catch {}
    set(t)
  }
  return { theme, setTheme }
}

export function Logo({ className }: { className?: string }) {
  return (
    <span className={cn("inline-flex items-center gap-2 font-semibold tracking-tight", className)}>
      <svg viewBox="0 0 32 32" className="size-6"><defs><linearGradient id="lg" x1="0" y1="0" x2="1" y2="1"><stop offset="0" stopColor="var(--brand-from)" /><stop offset="1" stopColor="var(--brand-to)" /></linearGradient></defs><rect width="32" height="32" rx="9" fill="url(#lg)" /><path d="M21 10.5c-1.2-1-2.9-1.5-4.6-1.5-3 0-5.1 1.6-5.1 3.9 0 4.9 9.6 3 9.6 6.6 0 1.4-1.5 2.5-3.9 2.5-1.9 0-3.6-.7-4.9-1.9" fill="none" stroke="#fff" strokeWidth="2.6" strokeLinecap="round" /></svg>
      Senova<span className="font-normal text-muted-foreground">UI</span>
    </span>
  )
}

const NAV = [
  { href: "/docs", label: "Docs" },
  { href: "/components", label: "Components" },
  { href: "/blocks", label: "Blocks" },
  { href: "/templates", label: "Templates" },
  { href: "/icons", label: "Icons" },
  { href: "/themes", label: "Themes" },
  { href: "/agents", label: "For agents" },
]

export function Header() {
  const path = usePath()
  const { dark, toggle } = useMode()
  const { theme, setTheme } = useTheme()
  const [searchOpen, setSearchOpen] = React.useState(false)
  React.useEffect(() => {
    const onKey = (e: KeyboardEvent) => { if ((e.metaKey || e.ctrlKey) && e.key.toLowerCase() === "k") { e.preventDefault(); setSearchOpen((o) => !o) } }
    window.addEventListener("keydown", onKey); return () => window.removeEventListener("keydown", onKey)
  }, [])
  return (
    <header className="sticky top-0 z-40 px-3 pt-3 sm:px-4">
      <div className="mx-auto flex h-14 max-w-[1120px] items-center gap-4 rounded-full border border-border/70 bg-background/80 py-1.5 pl-4 pr-1.5 shadow-[0_8px_30px_-12px_rgb(0_0_0/0.18)] backdrop-blur-xl supports-[backdrop-filter]:bg-background/65">
        <A href="/" aria-label="Senova UI home" className="shrink-0"><Logo /></A>
        <nav className="ml-auto hidden items-center gap-0.5 text-[13.5px] lg:flex">
          {NAV.map((n) => (
            <A key={n.href} href={n.href} className={cn("rounded-full px-3 py-1.5 font-medium text-foreground/75 transition hover:bg-accent hover:text-foreground", path.startsWith(n.href) && "bg-accent text-foreground")}>{n.label}</A>
          ))}
        </nav>
        <div className="ml-auto flex items-center gap-1 lg:ml-2">
          <button aria-label="Search (⌘K)" title="Search  ⌘K" onClick={() => setSearchOpen(true)} className="inline-flex size-9 items-center justify-center rounded-full text-foreground/75 hover:bg-accent hover:text-foreground"><Search className="size-4" /></button>
          <label className="relative inline-flex size-9 items-center justify-center rounded-full text-foreground/75 hover:bg-accent hover:text-foreground" title="Theme">
            <Palette className="size-4" />
            <select aria-label="Theme" value={theme} onChange={(e) => setTheme(e.target.value)} className="absolute inset-0 cursor-pointer opacity-0">
              {THEMES.map((t) => <option key={t} value={t}>{t}</option>)}
            </select>
          </label>
          <button aria-label="Toggle dark mode" onClick={toggle} className="inline-flex size-9 items-center justify-center rounded-full text-foreground/75 hover:bg-accent hover:text-foreground">{dark ? <Sun className="size-4" /> : <Moon className="size-4" />}</button>
          <CtaPill href="/docs/installation" size="sm" className="ml-1 hidden sm:inline-flex">Get started</CtaPill>
          <MobileNav path={path} />
        </div>
      </div>
      <CommandSearch open={searchOpen} onOpenChange={setSearchOpen} />
    </header>
  )
}

/** The Senova brand call to action: a crimson gradient pill with a white arrow chip. */
export function CtaPill({ href, children, size = "md", className }: { href: string; children: React.ReactNode; size?: "sm" | "md" | "lg"; className?: string }) {
  const sz = { sm: "h-11 pl-4 pr-1.5 text-[13.5px] gap-3", md: "h-12 pl-5 pr-1.5 text-[15px] gap-3", lg: "h-14 pl-6 pr-2 text-base gap-4" }[size]
  const chip = { sm: "size-8", md: "size-9", lg: "size-10" }[size]
  return (
    <A href={href} className={cn("group inline-flex items-center rounded-full bg-gradient-to-r from-brand-from to-brand-to font-semibold text-white shadow-[0_10px_28px_-10px_var(--brand-from)] ring-1 ring-inset ring-white/15 transition hover:shadow-[0_14px_34px_-10px_var(--brand-from)] hover:brightness-[1.06] active:scale-[0.98]", sz, className)}>
      {children}
      <span className={cn("flex items-center justify-center rounded-full bg-white text-[oklch(0.4_0.15_16)] transition-transform duration-300 group-hover:rotate-45", chip)}><ArrowUpRight className="size-4" /></span>
    </A>
  )
}

/** Secondary pill: quiet white glass with a trailing arrow. */
export function GhostPill({ href, children, className }: { href: string; children: React.ReactNode; className?: string }) {
  return (
    <A href={href} className={cn("group inline-flex h-12 items-center gap-2 rounded-full border border-border/80 bg-background/70 px-5 text-[15px] font-medium shadow-xs backdrop-blur transition hover:bg-background", className)}>
      {children}<ArrowRight className="size-4 transition-transform group-hover:translate-x-0.5" />
    </A>
  )
}

function MobileNav({ path }: { path: string }) {
  const [open, setOpen] = React.useState(false)
  return (
    <>
      <button aria-label="Menu" aria-expanded={open} onClick={() => setOpen((o) => !o)} className="inline-flex size-9 items-center justify-center rounded-full hover:bg-accent lg:hidden"><Menu className="size-4" /></button>
      {open ? (
        <div className="absolute inset-x-3 top-[4.5rem] z-50 animate-slide-in-top rounded-3xl border bg-popover p-2 shadow-xl lg:hidden">
          {NAV.map((n) => <A key={n.href} href={n.href} onClick={() => setOpen(false)} className={cn("block rounded-2xl px-4 py-3 text-[15px] font-medium", path.startsWith(n.href) ? "bg-accent" : "hover:bg-accent")}>{n.label}</A>)}
          <A href="/docs/installation" onClick={() => setOpen(false)} className="mt-1 block rounded-2xl bg-gradient-to-r from-brand-from to-brand-to px-4 py-3 text-center text-[15px] font-semibold text-white">Get started</A>
        </div>
      ) : null}
    </>
  )
}

export function Footer() {
  return (
    <footer className="border-t">
      <div className="mx-auto flex max-w-[1400px] flex-col gap-4 px-6 py-10 text-sm text-muted-foreground sm:flex-row sm:items-center sm:justify-between">
        <div className="flex items-center gap-3"><Logo /><span>Built by Senova Systems. Open source under the MIT licence.</span></div>
        <div className="flex gap-5">
          <A href="/docs" className="hover:text-foreground">Docs</A>
          <a href={withBase("/llms.txt")} className="hover:text-foreground">llms.txt</a>
          <a href={withBase("/r/index.json")} className="hover:text-foreground">Registry</a>
          <A href="/agents" className="hover:text-foreground">MCP</A>
        </div>
      </div>
    </footer>
  )
}
