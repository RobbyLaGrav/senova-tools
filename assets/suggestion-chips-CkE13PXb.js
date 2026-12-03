var e=`// SPDX-License-Identifier: MIT
// Copyright (c) 2026 Senova Systems LLC and contributors
"use client"
import * as React from "react"
import { GridList, GridListItem, composeRenderProps, type GridListProps } from "react-aria-components"
import { ArrowUpRight } from "@/components/ui/icons"
import { cn } from "@/lib/utils"

export interface Suggestion {
  id: string
  /** Short label on the chip or card title, e.g. "Plan a trip". */
  label: string
  /** The full prompt to put in the composer. Defaults to the label. */
  prompt?: string
  /** Second line on cards, e.g. "to Kyoto in April for 5 days". */
  description?: string
  icon?: React.ReactNode
}

export interface SuggestionChipsProps extends Omit<GridListProps<Suggestion>, "items" | "children" | "onAction" | "layout"> {
  suggestions: Suggestion[]
  /** Called with the suggestion when picked (click, Enter or Space). Fill your composer with \`s.prompt ?? s.label\`. */
  onSelect?: (s: Suggestion) => void
  /** "chips" (wrapping pills) or "cards" (a grid of tiles with a second line). Default "chips". */
  variant?: "chips" | "cards"
  /** Columns for the cards variant on wide screens. Default 2. */
  columns?: 2 | 3 | 4
}

const cols = { 2: "sm:grid-cols-2", 3: "sm:grid-cols-3", 4: "sm:grid-cols-2 lg:grid-cols-4" }

/**
 * Prompt starters as chips or cards that fill a composer. A React Aria GridList in grid layout: arrow keys move in
 * two dimensions, Enter or Space picks, and it's one Tab stop. Keep to 3-8 specific, realistic starters.
 */
export function SuggestionChips({ suggestions, onSelect, variant = "chips", columns = 2, className, ...props }: SuggestionChipsProps) {
  const cards = variant === "cards"
  return (
    <GridList
      aria-label="Suggestions"
      layout="grid"
      {...props}
      items={suggestions}
      onAction={(key) => {
        const s = suggestions.find((x) => x.id === key)
        if (s) onSelect?.(s)
      }}
      className={composeRenderProps(className, (c) =>
        cn("outline-none", cards ? cn("grid grid-cols-1 gap-2", cols[columns]) : "flex flex-wrap gap-2", c),
      )}
    >
      {(s) => (
        <GridListItem
          id={s.id}
          textValue={s.prompt ?? s.label}
          className={cn(
            "group/sugg relative cursor-pointer select-none outline-none transition-[background-color,border-color,box-shadow,transform] duration-200",
            "data-[focus-visible]:ring-[3px] data-[focus-visible]:ring-ring data-[pressed]:scale-[0.98]",
            cards
              ? "flex items-start gap-3 rounded-xl border bg-card p-3.5 text-left shadow-xs data-[hovered]:border-foreground/20 data-[hovered]:shadow-sm"
              : "inline-flex h-9 items-center gap-2 rounded-full border bg-background px-3.5 text-sm shadow-xs data-[hovered]:border-foreground/20 data-[hovered]:bg-accent",
          )}
        >
          {s.icon ? (
            <span
              aria-hidden
              className={cn(
                "flex shrink-0 items-center justify-center text-muted-foreground transition-colors group-data-[hovered]/sugg:text-primary",
                cards ? "size-8 rounded-lg bg-muted [&_svg]:size-4" : "[&_svg]:size-4",
              )}
            >
              {s.icon}
            </span>
          ) : null}
          {cards ? (
            <>
              <span className="flex min-w-0 flex-1 flex-col gap-0.5">
                <span className="text-sm font-medium leading-snug">{s.label}</span>
                {s.description ? <span className="text-[13px] leading-snug text-muted-foreground">{s.description}</span> : null}
              </span>
              <ArrowUpRight aria-hidden className="size-4 shrink-0 -translate-x-1 translate-y-1 text-muted-foreground opacity-0 transition-all duration-200 group-data-[hovered]/sugg:translate-x-0 group-data-[hovered]/sugg:translate-y-0 group-data-[hovered]/sugg:opacity-100 group-data-[focus-visible]/sugg:opacity-100" />
            </>
          ) : (
            <span className="whitespace-nowrap">{s.label}</span>
          )}
        </GridListItem>
      )}
    </GridList>
  )
}
`;export{e as default};