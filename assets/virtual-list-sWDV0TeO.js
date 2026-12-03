var e=`// SPDX-License-Identifier: MIT
// Copyright (c) 2026 Senova Systems LLC and contributors
"use client"
import * as React from "react"
import { Virtualizer, ListLayout, ListBox, ListBoxItem, type Key, type Selection } from "react-aria-components"
import { cn } from "@/lib/utils"

export interface VirtualListProps<T extends { id: Key }> {
  items: T[]
  /** Row renderer. Keep rows a fixed height (\`rowHeight\`). */
  children: (item: T) => React.ReactNode
  /** Plain text per row for typeahead and screen readers. */
  getTextValue: (item: T) => string
  "aria-label": string
  /** Row height in px. Default 52. */
  rowHeight?: number
  /** Gap between rows in px. Default 0. */
  gap?: number
  /** Viewport height (px or CSS). Default 400. */
  height?: number | string
  selectionMode?: "none" | "single" | "multiple"
  selectedKeys?: Selection
  defaultSelectedKeys?: Iterable<Key>
  onSelectionChange?: (keys: Selection) => void
  onAction?: (key: Key) => void
  /** Shown when \`items\` is empty. */
  emptyState?: React.ReactNode
  className?: string
}

/**
 * A windowed list (React Aria Virtualizer + ListLayout) that renders only visible rows, so 10,000+ items scroll smoothly
 * with full keyboard navigation, typeahead and selection. Rows must have a fixed \`rowHeight\`.
 */
export function VirtualList<T extends { id: Key }>({ items, children, getTextValue, rowHeight = 52, gap = 0, height = 400, emptyState, className, ...props }: VirtualListProps<T>) {
  return (
    <Virtualizer layout={ListLayout} layoutOptions={{ rowHeight, gap, padding: 4 }}>
      <ListBox
        {...props}
        items={items}
        renderEmptyState={emptyState ? () => emptyState : undefined}
        style={{ height }}
        className={cn(
          "relative block w-full overflow-auto rounded-xl border bg-card shadow-xs outline-none [scrollbar-width:thin]",
          "data-[focus-visible]:ring-2 data-[focus-visible]:ring-ring",
          className,
        )}
      >
        {(item) => (
          <ListBoxItem
            id={item.id}
            textValue={getTextValue(item)}
            className={cn(
              "flex h-full cursor-default select-none items-center gap-3 rounded-lg px-3 text-sm outline-none transition-colors",
              "data-[hovered]:bg-muted/60 data-[focused]:bg-accent data-[selected]:bg-primary/10 data-[selected]:text-foreground",
              "data-[focus-visible]:outline-2 data-[focus-visible]:-outline-offset-2 data-[focus-visible]:outline-ring",
            )}
          >
            {children(item)}
          </ListBoxItem>
        )}
      </ListBox>
    </Virtualizer>
  )
}
`;export{e as default};