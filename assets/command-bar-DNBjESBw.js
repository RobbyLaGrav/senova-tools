var e=`// SPDX-License-Identifier: MIT
// Copyright (c) 2026 Senova Systems LLC and contributors
"use client"
import * as React from "react"
import { Toolbar, Button as AriaButton, composeRenderProps, type ButtonProps as AriaButtonProps } from "react-aria-components"
import { X } from "@/components/ui/icons"
import { cn } from "@/lib/utils"

export interface CommandBarProps extends Omit<React.ComponentProps<"div">, "children"> {
  /** Number of selected items. The bar shows when > 0 (or when \`isOpen\` is set). */
  selectedCount: number
  /** Force visibility regardless of count. */
  isOpen?: boolean
  /** Clears the selection (✕ button and Escape key). */
  onClear: () => void
  /** CommandBarAction buttons (and CommandBarSeparator). */
  children: React.ReactNode
  /** Label after the count. Default "selected". */
  label?: string
  /** "fixed" floats over the viewport bottom; "absolute" floats at the bottom of the nearest positioned parent. */
  position?: "fixed" | "absolute"
}

/**
 * A floating action bar that rises from the bottom when items are selected: "3 selected · Archive · Delete · ✕".
 * Toolbar semantics with arrow keys, Escape clears, and the count is announced politely. Use above lists and tables with bulk actions.
 */
export function CommandBar({ selectedCount, isOpen, onClear, children, label = "selected", position = "fixed", className, ...props }: CommandBarProps) {
  const open = isOpen ?? selectedCount > 0
  // Keep the last non-zero count while animating out so the label doesn't flash "0 selected".
  const [shown, setShown] = React.useState(selectedCount)
  React.useEffect(() => {
    if (selectedCount > 0) setShown(selectedCount)
  }, [selectedCount])
  // Actions scroll on narrow screens; fade the edge that has more so it's clear there is more to reach.
  const scrollRef = React.useRef<HTMLDivElement>(null)
  const [edges, setEdges] = React.useState({ start: false, end: false })
  const measure = React.useCallback(() => {
    const el = scrollRef.current
    if (!el) return
    const start = el.scrollLeft > 1
    const end = el.scrollLeft + el.clientWidth < el.scrollWidth - 1
    setEdges((e) => (e.start === start && e.end === end ? e : { start, end }))
  }, [])
  React.useEffect(() => {
    const el = scrollRef.current
    if (!el || typeof ResizeObserver === "undefined") return
    measure()
    const ro = new ResizeObserver(measure)
    ro.observe(el)
    for (const child of Array.from(el.children)) ro.observe(child)
    return () => ro.disconnect()
  }, [measure, children])
  const mask =
    edges.start && edges.end
      ? "[mask-image:linear-gradient(to_right,transparent,black_1.5rem,black_calc(100%-1.5rem),transparent)]"
      : edges.end
        ? "[mask-image:linear-gradient(to_right,black_calc(100%-2rem),transparent)]"
        : edges.start
          ? "[mask-image:linear-gradient(to_right,transparent,black_2rem)]"
          : ""
  return (
    <div
      className={cn(
        position === "fixed" ? "fixed" : "absolute",
        "inset-x-0 bottom-4 z-40 flex justify-center px-4 transition-[translate,opacity,scale] duration-300 ease-out-expo",
        open ? "translate-y-0 scale-100 opacity-100" : "pointer-events-none translate-y-6 scale-95 opacity-0",
        className,
      )}
      inert={!open || undefined}
      aria-hidden={!open || undefined}
      onKeyDown={(e) => {
        if (e.key === "Escape") {
          e.stopPropagation()
          onClear()
        }
      }}
      {...props}
    >
      <Toolbar
        aria-label="Bulk actions"
        className="flex max-w-full items-center gap-1 rounded-2xl border border-white/10 bg-foreground p-1.5 text-background shadow-xl"
      >
        <div aria-live="polite" className="flex shrink-0 items-center gap-2 py-1 pl-2.5 pr-2 text-sm font-medium">
          <span className="flex h-6 min-w-6 items-center justify-center rounded-md bg-background/15 px-1.5 text-xs tabular-nums">{shown}</span>
          <span className="whitespace-nowrap">{label}</span>
        </div>
        <CommandBarSeparator />
        <div ref={scrollRef} onScroll={measure} className={cn("-my-1 flex min-w-0 items-center gap-1 overflow-x-auto py-1 [scrollbar-width:none] [&::-webkit-scrollbar]:hidden", mask)}>
          {children}
        </div>
        <CommandBarSeparator />
        <AriaButton
          aria-label="Clear selection"
          onPress={onClear}
          className="flex size-8 shrink-0 items-center justify-center rounded-lg text-background/70 outline-none transition-colors data-[hovered]:bg-background/15 data-[hovered]:text-background data-[focus-visible]:ring-2 data-[focus-visible]:ring-background/60"
        >
          <X className="size-4" />
        </AriaButton>
      </Toolbar>
    </div>
  )
}

export interface CommandBarActionProps extends AriaButtonProps {
  /** Optional keyboard hint, e.g. "E". Display only. */
  shortcut?: string
  /** Red treatment for destructive actions. */
  isDestructive?: boolean
}

/** A button inside CommandBar. Put an icon first, then a short verb. */
export function CommandBarAction({ shortcut, isDestructive, className, children, ...props }: CommandBarActionProps) {
  return (
    <AriaButton
      {...props}
      className={composeRenderProps(className, (c) =>
        cn(
          "inline-flex h-8 shrink-0 items-center gap-1.5 whitespace-nowrap rounded-lg px-2.5 text-sm font-medium outline-none transition-colors",
          "data-[hovered]:bg-background/15 data-[pressed]:bg-background/20 data-[focus-visible]:ring-2 data-[focus-visible]:ring-background/60 data-[disabled]:opacity-40",
          "[&_svg]:size-4 [&_svg]:shrink-0 [&_svg]:opacity-80",
          isDestructive && "text-destructive data-[hovered]:bg-destructive/20 dark:text-destructive",
          c,
        ),
      )}
    >
      {composeRenderProps(children, (kids) => (
        <>
          {kids}
          {shortcut ? <kbd className="ml-0.5 hidden rounded bg-background/15 px-1 font-mono text-[10px] opacity-80 sm:inline">{shortcut}</kbd> : null}
        </>
      ))}
    </AriaButton>
  )
}

/** A thin divider between groups of CommandBarActions. */
export function CommandBarSeparator() {
  return <div role="separator" aria-orientation="vertical" className="mx-0.5 h-5 w-px shrink-0 bg-background/20" />
}
`;export{e as default};