var e=`// SPDX-License-Identifier: MIT
// Copyright (c) 2026 Senova Systems LLC and contributors
"use client"
import * as React from "react"
import { Button as AriaButton } from "react-aria-components"
import { ChevronDown, ChevronRight, ChevronUp } from "@/components/ui/icons"
import { cn } from "@/lib/utils"

export interface DriveListItem {
  id: string
  title: React.ReactNode
  /** One short line under the title. Truncated, so keep it to a few words. */
  detail?: React.ReactNode
  /** Leading icon or 1-2 letter badge. */
  icon?: React.ReactNode
  /** Right-aligned glanceable value: a time, a distance, a count. */
  trailing?: React.ReactNode
  /** Tint the leading icon: "primary", "success", "warning", "destructive". */
  tone?: "default" | "primary" | "success" | "warning" | "destructive"
  disabled?: boolean
}

export interface DriveListProps extends Omit<React.ComponentProps<"div">, "children"> {
  items: DriveListItem[]
  /** Rows per page. Drive lists page instead of scrolling, so a glance never lands mid-list. Default 4. */
  pageSize?: number
  /** Called with the row id when a row is pressed. Rows show a chevron when set. */
  onAction?: (id: string) => void
  /** Names the list for screen readers, e.g. "Today's jobs". */
  "aria-label": string
  /** Shown when there are no items. */
  emptyState?: React.ReactNode
  /** Controlled page index (0-based). */
  page?: number
  onPageChange?: (page: number) => void
}

const TONE = {
  default: "bg-muted text-foreground",
  primary: "bg-primary text-primary-foreground",
  success: "bg-success text-success-foreground",
  warning: "bg-warning text-warning-foreground",
  destructive: "bg-destructive text-destructive-foreground",
} as const

/**
 * A list for screens read at a glance (in-car, kiosks, gloved hands): tall rows with one line of detail, a fixed
 * number per page, and big page buttons instead of scrolling. Sizes from its container's width (cqw).
 */
export function DriveList({ items, pageSize = 4, onAction, emptyState = "Nothing here", page: pageProp, onPageChange, className, "aria-label": label, ...props }: DriveListProps) {
  const pages = Math.max(1, Math.ceil(items.length / pageSize))
  const [own, setOwn] = React.useState(0)
  const page = Math.min(pageProp ?? own, pages - 1)
  const go = (p: number) => {
    const next = Math.max(0, Math.min(pages - 1, p))
    if (pageProp === undefined) setOwn(next)
    onPageChange?.(next)
  }
  const shown = items.slice(page * pageSize, page * pageSize + pageSize)

  return (
    <div {...props} className={cn("flex size-full min-h-0 gap-[1.4cqw] p-[1.6cqw] [container-type:inline-size]", className)}>
      {items.length === 0 ? (
        <div className="grid flex-1 place-items-center text-[max(13px,2.4cqw)] text-muted-foreground">{emptyState}</div>
      ) : (
        <ul aria-label={label} className="grid min-w-0 flex-1 gap-[1cqw]" style={{ gridTemplateRows: \`repeat(\${pageSize}, minmax(0, 1fr))\` }}>
          {shown.map((it) => (
            <li key={it.id} className="min-h-0">
              <AriaButton
                isDisabled={it.disabled || !onAction}
                onPress={() => onAction?.(it.id)}
                className={cn(
                  "flex size-full min-h-[44px] items-center gap-[2cqw] rounded-[1.6cqw] bg-card px-[2.2cqw] text-left outline-none ring-1 ring-border transition-colors",
                  "data-[pressed]:bg-muted data-[hovered]:bg-muted/70 data-[focus-visible]:ring-[3px] data-[focus-visible]:ring-ring data-[disabled]:opacity-50",
                  !onAction && "data-[disabled]:opacity-100",
                )}
              >
                {it.icon ? (
                  <span aria-hidden className={cn("grid aspect-square h-[62%] max-h-[64px] shrink-0 place-items-center rounded-[1.2cqw] text-[max(13px,2.4cqw)] font-semibold [&_svg]:size-[48%]", TONE[it.tone ?? "default"])}>{it.icon}</span>
                ) : null}
                <span className="flex min-w-0 flex-1 flex-col">
                  <span className="truncate text-[max(14px,2.7cqw)] font-semibold leading-tight">{it.title}</span>
                  {it.detail ? <span className="truncate text-[max(12px,2cqw)] leading-snug text-muted-foreground">{it.detail}</span> : null}
                </span>
                {it.trailing ? <span className="shrink-0 text-[max(13px,2.4cqw)] font-semibold tabular-nums">{it.trailing}</span> : null}
                {onAction ? <ChevronRight aria-hidden className="size-[max(16px,2.6cqw)] shrink-0 text-muted-foreground" /> : null}
              </AriaButton>
            </li>
          ))}
        </ul>
      )}
      {pages > 1 ? (
        <div className="flex w-[max(48px,9cqw)] shrink-0 flex-col items-stretch gap-[1cqw]">
          <PageButton label="Previous page" onPress={() => go(page - 1)} disabled={page === 0}><ChevronUp /></PageButton>
          <span aria-live="polite" className="py-[0.6cqw] text-center text-[max(11px,1.8cqw)] font-medium tabular-nums text-muted-foreground">
            <span className="sr-only">Page </span>{page + 1}<span aria-hidden>/</span><span className="sr-only"> of </span>{pages}
          </span>
          <PageButton label="Next page" onPress={() => go(page + 1)} disabled={page === pages - 1}><ChevronDown /></PageButton>
        </div>
      ) : null}
    </div>
  )
}

function PageButton({ label, onPress, disabled, children }: { label: string; onPress: () => void; disabled: boolean; children: React.ReactNode }) {
  return (
    <AriaButton
      aria-label={label}
      isDisabled={disabled}
      onPress={onPress}
      className="grid min-h-[44px] flex-1 place-items-center rounded-[1.6cqw] bg-muted text-foreground outline-none transition-colors data-[pressed]:bg-muted-foreground/25 data-[disabled]:opacity-35 data-[focus-visible]:ring-[3px] data-[focus-visible]:ring-ring [&_svg]:size-[max(18px,3.4cqw)]"
    >
      {children}
    </AriaButton>
  )
}
`;export{e as default};