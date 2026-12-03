var e=`// SPDX-License-Identifier: MIT
// Copyright (c) 2026 Senova Systems LLC and contributors
"use client"
import * as React from "react"
import { ToggleButtonGroup as AriaToggleButtonGroup, composeRenderProps, type ToggleButtonGroupProps as AriaToggleButtonGroupProps } from "react-aria-components"
import { cva, type VariantProps } from "class-variance-authority"
import { cn } from "@/lib/utils"
import { ToggleButton, type ToggleButtonProps } from "@/components/ui/toggle-button"

export const toggleGroupVariants = cva("inline-flex w-fit items-center data-[disabled]:opacity-50", {
  variants: {
    variant: {
      /** Joined segments inside one bordered surface. */
      outline: "gap-0.5 rounded-lg border border-input bg-background p-0.5 shadow-xs data-[orientation=vertical]:flex-col",
      /** Separate buttons with a small gap. */
      ghost: "gap-1 data-[orientation=vertical]:flex-col",
      /** Muted track, selected item lifts out as a card. */
      soft: "gap-0.5 rounded-lg bg-muted p-0.5 data-[orientation=vertical]:flex-col",
    },
  },
  defaultVariants: { variant: "outline" },
})

type GroupVariant = NonNullable<VariantProps<typeof toggleGroupVariants>["variant"]>
const ToggleGroupVariantContext = React.createContext<{ variant: GroupVariant; size: ToggleButtonProps["size"] }>({ variant: "outline", size: "sm" })

export interface ToggleGroupProps extends AriaToggleButtonGroupProps, VariantProps<typeof toggleGroupVariants> {
  /** Size passed to every item. */
  size?: ToggleButtonProps["size"]
}

/**
 * A set of toggle buttons with single or multiple selection (text alignment, bold/italic).
 * Arrow keys move between items. Set \`selectionMode="multiple"\` for independent toggles; items need an \`id\`.
 */
export function ToggleGroup({ className, variant = "outline", size = "sm", ...props }: ToggleGroupProps) {
  return (
    <ToggleGroupVariantContext.Provider value={{ variant: variant ?? "outline", size }}>
      <AriaToggleButtonGroup
        {...props}
        className={composeRenderProps(className, (c) => cn(toggleGroupVariants({ variant }), c))}
      />
    </ToggleGroupVariantContext.Provider>
  )
}

export interface ToggleGroupItemProps extends Omit<ToggleButtonProps, "variant"> {
  id: string | number
}

const itemByVariant: Record<GroupVariant, string> = {
  outline: "rounded-md data-[selected]:bg-accent data-[selected]:text-foreground data-[selected]:shadow-xs",
  ghost: "data-[selected]:bg-primary/10 data-[selected]:text-primary",
  soft: "rounded-md data-[hovered]:bg-background/50 data-[selected]:bg-background data-[selected]:text-foreground data-[selected]:shadow-sm",
}

/** One button inside a ToggleGroup. Requires a unique \`id\`; icon-only items need an \`aria-label\`. */
export function ToggleGroupItem({ className, size, ...props }: ToggleGroupItemProps) {
  const ctx = React.useContext(ToggleGroupVariantContext)
  return (
    <ToggleButton
      {...props}
      variant="ghost"
      size={size ?? ctx.size}
      className={composeRenderProps(className, (c) => cn("data-[pressed]:scale-100", itemByVariant[ctx.variant], c))}
    />
  )
}
`;export{e as default};