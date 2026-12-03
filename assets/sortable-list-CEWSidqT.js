var e=`// SPDX-License-Identifier: MIT
// Copyright (c) 2026 Senova Systems LLC and contributors
"use client"
import * as React from "react"
import { GridList, GridListItem, Button as AriaButton, DropIndicator, useDragAndDrop, type Key } from "react-aria-components"
import { GripVertical } from "@/components/ui/icons"
import { cn } from "@/lib/utils"

export interface SortableListProps<T extends { id: Key }> extends Omit<React.ComponentProps<"div">, "children" | "onChange"> {
  /** Controlled items in order. Pair with \`onItemsChange\`. */
  items?: T[]
  defaultItems?: T[]
  onItemsChange?: (items: T[]) => void
  /** Row content. The handle and surface are provided. */
  renderItem: (item: T, index: number) => React.ReactNode
  /** Plain-text label per item for screen readers and drag text. */
  getTextValue: (item: T) => string
  "aria-label": string
  /** Show position numbers before each row. */
  numbered?: boolean
  /** Row press handler (click / Enter on the row). */
  onAction?: (item: T) => void
}

/** Move keys before/after a target, returning a new array. Exported for custom drag-and-drop lists. */
export function reorder<T extends { id: Key }>(items: T[], keys: Set<Key>, target: Key, position: "before" | "after" | "on"): T[] {
  const moving = items.filter((i) => keys.has(i.id))
  const rest = items.filter((i) => !keys.has(i.id))
  let idx = rest.findIndex((i) => i.id === target)
  if (idx === -1) return items
  if (position === "after") idx += 1
  rest.splice(idx, 0, ...moving)
  return rest
}

/**
 * A vertical list reordered by dragging a handle, or from the keyboard (focus the handle, Enter, arrows, Enter)
 * and screen readers, via React Aria DnD. Control with \`items\` + \`onItemsChange\`.
 */
export function SortableList<T extends { id: Key }>({ items: itemsProp, defaultItems, onItemsChange, renderItem, getTextValue, numbered, onAction, className, ...props }: SortableListProps<T>) {
  const [inner, setInner] = React.useState<T[]>(defaultItems ?? [])
  const items = itemsProp ?? inner
  const itemsRef = React.useRef(items)
  itemsRef.current = items
  const { dragAndDropHooks } = useDragAndDrop<T>({
    getItems: (keys, values) => [...keys].map((k) => {
      const it = values.find((v) => v.id === k)
      return { "text/plain": it ? getTextValue(it) : String(k) }
    }),
    onReorder(e) {
      const next = reorder(itemsRef.current, e.keys, e.target.key, e.target.dropPosition)
      if (itemsProp === undefined) setInner(next)
      onItemsChange?.(next)
    },
    renderDropIndicator: (target) => (
      <DropIndicator target={target} className="relative h-0 outline-none before:absolute before:inset-x-2 before:-top-px before:h-0.5 before:rounded-full data-[drop-target]:before:bg-primary" />
    ),
  })
  return (
    <GridList
      aria-label={props["aria-label"]}
      items={items}
      dragAndDropHooks={dragAndDropHooks}
      onAction={onAction ? (k) => { const it = items.find((i) => i.id === k); if (it) onAction(it) } : undefined}
      className={cn("flex flex-col overflow-hidden rounded-xl border bg-card shadow-xs outline-none data-[focus-visible]:ring-2 data-[focus-visible]:ring-ring", className)}
    >
      {(item) => {
        const index = items.findIndex((i) => i.id === item.id)
        return (
          <GridListItem
            id={item.id}
            textValue={getTextValue(item)}
            className={cn(
              "group relative flex items-center gap-2 border-b bg-card py-2.5 pl-2 pr-4 text-sm outline-none transition-[background-color,opacity] last:border-b-0",
              "data-[hovered]:bg-muted/40 data-[focus-visible]:z-[1] data-[focus-visible]:outline-2 data-[focus-visible]:-outline-offset-2 data-[focus-visible]:outline-ring",
              "data-[dragging]:opacity-40",
              onAction && "cursor-pointer",
            )}
          >
            <AriaButton
              slot="drag"
              aria-label={\`Reorder \${getTextValue(item)}\`}
              className="flex h-8 w-6 shrink-0 cursor-grab items-center justify-center rounded-md text-muted-foreground/70 outline-none transition-colors data-[hovered]:bg-accent data-[hovered]:text-foreground data-[pressed]:cursor-grabbing data-[focus-visible]:ring-2 data-[focus-visible]:ring-ring"
            >
              <GripVertical className="size-4" />
            </AriaButton>
            {numbered ? <span className="w-5 shrink-0 text-right text-xs tabular-nums text-muted-foreground">{index + 1}</span> : null}
            <div className="flex min-w-0 flex-1 items-center gap-3">{renderItem(item, index)}</div>
          </GridListItem>
        )
      }}
    </GridList>
  )
}
`;export{e as default};