var e=`// SPDX-License-Identifier: MIT
// Copyright (c) 2026 Senova Systems LLC and contributors
"use client"
import * as React from "react"
import {
  Breadcrumbs as AriaBreadcrumbs,
  Breadcrumb as AriaBreadcrumb,
  Link as AriaLink,
  Button as AriaButton,
  Menu,
  MenuItem,
  MenuTrigger,
  composeRenderProps,
  type BreadcrumbsProps as AriaBreadcrumbsProps,
  type BreadcrumbProps as AriaBreadcrumbProps,
  type LinkProps as AriaLinkProps,
} from "react-aria-components"
import { ChevronRight, MoreHorizontal } from "@/components/ui/icons"
import { cn } from "@/lib/utils"
import { PopoverSurface } from "@/components/ui/popover"
import { itemStyles } from "@/components/ui/list-box"

export interface BreadcrumbItemData {
  /** Unique id (defaults to href or label). */
  id?: string
  label: string
  href?: string
  icon?: React.ReactNode
}

export interface BreadcrumbsProps extends Omit<AriaBreadcrumbsProps<object>, "children" | "items"> {
  /** The trail, from root to the current page (last item). */
  items: BreadcrumbItemData[]
  /** Collapse middle items into a "…" menu when there are more than this many. Default 4. */
  maxItems?: number
  /** Items kept visible before the collapsed menu. Default 1. */
  itemsBeforeCollapse?: number
  /** Custom separator. Default a chevron; "/" is a popular alternative. */
  separator?: React.ReactNode
  /** Accessible name for the nav landmark. Default "Breadcrumb". */
  "aria-label"?: string
}

const linkStyles = cn(
  "inline-flex items-center gap-1.5 rounded-sm text-muted-foreground outline-none transition-colors",
  "data-[hovered]:text-foreground data-[focus-visible]:ring-2 data-[focus-visible]:ring-ring",
  "data-[current]:font-medium data-[current]:text-foreground data-[disabled]:cursor-default",
  "[&_svg]:size-3.5 [&_svg]:shrink-0",
)

function Sep({ children }: { children?: React.ReactNode }) {
  return (
    <span aria-hidden className="mx-1.5 inline-flex text-muted-foreground/50 [&_svg]:size-3.5">
      {children ?? <ChevronRight />}
    </span>
  )
}

/**
 * The page's location in the hierarchy (React Aria Breadcrumbs). Pass \`items\` root→current; the last item is the current page.
 * Long trails collapse their middle into an accessible "…" menu.
 */
export function Breadcrumbs({ items, maxItems = 4, itemsBeforeCollapse = 1, separator, className, "aria-label": ariaLabel = "Breadcrumb", ...props }: BreadcrumbsProps) {
  const keyOf = (it: BreadcrumbItemData) => it.id ?? it.href ?? it.label
  const collapse = items.length > maxItems
  const before = collapse ? items.slice(0, itemsBeforeCollapse) : items
  const hidden = collapse ? items.slice(itemsBeforeCollapse, items.length - (maxItems - itemsBeforeCollapse - 1)) : []
  const after = collapse ? items.slice(items.length - (maxItems - itemsBeforeCollapse - 1)) : []

  const renderItem = (it: BreadcrumbItemData) => (
    <AriaBreadcrumb key={keyOf(it)} id={keyOf(it)} className="flex items-center">
      {({ isCurrent }) => (
        <>
          <AriaLink href={isCurrent ? undefined : it.href} className={linkStyles}>
            {it.icon}
            <span className="max-w-48 truncate">{it.label}</span>
          </AriaLink>
          {!isCurrent ? <Sep>{separator}</Sep> : null}
        </>
      )}
    </AriaBreadcrumb>
  )

  return (
    <nav aria-label={ariaLabel} className={cn("min-w-0", className as string)}>
      <AriaBreadcrumbs {...props} className="flex flex-wrap items-center text-sm">
        {before.map(renderItem)}
        {collapse ? (
          <AriaBreadcrumb id="__collapsed" className="flex items-center">
            <MenuTrigger>
              <AriaButton
                aria-label={\`Show \${hidden.length} more\`}
                className="inline-flex h-6 w-7 items-center justify-center rounded-md text-muted-foreground outline-none transition-colors data-[hovered]:bg-accent data-[hovered]:text-foreground data-[pressed]:bg-accent data-[focus-visible]:ring-2 data-[focus-visible]:ring-ring"
              >
                <MoreHorizontal className="size-4" />
              </AriaButton>
              <PopoverSurface placement="bottom start" className="min-w-44">
                <Menu className="p-1 outline-none" items={hidden}>
                  {(it) => (
                    <MenuItem id={keyOf(it)} href={it.href} textValue={it.label} className={itemStyles}>
                      {it.icon}
                      {it.label}
                    </MenuItem>
                  )}
                </Menu>
              </PopoverSurface>
            </MenuTrigger>
            <Sep>{separator}</Sep>
          </AriaBreadcrumb>
        ) : null}
        {after.map(renderItem)}
      </AriaBreadcrumbs>
    </nav>
  )
}

/* Compositional API for custom trails ------------------------------------------------------------ */

/** Low-level list for hand-built trails. Children are BreadcrumbItem. Prefer \`Breadcrumbs\` with \`items\`. */
export function BreadcrumbList({ className, ...props }: AriaBreadcrumbsProps<object>) {
  return <AriaBreadcrumbs {...props} className={cn("flex flex-wrap items-center text-sm", className as string)} />
}

export interface BreadcrumbItemProps extends Omit<AriaBreadcrumbProps, "children"> {
  href?: string
  children: React.ReactNode
  separator?: React.ReactNode
  linkProps?: Omit<AriaLinkProps, "href" | "children">
}

/** One crumb in a BreadcrumbList. The last one is treated as the current page automatically. */
export function BreadcrumbItem({ href, children, separator, linkProps, className, ...props }: BreadcrumbItemProps) {
  return (
    <AriaBreadcrumb {...props} className={composeRenderProps(className, (c) => cn("flex items-center", c))}>
      {({ isCurrent }) => (
        <>
          <AriaLink {...linkProps} href={isCurrent ? undefined : href} className={linkStyles}>{children}</AriaLink>
          {!isCurrent ? <Sep>{separator}</Sep> : null}
        </>
      )}
    </AriaBreadcrumb>
  )
}
`;export{e as default};