var e=`// SPDX-License-Identifier: MIT
// Copyright (c) 2026 Senova Systems LLC and contributors
"use client"
import * as React from "react"
import {
  GridList as AriaGridList,
  GridListItem as AriaGridListItem,
  Button as AriaButton,
  Text,
  composeRenderProps,
  type GridListProps as AriaGridListProps,
  type GridListItemProps as AriaGridListItemProps,
} from "react-aria-components"
import { GripVertical } from "@/components/ui/icons"
import { cn } from "@/lib/utils"
import { SelectionCheckbox } from "@/components/ui/table"

type Variant = "card" | "plain"
const GridListContext = React.createContext<{ layout: "stack" | "grid"; variant: Variant }>({ layout: "stack", variant: "card" })

export interface GridListProps<T extends object> extends AriaGridListProps<T> {
  /** Columns for \`layout="grid"\` (responsive min width is used when omitted). */
  columns?: 2 | 3 | 4
  /** "card": bordered surface with dividers (stack) or tiles (grid). "plain": no outer surface. */
  variant?: Variant
}

// At most N columns, fewer when the list itself is narrow (tiles keep a minimum width), whatever the viewport.
const cols = {
  2: "grid-cols-[repeat(auto-fill,minmax(max(8rem,calc((100%_-_0.75rem)/2)),1fr))]",
  3: "grid-cols-[repeat(auto-fill,minmax(max(7.5rem,calc((100%_-_1.5rem)/3)),1fr))]",
  4: "grid-cols-[repeat(auto-fill,minmax(max(8rem,calc((100%_-_2.25rem)/4)),1fr))]",
}

/**
 * An interactive list or grid of rich items (React Aria GridList): arrow-key navigation, selection with checkboxes,
 * row actions and optional drag-and-drop reordering via \`dragAndDropHooks\`. Use \`layout="grid"\` for tiles.
 */
export function GridList<T extends object>({ layout = "stack", columns, variant = "card", className, ...props }: GridListProps<T>) {
  return (
    <GridListContext.Provider value={{ layout, variant }}>
      <AriaGridList
        {...props}
        layout={layout}
        className={composeRenderProps(className, (c) =>
          cn(
            "relative outline-none data-[focus-visible]:ring-2 data-[focus-visible]:ring-ring",
            layout === "stack"
              ? cn("flex flex-col", variant === "card" ? "overflow-hidden rounded-xl border bg-card shadow-xs [&>[role=row]+[role=row]]:border-t" : "gap-1")
              : cn("grid gap-3", columns ? cols[columns] : "grid-cols-[repeat(auto-fill,minmax(10rem,1fr))]"),
            "data-[drop-target]:ring-2 data-[drop-target]:ring-primary/50",
            c,
          ),
        )}
      />
    </GridListContext.Provider>
  )
}

export interface GridListItemProps extends AriaGridListItemProps {}

/**
 * An item. Selection checkbox and drag handle are inserted automatically. Use \`<Text slot="description">\` (re-exported
 * as GridListDescription) for the secondary line so it is announced.
 */
export function GridListItem({ className, children, textValue, ...props }: GridListItemProps) {
  const { layout, variant } = React.useContext(GridListContext)
  const tv = textValue ?? (typeof children === "string" ? children : undefined)
  return (
    <AriaGridListItem
      {...props}
      textValue={tv}
      className={composeRenderProps(className, (c) =>
        cn(
          "group relative flex cursor-default select-none items-center gap-3 text-sm outline-none transition-colors",
          layout === "stack"
            ? cn("px-4 py-3", variant === "plain" && "rounded-lg px-3 py-2.5")
            : "flex-col items-stretch rounded-xl border bg-card p-3 shadow-xs data-[hovered]:border-foreground/20",
          "data-[hovered]:bg-muted/50 data-[selected]:bg-primary/[0.06] data-[selected]:data-[hovered]:bg-primary/10",
          layout === "grid" && "data-[selected]:border-primary/60 data-[selected]:ring-1 data-[selected]:ring-primary/60",
          "data-[focus-visible]:z-[1] data-[focus-visible]:outline-2 data-[focus-visible]:-outline-offset-2 data-[focus-visible]:outline-ring",
          "data-[disabled]:opacity-50 data-[dragging]:opacity-50",
          (props.onAction || props.href) && "cursor-pointer",
          c,
        ),
      )}
    >
      {composeRenderProps(children, (kids, { selectionMode, selectionBehavior, allowsDragging }) => (
        <>
          {allowsDragging ? (
            <AriaButton
              slot="drag"
              className={cn(
                "flex size-6 shrink-0 cursor-grab items-center justify-center rounded-md text-muted-foreground outline-none data-[hovered]:bg-accent data-[focus-visible]:ring-2 data-[focus-visible]:ring-ring",
                layout === "grid" && "absolute left-2 top-2 z-[1] bg-card/80 opacity-0 backdrop-blur group-data-[hovered]:opacity-100 data-[focus-visible]:opacity-100",
              )}
            >
              <GripVertical className="size-4" />
            </AriaButton>
          ) : null}
          {selectionMode !== "none" && selectionBehavior === "toggle" ? (
            <SelectionCheckbox className={cn(layout === "grid" && "absolute right-2.5 top-2.5 z-[1]")} />
          ) : null}
          {kids}
        </>
      ))}
    </AriaGridListItem>
  )
}

/** Secondary line inside a GridListItem, announced as its description. */
export function GridListDescription({ className, ...props }: React.ComponentProps<typeof Text>) {
  return <Text slot="description" {...props} className={cn("break-words text-sm text-muted-foreground", className)} />
}
`;export{e as default};