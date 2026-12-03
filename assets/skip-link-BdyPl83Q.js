var e=`// SPDX-License-Identifier: MIT
// Copyright (c) 2026 Senova Systems LLC and contributors
"use client"
import * as React from "react"
import { Link as AriaLink, composeRenderProps, type LinkProps as AriaLinkProps } from "react-aria-components"
import { cn } from "@/lib/utils"

/** Classes for the revealed (focused) skip link. Exported so previews and docs can show the visible state. */
export const skipLinkStyles = cn(
  "inline-flex items-center gap-2 rounded-lg bg-foreground px-4 py-2.5 text-sm font-medium text-background shadow-lg",
  "ring-[3px] ring-ring ring-offset-2 ring-offset-background",
)

export interface SkipLinkProps extends Omit<AriaLinkProps, "href"> {
  /** Id selector of the main content. Default "#main-content" (AppShell's main uses this id). */
  href?: string
  children?: React.ReactNode
}

/**
 * "Skip to content" link for keyboard and screen reader users: invisible until focused with Tab, then slides in top-left.
 * Render it as the very first focusable element on the page and point \`href\` at your main landmark's id.
 */
export function SkipLink({ href = "#main-content", children = "Skip to content", className, onPress, ...props }: SkipLinkProps) {
  return (
    <AriaLink
      href={href}
      {...props}
      onPress={(e) => {
        onPress?.(e)
        // Move focus to the target so the next Tab continues from there, not from the top of the page.
        const id = href.startsWith("#") ? href.slice(1) : null
        const target = id ? document.getElementById(id) : null
        if (target) {
          if (!target.hasAttribute("tabindex")) target.setAttribute("tabindex", "-1")
          target.focus({ preventScroll: false })
        }
      }}
      className={composeRenderProps(className, (c) =>
        cn(
          "fixed left-4 top-4 z-[100] outline-none transition-[translate,opacity] duration-200 ease-out-expo",
          "not-data-[focused]:pointer-events-none not-data-[focused]:-translate-y-[150%] not-data-[focused]:opacity-0",
          skipLinkStyles,
          "ring-0 data-[focus-visible]:ring-[3px]",
          c,
        ),
      )}
    >
      {children}
    </AriaLink>
  )
}
`;export{e as default};