var e=`// SPDX-License-Identifier: MIT
// Copyright (c) 2026 Senova Systems LLC and contributors
"use client"
import * as React from "react"
import { Button as AriaButton, Link as AriaLink, composeRenderProps, type ButtonProps as AriaButtonProps, type LinkProps as AriaLinkProps } from "react-aria-components"
import { cva, type VariantProps } from "class-variance-authority"
import { cn } from "@/lib/utils"
import { Spinner } from "@/components/ui/spinner"

export const buttonVariants = cva(
  [
    "relative inline-flex shrink-0 cursor-default items-center justify-center gap-2 whitespace-nowrap font-medium select-none",
    "rounded-lg outline-none transition-[background-color,box-shadow,color,transform,border-color] duration-150",
    "data-[focus-visible]:ring-[3px] data-[focus-visible]:ring-ring",
    "data-[pressed]:scale-[0.97] data-[disabled]:pointer-events-none data-[disabled]:opacity-50",
    "[&_svg]:pointer-events-none [&_svg]:size-4 [&_svg]:shrink-0",
  ],
  {
    variants: {
      variant: {
        default: "bg-primary text-primary-foreground shadow-sm shadow-primary/20 data-[hovered]:bg-primary/90",
        secondary: "bg-secondary text-secondary-foreground data-[hovered]:bg-secondary/70",
        outline: "border border-input bg-background shadow-xs data-[hovered]:bg-accent data-[hovered]:text-accent-foreground",
        ghost: "data-[hovered]:bg-accent data-[hovered]:text-accent-foreground",
        soft: "bg-primary/10 text-primary data-[hovered]:bg-primary/15",
        link: "h-auto px-0 text-primary underline-offset-4 data-[hovered]:underline",
        destructive: "bg-destructive text-destructive-foreground shadow-sm data-[hovered]:bg-destructive/90",
        gradient: "bg-gradient-to-r from-brand-from to-brand-to text-white shadow-md shadow-brand-to/25 data-[hovered]:shadow-lg data-[hovered]:shadow-brand-to/35 data-[hovered]:brightness-110",
        glass: "border border-white/20 bg-white/10 text-foreground backdrop-blur-md data-[hovered]:bg-white/20",
      },
      size: {
        xs: "h-7 gap-1 rounded-md px-2 text-xs [&_svg]:size-3.5",
        sm: "h-8 rounded-md px-3 text-sm",
        md: "h-9 px-4 text-sm",
        lg: "h-10 px-5 text-sm",
        xl: "h-12 rounded-xl px-6 text-base",
        icon: "size-9",
        "icon-sm": "size-8 rounded-md",
        "icon-xs": "size-7 rounded-md [&_svg]:size-3.5",
        "icon-lg": "size-10",
      },
    },
    compoundVariants: [
      // Links sit inside text: no box height or padding, whatever the size.
      { variant: "link", className: "h-auto px-0 py-0" },
    ],
    defaultVariants: { variant: "default", size: "md" },
  },
)

export interface ButtonProps extends AriaButtonProps, VariantProps<typeof buttonVariants> {}

/**
 * The primary action control. Built on React Aria: keyboard, touch and screen reader support.
 * Use \`onPress\` (not onClick). \`isPending\` shows a spinner and keeps focus.
 */
export function Button({ className, variant, size, children, ...props }: ButtonProps) {
  return (
    <AriaButton
      {...props}
      className={composeRenderProps(className, (cls) => cn(buttonVariants({ variant, size }), cls))}
    >
      {composeRenderProps(children, (kids, { isPending }) => (
        <>
          {isPending ? (
            <span className="absolute inset-0 flex items-center justify-center"><Spinner /></span>
          ) : null}
          <span className={cn("contents", isPending && "invisible")}>{kids}</span>
        </>
      ))}
    </AriaButton>
  )
}

export interface LinkButtonProps extends AriaLinkProps, VariantProps<typeof buttonVariants> {}

/** A link styled as a button. Use for navigation; use Button for actions. */
export function LinkButton({ className, variant, size, ...props }: LinkButtonProps) {
  return (
    <AriaLink
      {...props}
      className={composeRenderProps(className, (cls) => cn(buttonVariants({ variant, size }), "cursor-pointer", cls))}
    />
  )
}
`;export{e as default};