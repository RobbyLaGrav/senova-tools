var e=`// SPDX-License-Identifier: MIT
// Copyright (c) 2026 Senova Systems LLC and contributors
import * as React from "react"
import { cn } from "@/lib/utils"

export interface PageHeaderProps extends Omit<React.ComponentProps<"header">, "title"> {
  title: React.ReactNode
  description?: React.ReactNode
  /** Shown above the title. Usually <Breadcrumbs>. */
  breadcrumbs?: React.ReactNode
  /** Right-aligned buttons. Wraps below the title on small screens. */
  actions?: React.ReactNode
  /** Leading visual next to the title: an Avatar, logo or icon tile. */
  media?: React.ReactNode
  /** Small badges/metadata next to or under the title (status, owner, updated time). */
  meta?: React.ReactNode
  /** Tabs rendered flush at the bottom edge, e.g. <Tabs><TabList/></Tabs>. */
  tabs?: React.ReactNode
  /** Draw a bottom border (default true when no tabs). */
  bordered?: boolean
}

/**
 * The top of an app page: breadcrumbs, title, description, meta badges, actions and an optional tabs row.
 * Put it first inside AppShell's main area; keep one primary action in \`actions\`.
 */
export function PageHeader({ title, description, breadcrumbs, actions, media, meta, tabs, bordered, className, ...props }: PageHeaderProps) {
  const showBorder = bordered ?? !tabs
  return (
    <header data-slot="page-header" className={cn("flex flex-col gap-4", showBorder && "border-b pb-5", className)} {...props}>
      {breadcrumbs ? <div className="min-w-0">{breadcrumbs}</div> : null}
      {/* Wraps by available width (not viewport) so the actions drop below the title in a narrow column instead of squeezing it. */}
      <div className="flex flex-wrap items-start justify-between gap-4">
        <div className="flex min-w-0 flex-[1_1_18rem] items-start gap-4">
          {media ? <div className="shrink-0">{media}</div> : null}
          <div className="flex min-w-0 flex-col gap-1.5">
            <div className="flex flex-wrap items-center gap-x-3 gap-y-1.5">
              <h1 className="text-2xl font-semibold leading-tight tracking-tight text-foreground">{title}</h1>
              {meta ? <div className="flex flex-wrap items-center gap-2">{meta}</div> : null}
            </div>
            {description ? <p className="max-w-2xl text-sm text-muted-foreground">{description}</p> : null}
          </div>
        </div>
        {actions ? <div className="flex shrink-0 flex-wrap items-center gap-2">{actions}</div> : null}
      </div>
      {tabs ? <div className="-mb-px">{tabs}</div> : null}
    </header>
  )
}

/** A quiet "label: value" pair for PageHeader's meta row (e.g. "Owner Priya Raman"). */
export function PageHeaderMeta({ icon, children, className, ...props }: React.ComponentProps<"span"> & { icon?: React.ReactNode }) {
  return (
    <span className={cn("inline-flex items-center gap-1.5 text-sm text-muted-foreground [&_svg]:size-3.5", className)} {...props}>
      {icon}
      {children}
    </span>
  )
}
`;export{e as default};