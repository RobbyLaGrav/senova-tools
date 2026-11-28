// SPDX-License-Identifier: MIT
// Copyright (c) 2026 Senova Systems LLC and contributors
import * as React from "react"
import { Moon, Sun, Search, Palette } from "@/components/ui/icons"
import { A, usePath } from "@site/router"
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
    <header className="sticky top-0 z-40 border-b border-border/60 bg-background/75 backdrop-blur-xl">
      <div className="mx-auto flex h-14 max-w-[1400px] items-center gap-6 px-4 sm:px-6">
        <A href="/" aria-label="Senova UI home"><Logo /></A>
        <nav className="hidden items-center gap-1 text-sm md:flex">
          {NAV.map((n) => (
            <A key={n.href} href={n.href} className={cn("rounded-md px-2.5 py-1.5 text-muted-foreground transition hover:text-foreground", path.startsWith(n.href) && "text-foreground font-medium")}>{n.label}</A>
          ))}
        </nav>
        <div className="ml-auto flex items-center gap-1.5">
          <button onClick={() => setSearchOpen(true)} className="hidden h-8 w-56 items-center gap-2 rounded-lg border bg-muted/40 px-2.5 text-sm text-muted-foreground transition hover:bg-muted sm:flex">
            <Search className="size-3.5" /> Search components…<kbd className="ml-auto rounded border bg-background px-1.5 font-mono text-[10px]">⌘K</kbd>
          </button>
          <button aria-label="Search" onClick={() => setSearchOpen(true)} className="inline-flex size-8 items-center justify-center rounded-md hover:bg-accent sm:hidden"><Search className="size-4" /></button>
          <label className="relative inline-flex size-8 items-center justify-center rounded-md hover:bg-accent" title="Theme">
            <Palette className="size-4" />
            <select aria-label="Theme" value={theme} onChange={(e) => setTheme(e.target.value)} className="absolute inset-0 cursor-pointer opacity-0">
              {THEMES.map((t) => <option key={t} value={t}>{t}</option>)}
            </select>
          </label>
          <button aria-label="Toggle dark mode" onClick={toggle} className="inline-flex size-8 items-center justify-center rounded-md hover:bg-accent">{dark ? <Sun className="size-4" /> : <Moon className="size-4" />}</button>
          <a href="https://github.com/RobbyLaGrav/senova-tools/tree/main/packages/ui" className="hidden h-8 items-center rounded-lg bg-foreground px-3 text-sm font-medium text-background transition hover:opacity-90 sm:inline-flex">GitHub</a>
        </div>
      </div>
      <CommandSearch open={searchOpen} onOpenChange={setSearchOpen} />
    </header>
  )
}

export function Footer() {
  return (
    <footer className="border-t">
      <div className="mx-auto flex max-w-[1400px] flex-col gap-4 px-6 py-10 text-sm text-muted-foreground sm:flex-row sm:items-center sm:justify-between">
        <div className="flex items-center gap-3"><Logo /><span>Built by Senova Systems. Open source under the MIT licence.</span></div>
        <div className="flex gap-5">
          <A href="/docs" className="hover:text-foreground">Docs</A>
          <a href="/llms.txt" className="hover:text-foreground">llms.txt</a>
          <a href="/r/index.json" className="hover:text-foreground">Registry</a>
          <A href="/agents" className="hover:text-foreground">MCP</A>
        </div>
      </div>
    </footer>
  )
}
