var e=`// SPDX-License-Identifier: MIT
// Copyright (c) 2026 Senova Systems LLC and contributors
import * as React from "react"
import { useHotkeys, formatHotkey } from "@/hooks/use-hotkeys"
import { TextField } from "@/components/ui/text-field"
import { cn } from "@/lib/utils"
import type { Meta } from "@/lib/meta"

export const meta = {
  title: "useHotkeys",
  description: "Keyboard shortcuts like “mod+k” and “shift+?”, cross-platform, ignored while typing unless you opt in.",
  category: "Hooks",
  tags: ["keyboard", "shortcut", "hotkey", "keybinding", "command", "hook"],
  agent: "useHotkeys('mod+k', handler). 'mod' is ⌘ on macOS and Ctrl elsewhere; comma-separate alternatives ('mod+k, /'). Options: enableOnFormTags, enabled, preventDefault (default true), keyup, target ref. formatHotkey('mod+k') renders ⌘K / Ctrl K.",
} satisfies Meta

const BINDINGS = [
  { combo: "mod+k", label: "Open command menu" },
  { combo: "shift+?", label: "Show shortcuts" },
  { combo: "g", label: "Go to inbox" },
  { combo: "alt+n", label: "New document" },
  { combo: "mod+enter", label: "Send (works in the field)" },
]

function Kbd({ children }: { children: React.ReactNode }) {
  return <kbd className="inline-flex h-6 min-w-6 items-center justify-center rounded-md border border-b-2 bg-muted px-1.5 font-mono text-xs font-medium text-foreground">{children}</kbd>
}

export default function Example() {
  const [last, setLast] = React.useState<{ combo: string; at: number } | null>(null)
  const hit = (_: KeyboardEvent, combo: string) => setLast({ combo, at: Date.now() })
  useHotkeys("mod+k, shift+?, g, alt+n", hit)
  useHotkeys("mod+enter", hit, { enableOnFormTags: true })
  return (
    <div className="grid w-full max-w-2xl gap-5 @xl:grid-cols-[1fr_1fr]">
      <ul className="divide-y rounded-xl border bg-card text-sm shadow-xs">
        {BINDINGS.map((b) => (
          <li
            key={b.combo}
            className={cn("flex items-center justify-between px-4 py-2.5 transition-colors duration-500", last?.combo === b.combo && "bg-primary/10")}
          >
            <span>{b.label}</span>
            <span className="flex gap-1">{formatHotkey(b.combo).split(/(?<=[⌘⌃⌥⇧])|\\s/).filter(Boolean).map((k, i) => <Kbd key={i}>{k}</Kbd>)}</span>
          </li>
        ))}
      </ul>
      <div className="flex flex-col gap-4">
        <div key={last?.at} className="flex h-24 animate-zoom-in flex-col items-center justify-center rounded-xl border border-dashed text-center">
          {last ? (
            <>
              <span className="text-xs text-muted-foreground">Pressed</span>
              <span className="mt-1 font-semibold">{BINDINGS.find((b) => b.combo === last.combo)?.label}</span>
            </>
          ) : (
            <span className="text-sm text-muted-foreground">Try a shortcut</span>
          )}
        </div>
        <TextField label="Message" placeholder="Single keys are ignored here…" description="Shortcuts are paused while typing, except ones that opt in." />
      </div>
    </div>
  )
}
`;export{e as default};