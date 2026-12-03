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

const FOOTER_COLUMNS: { title: string; links: { href: string; label: string; raw?: boolean }[] }[] = [
  { title: "Library", links: [{ href: "/components", label: "Components" }, { href: "/blocks", label: "Blocks" }, { href: "/templates", label: "Templates" }, { href: "/icons", label: "Icons" }, { href: "/themes", label: "Theme builder" }] },
  { title: "Docs", links: [{ href: "/docs/installation", label: "Installation" }, { href: "/docs/theming", label: "Theming" }, { href: "/docs/accessibility", label: "Accessibility" }, { href: "/docs/registry", label: "Registry and CLI" }, { href: "/docs/contributing", label: "Contributing" }] },
  { title: "For agents", links: [{ href: "/agents", label: "MCP server" }, { href: "/llms.txt", label: "llms.txt", raw: true }, { href: "/llms-full.txt", label: "llms-full.txt", raw: true }, { href: "/catalog.json", label: "catalog.json", raw: true }, { href: "/r/index.json", label: "Registry index", raw: true }] },
]

export function Footer({ counts }: { counts?: { components: number; blocks: number; icons: number } }) {
  return (
    <footer className="border-t bg-background/70 backdrop-blur-sm">
      <div className="mx-auto grid max-w-[1400px] gap-10 px-6 py-14 md:grid-cols-[1.4fr_repeat(3,1fr)]">
        <div className="max-w-sm">
          <Logo />
          <p className="mt-4 text-sm leading-relaxed text-muted-foreground">Open-source React components, blocks and icons on React Aria and Tailwind CSS v4. Copy the source, keep it, change it.</p>
          {counts ? (
            <dl className="mt-6 flex gap-6 text-sm">
              {([["components", counts.components], ["blocks", counts.blocks], ["icons", counts.icons]] as const).map(([l, n]) => (
                <div key={l}><dd className="text-xl font-semibold tabular-nums tracking-tight text-foreground">{n}</dd><dt className="text-xs text-muted-foreground">{l}</dt></div>
              ))}
            </dl>
          ) : null}
        </div>
        {FOOTER_COLUMNS.map((c) => (
          <nav key={c.title} aria-label={c.title}>
            <h2 className="text-xs font-semibold uppercase tracking-wider text-muted-foreground">{c.title}</h2>
            <ul className="mt-4 space-y-2.5 text-sm">
              {c.links.map((l) => (
                <li key={l.href}>{l.raw ? <a href={withBase(l.href)} className="text-foreground/80 transition-colors hover:text-foreground">{l.label}</a> : <A href={l.href} className="text-foreground/80 transition-colors hover:text-foreground">{l.label}</A>}</li>
              ))}
            </ul>
          </nav>
        ))}
      </div>
      <div className="border-t">
        <div className="mx-auto flex max-w-[1400px] flex-col gap-2 px-6 py-5 text-xs text-muted-foreground sm:flex-row sm:items-center sm:justify-between">
          <span>© 2026 Senova Systems LLC. Code under the MIT licence.</span>
          <span>Built with Senova UI, of course.</span>
        </div>
      </div>
    </footer>
  )
}
