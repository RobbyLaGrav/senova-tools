var e=`// SPDX-License-Identifier: MIT
// Copyright (c) 2026 Senova Systems LLC and contributors
"use client"
import * as React from "react"
import {
  Tree as AriaTree,
  TreeItem as AriaTreeItem,
  TreeItemContent,
  Button as AriaButton,
  composeRenderProps,
  type TreeProps as AriaTreeProps,
  type TreeItemProps as AriaTreeItemProps,
} from "react-aria-components"
import { ChevronRight } from "@/components/ui/icons"
import { cn } from "@/lib/utils"

export interface TreeProps<T extends object> extends AriaTreeProps<T> {
  /** Draw faint vertical guide lines for each nesting level. Default true. */
  showGuides?: boolean
}

/**
 * A hierarchical list with expand/collapse, keyboard navigation and optional selection (React Aria Tree).
 * Children are TreeItem; set \`selectionMode\` ("single" | "multiple") and \`defaultExpandedKeys\`. Needs an aria-label.
 */
export function Tree<T extends object>({ className, showGuides = true, ...props }: TreeProps<T>) {
  return (
    <AriaTree
      {...props}
      data-guides={showGuides || undefined}
      className={composeRenderProps(className, (c) => cn("group/tree flex flex-col gap-px overflow-auto p-1 text-sm outline-none", c))}
    />
  )
}

export interface TreeItemProps<T extends object = object> extends Omit<AriaTreeItemProps<T>, "textValue" | "children"> {
  /** Row label. */
  title: string
  /** Leading icon; may be a function of expanded state (e.g. open/closed folder). */
  icon?: React.ReactNode | ((state: { isExpanded: boolean; hasChildItems: boolean }) => React.ReactNode)
  /** Trailing content: count, badge, status. */
  meta?: React.ReactNode
  /** Nested TreeItems. */
  children?: React.ReactNode
  textValue?: string
}

/** A row in a Tree. Nest TreeItems as children to create branches; \`icon\` and \`meta\` decorate it. */
export function TreeItem<T extends object = object>({ title, icon, meta, children, className, textValue, ...props }: TreeItemProps<T>) {
  return (
    <AriaTreeItem
      textValue={textValue ?? title}
      {...props}
      className={composeRenderProps(className, (c) =>
        cn(
          "group relative flex h-8 cursor-default select-none items-center rounded-md pr-2 text-foreground/85 outline-none",
          "pl-[calc((var(--tree-item-level)_-_1)_*_1.125rem_+_0.25rem)]",
          "data-[hovered]:bg-accent data-[hovered]:text-foreground",
          "data-[selected]:bg-primary/10 data-[selected]:font-medium data-[selected]:text-foreground",
          "data-[focus-visible]:ring-2 data-[focus-visible]:ring-inset data-[focus-visible]:ring-ring",
          "data-[disabled]:opacity-50",
          c,
        ),
      )}
    >
      <TreeItemContent>
        {({ isExpanded, hasChildItems, level, selectionMode, isSelected }) => (
          <>
            {level > 1 ? (
              <span
                aria-hidden
                className="pointer-events-none absolute inset-y-0 hidden w-px bg-border group-data-[guides]/tree:block"
                style={{ left: \`calc(\${level - 2} * 1.125rem + 0.25rem + 0.5rem)\` }}
              />
            ) : null}
            {hasChildItems ? (
              <AriaButton
                slot="chevron"
                className="flex size-5 shrink-0 items-center justify-center rounded text-muted-foreground outline-none data-[hovered]:text-foreground"
              >
                <ChevronRight aria-hidden className={cn("size-3.5 transition-transform duration-200 ease-out-expo", isExpanded && "rotate-90")} />
              </AriaButton>
            ) : (
              <span aria-hidden className="size-5 shrink-0" />
            )}
            {icon ? (
              <span className={cn("ml-0.5 mr-2 flex shrink-0 text-muted-foreground [&_svg]:size-4", isSelected && "text-primary")}>
                {typeof icon === "function" ? icon({ isExpanded, hasChildItems }) : icon}
              </span>
            ) : (
              <span className="w-1" />
            )}
            <span className="flex-1 truncate">{title}</span>
            {meta ? <span className="ml-2 shrink-0 text-xs text-muted-foreground">{meta}</span> : null}
            {selectionMode !== "none" && isSelected ? <span className="sr-only">(selected)</span> : null}
          </>
        )}
      </TreeItemContent>
      {children}
    </AriaTreeItem>
  )
}
`;export{e as default};