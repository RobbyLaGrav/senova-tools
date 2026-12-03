var e=`// SPDX-License-Identifier: MIT
// Copyright (c) 2026 Senova Systems LLC and contributors
"use client"
import * as React from "react"
import { ToggleButton as AriaToggleButton, composeRenderProps, type ToggleButtonProps as AriaToggleButtonProps } from "react-aria-components"
import { cva, type VariantProps } from "class-variance-authority"
import { cn } from "@/lib/utils"

export const toggleButtonVariants = cva(
  [
    "relative inline-flex shrink-0 cursor-default select-none items-center justify-center gap-2 whitespace-nowrap rounded-lg text-sm font-medium",
    "outline-none transition-[background-color,color,box-shadow,border-color,transform] duration-150",
    "data-[focus-visible]:ring-[3px] data-[focus-visible]:ring-ring",
    "data-[pressed]:scale-[0.96] data-[disabled]:pointer-events-none data-[disabled]:opacity-50",
    "[&_svg]:pointer-events-none [&_svg]:size-4 [&_svg]:shrink-0",
  ],
  {
    variants: {
      variant: {
        ghost: [
          "text-muted-foreground data-[hovered]:bg-accent data-[hovered]:text-accent-foreground",
          "data-[selected]:bg-accent data-[selected]:text-foreground",
        ],
        outline: [
          "border border-input bg-background text-muted-foreground shadow-xs data-[hovered]:bg-accent data-[hovered]:text-accent-foreground",
          "data-[selected]:border-foreground/20 data-[selected]:bg-accent data-[selected]:text-foreground",
        ],
        soft: [
          "text-muted-foreground data-[hovered]:bg-primary/5 data-[hovered]:text-foreground",
          "data-[selected]:bg-primary/12 data-[selected]:text-primary",
        ],
        solid: [
          "border border-input bg-background text-foreground shadow-xs data-[hovered]:bg-accent",
          "data-[selected]:border-primary data-[selected]:bg-primary data-[selected]:text-primary-foreground data-[selected]:shadow-sm data-[selected]:shadow-primary/25",
        ],
      },
      size: {
        sm: "h-8 rounded-md px-2.5 text-xs",
        md: "h-9 px-3",
        lg: "h-10 px-4",
        icon: "size-9",
        "icon-sm": "size-8 rounded-md",
        "icon-lg": "size-10",
      },
    },
    defaultVariants: { variant: "ghost", size: "md" },
  },
)

export interface ToggleButtonProps extends AriaToggleButtonProps, VariantProps<typeof toggleButtonVariants> {}

/**
 * A two-state button (pressed / not pressed) such as Bold or Mute, announced with aria-pressed.
 * Control with \`isSelected\` / \`onChange\`; icon-only toggles need an \`aria-label\`.
 */
export function ToggleButton({ className, variant, size, ...props }: ToggleButtonProps) {
  return (
    <AriaToggleButton
      {...props}
      className={composeRenderProps(className, (c) => cn(toggleButtonVariants({ variant, size }), c))}
    />
  )
}
`;export{e as default};