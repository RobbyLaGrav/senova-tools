var e=`// SPDX-License-Identifier: MIT
// Copyright (c) 2026 Senova Systems LLC and contributors
"use client"
import * as React from "react"
import { Link as AriaLink, Button as AriaButton, Tooltip, TooltipTrigger, type PressEvent } from "react-aria-components"
import { cn } from "@/lib/utils"

export interface NavRailProps extends React.ComponentProps<"nav"> {
  "aria-label"?: string
}

/**
 * A narrow vertical icon rail (Discord, Linear, Slack style) for top-level spaces. Compose NavRailHeader, NavRailItem,
 * NavRailSeparator and NavRailFooter. Pair it with a Sidebar for second-level navigation.
 */
export function NavRail({ className, children, "aria-label": ariaLabel = "Spaces", ...props }: NavRailProps) {
  return (
    <nav aria-label={ariaLabel} className={cn("flex h-full w-[4.5rem] shrink-0 flex-col items-center gap-2 border-r border-sidebar-border bg-sidebar py-3 text-sidebar-foreground", className)} {...props}>
      {children}
    </nav>
  )
}

/** Top slot of the rail, usually the logo or home button. */
export function NavRailHeader({ className, ...props }: React.ComponentProps<"div">) {
  return <div className={cn("flex flex-col items-center gap-2 pb-1", className)} {...props} />
}

/** Scrollable middle list of NavRailItems. */
export function NavRailContent({ className, ...props }: React.ComponentProps<"ul">) {
  return <ul className={cn("flex min-h-0 w-full flex-1 flex-col items-center gap-2 overflow-y-auto [scrollbar-width:none]", className)} {...props} />
}

/** Bottom slot of the rail: settings, help, the user avatar. */
export function NavRailFooter({ className, ...props }: React.ComponentProps<"div">) {
  return <div className={cn("mt-auto flex flex-col items-center gap-2 pt-1", className)} {...props} />
}

/** A short horizontal divider between groups of items. */
export function NavRailSeparator({ className }: { className?: string }) {
  return <div role="separator" className={cn("my-0.5 h-0.5 w-8 shrink-0 rounded-full bg-sidebar-border", className)} />
}

export interface NavRailItemProps {
  /** Tooltip text and accessible name. */
  label: string
  /** Icon or avatar element. */
  icon: React.ReactNode
  href?: string
  onPress?: (e: PressEvent) => void
  isActive?: boolean
  /** Number for a count badge, \`true\` for an unread dot (shows the side pip). */
  badge?: number | boolean
  /** "icon": rounded square icon button. "avatar": larger tile that morphs from circle to squircle when active (server-list style). */
  variant?: "icon" | "avatar"
  className?: string
  /** Wrap in <li>. Default true; set false when placing outside NavRailContent. */
  asListItem?: boolean
}

/**
 * One destination in a NavRail: icon with tooltip on the right, active state with a side indicator, optional badge.
 * Pass \`href\` for links (aria-current) or \`onPress\` for actions.
 */
export function NavRailItem({ label, icon, href, onPress, isActive, badge, variant = "icon", className, asListItem = true }: NavRailItemProps) {
  const isAvatar = variant === "avatar"
  const cls = cn(
    "group relative flex items-center justify-center outline-none transition-[border-radius,background-color,color,scale] duration-200 ease-out-expo",
    "data-[focus-visible]:ring-[3px] data-[focus-visible]:ring-sidebar-ring data-[pressed]:scale-95",
    isAvatar
      ? cn("size-11 [&>*:first-child]:size-full [&>*:first-child]:overflow-hidden [&>*:first-child]:rounded-[inherit]", isActive ? "rounded-xl" : "rounded-[22px] data-[hovered]:rounded-xl")
      : cn(
          "size-10 rounded-xl [&_svg]:size-5",
          isActive ? "bg-sidebar-primary text-sidebar-primary-foreground shadow-sm" : "text-sidebar-foreground/60 data-[hovered]:bg-sidebar-accent data-[hovered]:text-sidebar-accent-foreground",
        ),
    className,
  )
  const content = (
    <>
      {icon}
      {typeof badge === "number" && badge > 0 ? (
        <span className="absolute -bottom-1 -right-1 flex h-[18px] min-w-[18px] items-center justify-center rounded-full bg-destructive px-1 text-[10px] font-semibold tabular-nums text-destructive-foreground ring-[3px] ring-sidebar">
          {badge > 99 ? "99+" : badge}
          <span className="sr-only"> unread</span>
        </span>
      ) : null}
    </>
  )
  const el = href ? (
    <AriaLink href={href} aria-label={label} aria-current={isActive ? "page" : undefined} onPress={onPress} className={cls}>{content}</AriaLink>
  ) : (
    <AriaButton aria-label={label} aria-current={isActive ? "page" : undefined} onPress={onPress} className={cls}>{content}</AriaButton>
  )
  const body = (
    <div className="group/rail relative flex w-full justify-center">
      <span
        aria-hidden
        className={cn(
          "absolute left-0 top-1/2 w-1 -translate-y-1/2 rounded-r-full bg-sidebar-foreground transition-[height,opacity] duration-200 ease-out-expo",
          isActive ? "h-8 opacity-100" : badge === true ? "h-2 opacity-100" : "h-2 opacity-0 group-hover/rail:h-4 group-hover/rail:opacity-60",
        )}
      />
      <TooltipTrigger delay={200} closeDelay={0}>
        {el}
        <Tooltip placement="right" offset={12} className="rounded-md bg-foreground px-2.5 py-1.5 text-xs font-semibold text-background shadow-lg data-[entering]:animate-fade-in data-[exiting]:animate-fade-out">
          {label}
        </Tooltip>
      </TooltipTrigger>
    </div>
  )
  return asListItem ? <li className="w-full">{body}</li> : body
}
`;export{e as default};