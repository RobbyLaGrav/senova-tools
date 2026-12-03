var e=`// SPDX-License-Identifier: MIT
// Copyright (c) 2026 Senova Systems LLC and contributors
"use client"
import * as React from "react"
import { Button as AriaButton, MenuContext, Provider, Toolbar, composeRenderProps, useSlottedContext, type ToolbarProps } from "react-aria-components"
import { cn } from "@/lib/utils"
import { MenuPopover, MenuTrigger } from "@/components/ui/menu"

export { Menu as MenubarContent, MenuItem as MenubarItem, MenuSection as MenubarSection, MenuSeparator as MenubarSeparator, MenuPopover as MenubarPopover, SubmenuTrigger as MenubarSubmenuTrigger } from "@/components/ui/menu"

interface MenubarState {
  open: number | null
  count: number
  viaKeyboard: boolean
  setOpen: (index: number | null, viaKeyboard?: boolean) => void
  triggers: React.RefObject<Array<HTMLButtonElement | null>>
}

const MenubarCtx = React.createContext<MenubarState | null>(null)
const IndexCtx = React.createContext(0)

export interface MenubarProps extends Omit<ToolbarProps, "children"> {
  /** MenubarMenu elements, in order. */
  children: React.ReactNode
}

/**
 * An application menubar (File, Edit, View...). Arrow keys move between menus, also while one is open;
 * Escape closes and returns focus to the trigger. Children are MenubarMenu elements.
 */
export function Menubar({ children, className, ...props }: MenubarProps) {
  const [open, setOpenState] = React.useState<number | null>(null)
  const [viaKeyboard, setViaKeyboard] = React.useState(false)
  const triggers = React.useRef<Array<HTMLButtonElement | null>>([])
  const items = React.Children.toArray(children).filter(React.isValidElement)
  const setOpen = React.useCallback((index: number | null, kb = false) => {
    setViaKeyboard(kb)
    setOpenState(index)
  }, [])
  return (
    <MenubarCtx.Provider value={{ open, count: items.length, viaKeyboard, setOpen, triggers }}>
      <Toolbar
        aria-label="Menu bar"
        {...props}
        className={composeRenderProps(className, (c) => cn("flex h-10 w-fit items-center gap-0.5 rounded-xl border bg-background p-1 shadow-xs", c))}
      >
        {items.map((child, i) => (
          <IndexCtx.Provider key={child.key ?? i} value={i}>
            {child}
          </IndexCtx.Provider>
        ))}
      </Toolbar>
    </MenubarCtx.Provider>
  )
}

export interface MenubarMenuProps {
  /** The trigger label, e.g. "File". */
  label: React.ReactNode
  /** A MenubarContent (Menu) with items. */
  children: React.ReactNode
  isDisabled?: boolean
}

function FirstItemFocus({ enabled, children }: { enabled: boolean; children: React.ReactNode }) {
  const ctx = useSlottedContext(MenuContext)
  if (!enabled || !ctx) return <>{children}</>
  return <Provider values={[[MenuContext, { ...ctx, autoFocus: "first" }]]}>{children}</Provider>
}

/** One top-level menu in a Menubar. */
export function MenubarMenu({ label, children, isDisabled }: MenubarMenuProps) {
  const bar = React.useContext(MenubarCtx)
  const index = React.useContext(IndexCtx)
  const panel = React.useRef<HTMLDivElement>(null)
  const closedByKey = React.useRef(false)
  if (!bar) throw new Error("MenubarMenu must be used inside Menubar")
  const { open, count, setOpen, triggers, viaKeyboard } = bar

  const move = (dir: 1 | -1) => {
    const next = (index + dir + count) % count
    triggers.current[next]?.focus()
    setOpen(next, true)
  }

  const onKeyDownCapture = (e: React.KeyboardEvent) => {
    closedByKey.current = e.key === "Escape" || e.key === "Enter" || e.key === " "
    if (e.key !== "ArrowRight" && e.key !== "ArrowLeft") return
    const target = e.target as HTMLElement
    // Only handle keys from this menu's own items, not from an open submenu (portalled elsewhere).
    if (!panel.current?.contains(target)) return
    if (e.key === "ArrowRight" && target.getAttribute("aria-haspopup")) return
    e.preventDefault()
    e.stopPropagation()
    move(e.key === "ArrowRight" ? 1 : -1)
  }

  return (
    <MenuTrigger
      isOpen={open === index}
      onOpenChange={(o) => {
        if (o) return setOpen(index)
        if (open !== index) return
        setOpen(null)
        // After switching menus with the arrow keys, focus would return to the first trigger: send it to this one.
        if (closedByKey.current) {
          closedByKey.current = false
          setTimeout(() => triggers.current[index]?.focus(), 200)
        }
      }}
    >
      <AriaButton
        ref={(el) => {
          triggers.current[index] = el
        }}
        isDisabled={isDisabled}
        className={cn(
          "inline-flex h-8 cursor-default select-none items-center rounded-lg px-3 text-sm font-medium text-foreground/80 outline-none transition-colors",
          "data-[hovered]:bg-accent data-[hovered]:text-accent-foreground data-[pressed]:bg-accent data-[pressed]:text-accent-foreground",
          "data-[focus-visible]:ring-2 data-[focus-visible]:ring-ring data-[disabled]:opacity-50",
        )}
      >
        {label}
      </AriaButton>
      <MenuPopover placement="bottom start" offset={8} className="min-w-60">
        <div ref={panel} onKeyDownCapture={onKeyDownCapture} className="contents">
          <FirstItemFocus enabled={viaKeyboard}>{children}</FirstItemFocus>
        </div>
      </MenuPopover>
    </MenuTrigger>
  )
}
`;export{e as default};