var e=`// SPDX-License-Identifier: MIT
// Copyright (c) 2026 Senova Systems LLC and contributors
"use client"
import * as React from "react"
import { Keyboard, SearchX } from "@/components/ui/icons"
import { cn } from "@/lib/utils"
import { DialogBody, DialogContent, DialogDescription, DialogHeader, DialogTitle } from "@/components/ui/dialog"
import { KbdCombo } from "@/components/ui/kbd"
import { SearchField } from "@/components/ui/search-field"

export interface ShortcutEntry {
  label: string
  /**
   * Keys in order. Lowercase names become platform glyphs: "mod" (⌘ on Mac, Ctrl elsewhere), "shift", "alt", "ctrl",
   * "enter", "up"… Use "then" between keys for sequences: ["G", "then", "I"].
   */
  keys: string[]
  /** Extra words that should match in search. */
  keywords?: string[]
}

export interface ShortcutGroup {
  title: string
  shortcuts: ShortcutEntry[]
}

export interface KeyboardShortcutsDialogProps {
  groups: ShortcutGroup[]
  isOpen?: boolean
  defaultOpen?: boolean
  onOpenChange?: (open: boolean) => void
  /** Key that opens the dialog from anywhere (ignored while typing in a field). Default "?". Pass null to disable. */
  hotkey?: string | null
  /** Force glyphs for a platform; detected by default. */
  platform?: "mac" | "other"
  title?: React.ReactNode
  description?: React.ReactNode
  className?: string
}

function isTyping(el: Element | null) {
  if (!el) return false
  const h = el as HTMLElement
  return h.isContentEditable || /^(INPUT|TEXTAREA|SELECT)$/.test(h.tagName) || h.getAttribute("role") === "textbox"
}

/** Map portable key names to what this platform shows. */
function platformKeys(keys: string[], mac: boolean) {
  if (mac) return keys
  const names: Record<string, string> = { mod: "Ctrl", cmd: "Ctrl", meta: "Win", ctrl: "Ctrl", alt: "Alt", option: "Alt", shift: "Shift" }
  return keys.map((k) => names[k] ?? k)
}

/**
 * A searchable cheat sheet of keyboard shortcuts, grouped by area, that opens with "?" anywhere on the page (not while
 * typing). Keys render with platform-aware glyphs via KbdCombo: ⌘ ⌥ ⇧ on Mac, Ctrl/Alt/Shift elsewhere.
 */
export function KeyboardShortcutsDialog({ groups, isOpen, defaultOpen = false, onOpenChange, hotkey = "?", platform, title = "Keyboard shortcuts", description, className }: KeyboardShortcutsDialogProps) {
  const [internal, setInternal] = React.useState(defaultOpen)
  const open = isOpen ?? internal
  const setOpen = React.useCallback(
    (o: boolean) => {
      if (isOpen === undefined) setInternal(o)
      onOpenChange?.(o)
    },
    [isOpen, onOpenChange],
  )
  const [query, setQuery] = React.useState("")
  const [mac, setMac] = React.useState(platform ? platform === "mac" : true)
  React.useEffect(() => {
    if (platform) setMac(platform === "mac")
    else setMac(/mac|iphone|ipad/i.test(navigator.platform || navigator.userAgent))
  }, [platform])

  React.useEffect(() => {
    if (!hotkey) return
    const h = (e: KeyboardEvent) => {
      if (e.key !== hotkey || e.metaKey || e.ctrlKey || e.altKey || isTyping(document.activeElement)) return
      e.preventDefault()
      setOpen(true)
    }
    window.addEventListener("keydown", h)
    return () => window.removeEventListener("keydown", h)
  }, [hotkey, setOpen])

  const q = query.trim().toLowerCase()
  const filtered = groups
    .map((g) => ({
      ...g,
      shortcuts: g.shortcuts.filter((s) => !q || [s.label, g.title, ...(s.keywords ?? []), s.keys.join(" ")].join(" ").toLowerCase().includes(q)),
    }))
    .filter((g) => g.shortcuts.length)
  const total = filtered.reduce((a, g) => a + g.shortcuts.length, 0)

  return (
    <DialogContent
      isOpen={open}
      onOpenChange={(o) => {
        setOpen(o)
        if (!o) setQuery("")
      }}
      size="lg"
      className={cn("max-h-[min(40rem,calc(100vh-2rem))]", className)}
    >
      <DialogHeader>
        <DialogTitle className="flex items-center gap-2">
          <Keyboard aria-hidden className="size-5 text-muted-foreground" />
          {title}
        </DialogTitle>
        <DialogDescription>
          {description ?? (
            <>
              Press <KbdCombo keys={["?"]} size="sm" className="mx-0.5 align-middle" /> anytime to open this list.
            </>
          )}
        </DialogDescription>
      </DialogHeader>
      <SearchField aria-label="Search shortcuts" placeholder="Search shortcuts…" value={query} onChange={setQuery} autoFocus />
      <DialogBody className="min-h-40">
        <div aria-live="polite" className="sr-only">{q ? \`\${total} shortcuts found\` : ""}</div>
        {filtered.length ? (
          <div className="columns-1 gap-8 sm:columns-2">
            {filtered.map((g) => (
              <section key={g.title} className="mb-5 break-inside-avoid">
                <h3 className="mb-1.5 text-xs font-medium uppercase tracking-wide text-muted-foreground">{g.title}</h3>
                <dl className="divide-y divide-border/60">
                  {g.shortcuts.map((s) => (
                    <div key={s.label} className="flex items-center justify-between gap-4 py-2 text-sm">
                      <dt className="min-w-0 truncate">{highlight(s.label, q)}</dt>
                      <dd className="flex shrink-0 items-center gap-1">
                        {splitSequence(platformKeys(s.keys, mac)).map((part, i) => (
                          <React.Fragment key={i}>
                            {i > 0 ? <span className="px-0.5 text-xs text-muted-foreground">then</span> : null}
                            <KbdCombo keys={part} size="sm" separator={mac ? undefined : "+"} />
                          </React.Fragment>
                        ))}
                      </dd>
                    </div>
                  ))}
                </dl>
              </section>
            ))}
          </div>
        ) : (
          <div className="flex flex-col items-center gap-2 py-10 text-center text-sm text-muted-foreground">
            <SearchX aria-hidden className="size-6" />
            No shortcut matches “{query}”
          </div>
        )}
      </DialogBody>
    </DialogContent>
  )
}

function splitSequence(keys: string[]) {
  const out: string[][] = [[]]
  keys.forEach((k) => (k === "then" ? out.push([]) : out[out.length - 1]!.push(k)))
  return out.filter((p) => p.length)
}

function highlight(text: string, q: string) {
  if (!q) return text
  const i = text.toLowerCase().indexOf(q)
  if (i < 0) return text
  return (
    <>
      {text.slice(0, i)}
      <mark className="rounded-sm bg-primary/15 text-foreground">{text.slice(i, i + q.length)}</mark>
      {text.slice(i + q.length)}
    </>
  )
}
`;export{e as default};