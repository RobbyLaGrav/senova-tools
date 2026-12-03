var e=`// SPDX-License-Identifier: MIT
// Copyright (c) 2026 Senova Systems LLC and contributors
"use client"
import * as React from "react"
import { Button as AriaButton } from "react-aria-components"
import { AlertTriangle, Keyboard, X } from "@/components/ui/icons"
import { cn } from "@/lib/utils"
import { kbdVariants } from "@/components/ui/kbd"

export type ShortcutPlatform = "mac" | "other"

/** A recorded hotkey. \`key\` is layout-independent ("K", "1", "ArrowUp", "F5", "Space"). */
export interface Shortcut {
  key: string
  meta?: boolean
  ctrl?: boolean
  alt?: boolean
  shift?: boolean
}

const MODIFIER_KEYS = new Set(["Meta", "Control", "Alt", "Shift", "OS", "AltGraph", "CapsLock", "Fn", "Hyper", "Super"])

/** Serialise to a stable string such as "Meta+Shift+K" (modifier order: Ctrl, Alt, Shift, Meta). */
export function shortcutToString(s: Shortcut | null | undefined): string {
  if (!s) return ""
  return [s.ctrl && "Ctrl", s.alt && "Alt", s.shift && "Shift", s.meta && "Meta", s.key].filter(Boolean).join("+")
}

/** Parse "Meta+Shift+K" (also accepts "Mod", "Cmd", "Option"). "Mod" means Meta on Mac and Ctrl elsewhere. */
export function parseShortcut(text: string, platform: ShortcutPlatform = "mac"): Shortcut | null {
  if (!text) return null
  const parts = text.split("+").map((p) => p.trim()).filter(Boolean)
  const key = parts.pop()
  if (!key) return null
  const s: Shortcut = { key }
  for (const p of parts.map((x) => x.toLowerCase())) {
    if (p === "mod") s[platform === "mac" ? "meta" : "ctrl"] = true
    else if (p === "meta" || p === "cmd" || p === "command" || p === "win" || p === "super") s.meta = true
    else if (p === "ctrl" || p === "control") s.ctrl = true
    else if (p === "alt" || p === "option" || p === "opt") s.alt = true
    else if (p === "shift") s.shift = true
  }
  return s
}

const KEY_GLYPHS: Record<string, string> = {
  ArrowUp: "↑", ArrowDown: "↓", ArrowLeft: "←", ArrowRight: "→", Enter: "↵", Backspace: "⌫", Delete: "⌦", Escape: "Esc",
  Tab: "⇥", Space: "Space", PageUp: "PgUp", PageDown: "PgDn", Home: "Home", End: "End",
}

/** Keys as display labels for a platform: ["⌘", "⇧", "K"] on Mac, ["Ctrl", "Shift", "K"] elsewhere. */
export function shortcutLabels(s: Shortcut, platform: ShortcutPlatform): string[] {
  const mac = platform === "mac"
  const mods = mac
    ? [s.ctrl && "⌃", s.alt && "⌥", s.shift && "⇧", s.meta && "⌘"]
    : [s.ctrl && "Ctrl", s.alt && "Alt", s.shift && "Shift", s.meta && "Win"]
  return [...(mods.filter(Boolean) as string[]), KEY_GLYPHS[s.key] ?? s.key]
}

/** Spoken form, e.g. "Command Shift K". */
export function shortcutSpoken(s: Shortcut, platform: ShortcutPlatform) {
  const mac = platform === "mac"
  return [s.ctrl && "Control", s.alt && (mac ? "Option" : "Alt"), s.shift && "Shift", s.meta && (mac ? "Command" : "Windows"), s.key].filter(Boolean).join(" ")
}

/** Detect the platform in the browser (SSR returns "mac" until mounted). */
export function usePlatform(forced?: ShortcutPlatform): ShortcutPlatform {
  const [p, setP] = React.useState<ShortcutPlatform>(forced ?? "mac")
  React.useEffect(() => {
    if (forced) return setP(forced)
    const ua = (navigator as Navigator & { userAgentData?: { platform?: string } }).userAgentData?.platform ?? navigator.platform ?? navigator.userAgent
    setP(/mac|iphone|ipad|ipod/i.test(ua) ? "mac" : "other")
  }, [forced])
  return p
}

/** Layout-independent key name from a keyboard event (uses \`code\` so ⌥ on Mac doesn't turn K into ˚). */
function keyFromEvent(e: KeyboardEvent): string | null {
  if (MODIFIER_KEYS.has(e.key)) return null
  const c = e.code
  if (/^Key[A-Z]$/.test(c)) return c.slice(3)
  if (/^Digit\\d$/.test(c)) return c.slice(5)
  if (/^Numpad\\d$/.test(c)) return c.slice(6)
  if (/^F\\d{1,2}$/.test(c)) return c
  const named: Record<string, string> = { Minus: "-", Equal: "=", BracketLeft: "[", BracketRight: "]", Backslash: "\\\\", Semicolon: ";", Quote: "'", Comma: ",", Period: ".", Slash: "/", Backquote: "\`", Space: "Space" }
  if (named[c]) return named[c]!
  if (e.key === " ") return "Space"
  return e.key.length === 1 ? e.key.toUpperCase() : e.key
}

export interface ShortcutRecorderProps {
  value?: Shortcut | null
  defaultValue?: Shortcut | null
  onChange?: (shortcut: Shortcut | null) => void
  /** Return the name of an action that already uses this shortcut to show a warning (the value is still accepted). */
  getConflict?: (shortcut: Shortcut) => string | null | undefined
  /** Require at least one modifier (except F-keys). Default true. */
  requireModifier?: boolean
  /** Force glyphs for a platform; detected by default. */
  platform?: ShortcutPlatform
  placeholder?: string
  isDisabled?: boolean
  "aria-label"?: string
  className?: string
}

/**
 * Focus, press "Record" (or Enter) and type a hotkey such as ⌘⇧K. Shows platform-correct glyphs (⌘ ⌥ ⇧ on Mac,
 * Ctrl+Alt+Shift elsewhere), Esc cancels, the × clears, and \`getConflict\` warns when a shortcut is already taken.
 */
export function ShortcutRecorder({ value, defaultValue = null, onChange, getConflict, requireModifier = true, platform: forced, placeholder = "Record shortcut", isDisabled, className, ...props }: ShortcutRecorderProps) {
  const platform = usePlatform(forced)
  const [internal, setInternal] = React.useState<Shortcut | null>(defaultValue)
  const current = value !== undefined ? value : internal
  const [recording, setRecording] = React.useState(false)
  const [held, setHeld] = React.useState<Omit<Shortcut, "key">>({})
  const [hint, setHint] = React.useState<string | null>(null)
  const [justSet, setJustSet] = React.useState(false)
  const btnRef = React.useRef<HTMLButtonElement>(null)

  const commit = (s: Shortcut | null) => {
    if (value === undefined) setInternal(s)
    onChange?.(s)
  }

  React.useEffect(() => {
    if (!recording) return
    const down = (e: KeyboardEvent) => {
      e.preventDefault()
      e.stopPropagation()
      const mods = { meta: e.metaKey, ctrl: e.ctrlKey, alt: e.altKey, shift: e.shiftKey }
      setHeld(mods)
      const key = keyFromEvent(e)
      if (!key) return
      const anyMod = mods.meta || mods.ctrl || mods.alt
      if (key === "Escape" && !anyMod && !mods.shift) {
        setRecording(false)
        setHint(null)
        return
      }
      if ((key === "Backspace" || key === "Delete") && !anyMod && !mods.shift) {
        commit(null)
        setRecording(false)
        setHint(null)
        return
      }
      if (requireModifier && !anyMod && !/^F\\d{1,2}$/.test(key)) {
        setHint(platform === "mac" ? "Add a modifier: ⌘, ⌥ or ⌃" : "Add a modifier: Ctrl or Alt")
        return
      }
      commit({ key, ...Object.fromEntries(Object.entries(mods).filter(([, v]) => v)) })
      setRecording(false)
      setHint(null)
      setJustSet(true)
      window.setTimeout(() => setJustSet(false), 600)
    }
    const up = (e: KeyboardEvent) => {
      e.preventDefault()
      setHeld({ meta: e.metaKey, ctrl: e.ctrlKey, alt: e.altKey, shift: e.shiftKey })
    }
    window.addEventListener("keydown", down, true)
    window.addEventListener("keyup", up, true)
    return () => {
      window.removeEventListener("keydown", down, true)
      window.removeEventListener("keyup", up, true)
    }
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [recording, requireModifier, platform])

  const conflict = current && getConflict ? getConflict(current) : null
  const heldLabels = shortcutLabels({ key: "", ...held }, platform).filter(Boolean)
  const keys = current ? shortcutLabels(current, platform) : []
  const sep = platform === "mac" ? null : "+"

  return (
    <div data-slot="shortcut-recorder" className={cn("inline-flex flex-col gap-1.5", className)}>
      <div
        className={cn(
          "relative flex h-9 min-w-44 items-center rounded-lg border border-input bg-background shadow-xs transition-[border-color,box-shadow]",
          recording && "border-ring ring-[3px] ring-ring/40",
          conflict && !recording && "border-warning",
          isDisabled && "opacity-50",
        )}
      >
        <AriaButton
          ref={btnRef}
          isDisabled={isDisabled}
          aria-label={props["aria-label"] ? \`\${props["aria-label"]}: \${current ? shortcutSpoken(current, platform) : "not set"}\` : undefined}
          aria-description={recording ? "Recording. Press the keys, Escape to cancel, Backspace to clear." : "Press Enter to record a new shortcut."}
          onPress={() => {
            setRecording((r) => !r)
            setHeld({})
            setHint(null)
          }}
          onBlur={() => setRecording(false)}
          className="flex h-full min-w-0 flex-1 cursor-default items-center gap-2 rounded-[inherit] px-2.5 text-left text-sm outline-none data-[focus-visible]:ring-[3px] data-[focus-visible]:ring-ring/40"
        >
          <Keyboard aria-hidden className={cn("size-4 shrink-0 text-muted-foreground", recording && "text-primary")} />
          {recording ? (
            heldLabels.length ? (
              <span className="flex items-center gap-1">
                {heldLabels.map((k) => (
                  <kbd key={k} className={kbdVariants({ size: "sm", variant: "soft" })}>{k}</kbd>
                ))}
                <span className="animate-blink text-muted-foreground">…</span>
              </span>
            ) : (
              <span className="flex items-center gap-2 text-muted-foreground">
                <span className="relative flex size-2">
                  <span className="absolute inset-0 animate-ping rounded-full bg-primary/60" />
                  <span className="relative size-2 rounded-full bg-primary" />
                </span>
                Press keys…
              </span>
            )
          ) : current ? (
            <span className={cn("flex items-center gap-1 transition-transform duration-300 ease-spring", justSet && "scale-105")}>
              {keys.map((k, i) => (
                <React.Fragment key={i}>
                  {i > 0 && sep ? <span aria-hidden className="text-xs text-muted-foreground">{sep}</span> : null}
                  <kbd className={kbdVariants({ size: "sm" })}>{k}</kbd>
                </React.Fragment>
              ))}
            </span>
          ) : (
            <span className="text-muted-foreground">{placeholder}</span>
          )}
        </AriaButton>
        {current && !recording ? (
          <AriaButton
            aria-label="Clear shortcut"
            isDisabled={isDisabled}
            onPress={() => {
              commit(null)
              btnRef.current?.focus()
            }}
            className="mr-1 flex size-7 shrink-0 cursor-default items-center justify-center rounded-md text-muted-foreground outline-none transition-colors data-[hovered]:bg-accent data-[hovered]:text-foreground data-[focus-visible]:ring-2 data-[focus-visible]:ring-ring"
          >
            <X aria-hidden className="size-3.5" />
          </AriaButton>
        ) : null}
      </div>
      <div aria-live="polite" className="min-h-4 text-xs">
        {hint && recording ? <span className="text-muted-foreground">{hint}</span> : null}
        {conflict && !recording ? (
          <span className="flex items-center gap-1 font-medium text-warning">
            <AlertTriangle aria-hidden className="size-3.5" /> Also used by “{conflict}”
          </span>
        ) : null}
      </div>
    </div>
  )
}
`;export{e as default};