var e=`// SPDX-License-Identifier: MIT
// Copyright (c) 2026 Senova Systems LLC and contributors
"use client"
import * as React from "react"

export interface UseHotkeysOptions {
  /** Turn the binding off without unmounting. Default true. */
  enabled?: boolean
  /** Also fire while focus is in an input, textarea, select or contenteditable. Default false. */
  enableOnFormTags?: boolean
  /** Call preventDefault on match. Default true. */
  preventDefault?: boolean
  /** Listen on keyup instead of keydown. */
  keyup?: boolean
  /** Element to listen on. Default: window. */
  target?: React.RefObject<HTMLElement | null>
}

interface ParsedHotkey { key: string; mod: boolean; ctrl: boolean; meta: boolean; alt: boolean; shift: boolean | null }

const ALIASES: Record<string, string> = {
  esc: "escape", return: "enter", space: " ", spacebar: " ", up: "arrowup", down: "arrowdown",
  left: "arrowleft", right: "arrowright", del: "delete", plus: "+", comma: ",", slash: "/",
}

/** True on Apple platforms, where "mod" means ⌘ instead of Ctrl. */
export function isApplePlatform() {
  if (typeof navigator === "undefined") return false
  const p = (navigator as Navigator & { userAgentData?: { platform?: string } }).userAgentData?.platform ?? navigator.platform ?? ""
  return /mac|iphone|ipad|ipod/i.test(p)
}

/** Parse "mod+k", "shift+?", "ctrl+alt+delete" into a structured hotkey. */
export function parseHotkey(combo: string): ParsedHotkey {
  const parts = combo.toLowerCase().trim().split(/\\+(?!$)/).map((p) => p.trim())
  const hk: ParsedHotkey = { key: "", mod: false, ctrl: false, meta: false, alt: false, shift: false }
  for (const part of parts) {
    if (part === "mod") hk.mod = true
    else if (part === "ctrl" || part === "control") hk.ctrl = true
    else if (part === "meta" || part === "cmd" || part === "command" || part === "super") hk.meta = true
    else if (part === "alt" || part === "option" || part === "opt") hk.alt = true
    else if (part === "shift") hk.shift = true
    else hk.key = ALIASES[part] ?? part
  }
  // Shifted symbols ("?", "!", "+") already encode shift in event.key, so don't require an exact match.
  if (hk.key.length === 1 && !/[a-z0-9]/.test(hk.key)) hk.shift = null
  return hk
}

function matches(hk: ParsedHotkey, e: KeyboardEvent, apple: boolean) {
  const key = e.key.toLowerCase()
  const code = e.code.toLowerCase()
  const keyOk = key === hk.key || code === "key" + hk.key || code === "digit" + hk.key
  if (!keyOk) return false
  const wantMeta = hk.meta || (hk.mod && apple)
  const wantCtrl = hk.ctrl || (hk.mod && !apple)
  if (e.metaKey !== wantMeta || e.ctrlKey !== wantCtrl || e.altKey !== hk.alt) return false
  if (hk.shift !== null && e.shiftKey !== hk.shift) return false
  return true
}

function isTyping(e: KeyboardEvent) {
  const el = (e.composedPath?.()[0] ?? e.target) as HTMLElement | null
  if (!el || !(el instanceof HTMLElement)) return false
  return el.isContentEditable || /^(input|textarea|select)$/i.test(el.tagName)
}

/**
 * Bind keyboard shortcuts. \`keys\` is one combo or a comma-separated list ("mod+k, /").
 * "mod" is ⌘ on macOS and Ctrl elsewhere. Ignored while typing in form fields unless \`enableOnFormTags\`.
 */
export function useHotkeys(keys: string, callback: (event: KeyboardEvent, combo: string) => void, options: UseHotkeysOptions = {}) {
  const { enabled = true, enableOnFormTags = false, preventDefault = true, keyup = false, target } = options
  const cb = React.useRef(callback)
  React.useLayoutEffect(() => { cb.current = callback })

  React.useEffect(() => {
    if (!enabled) return
    const apple = isApplePlatform()
    const combos = keys.split(/,(?!\\s*$)/).map((k) => k.trim()).filter(Boolean)
    const parsed = combos.map((c) => [c, parseHotkey(c)] as const)
    const el: HTMLElement | Window = target?.current ?? window
    const handler = (event: Event) => {
      const e = event as KeyboardEvent
      if (e.isComposing) return
      if (!enableOnFormTags && isTyping(e)) return
      for (const [combo, hk] of parsed) {
        if (matches(hk, e, apple)) {
          if (preventDefault) e.preventDefault()
          cb.current(e, combo)
          return
        }
      }
    }
    const type = keyup ? "keyup" : "keydown"
    el.addEventListener(type, handler)
    return () => el.removeEventListener(type, handler)
  }, [keys, enabled, enableOnFormTags, preventDefault, keyup, target])
}

/** Human label for a combo: "mod+k" → "⌘K" on macOS, "Ctrl K" elsewhere. */
export function formatHotkey(combo: string, apple = isApplePlatform()) {
  const hk = parseHotkey(combo)
  const out: string[] = []
  if (hk.ctrl || (hk.mod && !apple)) out.push(apple ? "⌃" : "Ctrl")
  if (hk.alt) out.push(apple ? "⌥" : "Alt")
  if (hk.shift) out.push(apple ? "⇧" : "Shift")
  if (hk.meta || (hk.mod && apple)) out.push(apple ? "⌘" : "Win")
  const names: Record<string, string> = { escape: "Esc", enter: "↵", " ": "Space", arrowup: "↑", arrowdown: "↓", arrowleft: "←", arrowright: "→" }
  out.push(names[hk.key] ?? (hk.key.length === 1 ? hk.key.toUpperCase() : hk.key[0]!.toUpperCase() + hk.key.slice(1)))
  return apple ? out.join("") : out.join(" ")
}
`;export{e as default};