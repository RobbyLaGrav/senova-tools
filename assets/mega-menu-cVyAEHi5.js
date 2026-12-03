var e=`// SPDX-License-Identifier: MIT
// Copyright (c) 2026 Senova Systems LLC and contributors
"use client"
import * as React from "react"
import {
  Button as AriaButton,
  Link as AriaLink,
  Dialog as AriaDialog,
  DialogTrigger,
  Popover as AriaPopover,
  composeRenderProps,
  type LinkProps as AriaLinkProps,
} from "react-aria-components"
import { ArrowRight, ChevronDown } from "@/components/ui/icons"
import { cn } from "@/lib/utils"
import { popoverSurface } from "@/components/ui/popover"

const CloseContext = React.createContext<() => void>(() => {})

const triggerStyles = cn(
  "group inline-flex h-9 items-center gap-1 rounded-lg px-3 text-sm font-medium text-muted-foreground outline-none transition-colors",
  "data-[hovered]:bg-accent data-[hovered]:text-foreground data-[pressed]:bg-accent data-[pressed]:text-foreground",
  "data-[focus-visible]:ring-[3px] data-[focus-visible]:ring-ring aria-expanded:bg-accent aria-expanded:text-foreground",
)

export interface MegaMenuProps extends React.ComponentProps<"nav"> {
  "aria-label"?: string
}

/**
 * Site navigation with rich dropdown panels (Stripe / Vercel style). Children are MegaMenuItem (opens a panel) and
 * MegaMenuLink (plain top-level link). Panels open on press or Enter/Space/↓, trap focus, and close on Escape or outside click.
 */
export function MegaMenu({ className, children, "aria-label": ariaLabel = "Main", ...props }: MegaMenuProps) {
  return (
    <nav aria-label={ariaLabel} className={cn("flex items-center", className)} {...props}>
      <ul className="flex items-center gap-0.5">{children}</ul>
    </nav>
  )
}

export interface MegaMenuItemProps {
  /** Trigger text. */
  label: React.ReactNode
  /** Panel width. Default "lg". */
  width?: "sm" | "md" | "lg" | "xl"
  /** Panel content: MegaMenuGrid, MegaMenuSection, MegaMenuFeatured, MegaMenuFooter. */
  children: React.ReactNode
  className?: string
}

const widths = { sm: "w-[min(20rem,calc(100vw-2rem))]", md: "w-[min(32rem,calc(100vw-2rem))]", lg: "w-[min(44rem,calc(100vw-2rem))]", xl: "w-[min(56rem,calc(100vw-2rem))]" }

/** A top-level item that opens a dropdown panel. */
export function MegaMenuItem({ label, width = "lg", children, className }: MegaMenuItemProps) {
  return (
    <li className={className}>
      <DialogTrigger>
        <AriaButton className={triggerStyles}>
          {label}
          <ChevronDown aria-hidden className="size-3.5 opacity-60 transition-transform duration-200 group-aria-expanded:rotate-180" />
        </AriaButton>
        <AriaPopover placement="bottom start" offset={10} className={cn(popoverSurface, "overflow-hidden", widths[width])}>
          <AriaDialog aria-label={typeof label === "string" ? label : undefined} className="outline-none">
            {({ close }) => <CloseContext.Provider value={close}>{children}</CloseContext.Provider>}
          </AriaDialog>
        </AriaPopover>
      </DialogTrigger>
    </li>
  )
}

/** A plain top-level link next to MegaMenuItems. */
export function MegaMenuLink({ className, isActive, ...props }: AriaLinkProps & { isActive?: boolean }) {
  return (
    <li>
      <AriaLink
        aria-current={isActive ? "page" : undefined}
        {...props}
        className={composeRenderProps(className, (c) => cn(triggerStyles, isActive && "text-foreground", c))}
      />
    </li>
  )
}

/** Lays out panel content: link columns plus an optional featured card on the right. */
export function MegaMenuGrid({ columns = 2, className, ...props }: React.ComponentProps<"div"> & { columns?: 1 | 2 | 3 }) {
  const cols = { 1: "sm:grid-cols-1", 2: "sm:grid-cols-2", 3: "sm:grid-cols-3" }[columns]
  return <div className={cn("grid gap-x-2 gap-y-4 p-3", cols, className)} {...props} />
}

/** A titled column of MegaMenuPanelLinks. */
export function MegaMenuSection({ title, className, children, ...props }: Omit<React.ComponentProps<"div">, "title"> & { title?: React.ReactNode }) {
  return (
    <div className={cn("flex flex-col", className)} {...props}>
      {title ? <div className="px-3 pb-1.5 pt-1 text-xs font-medium uppercase tracking-wider text-muted-foreground">{title}</div> : null}
      <ul className="flex flex-col gap-0.5">{children}</ul>
    </div>
  )
}

export interface MegaMenuPanelLinkProps extends Omit<AriaLinkProps, "children"> {
  title: React.ReactNode
  description?: React.ReactNode
  icon?: React.ReactNode
  badge?: React.ReactNode
}

/** A rich link row inside a panel: icon tile, title, one-line description. Closes the panel when followed. */
export function MegaMenuPanelLink({ title, description, icon, badge, className, onPress, ...props }: MegaMenuPanelLinkProps) {
  const close = React.useContext(CloseContext)
  return (
    <li>
      <AriaLink
        {...props}
        onPress={(e) => {
          onPress?.(e)
          close()
        }}
        className={composeRenderProps(className, (c) =>
          cn(
            "group/link flex items-start gap-3 rounded-lg p-2.5 outline-none transition-colors",
            "data-[hovered]:bg-accent data-[focus-visible]:bg-accent data-[focus-visible]:ring-2 data-[focus-visible]:ring-ring",
            c,
          ),
        )}
      >
        {icon ? (
          <span className="flex size-9 shrink-0 items-center justify-center rounded-lg border bg-background text-muted-foreground shadow-xs transition-colors group-data-[hovered]/link:border-primary/30 group-data-[hovered]/link:text-primary [&_svg]:size-[18px]">
            {icon}
          </span>
        ) : null}
        <span className="flex min-w-0 flex-col gap-0.5">
          <span className="flex items-center gap-2 text-sm font-medium text-foreground">
            {title}
            {badge ? <span className="rounded-full bg-primary/10 px-1.5 py-0.5 text-[10px] font-semibold leading-none text-primary">{badge}</span> : null}
          </span>
          {description ? <span className="text-xs leading-relaxed text-muted-foreground">{description}</span> : null}
        </span>
      </AriaLink>
    </li>
  )
}

export interface MegaMenuFeaturedProps extends Omit<AriaLinkProps, "children"> {
  title: React.ReactNode
  description?: React.ReactNode
  /** Small label above the title, e.g. "New". */
  eyebrow?: React.ReactNode
  /** Visual on top: a gradient, CSS mockup or illustration. */
  visual?: React.ReactNode
  cta?: React.ReactNode
}

/** A highlighted card for a launch, case study or guide. Place as the last child of MegaMenuGrid. */
export function MegaMenuFeatured({ title, description, eyebrow, visual, cta = "Learn more", className, onPress, ...props }: MegaMenuFeaturedProps) {
  const close = React.useContext(CloseContext)
  return (
    <AriaLink
      {...props}
      onPress={(e) => {
        onPress?.(e)
        close()
      }}
      className={composeRenderProps(className, (c) =>
        cn(
          "group/feat flex flex-col overflow-hidden rounded-xl border bg-muted/40 outline-none transition-[border-color,box-shadow]",
          "data-[hovered]:border-primary/30 data-[hovered]:shadow-md data-[focus-visible]:ring-[3px] data-[focus-visible]:ring-ring",
          c,
        ),
      )}
    >
      {visual ? <div className="relative h-28 overflow-hidden">{visual}</div> : null}
      <div className="flex flex-1 flex-col gap-1 p-4">
        {eyebrow ? <span className="text-xs font-semibold text-primary">{eyebrow}</span> : null}
        <span className="text-sm font-semibold tracking-tight text-foreground">{title}</span>
        {description ? <span className="text-xs leading-relaxed text-muted-foreground">{description}</span> : null}
        <span className="mt-auto inline-flex items-center gap-1 pt-2 text-xs font-medium text-foreground">
          {cta}
          <ArrowRight aria-hidden className="size-3.5 transition-transform group-data-[hovered]/feat:translate-x-0.5" />
        </span>
      </div>
    </AriaLink>
  )
}

/** A full-width strip at the bottom of a panel for secondary links ("Contact sales", "Changelog"). */
export function MegaMenuFooter({ className, ...props }: React.ComponentProps<"div">) {
  return <div className={cn("flex flex-wrap items-center gap-x-5 gap-y-2 border-t bg-muted/40 px-5 py-3 text-sm", className)} {...props} />
}
`;export{e as default};