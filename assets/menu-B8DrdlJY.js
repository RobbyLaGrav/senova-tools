var e=`// SPDX-License-Identifier: MIT
// Copyright (c) 2026 Senova Systems LLC and contributors
"use client"
import * as React from "react"
import {
  Menu as AriaMenu,
  MenuItem as AriaMenuItem,
  MenuSection as AriaMenuSection,
  MenuTrigger as AriaMenuTrigger,
  SubmenuTrigger as AriaSubmenuTrigger,
  Popover as AriaPopover,
  PopoverContext,
  Collection,
  Header,
  Keyboard,
  Separator,
  composeRenderProps,
  useSlottedContext,
  type MenuProps as AriaMenuProps,
  type MenuItemProps as AriaMenuItemProps,
  type MenuSectionProps as AriaMenuSectionProps,
  type MenuTriggerProps,
  type PopoverProps as AriaPopoverProps,
  type SeparatorProps,
} from "react-aria-components"
import { Check, ChevronRight } from "@/components/ui/icons"
import { cn } from "@/lib/utils"
import { popoverSurface } from "@/components/ui/popover"
import { itemStyles } from "@/components/ui/list-box"

/** Row styles for menu items: list-box rows plus room for shortcuts, submenu chevrons and a destructive tone. */
export const menuItemStyles = cn(
  itemStyles,
  "min-h-8 data-[open]:bg-accent data-[open]:text-accent-foreground",
  "data-[focused]:[&_svg]:text-accent-foreground",
)

const destructiveStyles = "text-destructive data-[focused]:bg-destructive/10 data-[focused]:text-destructive [&_svg]:!text-destructive"

/** Re-exported so menus are opened with \`<MenuTrigger><Button/><MenuPopover><Menu/></MenuPopover></MenuTrigger>\`. */
export function MenuTrigger(props: MenuTriggerProps) {
  return <AriaMenuTrigger {...props} />
}

export interface SubmenuTriggerProps {
  /** A MenuItem (the trigger) followed by a MenuPopover holding the submenu. */
  children: React.ReactElement[]
  delay?: number
}

/** Nests a submenu: first child is the MenuItem, second the MenuPopover. Opens on hover, ArrowRight or Enter. */
export function SubmenuTrigger(props: SubmenuTriggerProps) {
  return <AriaSubmenuTrigger delay={120} {...props} />
}

export interface MenuPopoverProps extends AriaPopoverProps {}

/** The floating surface for a Menu. Submenus get a tighter offset automatically. */
export function MenuPopover({ className, offset, crossOffset, ...props }: MenuPopoverProps) {
  const ctx = useSlottedContext(PopoverContext)
  const isSubmenu = ctx?.trigger === "SubmenuTrigger"
  return (
    <AriaPopover
      offset={offset ?? (isSubmenu ? -2 : 6)}
      crossOffset={crossOffset ?? (isSubmenu ? -5 : 0)}
      {...props}
      className={composeRenderProps(className, (c) => cn(popoverSurface, "min-w-52 overflow-auto", c))}
    />
  )
}

export interface MenuProps<T extends object> extends AriaMenuProps<T> {}

/** A list of actions. Arrow keys move, typeahead jumps, Enter activates, Escape closes. Put it inside MenuPopover. */
export function Menu<T extends object>({ className, ...props }: MenuProps<T>) {
  return (
    <AriaMenu
      {...props}
      className={composeRenderProps(className, (c) => cn("max-h-[inherit] overflow-auto p-1 outline-none", c))}
    />
  )
}

export interface MenuItemProps<T extends object = object> extends AriaMenuItemProps<T> {
  /** Leading icon element. */
  icon?: React.ReactNode
  /** Keyboard shortcut hint shown on the right, e.g. "⌘K". Display only: wire the shortcut yourself. */
  shortcut?: React.ReactNode
  /** Secondary line under the label. */
  description?: React.ReactNode
  /** Red, for irreversible actions like Delete. */
  variant?: "default" | "destructive"
}

/**
 * A menu row with optional icon, description, shortcut hint and destructive tone.
 * Inside a MenuSection with selectionMode it shows a check (multiple) or dot (single) when selected.
 */
export function MenuItem<T extends object = object>({ className, children, icon, shortcut, description, variant = "default", ...props }: MenuItemProps<T>) {
  const textValue = props.textValue ?? (typeof children === "string" ? children : undefined)
  return (
    <AriaMenuItem
      {...props}
      textValue={textValue}
      className={composeRenderProps(className, (c) => cn(menuItemStyles, variant === "destructive" && destructiveStyles, description && "items-start py-2", c))}
    >
      {composeRenderProps(children, (kids, { selectionMode, isSelected, hasSubmenu }) => (
        <>
          {selectionMode !== "none" ? (
            <span aria-hidden className={cn("flex size-4 shrink-0 items-center justify-center", description && "mt-0.5")}>
              {isSelected ? (
                selectionMode === "multiple" ? <Check className="!text-foreground" /> : <span className="size-1.5 rounded-full bg-foreground" />
              ) : null}
            </span>
          ) : null}
          {icon ? <span aria-hidden className={cn("flex shrink-0 items-center", description && "mt-0.5")}>{icon}</span> : null}
          {description ? (
            <span className="flex min-w-0 flex-1 flex-col gap-0.5">
              <span className="truncate">{kids}</span>
              <span className="text-xs text-muted-foreground group-data-[focused]:text-accent-foreground/70">{description}</span>
            </span>
          ) : (
            <span className="min-w-0 flex-1 truncate">{kids}</span>
          )}
          {shortcut ? <MenuShortcut>{shortcut}</MenuShortcut> : null}
          {hasSubmenu ? <ChevronRight aria-hidden className="-mr-0.5 ml-auto" /> : null}
        </>
      ))}
    </AriaMenuItem>
  )
}

/** Right-aligned keyboard shortcut text inside a menu item. */
export function MenuShortcut({ className, ...props }: React.ComponentProps<"kbd">) {
  return <Keyboard {...props} className={cn("ml-auto pl-4 font-sans text-xs tracking-widest text-muted-foreground group-data-[focused]:text-accent-foreground/70", className)} />
}

export interface MenuSectionProps<T extends object> extends AriaMenuSectionProps<T> {
  /** Optional heading shown above the group. */
  title?: React.ReactNode
}

/** Groups items under an optional heading. Give it \`selectionMode\` for checkbox or radio items. */
export function MenuSection<T extends object>({ title, children, items, className, ...props }: MenuSectionProps<T>) {
  return (
    <AriaMenuSection {...props} className={cn("[&:not(:first-child)]:mt-1", className)}>
      {title ? <MenuHeader>{title}</MenuHeader> : null}
      {typeof children === "function" ? <Collection items={items}>{children}</Collection> : children}
    </AriaMenuSection>
  )
}

export function MenuHeader({ className, ...props }: React.ComponentProps<typeof Header>) {
  return <Header {...props} className={cn("px-2 pb-1 pt-1.5 text-xs font-medium text-muted-foreground", className)} />
}

/** A thin line between groups of items. */
export function MenuSeparator({ className, ...props }: SeparatorProps) {
  return <Separator {...props} className={cn("-mx-1 my-1 h-px bg-border", className)} />
}
`;export{e as default};