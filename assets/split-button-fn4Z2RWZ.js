var e=`// SPDX-License-Identifier: MIT
// Copyright (c) 2026 Senova Systems LLC and contributors
"use client"
import * as React from "react"
import { Button as AriaButton, Menu, MenuItem, MenuTrigger, Text, type Key, type ButtonProps as AriaButtonProps } from "react-aria-components"
import { ChevronDown } from "@/components/ui/icons"
import { cn } from "@/lib/utils"
import { buttonVariants } from "@/components/ui/button"
import { PopoverSurface } from "@/components/ui/popover"
import { itemStyles } from "@/components/ui/list-box"

export interface SplitButtonAction {
  id: Key
  label: string
  description?: string
  icon?: React.ReactNode
  /** Shortcut hint shown on the right, e.g. "⌘⇧S". */
  shortcut?: string
  isDisabled?: boolean
  /** Style as a destructive action. */
  isDestructive?: boolean
}

export interface SplitButtonProps extends Omit<React.ComponentProps<"div">, "children"> {
  /** Main button content. */
  children: React.ReactNode
  /** Main action. */
  onPress?: AriaButtonProps["onPress"]
  /** Alternatives listed in the menu. */
  actions: SplitButtonAction[]
  onAction?: (id: Key) => void
  variant?: "default" | "outline" | "secondary" | "soft"
  size?: "sm" | "md" | "lg"
  isDisabled?: boolean
  isPending?: boolean
  /** Accessible label for the chevron menu button. */
  menuLabel?: string
  placement?: "bottom end" | "bottom start" | "top end" | "top start"
}

const dividerByVariant = {
  default: "border-l border-primary-foreground/20",
  outline: "",
  secondary: "border-l border-foreground/10",
  soft: "border-l border-primary/20",
}

/**
 * A primary action with a chevron that opens a menu of related alternatives (Save / Save as draft).
 * The main button runs \`onPress\`; menu items call \`onAction(id)\`.
 */
export function SplitButton({ children, onPress, actions, onAction, variant = "default", size = "md", isDisabled, isPending, menuLabel = "More options", placement = "bottom end", className, ...props }: SplitButtonProps) {
  const iconSize = size === "sm" ? "icon-sm" : size === "lg" ? "icon-lg" : "icon"
  return (
    <div role="group" data-slot="split-button" className={cn("isolate inline-flex w-fit", className)} {...props}>
      <AriaButton
        onPress={onPress}
        isDisabled={isDisabled}
        isPending={isPending}
        className={cn(buttonVariants({ variant, size }), "rounded-e-none data-[pressed]:scale-100 data-[focus-visible]:z-10")}
      >
        {children}
      </AriaButton>
      <MenuTrigger>
        <AriaButton
          aria-label={menuLabel}
          isDisabled={isDisabled}
          className={cn(
            buttonVariants({ variant, size: iconSize }),
            "group/chev rounded-s-none data-[pressed]:scale-100 data-[focus-visible]:z-10",
            variant === "outline" ? "-ms-px" : dividerByVariant[variant],
            size === "sm" ? "w-7" : size === "lg" ? "w-9" : "w-8",
          )}
        >
          <ChevronDown aria-hidden className="transition-transform duration-200 group-aria-expanded/chev:rotate-180" />
        </AriaButton>
        <PopoverSurface placement={placement} className="min-w-56">
          <Menu onAction={onAction} items={actions} className="max-h-80 overflow-auto p-1 outline-none">
            {(a) => (
              <MenuItem
                id={a.id}
                textValue={a.label}
                isDisabled={a.isDisabled}
                className={cn(itemStyles, "items-start py-2", a.isDestructive && "text-destructive data-[focused]:bg-destructive/10 data-[focused]:text-destructive [&_svg]:!text-destructive")}
              >
                {a.icon ? <span className="mt-0.5 flex">{a.icon}</span> : null}
                <span className="flex min-w-0 flex-1 flex-col gap-0.5">
                  <Text slot="label" className="font-medium leading-tight">{a.label}</Text>
                  {a.description ? <Text slot="description" className="text-xs leading-snug text-muted-foreground">{a.description}</Text> : null}
                </span>
                {a.shortcut ? <kbd className="ml-3 mt-0.5 font-sans text-xs text-muted-foreground">{a.shortcut}</kbd> : null}
              </MenuItem>
            )}
          </Menu>
        </PopoverSurface>
      </MenuTrigger>
    </div>
  )
}
`;export{e as default};