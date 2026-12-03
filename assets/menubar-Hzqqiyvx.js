var e=`// SPDX-License-Identifier: MIT
// Copyright (c) 2026 Senova Systems LLC and contributors
import * as React from "react"
import type { Selection } from "react-aria-components"
import { ClipboardPaste, Copy, FilePlus, FolderOpen, Printer, Redo2, Save, Scissors, Search, Undo2 } from "@/components/ui/icons"
import {
  Menubar,
  MenubarContent,
  MenubarItem,
  MenubarMenu,
  MenubarPopover,
  MenubarSection,
  MenubarSeparator,
  MenubarSubmenuTrigger,
} from "@/components/ui/menubar"
import type { Meta } from "@/lib/meta"

export const meta = {
  title: "Menubar",
  description: "Desktop-app style File / Edit / View menubar where arrow keys move between menus, even while one is open.",
  category: "Overlays",
  tags: ["menu bar", "application menu", "file menu", "desktop"],
  agent: "Use for document-style apps with many commands. Children are MenubarMenu (label + MenubarContent). Items, sections, submenus and checkbox/radio sections come from Menu. For a single dropdown use Menu; for a command search use Command.",
} satisfies Meta

export default function Example() {
  const [panels, setPanels] = React.useState<Selection>(new Set(["sidebar", "minimap"]))
  const [zoom, setZoom] = React.useState<Selection>(new Set(["100"]))
  return (
    <div className="flex w-full max-w-2xl flex-col items-center gap-4">
      <Menubar>
        <MenubarMenu label="File">
          <MenubarContent aria-label="File">
            <MenubarItem icon={<FilePlus />} shortcut="⌘N">New document</MenubarItem>
            <MenubarItem icon={<FolderOpen />} shortcut="⌘O">Open…</MenubarItem>
            <MenubarSubmenuTrigger>
              <MenubarItem>Open recent</MenubarItem>
              <MenubarPopover>
                <MenubarContent aria-label="Recent files">
                  <MenubarItem>Launch plan.md</MenubarItem>
                  <MenubarItem>Pricing research.md</MenubarItem>
                  <MenubarItem>Board update, March.md</MenubarItem>
                </MenubarContent>
              </MenubarPopover>
            </MenubarSubmenuTrigger>
            <MenubarSeparator />
            <MenubarItem icon={<Save />} shortcut="⌘S">Save</MenubarItem>
            <MenubarItem shortcut="⇧⌘S">Save as…</MenubarItem>
            <MenubarSeparator />
            <MenubarItem icon={<Printer />} shortcut="⌘P">Print</MenubarItem>
          </MenubarContent>
        </MenubarMenu>
        <MenubarMenu label="Edit">
          <MenubarContent aria-label="Edit">
            <MenubarItem icon={<Undo2 />} shortcut="⌘Z">Undo</MenubarItem>
            <MenubarItem icon={<Redo2 />} shortcut="⇧⌘Z">Redo</MenubarItem>
            <MenubarSeparator />
            <MenubarItem icon={<Scissors />} shortcut="⌘X">Cut</MenubarItem>
            <MenubarItem icon={<Copy />} shortcut="⌘C">Copy</MenubarItem>
            <MenubarItem icon={<ClipboardPaste />} shortcut="⌘V">Paste</MenubarItem>
            <MenubarSeparator />
            <MenubarItem icon={<Search />} shortcut="⌘F">Find…</MenubarItem>
          </MenubarContent>
        </MenubarMenu>
        <MenubarMenu label="View">
          <MenubarContent aria-label="View">
            <MenubarSection title="Panels" selectionMode="multiple" selectedKeys={panels} onSelectionChange={setPanels}>
              <MenubarItem id="sidebar" shortcut="⌘\\">Sidebar</MenubarItem>
              <MenubarItem id="minimap">Minimap</MenubarItem>
              <MenubarItem id="outline">Outline</MenubarItem>
            </MenubarSection>
            <MenubarSeparator />
            <MenubarSection title="Zoom" selectionMode="single" selectedKeys={zoom} onSelectionChange={setZoom} disallowEmptySelection>
              <MenubarItem id="75">75%</MenubarItem>
              <MenubarItem id="100">100%</MenubarItem>
              <MenubarItem id="125">125%</MenubarItem>
            </MenubarSection>
          </MenubarContent>
        </MenubarMenu>
        <MenubarMenu label="Help">
          <MenubarContent aria-label="Help">
            <MenubarItem shortcut="⌘/">Keyboard shortcuts</MenubarItem>
            <MenubarItem>Release notes</MenubarItem>
            <MenubarItem>Contact support</MenubarItem>
          </MenubarContent>
        </MenubarMenu>
      </Menubar>
      <div className="w-full rounded-xl border bg-card p-6 shadow-xs">
        <p className="font-display text-2xl tracking-tight">Launch plan</p>
        <p className="mt-2 text-sm leading-relaxed text-muted-foreground">
          Open a menu, then use the left and right arrow keys to travel across the bar. Escape returns focus to the trigger.
        </p>
      </div>
    </div>
  )
}
`;export{e as default};