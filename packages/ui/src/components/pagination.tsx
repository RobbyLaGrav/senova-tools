// SPDX-License-Identifier: MIT
// Copyright (c) 2026 Senova Systems LLC and contributors
"use client"
import * as React from "react"
import { Button as AriaButton, composeRenderProps, type ButtonProps as AriaButtonProps, type Key } from "react-aria-components"
import { ChevronLeft, ChevronRight, ChevronsLeft, ChevronsRight, MoreHorizontal } from "@/components/ui/icons"
import { cn } from "@/lib/utils"
import { Select, SelectItem } from "@/components/ui/select"

/**
 * Compute the page numbers to show, with "ellipsis" gaps. Always includes first and last page.
 * `getPaginationRange(6, 20)` → [1, "ellipsis", 5, 6, 7, "ellipsis", 20]
 */
export function getPaginationRange(page: number, totalPages: number, siblings = 1): (number | "ellipsis")[] {
  const total = Math.max(1, totalPages)
  const slots = siblings * 2 + 5
  if (total <= slots) return Array.from({ length: total }, (_, i) => i + 1)
  const left = Math.max(page - siblings, 1)
  const right = Math.min(page + siblings, total)
  const showLeft = left > 3
  const showRight = right < total - 2
  if (!showLeft) {
    const count = siblings * 2 + 3
    return [...Array.from({ length: count }, (_, i) => i + 1), "ellipsis", total]
  }
  if (!showRight) {
    const count = siblings * 2 + 3
    return [1, "ellipsis", ...Array.from({ length: count }, (_, i) => total - count + i + 1)]
  }
  return [1, "ellipsis", ...Array.from({ length: right - left + 1 }, (_, i) => left + i), "ellipsis", total]
}

const pageButton = cn(
  "inline-flex h-8 min-w-8 items-center justify-center gap-1 rounded-md px-2 text-sm font-medium tabular-nums outline-none transition-[background-color,color,box-shadow]",
  "text-muted-foreground data-[hovered]:bg-accent data-[hovered]:text-foreground data-[pressed]:scale-[0.96]",
  "data-[focus-visible]:ring-[3px] data-[focus-visible]:ring-ring data-[disabled]:pointer-events-none data-[disabled]:opacity-40",
  "[&_svg]:size-4",
)

/** One page or arrow button. Used internally by Pagination; exported for custom layouts. */
export function PaginationButton({ className, isActive, ...props }: AriaButtonProps & { isActive?: boolean }) {
  return (
    <AriaButton
      {...props}
      aria-current={isActive ? "page" : undefined}
      data-active={isActive || undefined}
      className={composeRenderProps(className, (c) =>
        cn(pageButton, isActive && "bg-background dark:bg-input/30 text-foreground shadow-xs ring-1 ring-border data-[hovered]:bg-background dark:data-[hovered]:bg-input/40", c),
      )}
    />
  )
}

export interface PaginationProps extends Omit<React.ComponentProps<"nav">, "onChange"> {
  /** Current page, 1-based. */
  page: number
  totalPages: number
  onPageChange: (page: number) => void
  /** Pages shown on each side of the current one. Default 1. */
  siblings?: number
  /** Show first/last jump buttons. */
  showEdges?: boolean
  /** "full" shows page numbers; "compact" shows "Page 3 of 12" between arrows (good on mobile). */
  variant?: "full" | "compact"
  /** Show "Previous"/"Next" text next to the arrows (from sm). Default true. */
  showLabels?: boolean
}

/**
 * Page navigation with numbered pages, ellipsis gaps and previous/next. Controlled: pass `page`, `totalPages`, `onPageChange`.
 * For a data table footer with "Showing 1–20 of 248" and a page size select, use DataPagination.
 */
