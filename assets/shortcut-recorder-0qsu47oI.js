var e=`// SPDX-License-Identifier: MIT
// Copyright (c) 2026 Senova Systems LLC and contributors
import * as React from "react"
import { Button } from "@/components/ui/button"
import { ConfirmPopover } from "@/components/ui/confirm-popover"
import { RotateCcw } from "@/components/ui/icons"
import { ShortcutRecorder, shortcutToString, type Shortcut } from "@/components/ui/shortcut-recorder"
import type { Meta } from "@/lib/meta"

export const meta = {
  title: "Shortcut Recorder",
  description: "Press keys to record a hotkey like ⌘⇧K, shown with platform-correct glyphs, with clear and a conflict warning.",
  category: "Inputs",
  tags: ["hotkey", "keyboard shortcut", "keybinding", "record", "settings", "accelerator"],
  agent: "Use in settings screens where people customise keyboard shortcuts. Control with \`value\` / \`onChange\` (a Shortcut {key, meta, ctrl, alt, shift}, or null); pass \`getConflict\` to warn about duplicates; \`platform\` forces mac or other glyphs. Store with shortcutToString / parseShortcut. To only display a shortcut use KbdCombo.",
} satisfies Meta

const ACTIONS = [
  { id: "palette", label: "Open command menu", description: "Search actions, files and people" },
  { id: "capture", label: "Quick capture", description: "New note from anywhere" },
  { id: "sidebar", label: "Toggle sidebar", description: "Show or hide navigation" },
  { id: "focus", label: "Focus mode", description: "Hide everything but the editor" },
]

const DEFAULTS: Record<string, Shortcut | null> = {
  palette: { key: "K", meta: true },
  capture: { key: "N", meta: true, shift: true },
  sidebar: { key: "\\\\", meta: true },
  focus: null,
}

export default function Example() {
  const [map, setMap] = React.useState<Record<string, Shortcut | null>>(DEFAULTS)
  const changed = ACTIONS.some((a) => shortcutToString(map[a.id]) !== shortcutToString(DEFAULTS[a.id]))
  return (
    <div className="w-full max-w-xl rounded-2xl border bg-card shadow-xs">
      <div className="flex flex-wrap items-center justify-between gap-4 border-b px-5 py-4">
        <div className="min-w-0 flex-1 basis-56">
          <h3 className="text-sm font-semibold tracking-tight">Keyboard shortcuts</h3>
          <p className="text-xs text-muted-foreground">Click a shortcut, then press the new keys. Esc cancels.</p>
        </div>
        <ConfirmPopover title="Reset all shortcuts?" description="Your custom shortcuts will go back to the defaults." confirmLabel="Reset" onConfirm={() => setMap(DEFAULTS)}>
          <Button variant="ghost" size="sm" isDisabled={!changed}>
            <RotateCcw /> Reset
          </Button>
        </ConfirmPopover>
      </div>
      <ul className="divide-y">
        {ACTIONS.map((a) => (
          <li key={a.id} className="flex flex-wrap items-center justify-between gap-x-4 px-5 pb-1.5 pt-3.5">
            <div className="min-w-0 flex-1 basis-40 pb-2">
              <div className="text-sm font-medium">{a.label}</div>
              <div className="truncate text-xs text-muted-foreground">{a.description}</div>
            </div>
            <ShortcutRecorder
              aria-label={a.label}
              platform="mac"
              value={map[a.id] ?? null}
              onChange={(s) => setMap((m) => ({ ...m, [a.id]: s }))}
              getConflict={(s) => ACTIONS.find((o) => o.id !== a.id && shortcutToString(map[o.id]) === shortcutToString(s))?.label}
              className="w-52 max-w-full"
            />
          </li>
        ))}
      </ul>
    </div>
  )
}
`;export{e as default};