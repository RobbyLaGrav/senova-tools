var e=`// SPDX-License-Identifier: MIT
// Copyright (c) 2026 Senova Systems LLC and contributors
import * as React from "react"
import { Button } from "@/components/ui/button"
import { Keyboard } from "@/components/ui/icons"
import { Kbd } from "@/components/ui/kbd"
import { KeyboardShortcutsDialog, type ShortcutGroup } from "@/components/ui/keyboard-shortcuts-dialog"
import type { Meta } from "@/lib/meta"

export const meta = {
  title: "Keyboard Shortcuts Dialog",
  description: "A searchable cheat sheet of shortcuts grouped by area that opens with “?” and shows platform-aware key glyphs.",
  category: "Overlays",
  tags: ["keyboard shortcuts", "hotkeys", "cheat sheet", "help", "keybindings", "question mark"],
  agent: "Mount once per app with \`groups\` ({ title, shortcuts: [{ label, keys }] }); it listens for \`hotkey\` ('?' by default, ignored while typing). Keys use portable names: 'mod' becomes ⌘ on Mac and Ctrl elsewhere; use 'then' for sequences like ['G','then','I']. Control with isOpen/onOpenChange to open it from a menu. It only documents shortcuts; bind them yourself.",
} satisfies Meta

const GROUPS: ShortcutGroup[] = [
  { title: "General", shortcuts: [
    { label: "Open command menu", keys: ["mod", "K"], keywords: ["search", "palette"] },
    { label: "Show keyboard shortcuts", keys: ["?"] },
    { label: "Toggle sidebar", keys: ["mod", "["] },
    { label: "Switch theme", keys: ["mod", "shift", "L"], keywords: ["dark", "light"] },
  ] },
  { title: "Navigation", shortcuts: [
    { label: "Go to inbox", keys: ["G", "then", "I"] },
    { label: "Go to projects", keys: ["G", "then", "P"] },
    { label: "Go to settings", keys: ["G", "then", "S"] },
    { label: "Back", keys: ["mod", "["] },
  ] },
  { title: "Issues", shortcuts: [
    { label: "Create issue", keys: ["C"] },
    { label: "Assign to me", keys: ["I"] },
    { label: "Change status", keys: ["S"] },
    { label: "Set priority", keys: ["P"] },
    { label: "Copy issue link", keys: ["mod", "shift", ","], keywords: ["url"] },
  ] },
  { title: "Editor", shortcuts: [
    { label: "Bold", keys: ["mod", "B"] },
    { label: "Italic", keys: ["mod", "I"] },
    { label: "Insert link", keys: ["mod", "K"] },
    { label: "Send comment", keys: ["mod", "enter"] },
  ] },
]

export default function Example() {
  const [open, setOpen] = React.useState(false)
  return (
    <div className="flex flex-col items-center gap-3 text-center">
      <Button variant="outline" onPress={() => setOpen(true)}>
        <Keyboard /> Keyboard shortcuts
      </Button>
      <p className="text-sm text-muted-foreground">
        Or press <Kbd size="sm">?</Kbd> anywhere on this page.
      </p>
      <KeyboardShortcutsDialog groups={GROUPS} isOpen={open} onOpenChange={setOpen} />
    </div>
  )
}
`;export{e as default};