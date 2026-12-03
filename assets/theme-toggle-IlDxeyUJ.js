var e=`// SPDX-License-Identifier: MIT
// Copyright (c) 2026 Senova Systems LLC and contributors
"use client"
import * as React from "react"
import { SelectionIndicator, ToggleButton, ToggleButtonGroup, type Key } from "react-aria-components"
import { Monitor, Moon, Sun } from "@/components/ui/icons"
import { cn } from "@/lib/utils"

export type Theme = "light" | "dark" | "system"

/** Apply a theme by toggling the \`dark\` class on <html>. Call from event handlers or effects only. */
export function applyTheme(theme: Theme) {
  const dark = theme === "dark" || (theme === "system" && window.matchMedia("(prefers-color-scheme: dark)").matches)
  document.documentElement.classList.toggle("dark", dark)
  document.documentElement.style.colorScheme = dark ? "dark" : "light"
}

/** Read the currently applied theme from <html>. Call in effects or handlers only. */
function readTheme(): Theme {
  return document.documentElement.classList.contains("dark") ? "dark" : "light"
}

function useThemeState(value: Theme | undefined, defaultValue: Theme | undefined, onChange?: (t: Theme) => void) {
  const [internal, setInternal] = React.useState<Theme>(defaultValue ?? "system")
  const [ready, setReady] = React.useState(defaultValue != null)
  React.useEffect(() => {
    if (value == null && defaultValue == null) { setInternal(readTheme()); setReady(true) }
    // Stay in sync when something else (another toggle) flips the class.
    const mo = new MutationObserver(() => {
      const t = readTheme()
      const systemDark = window.matchMedia("(prefers-color-scheme: dark)").matches
      setInternal((prev) => (prev === "system" && systemDark === (t === "dark") ? "system" : t))
    })
    mo.observe(document.documentElement, { attributes: true, attributeFilter: ["class"] })
    return () => mo.disconnect()
  }, [value, defaultValue])
  const theme = value ?? internal
  const set = (t: Theme) => {
    applyTheme(t)
    if (value == null) setInternal(t)
    onChange?.(t)
  }
  return [theme, set, value != null || ready] as const
}

const OPTIONS: { id: Theme; label: string; icon: React.ReactNode }[] = [
  { id: "light", label: "Light", icon: <Sun /> },
  { id: "dark", label: "Dark", icon: <Moon /> },
  { id: "system", label: "System", icon: <Monitor /> },
]

export interface ThemeToggleProps {
  /** Controlled theme. */
  theme?: Theme
  /** Initial theme when uncontrolled. Defaults to whatever <html> currently shows. */
  defaultTheme?: Theme
  onThemeChange?: (theme: Theme) => void
  /** Show text labels next to icons. */
  showLabels?: boolean
  size?: "sm" | "md"
  className?: string
}

/**
 * Light / dark / system segmented switch with an animated thumb. Toggles the \`dark\` class on <html> when changed.
 * Pair \`onThemeChange\` with your own persistence (localStorage, cookie).
 */
export function ThemeToggle({ theme, defaultTheme, onThemeChange, showLabels, size = "md", className }: ThemeToggleProps) {
  const [current, setTheme, ready] = useThemeState(theme, defaultTheme, onThemeChange)
  return (
    <ToggleButtonGroup
      aria-label="Color theme"
      selectionMode="single"
      disallowEmptySelection
      selectedKeys={ready ? [current] : []}
      onSelectionChange={(keys: Set<Key>) => { const k = [...keys][0]; if (k) setTheme(k as Theme) }}
      className={cn("inline-flex w-fit items-center gap-0.5 rounded-full border bg-muted/60 p-0.5", className)}
    >
      {OPTIONS.map((o) => (
        <ToggleButton
          key={o.id}
          id={o.id}
          aria-label={showLabels ? undefined : o.label}
          className={cn(
            "relative inline-flex cursor-default items-center justify-center gap-1.5 rounded-full font-medium text-muted-foreground outline-none transition-colors",
            "data-[hovered]:text-foreground data-[selected]:text-foreground data-[focus-visible]:ring-2 data-[focus-visible]:ring-ring",
            size === "sm" ? "h-7 px-2 text-xs [&_svg]:size-3.5" : "h-8 px-2.5 text-sm [&_svg]:size-4",
            !showLabels && (size === "sm" ? "w-7 px-0" : "w-8 px-0"),
          )}
        >
          <SelectionIndicator className="absolute inset-0 -z-0 rounded-full bg-background shadow-sm ring-1 ring-border transition-[translate,width] dark:bg-white/12 dark:ring-white/10 duration-300 ease-out-expo" />
          <span className="relative z-10 flex items-center gap-1.5">{o.icon}{showLabels ? o.label : null}</span>
        </ToggleButton>
      ))}
    </ToggleButtonGroup>
  )
}

export interface ThemeToggleButtonProps {
  className?: string
  size?: "sm" | "md" | "lg"
  onThemeChange?: (theme: Theme) => void
}

/** Icon-only button that flips between light and dark with a sun/moon rotation. */
export function ThemeToggleButton({ className, size = "md", onThemeChange }: ThemeToggleButtonProps) {
  const [dark, setDark] = React.useState(false)
  React.useEffect(() => {
    setDark(readTheme() === "dark")
    const mo = new MutationObserver(() => setDark(readTheme() === "dark"))
    mo.observe(document.documentElement, { attributes: true, attributeFilter: ["class"] })
    return () => mo.disconnect()
  }, [])
  return (
    <ToggleButton
      aria-label="Dark mode"
      isSelected={dark}
      onChange={(next) => { applyTheme(next ? "dark" : "light"); setDark(next); onThemeChange?.(next ? "dark" : "light") }}
      className={cn(
        "relative inline-flex shrink-0 cursor-default items-center justify-center overflow-hidden rounded-lg border border-input bg-background text-foreground shadow-xs outline-none transition-[background-color,transform]",
        "data-[hovered]:bg-accent data-[pressed]:scale-95 data-[focus-visible]:ring-[3px] data-[focus-visible]:ring-ring",
        size === "sm" ? "size-8 [&_svg]:size-4" : size === "lg" ? "size-10 [&_svg]:size-5" : "size-9 [&_svg]:size-4",
        className,
      )}
    >
      <Sun aria-hidden className={cn("absolute transition-all duration-500 ease-spring", dark ? "rotate-90 scale-0 opacity-0" : "rotate-0 scale-100 opacity-100")} />
      <Moon aria-hidden className={cn("absolute transition-all duration-500 ease-spring", dark ? "rotate-0 scale-100 opacity-100" : "-rotate-90 scale-0 opacity-0")} />
    </ToggleButton>
  )
}
`;export{e as default};