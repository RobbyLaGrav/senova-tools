var e=`// SPDX-License-Identifier: MIT
// Copyright (c) 2026 Senova Systems LLC and contributors
import * as React from "react"
import type { Selection } from "react-aria-components"
import { Archive, ChevronDown, Copy, FileText, Link2, Mail, MessageSquare, MoreHorizontal, Pencil, Share2, Star, Trash2, UserPlus } from "@/components/ui/icons"
import { Button } from "@/components/ui/button"
import { Menu, MenuItem, MenuPopover, MenuSection, MenuSeparator, MenuTrigger, SubmenuTrigger } from "@/components/ui/menu"
import type { Meta } from "@/lib/meta"

export const meta = {
  title: "Menu",
  description: "Dropdown menu with sections, icons, shortcut hints, submenus, checkbox and radio items and a destructive action.",
  category: "Overlays",
  tags: ["dropdown", "actions", "submenu", "kebab", "more"],
  agent: "Wrap a Button and <MenuPopover><Menu>...</Menu></MenuPopover> in <MenuTrigger>. Use MenuItem with icon/shortcut/variant='destructive' and onAction. For checkbox/radio items put them in a MenuSection with selectionMode and selectedKeys. Nest with SubmenuTrigger. For choosing a value in a form use Select instead.",
} satisfies Meta

export default function Example() {
  const [view, setView] = React.useState<Selection>(new Set(["comfortable"]))
  const [show, setShow] = React.useState<Selection>(new Set(["avatars", "labels"]))
  const [last, setLast] = React.useState<string | null>(null)

  return (
    <div className="flex flex-col items-center gap-5">
      <div className="flex items-center gap-3">
        <MenuTrigger>
          <Button variant="outline">
            Actions <ChevronDown className="text-muted-foreground" />
          </Button>
          <MenuPopover>
            <Menu onAction={(k) => setLast(String(k))} aria-label="Document actions">
              <MenuSection>
                <MenuItem id="edit" icon={<Pencil />} shortcut="⌘E">Edit</MenuItem>
                <MenuItem id="duplicate" icon={<Copy />} shortcut="⌘D">Duplicate</MenuItem>
                <MenuItem id="favorite" icon={<Star />}>Add to favorites</MenuItem>
              </MenuSection>
              <MenuSeparator />
              <MenuSection>
                <SubmenuTrigger>
                  <MenuItem id="share" icon={<Share2 />}>Share</MenuItem>
                  <MenuPopover>
                    <Menu onAction={(k) => setLast(String(k))} aria-label="Share">
                      <MenuItem id="invite" icon={<UserPlus />}>Invite people…</MenuItem>
                      <MenuItem id="copy-link" icon={<Link2 />} shortcut="⌘L">Copy link</MenuItem>
                      <MenuSeparator />
                      <MenuItem id="email" icon={<Mail />}>Email</MenuItem>
                      <MenuItem id="slack" icon={<MessageSquare />}>Post to channel</MenuItem>
                    </Menu>
                  </MenuPopover>
                </SubmenuTrigger>
                <MenuItem id="export" icon={<FileText />} description="Markdown, PDF or HTML">Export</MenuItem>
                <MenuItem id="archive" icon={<Archive />}>Archive</MenuItem>
              </MenuSection>
              <MenuSeparator />
              <MenuItem id="delete" icon={<Trash2 />} shortcut="⌫" variant="destructive">Delete</MenuItem>
            </Menu>
          </MenuPopover>
        </MenuTrigger>

        <MenuTrigger>
          <Button variant="ghost" size="icon" aria-label="View options">
            <MoreHorizontal />
          </Button>
          <MenuPopover placement="bottom end">
            <Menu aria-label="View options">
              <MenuSection title="Density" selectionMode="single" selectedKeys={view} onSelectionChange={setView} disallowEmptySelection>
                <MenuItem id="compact">Compact</MenuItem>
                <MenuItem id="comfortable">Comfortable</MenuItem>
                <MenuItem id="spacious">Spacious</MenuItem>
              </MenuSection>
              <MenuSeparator />
              <MenuSection title="Show" selectionMode="multiple" selectedKeys={show} onSelectionChange={setShow}>
                <MenuItem id="avatars">Avatars</MenuItem>
                <MenuItem id="labels">Labels</MenuItem>
                <MenuItem id="estimates">Estimates</MenuItem>
              </MenuSection>
            </Menu>
          </MenuPopover>
        </MenuTrigger>
      </div>
      <p className="h-5 text-sm text-muted-foreground" aria-live="polite">
        {last ? <>Last action: <span className="font-medium text-foreground">{last}</span></> : "Open a menu and pick an action."}
      </p>
    </div>
  )
}
`;export{e as default};