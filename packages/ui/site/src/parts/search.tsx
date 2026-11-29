// SPDX-License-Identifier: MIT
// Copyright (c) 2026 Senova Systems LLC and contributors
import * as React from "react"
import { Autocomplete, Dialog, Input, Menu, MenuItem, Modal, ModalOverlay, SearchField, useFilter, Header, MenuSection, Collection } from "react-aria-components"
import { Search, Box, LayoutTemplate } from "@/components/ui/icons"
import { components, blocks } from "@site/registry"
import { placeOf, blockGroup } from "@site/taxonomy"
import { navigate } from "@site/router"

export function CommandSearch({ open, onOpenChange }: { open: boolean; onOpenChange: (o: boolean) => void }) {
  const { contains } = useFilter({ sensitivity: "base" })
  const sections = React.useMemo(() => [
    {
      id: "components", name: "Components",
      items: [...components].sort((a, b) => (placeOf(a.slug)?.order ?? 1e9) - (placeOf(b.slug)?.order ?? 1e9)).map((c) => {
        const p = placeOf(c.slug)
        const sub = p ? (p.section.groups.length > 1 ? `${p.section.name} · ${p.group.name}` : p.section.name) : c.meta.category
        return { id: "/components/" + c.slug, title: c.meta.title, sub, text: `${c.meta.title} ${(c.meta.tags ?? []).join(" ")} ${sub}`, block: false }
      }),
    },
    {
      id: "blocks", name: "Blocks",
      items: blocks.map((c) => {
        const tpl = c.meta.category === "Templates"
        const sub = tpl ? "Template" : c.meta.category === "Marketing" ? `Marketing · ${blockGroup(c.slug, c.meta.category)}` : c.meta.category
        return { id: (tpl ? "/templates/" : "/blocks/") + c.slug, title: c.meta.title, sub, text: `${c.meta.title} ${(c.meta.tags ?? []).join(" ")} ${sub}`, block: true }
      }),
    },
  ], [])
  return (
    <ModalOverlay isOpen={open} onOpenChange={onOpenChange} isDismissable className="fixed inset-0 z-50 bg-black/30 backdrop-blur-sm data-[entering]:animate-fade-in data-[exiting]:animate-fade-out">
      <Modal className="mx-auto mt-[12vh] w-[min(640px,calc(100vw-2rem))] overflow-hidden rounded-2xl border bg-popover shadow-xl outline-none data-[entering]:animate-zoom-in">
        <Dialog aria-label="Search" className="outline-none">
          <Autocomplete filter={(text, input) => contains(text, input)}>
            <SearchField aria-label="Search components and blocks" autoFocus className="flex items-center gap-2 border-b px-4">
              <Search className="size-4 text-muted-foreground" />
              <Input placeholder="Search 400+ components and blocks…" className="h-12 flex-1 bg-transparent text-sm outline-none placeholder:text-muted-foreground" />
            </SearchField>
            <Menu items={sections} onAction={(k) => { onOpenChange(false); navigate(String(k)) }} className="max-h-[50vh] overflow-auto p-2 outline-none" renderEmptyState={() => <div className="p-6 text-center text-sm text-muted-foreground">No results.</div>}>
              {(section) => (
                <MenuSection id={section.id}>
                  <Header className="px-2 pb-1 pt-2 text-xs font-medium text-muted-foreground">{section.name}</Header>
                  <Collection items={section.items}>
                    {(item) => (
                      <MenuItem id={item.id} textValue={item.text} className="flex cursor-default items-center gap-3 rounded-lg px-2 py-2 text-sm outline-none data-[focused]:bg-accent">
                        {item.block ? <LayoutTemplate className="size-4 text-muted-foreground" /> : <Box className="size-4 text-muted-foreground" />}
                        <span>{item.title}</span><span className="ml-auto text-xs text-muted-foreground">{item.sub}</span>
                      </MenuItem>
                    )}
                  </Collection>
                </MenuSection>
              )}
            </Menu>
          </Autocomplete>
        </Dialog>
      </Modal>
    </ModalOverlay>
  )
}
