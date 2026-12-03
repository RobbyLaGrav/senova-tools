var e=`// SPDX-License-Identifier: MIT
// Copyright (c) 2026 Senova Systems LLC and contributors
"use client"
import * as React from "react"
import { MenuTrigger, Pressable } from "react-aria-components"
import { MousePointerClick } from "@/components/ui/icons"
import { cn } from "@/lib/utils"

export { Menu as ContextMenuContent, MenuItem as ContextMenuItem, MenuSection as ContextMenuSection, MenuSeparator as ContextMenuSeparator, MenuPopover as ContextMenuPopover, SubmenuTrigger as ContextSubmenuTrigger } from "@/components/ui/menu"

export interface ContextMenuProps {
  /** Two children: the target area (ContextMenuArea or any focusable element) and a ContextMenuPopover. */
  children: [React.ReactElement, React.ReactElement]
  isOpen?: boolean
  defaultOpen?: boolean
  onOpenChange?: (isOpen: boolean) => void
  isDisabled?: boolean
}

/**
 * Opens a menu at the pointer on right-click, on long press (touch) and with Shift+F10 or the Menu key.
 * The first child is the target, the second a ContextMenuPopover containing a ContextMenuContent.
 */
export function ContextMenu({ children, ...props }: ContextMenuProps) {
  const [target, popover] = children
  return (
    <MenuTrigger trigger="contextMenu" {...props}>
      <Pressable>{target as React.ReactElement<React.DOMAttributes<HTMLElement>, string>}</Pressable>
      {popover}
    </MenuTrigger>
  )
}

export interface ContextMenuAreaProps extends React.ComponentProps<"div"> {
  /** Dashed placeholder style with a hint; turn off to wrap real content. */
  placeholder?: boolean
}

/** A focusable target (role="button") that receives the context menu. Keyboard users focus it and press Shift+F10. Give it an aria-label. */
export function ContextMenuArea({ className, placeholder = false, children, ...props }: ContextMenuAreaProps) {
  return (
    <div
      tabIndex={0}
      role="button"
      {...props}
      className={cn(
        "relative rounded-xl outline-none transition-[box-shadow,background-color] focus-visible:ring-[3px] focus-visible:ring-ring",
        placeholder && "flex flex-col items-center justify-center gap-2 border border-dashed border-border bg-muted/40 text-sm text-muted-foreground",
        className,
      )}
    >
      {placeholder && !children ? (
        <>
          <MousePointerClick aria-hidden className="size-5" />
          <span>Right-click or long-press here</span>
        </>
      ) : (
        children
      )}
    </div>
  )
}
`;export{e as default};