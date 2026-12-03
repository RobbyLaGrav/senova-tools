var e=`// SPDX-License-Identifier: MIT
// Copyright (c) 2026 Senova Systems LLC and contributors
"use client"
import * as React from "react"
import { Link as AriaLink, Button as AriaButton } from "react-aria-components"
import { cn } from "@/lib/utils"

export interface BottomNavItem {
  id: string
  label: string
  /** Icon element, e.g. <Home />. */
  icon: React.ReactNode
  /** Optional filled icon shown when active. */
  activeIcon?: React.ReactNode
  href?: string
  /** Number for a count badge, \`true\` for a dot. */
  badge?: number | boolean
}

export interface BottomNavProps extends Omit<React.ComponentProps<"nav">, "onChange"> {
  items: BottomNavItem[]
  /** Id of the active item. */
  value: string
  onChange?: (id: string) => void
  /** "fixed" pins to the bottom of the viewport with safe-area padding; "static" renders inline (previews, frames). */
  position?: "fixed" | "static"
  /** Hide labels for inactive items (Material-style). Default false. */
  hideInactiveLabels?: boolean
  "aria-label"?: string
}

/**
 * Mobile tab bar for 3-5 top-level destinations: icons with labels, an animated active pill and count badges.
 * Use only below md; pair with a Sidebar or Navbar on larger screens. Respects the iOS home-indicator safe area.
 */
export function BottomNav({ items, value, onChange, position = "fixed", hideInactiveLabels, className, "aria-label": ariaLabel = "Primary", ...props }: BottomNavProps) {
  return (
    <nav
      aria-label={ariaLabel}
      className={cn(
        "z-40 border-t bg-background/90 backdrop-blur-lg",
        position === "fixed" && "fixed inset-x-0 bottom-0 pb-[env(safe-area-inset-bottom)]",
        className,
      )}
      {...props}
    >
      <ul className="mx-auto flex max-w-lg items-stretch justify-around px-1">
        {items.map((item) => {
          const active = item.id === value
          const inner = (
            <>
              <span className="relative flex h-8 w-14 max-w-full items-center justify-center">
                <span
                  aria-hidden
                  className={cn(
                    "absolute inset-0 rounded-full bg-primary/12 transition-[scale,opacity] duration-300 ease-spring",
                    active ? "scale-100 opacity-100" : "scale-x-50 opacity-0",
                  )}
                />
                <span className={cn("relative transition-colors [&_svg]:size-[22px]", active ? "text-primary" : "text-muted-foreground")}>
                  {active && item.activeIcon ? item.activeIcon : item.icon}
                </span>
                {item.badge ? (
                  <span
                    className={cn(
                      "absolute flex items-center justify-center rounded-full bg-destructive font-semibold text-destructive-foreground ring-2 ring-background",
                      item.badge === true ? "right-4 top-1 size-2" : "left-[calc(50%+4px)] top-0 h-4 min-w-4 px-1 text-[10px] tabular-nums",
                    )}
                  >
                    {item.badge === true ? <span className="sr-only">New</span> : item.badge > 99 ? "99+" : item.badge}
                    {typeof item.badge === "number" ? <span className="sr-only"> new</span> : null}
                  </span>
                ) : null}
              </span>
              <span
                className={cn(
                  "text-[11px] font-medium leading-none transition-[color,opacity] duration-200",
                  active ? "text-foreground" : "text-muted-foreground",
                  hideInactiveLabels && !active && "opacity-0",
                )}
              >
                {item.label}
              </span>
            </>
          )
          const cls = cn(
            "flex w-full min-w-0 flex-col items-center gap-1 rounded-xl pb-2 pt-2.5 outline-none transition-transform",
            "data-[pressed]:scale-95 data-[focus-visible]:ring-[3px] data-[focus-visible]:ring-ring",
          )
          return (
            <li key={item.id} className="flex min-w-0 flex-1 justify-center">
              {item.href ? (
                <AriaLink href={item.href} aria-current={active ? "page" : undefined} onPress={() => onChange?.(item.id)} className={cls}>{inner}</AriaLink>
              ) : (
                <AriaButton aria-current={active ? "page" : undefined} onPress={() => onChange?.(item.id)} className={cls}>{inner}</AriaButton>
              )}
            </li>
          )
        })}
      </ul>
    </nav>
  )
}
`;export{e as default};