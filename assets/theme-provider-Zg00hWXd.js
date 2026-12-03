var e=`// SPDX-License-Identifier: MIT
// Copyright (c) 2026 Senova Systems LLC and contributors
"use client"
import * as React from "react"
import { cn } from "@/lib/utils"

export const THEMES = ["senova", "ink", "ocean", "forest", "violet", "rose", "amber"] as const
export type Theme = (typeof THEMES)[number]
export type ThemeMode = "light" | "dark" | "system"

export interface ThemeContextValue {
  /** The chosen mode, including "system". */
  mode: ThemeMode
  /** What is actually showing: "light" or "dark". */
  resolvedMode: "light" | "dark"
  setMode: (mode: ThemeMode) => void
  /** Flip between light and dark (leaves "system"). */
  toggleMode: () => void
  /** Brand theme, applied as data-theme. */
  theme: Theme
  setTheme: (theme: Theme) => void
  themes: readonly Theme[]
}

const ThemeContext = React.createContext<ThemeContextValue | null>(null)

export interface ThemeProviderProps {
  children: React.ReactNode
  /** Default "system". */
  defaultMode?: ThemeMode
  /** Default "senova". */
  defaultTheme?: Theme
  /** localStorage keys. Set to null to disable persistence. */
  modeStorageKey?: string | null
  themeStorageKey?: string | null
  /**
   * Apply to a wrapping element instead of <html>: for previews, embedded widgets and docs. The wrapper gets
   * the \`dark\` class, \`data-theme\`, and the background/foreground colours.
   */
  scoped?: boolean
  /** Class for the scoped wrapper. */
  className?: string
  /** Suppress CSS transitions for one frame while switching so colours don't animate. Default true. */
  disableTransitionOnChange?: boolean
}

function read(key: string | null | undefined) {
  if (!key) return null
  try { return window.localStorage.getItem(key) } catch { return null }
}
function write(key: string | null | undefined, value: string) {
  if (!key) return
  try { window.localStorage.setItem(key, value) } catch { /* private mode */ }
}

function pauseTransitions() {
  const style = document.createElement("style")
  style.textContent = "*,*::before,*::after{transition:none!important}"
  document.head.appendChild(style)
  return () => { window.getComputedStyle(document.body); requestAnimationFrame(() => style.remove()) }
}

/**
 * Light / dark / system mode with persistence plus brand themes (senova, ink, ocean, forest, violet, rose, amber).
 * Wrap the app once; read and change it anywhere with useThemeMode(). Add <ThemeScript /> to <head> to avoid a flash.
 */
export function ThemeProvider({
  children, defaultMode = "system", defaultTheme = "senova", modeStorageKey = "senova-mode", themeStorageKey = "senova-theme",
  scoped, className, disableTransitionOnChange = true,
}: ThemeProviderProps) {
  const [mode, setModeState] = React.useState<ThemeMode>(defaultMode)
  const [theme, setThemeState] = React.useState<Theme>(defaultTheme)
  const [systemDark, setSystemDark] = React.useState(false)
  const mounted = React.useRef(false)

  // Hydrate from storage and follow the OS setting.
  React.useEffect(() => {
    const m = read(modeStorageKey)
    if (m === "light" || m === "dark" || m === "system") setModeState(m)
    const t = read(themeStorageKey)
    if (t && (THEMES as readonly string[]).includes(t)) setThemeState(t as Theme)
    const mql = window.matchMedia("(prefers-color-scheme: dark)")
    setSystemDark(mql.matches)
    const onChange = (e: MediaQueryListEvent) => setSystemDark(e.matches)
    mql.addEventListener("change", onChange)
    const onStorage = (e: StorageEvent) => {
      if (e.key === modeStorageKey && (e.newValue === "light" || e.newValue === "dark" || e.newValue === "system")) setModeState(e.newValue)
      if (e.key === themeStorageKey && e.newValue && (THEMES as readonly string[]).includes(e.newValue)) setThemeState(e.newValue as Theme)
    }
    window.addEventListener("storage", onStorage)
    return () => { mql.removeEventListener("change", onChange); window.removeEventListener("storage", onStorage) }
  }, [modeStorageKey, themeStorageKey])

  const resolvedMode: "light" | "dark" = mode === "system" ? (systemDark ? "dark" : "light") : mode

  // Apply to <html> unless scoped.
  React.useLayoutEffect(() => {
    if (scoped) return
    const root = document.documentElement
    const restore = disableTransitionOnChange && mounted.current ? pauseTransitions() : null
    root.classList.toggle("dark", resolvedMode === "dark")
    root.style.colorScheme = resolvedMode
    if (theme === "senova") delete root.dataset.theme
    else root.dataset.theme = theme
    restore?.()
    mounted.current = true
  }, [resolvedMode, theme, scoped, disableTransitionOnChange])

  const value = React.useMemo<ThemeContextValue>(() => ({
    mode, resolvedMode, theme, themes: THEMES,
    setMode: (m) => { setModeState(m); write(modeStorageKey, m) },
    toggleMode: () => { const m = resolvedMode === "dark" ? "light" : "dark"; setModeState(m); write(modeStorageKey, m) },
    setTheme: (t) => { setThemeState(t); write(themeStorageKey, t) },
  }), [mode, resolvedMode, theme, modeStorageKey, themeStorageKey])

  return (
    <ThemeContext.Provider value={value}>
      {scoped ? (
        <div
          data-slot="theme-scope"
          data-theme={theme === "senova" ? undefined : theme}
          className={cn(resolvedMode === "dark" && "dark", "bg-background text-foreground", className)}
          style={{ colorScheme: resolvedMode }}
        >
          {children}
        </div>
      ) : children}
    </ThemeContext.Provider>
  )
}

/** Read and change the colour mode and brand theme. Must be used inside ThemeProvider. */
export function useThemeMode(): ThemeContextValue {
  const ctx = React.useContext(ThemeContext)
  if (!ctx) throw new Error("useThemeMode must be used inside <ThemeProvider>.")
  return ctx
}

/** Inline script source that applies the saved mode and theme before first paint. */
export function themeScript(modeKey = "senova-mode", themeKey = "senova-theme", defaultMode: ThemeMode = "system") {
  return \`(function(){try{var d=document.documentElement,m=localStorage.getItem(\${JSON.stringify(modeKey)})||\${JSON.stringify(defaultMode)},t=localStorage.getItem(\${JSON.stringify(themeKey)});var k=m==="dark"||(m==="system"&&matchMedia("(prefers-color-scheme: dark)").matches);d.classList.toggle("dark",k);d.style.colorScheme=k?"dark":"light";if(t&&t!=="senova")d.dataset.theme=t}catch(e){}})()\`
}

/** Render in <head> (server-rendered apps) to prevent a flash of the wrong theme. Pass the same keys as the provider. */
export function ThemeScript({ modeStorageKey = "senova-mode", themeStorageKey = "senova-theme", defaultMode = "system" }: { modeStorageKey?: string; themeStorageKey?: string; defaultMode?: ThemeMode }) {
  return <script suppressHydrationWarning dangerouslySetInnerHTML={{ __html: themeScript(modeStorageKey, themeStorageKey, defaultMode) }} />
}
`;export{e as default};