export function Pagination({ page, totalPages, onPageChange, siblings = 1, showEdges, variant = "full", showLabels = true, className, ...props }: PaginationProps) {
  const labels = variant === "full" && showLabels
  const range = getPaginationRange(page, totalPages, siblings)
  const go = (p: number) => onPageChange(Math.min(Math.max(1, p), totalPages))
  return (
    <nav aria-label="Pagination" className={cn("flex items-center", className)} {...props}>
      <ul className="flex items-center gap-1">
        {showEdges ? (
          <li><PaginationButton aria-label="First page" isDisabled={page <= 1} onPress={() => go(1)}><ChevronsLeft /></PaginationButton></li>
        ) : null}
        <li>
          <PaginationButton aria-label="Previous page" isDisabled={page <= 1} onPress={() => go(page - 1)} className={labels ? "pr-2.5" : undefined}>
            <ChevronLeft />
            {labels ? <span className="hidden sm:inline">Previous</span> : null}
          </PaginationButton>
        </li>
        {variant === "compact" ? (
          <li className="whitespace-nowrap px-2 text-sm tabular-nums text-muted-foreground" aria-live="polite">
            Page <span className="font-medium text-foreground">{page}</span> of {totalPages}
          </li>
        ) : (
          range.map((p, i) =>
            p === "ellipsis" ? (
              <li key={`e${i}`} aria-hidden className="flex size-8 items-center justify-center text-muted-foreground">
                <MoreHorizontal className="size-4" />
              </li>
            ) : (
              <li key={p}>
                <PaginationButton aria-label={`Page ${p}`} isActive={p === page} onPress={() => go(p)}>{p}</PaginationButton>
              </li>
            ),
          )
        )}
        <li>
          <PaginationButton aria-label="Next page" isDisabled={page >= totalPages} onPress={() => go(page + 1)} className={labels ? "pl-2.5" : undefined}>
            {labels ? <span className="hidden sm:inline">Next</span> : null}
            <ChevronRight />
          </PaginationButton>
        </li>
        {showEdges ? (
          <li><PaginationButton aria-label="Last page" isDisabled={page >= totalPages} onPress={() => go(totalPages)}><ChevronsRight /></PaginationButton></li>
        ) : null}
      </ul>
    </nav>
  )
}

export interface PaginationSummaryProps extends React.ComponentProps<"p"> {
  page: number
  pageSize: number
  total: number
  /** Noun for the items, e.g. "contacts". Default "results". */
  noun?: string
}

/** "Showing 21–40 of 248 results". Announced politely to screen readers when it changes. */
export function PaginationSummary({ page, pageSize, total, noun = "results", className, ...props }: PaginationSummaryProps) {
  const from = total === 0 ? 0 : (page - 1) * pageSize + 1
  const to = Math.min(page * pageSize, total)
  const fmt = (n: number) => n.toLocaleString("en-US")
  return (
    <p aria-live="polite" className={cn("text-sm text-muted-foreground", className)} {...props}>
      Showing <span className="font-medium tabular-nums text-foreground">{fmt(from)}–{fmt(to)}</span> of{" "}
      <span className="font-medium tabular-nums text-foreground">{fmt(total)}</span> {noun}
    </p>
  )
}

export interface PageSizeSelectProps {
  value: number
  onChange: (size: number) => void
  options?: number[]
  label?: string
  className?: string
}

/** "Rows per page" select. */
export function PageSizeSelect({ value, onChange, options = [10, 20, 50, 100], label = "Rows per page", className }: PageSizeSelectProps) {
  return (
    <div className={cn("flex items-center gap-2 text-sm text-muted-foreground", className)}>
      <span aria-hidden className="hidden whitespace-nowrap sm:inline">{label}</span>
      <Select
        aria-label={label}
        selectedKey={String(value)}
        onSelectionChange={(k: Key | null) => k != null && onChange(Number(k))}
        className="w-[4.5rem] [&_button]:h-8 [&_button]:min-w-0"
      >
        {options.map((o) => <SelectItem key={o} id={String(o)}>{String(o)}</SelectItem>)}
      </Select>
    </div>
  )
}

export interface DataPaginationProps extends Omit<React.ComponentProps<"div">, "onChange"> {
  page: number
  pageSize: number
  total: number
  onPageChange: (page: number) => void
  /** Omit to hide the page size select. */
  onPageSizeChange?: (size: number) => void
  pageSizeOptions?: number[]
  noun?: string
}

/**
 * A complete table footer: "Showing 1–20 of 248", rows-per-page select and page buttons. Changing page size resets to page 1.
 * Responsive to its own width (it is a `@container/data-pagination`), not the screen's: collapses to compact
 * "Page x of y" and hides the "Rows per page" text when the footer is narrow, as in a card or side panel.
 */
export function DataPagination({ page, pageSize, total, onPageChange, onPageSizeChange, pageSizeOptions, noun, className, ...props }: DataPaginationProps) {
  const totalPages = Math.max(1, Math.ceil(total / pageSize))
  return (
    <div className={cn("@container/data-pagination flex flex-wrap items-center justify-between gap-x-6 gap-y-3", className)} {...props}>
      <PaginationSummary page={page} pageSize={pageSize} total={total} noun={noun} />
      <div className="flex items-center gap-4">
        {onPageSizeChange ? (
          <PageSizeSelect
            className="[&>span]:hidden @lg/data-pagination:[&>span]:inline"
            value={pageSize}
            options={pageSizeOptions}
            onChange={(s) => {
              onPageSizeChange(s)
              onPageChange(1)
            }}
          />
        ) : null}
        <Pagination page={page} totalPages={totalPages} onPageChange={onPageChange} showLabels={false} className="hidden @xl/data-pagination:flex" />
        <Pagination page={page} totalPages={totalPages} onPageChange={onPageChange} variant="compact" className="@xl/data-pagination:hidden" />
      </div>
    </div>
  )
}
