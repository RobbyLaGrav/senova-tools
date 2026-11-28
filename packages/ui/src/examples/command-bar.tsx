// SPDX-License-Identifier: MIT
// Copyright (c) 2026 Senova Systems LLC and contributors
import * as React from "react"
import { GridList, GridListItem, Checkbox, type Selection } from "react-aria-components"
import { Archive, Check, Tag, Trash2, UserPlus } from "@/components/ui/icons"
import { CommandBar, CommandBarAction } from "@/components/ui/command-bar"
import { Avatar } from "@/components/ui/avatar"
import { Badge } from "@/components/ui/badge"
import type { Meta } from "@/lib/meta"

export const meta = {
  title: "Command Bar",
  description: "A floating bulk-action bar that rises when items are selected: count, actions with shortcuts, clear, and Escape to dismiss.",
  category: "Navigation",
  tags: ["command bar", "bulk actions", "selection bar", "action bar", "floating toolbar", "batch"],
  agent: "Place once next to a selectable list or table: <CommandBar selectedCount onClear position> with <CommandBarAction> children (icon + verb, isDestructive for delete). It shows when selectedCount > 0. Use position='absolute' inside a relative container, 'fixed' for full pages.",
} satisfies Meta

const LEADS = [
  { id: "1", name: "Amara Mensah", company: "Lumen Health", stage: "Qualified" },
  { id: "2", name: "Lucas Ferreira", company: "Orbit Logistics", stage: "New" },
  { id: "3", name: "Hana Sato", company: "Fieldnote", stage: "Contacted" },
  { id: "4", name: "Jonah Weiss", company: "Northwind Traders", stage: "Qualified" },
  { id: "5", name: "Sofia Marin", company: "Acme Robotics", stage: "New" },
]

export default function Example() {
  const [selected, setSelected] = React.useState<Selection>(new Set(["1", "3", "4"]))
  const [items, setItems] = React.useState(LEADS)
  const count = selected === "all" ? items.length : selected.size
  const removeSelected = () => {
    setItems((list) => list.filter((l) => selected !== "all" && !selected.has(l.id)))
    setSelected(new Set())
  }
  return (
    <div className="relative h-[380px] w-full max-w-2xl overflow-hidden rounded-xl border bg-card shadow-xs">
      <div className="flex items-center justify-between border-b px-4 py-3">
        <span className="text-sm font-medium">Leads</span>
        <span className="text-xs text-muted-foreground">{items.length} total</span>
      </div>
      <GridList aria-label="Leads" selectionMode="multiple" selectedKeys={selected} onSelectionChange={setSelected} items={items} className="outline-none" renderEmptyState={() => <div className="p-10 text-center text-sm text-muted-foreground">All caught up. No leads left.</div>}>
        {(l) => (
          <GridListItem id={l.id} textValue={l.name} className="group flex cursor-default items-center gap-3 border-b px-4 py-2.5 text-sm outline-none transition-colors data-[hovered]:bg-muted/50 data-[selected]:bg-primary/5 data-[focus-visible]:ring-2 data-[focus-visible]:ring-inset data-[focus-visible]:ring-ring">
            <Checkbox slot="selection" className="flex size-4 shrink-0 items-center justify-center rounded border border-input outline-none data-[selected]:border-primary data-[selected]:bg-primary data-[focus-visible]:ring-2 data-[focus-visible]:ring-ring">
              {({ isSelected }) => (isSelected ? <Check className="size-3 text-primary-foreground" strokeWidth={3} /> : null)}
            </Checkbox>
            <Avatar name={l.name} size="xs" />
            <span className="flex-1 font-medium">{l.name}</span>
            <span className="hidden text-muted-foreground sm:inline">{l.company}</span>
            <Badge size="sm" variant={l.stage === "Qualified" ? "success" : l.stage === "New" ? "info" : "secondary"}>{l.stage}</Badge>
          </GridListItem>
        )}
      </GridList>
      <CommandBar position="absolute" selectedCount={count} onClear={() => setSelected(new Set())}>
        <CommandBarAction shortcut="A"><UserPlus /> Assign</CommandBarAction>
        <CommandBarAction><Tag /> Label</CommandBarAction>
        <CommandBarAction shortcut="E" onPress={removeSelected}><Archive /> Archive</CommandBarAction>
        <CommandBarAction isDestructive onPress={removeSelected}><Trash2 /> Delete</CommandBarAction>
      </CommandBar>
    </div>
  )
}
