var e=`// SPDX-License-Identifier: MIT
// Copyright (c) 2026 Senova Systems LLC and contributors
import { Search } from "@/components/ui/icons"
import { Kbd, KbdCombo } from "@/components/ui/kbd"
import type { Meta } from "@/lib/meta"

export const meta = {
  title: "Kbd",
  description: "Keyboard keys and shortcut combos with symbol mapping and spoken labels for screen readers.",
  category: "Typography",
  tags: ["keyboard", "shortcut", "hotkey", "key", "command"],
  agent: "Use Kbd for one key and KbdCombo for shortcuts (keys={['mod','K']}); names like mod, shift, enter, alt become ⌘ ⇧ ↵ ⌥. variant: outline (default), soft, ghost, inverted (on coloured backgrounds). Display only: it does not bind the shortcut.",
} satisfies Meta

const SHORTCUTS = [
  { label: "Open command menu", keys: ["mod", "K"] },
  { label: "New issue", keys: ["C"] },
  { label: "Toggle sidebar", keys: ["mod", "shift", "S"] },
  { label: "Send message", keys: ["mod", "enter"] },
  { label: "Move between panes", keys: ["alt", "left"] },
]

export default function Example() {
  return (
    <div className="flex w-full max-w-md flex-col gap-6">
      <div className="flex h-10 items-center gap-2 rounded-lg border bg-background px-3 text-sm text-muted-foreground shadow-xs">
        <Search className="size-4" />
        <span className="flex-1">Search docs…</span>
        <KbdCombo keys={["mod", "K"]} size="sm" />
      </div>
      <div className="divide-y rounded-xl border bg-card">
        {SHORTCUTS.map((s) => (
          <div key={s.label} className="flex items-center justify-between px-4 py-2.5 text-sm">
            <span>{s.label}</span>
            <KbdCombo keys={s.keys} />
          </div>
        ))}
      </div>
      <div className="flex flex-wrap items-center justify-center gap-3 text-sm text-muted-foreground">
        <span className="inline-flex items-center gap-1.5">Press <Kbd>Esc</Kbd> to close</span>
        <KbdCombo keys={["Ctrl", "Shift", "P"]} separator="+" variant="soft" />
        <Kbd size="lg">↵</Kbd>
      </div>
    </div>
  )
}
`;export{e as default};