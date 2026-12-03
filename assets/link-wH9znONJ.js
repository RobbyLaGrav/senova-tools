var e=`// SPDX-License-Identifier: MIT
// Copyright (c) 2026 Senova Systems LLC and contributors
"use client"
import * as React from "react"
import { Link as AriaLink, composeRenderProps, type LinkProps as AriaLinkProps } from "react-aria-components"
import { cva, type VariantProps } from "class-variance-authority"
import { ArrowUpRight } from "@/components/ui/icons"
import { cn } from "@/lib/utils"

export const linkVariants = cva(
  [
    "inline-flex cursor-pointer items-center gap-1 rounded-sm font-medium outline-none transition-[color,text-decoration-color]",
    "underline-offset-4 decoration-1",
    "data-[focus-visible]:ring-2 data-[focus-visible]:ring-ring data-[focus-visible]:ring-offset-2 data-[focus-visible]:ring-offset-background",
    "data-[disabled]:cursor-default data-[disabled]:opacity-50",
    "[&_svg]:size-[0.9em] [&_svg]:shrink-0",
  ],
  {
    variants: {
      variant: {
        default: "text-primary data-[hovered]:underline",
        muted: "text-muted-foreground data-[hovered]:text-foreground",
        underline: "text-foreground underline decoration-foreground/30 data-[hovered]:decoration-foreground",
        subtle: "font-normal text-foreground data-[hovered]:text-primary",
        nav: "font-medium text-muted-foreground data-[hovered]:text-foreground data-[current]:text-foreground aria-[current=page]:text-foreground",
      },
      size: { sm: "text-xs", md: "text-sm", lg: "text-base", inherit: "" },
    },
    defaultVariants: { variant: "default", size: "inherit" },
  },
)

export interface LinkProps extends AriaLinkProps, VariantProps<typeof linkVariants> {
  /** Opens in a new tab with rel="noopener noreferrer", adds an arrow icon and a screen reader hint. */
  isExternal?: boolean
  /** Hide the external arrow icon while keeping the new-tab behaviour. */
  hideExternalIcon?: boolean
}

/**
 * An accessible text link (React Aria Link) with variants default, muted, underline, subtle and nav.
 * Use for navigation inside text; use LinkButton for button-looking links. \`isExternal\` handles new-tab safety.
 */
export function Link({ variant, size, isExternal, hideExternalIcon, className, children, target, rel, ...props }: LinkProps) {
  return (
    <AriaLink
      {...props}
      target={isExternal ? "_blank" : target}
      rel={isExternal ? "noopener noreferrer" : rel}
      className={composeRenderProps(className, (c) => cn(linkVariants({ variant, size }), c))}
    >
      {composeRenderProps(children, (kids) => (
        <>
          {kids}
          {isExternal ? (
            <>
              {!hideExternalIcon ? <ArrowUpRight aria-hidden className="opacity-70 transition-transform group-data-[hovered]:translate-x-0.5" /> : null}
              <span className="sr-only"> (opens in a new tab)</span>
            </>
          ) : null}
        </>
      ))}
    </AriaLink>
  )
}
`;export{e as default};