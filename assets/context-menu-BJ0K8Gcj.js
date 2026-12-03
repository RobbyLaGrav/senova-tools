var e=`// SPDX-License-Identifier: MIT
// Copyright (c) 2026 Senova Systems LLC and contributors
import * as React from "react"
import { Copy, Download, ExternalLink, Folder, FolderInput, Pencil, Scissors, Star, Trash2 } from "@/components/ui/icons"
import {
  ContextMenu,
  ContextMenuArea,
  ContextMenuContent,
  ContextMenuItem,
  ContextMenuPopover,
  ContextMenuSection,
  ContextMenuSeparator,
  ContextSubmenuTrigger,
} from "@/components/ui/context-menu"
import type { Meta } from "@/lib/meta"

export const meta = {
  title: "Context Menu",
  description: "Right-click, long-press or Shift+F10 menu that opens at the pointer and shares every style with Menu.",
  category: "Overlays",
  tags: ["right click", "long press", "contextmenu", "actions"],
  agent: "Wrap a target (ContextMenuArea or any focusable element) and a ContextMenuPopover with ContextMenuContent inside ContextMenu. Items, sections and submenus are the Menu components re-exported. Do not hide the only way to do an action in a context menu: also offer it in visible UI.",
} satisfies Meta

export default function Example() {
  const [last, setLast] = React.useState<string | null>(null)
  const [selected, setSelected] = React.useState(false)
  return (
    <div className="flex w-full max-w-md flex-col items-center gap-3">
      <ContextMenu>
        <ContextMenuArea aria-label="Q4 planning file. Open the context menu for actions." aria-pressed={selected} onClick={() => setSelected((s) => !s)} className={\`group w-full border bg-card p-5 shadow-xs data-[pressed]:bg-accent/40 \${selected ? "ring-2 ring-primary/60" : ""}\`}>
          <div className="flex items-center gap-4">
            <div className="flex size-12 items-center justify-center rounded-xl bg-gradient-to-br from-brand-from to-brand-to text-white shadow-md shadow-brand-to/20">
              <Folder className="size-5" />
            </div>
            <div className="min-w-0 flex-1">
              <p className="truncate font-medium tracking-tight">Q4 planning</p>
              <p className="text-sm text-muted-foreground">24 files · Edited 3 hours ago</p>
            </div>
          </div>
          <p className="mt-4 rounded-lg bg-muted/60 px-3 py-2 text-center text-xs text-muted-foreground">
            Right-click, long-press, or focus and press <kbd className="font-sans font-medium text-foreground">Shift F10</kbd>
          </p>
        </ContextMenuArea>
        <ContextMenuPopover>
          <ContextMenuContent aria-label="File actions" onAction={(k) => setLast(String(k))}>
            <ContextMenuSection>
              <ContextMenuItem id="open" icon={<ExternalLink />} shortcut="↵">Open</ContextMenuItem>
              <ContextMenuItem id="rename" icon={<Pencil />} shortcut="F2">Rename</ContextMenuItem>
              <ContextMenuItem id="star" icon={<Star />}>Add to starred</ContextMenuItem>
            </ContextMenuSection>
            <ContextMenuSeparator />
            <ContextMenuSection>
              <ContextMenuItem id="cut" icon={<Scissors />} shortcut="⌘X">Cut</ContextMenuItem>
              <ContextMenuItem id="copy" icon={<Copy />} shortcut="⌘C">Copy</ContextMenuItem>
              <ContextSubmenuTrigger>
                <ContextMenuItem id="move" icon={<FolderInput />}>Move to</ContextMenuItem>
                <ContextMenuPopover>
                  <ContextMenuContent aria-label="Move to" onAction={(k) => setLast(\`move to \${String(k)}\`)}>
                    <ContextMenuItem id="Design">Design</ContextMenuItem>
                    <ContextMenuItem id="Marketing">Marketing</ContextMenuItem>
                    <ContextMenuItem id="Archive">Archive</ContextMenuItem>
                  </ContextMenuContent>
                </ContextMenuPopover>
              </ContextSubmenuTrigger>
              <ContextMenuItem id="download" icon={<Download />}>Download</ContextMenuItem>
            </ContextMenuSection>
            <ContextMenuSeparator />
            <ContextMenuItem id="delete" icon={<Trash2 />} shortcut="⌫" variant="destructive">Move to trash</ContextMenuItem>
          </ContextMenuContent>
        </ContextMenuPopover>
      </ContextMenu>
      <p className="h-5 text-sm text-muted-foreground" aria-live="polite">
        {last ? <>Chose <span className="font-medium text-foreground">{last}</span></> : selected ? "Q4 planning selected. Right-click it for actions." : null}
      </p>
    </div>
  )
}
`;export{e as default};