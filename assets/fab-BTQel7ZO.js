var e=`// SPDX-License-Identifier: MIT
// Copyright (c) 2026 Senova Systems LLC and contributors
"use client"
import * as React from "react"
import { Button as AriaButton, Menu, MenuItem, MenuTrigger, Popover, type Key, type ButtonProps as AriaButtonProps } from "react-aria-components"
import { cva, type VariantProps } from "class-variance-authority"
import { Plus } from "@/components/ui/icons"
import { cn } from "@/lib/utils"

export const fabVariants = cva(
  [
    "group/fab relative inline-flex shrink-0 cursor-default select-none items-center justify-center gap-2 rounded-full font-medium outline-none",
    "shadow-lg transition-[background-color,box-shadow,transform,filter] duration-200 ease-out-expo",
    "data-[hovered]:shadow-xl data-[pressed]:scale-95 data-[focus-visible]:ring-[3px] data-[focus-visible]:ring-ring data-[focus-visible]:ring-offset-2 data-[focus-visible]:ring-offset-background",
    "data-[disabled]:pointer-events-none data-[disabled]:opacity-50",
  ],
  {
    variants: {
      variant: {
        default: "bg-primary text-primary-foreground shadow-primary/30 data-[hovered]:bg-primary/90",
        gradient: "bg-gradient-to-br from-brand-from to-brand-to text-white shadow-brand-to/30 data-[hovered]:brightness-110",
        secondary: "border bg-card text-foreground data-[hovered]:bg-accent",
      },
      size: {
        sm: "size-10 [&_svg]:size-4",
        md: "size-14 [&_svg]:size-6",
        lg: "size-16 [&_svg]:size-7",
        extended: "h-14 px-5 text-sm [&_svg]:size-5",
      },
    },
    defaultVariants: { variant: "default", size: "md" },
  },
)

export interface FabAction {
  id: Key
  label: string
  icon: React.ReactNode
}

export interface FabProps extends Omit<AriaButtonProps, "children">, VariantProps<typeof fabVariants> {
  /** Accessible label of the main button, e.g. "Create". Shown as text when size="extended". */
  label: string
  /** Main icon. Rotates 45° while the speed dial is open (a plus becomes a close cross). */
  icon?: React.ReactNode
  /** Speed-dial actions. Omit to get a plain floating button that calls \`onPress\`. */
  actions?: FabAction[]
  onAction?: (id: Key) => void
  /** Which way the speed dial expands. */
  direction?: "up" | "down"
}

/**
 * A floating action button that optionally expands into a speed dial of labelled actions (a real menu: arrow keys, Escape).
 * Position it yourself, e.g. className="fixed bottom-6 right-6".
 */
export function Fab({ label, icon = <Plus />, actions, onAction, direction = "up", variant, size, className, ...props }: FabProps) {
  const button = (
    <AriaButton
      aria-label={size === "extended" ? undefined : label}
      {...props}
      className={(rp) => cn(fabVariants({ variant, size }), typeof className === "function" ? className(rp) : className)}
    >
      <span aria-hidden className={cn("flex transition-transform duration-300 ease-spring", actions && "group-aria-expanded/fab:rotate-45")}>{icon}</span>
      {size === "extended" ? <span>{label}</span> : null}
    </AriaButton>
  )
  if (!actions?.length) return button
  const n = actions.length
  return (
    <MenuTrigger>
      {button}
      <Popover
        placement={direction === "up" ? "top end" : "bottom end"}
        offset={14}
        className="outline-none data-[exiting]:animate-fade-out"
      >
        <Menu
          aria-label={label}
          onAction={onAction}
          className={cn("flex gap-3 outline-none", direction === "up" ? "flex-col" : "flex-col-reverse")}
        >
          {actions.map((a, i) => (
            <MenuItem
              key={String(a.id)}
              id={a.id}
              textValue={a.label}
              style={{ animationDelay: \`\${(direction === "up" ? n - 1 - i : i) * 35}ms\` }}
              className={cn(
                "group/item flex cursor-default items-center justify-end gap-3 outline-none",
                direction === "up" ? "animate-slide-in-bottom" : "animate-slide-in-top",
              )}
            >
              <span className="rounded-md border bg-popover px-2.5 py-1 text-sm font-medium text-popover-foreground shadow-md transition-colors group-data-[focused]/item:border-ring/50 group-data-[focused]/item:bg-accent">
                {a.label}
              </span>
              <span className={cn("flex justify-center", size === "sm" ? "w-10" : size === "lg" ? "w-16" : "w-14")}>
                <span className="flex size-10 items-center justify-center rounded-full border bg-card text-foreground shadow-md transition-[transform,background-color,box-shadow] duration-150 group-data-[focused]/item:scale-110 group-data-[focused]/item:bg-accent group-data-[focus-visible]/item:ring-[3px] group-data-[focus-visible]/item:ring-ring group-data-[pressed]/item:scale-95 [&_svg]:size-[18px]">
                  {a.icon}
                </span>
              </span>
            </MenuItem>
          ))}
        </Menu>
      </Popover>
    </MenuTrigger>
  )
}
`;export{e as default};