// SPDX-License-Identifier: MIT
// Copyright (c) 2026 Senova Systems LLC and contributors
import * as React from "react"
import { A, usePath } from "@site/router"
import { withBase } from "@site/router"
import { cn } from "@/lib/utils"
import { CommandSearch } from "@site/parts/search"
import { SiteNav } from "@site/brand/site-nav"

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
    <>
      <SiteNav
        pathname={path}
        items={NAV}
        cta={{ href: "/docs/installation", label: "Get started" }}
        dark={dark}
        onToggleDark={toggle}
        onSearch={() => setSearchOpen(true)}
        theme={theme}
        themes={THEMES}
        onTheme={setTheme}
      />
      <CommandSearch open={searchOpen} onOpenChange={setSearchOpen} />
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
