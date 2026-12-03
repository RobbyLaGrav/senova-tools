var e=`// SPDX-License-Identifier: MIT
// Copyright (c) 2026 Senova Systems LLC and contributors
"use client"
import * as React from "react"
import { Button as AriaButton, composeRenderProps, type ButtonProps as AriaButtonProps } from "react-aria-components"
import { ChevronLeft } from "@/components/ui/icons"
import { cn } from "@/lib/utils"

interface SplitViewCtx {
  hasSelection: boolean
  onBack?: () => void
}
const SplitViewContext = React.createContext<SplitViewCtx>({ hasSelection: false })

export interface SplitViewProps extends React.ComponentProps<"div"> {
  /** Whether an item is open. On narrow containers this swaps the list for the detail pane. */
  hasSelection: boolean
  /** Called by SplitViewBackButton on narrow containers; clear your selection here. */
  onBack?: () => void
  /** List pane width on wide containers. Default "22rem". */
  listWidth?: string
}

/**
 * Master-detail layout (mail, inbox, CRM records): list on the left, detail on the right. Responsive to its own width
 * (container queries), so below ~672px the detail replaces the list and SplitViewBackButton returns. Give it a height.
 */
export function SplitView({ hasSelection, onBack, listWidth = "22rem", className, style, children, ...props }: SplitViewProps) {
  return (
    <SplitViewContext.Provider value={{ hasSelection, onBack }}>
      <div data-slot="split-view" data-has-selection={hasSelection || undefined} className={cn("@container/split h-full min-h-0 w-full", className)} style={{ "--split-list": listWidth, ...style } as React.CSSProperties} {...props}>
        <div className="flex h-full min-h-0">{children}</div>
      </div>
    </SplitViewContext.Provider>
  )
}

/** The list pane. Scrolls independently. */
export function SplitViewList({ className, ...props }: React.ComponentProps<"div">) {
  const { hasSelection } = React.useContext(SplitViewContext)
  return (
    <div
      data-slot="split-view-list"
      className={cn(
        "min-h-0 w-full flex-col overflow-y-auto @2xl/split:flex @2xl/split:w-(--split-list) @2xl/split:shrink-0 @2xl/split:border-r",
        hasSelection ? "hidden" : "flex",
        className,
      )}
      {...props}
    />
  )
}

/** The detail pane. Scrolls independently; animates in when it replaces the list on narrow containers. */
export function SplitViewDetail({ className, ...props }: React.ComponentProps<"div">) {
  const { hasSelection } = React.useContext(SplitViewContext)
  return (
    <div
      data-slot="split-view-detail"
      className={cn(
        "min-h-0 min-w-0 flex-1 flex-col overflow-y-auto @2xl/split:flex",
        hasSelection ? "flex animate-slide-in-bottom @2xl/split:animate-none" : "hidden",
        className,
      )}
      {...props}
    />
  )
}

/** "Back" button shown only when the detail replaces the list (narrow containers). Calls SplitView's onBack. */
export function SplitViewBackButton({ className, children = "Back", onPress, ...props }: Omit<AriaButtonProps, "children"> & { children?: React.ReactNode }) {
  const { onBack } = React.useContext(SplitViewContext)
  return (
    <AriaButton
      {...props}
      onPress={(e) => {
        onPress?.(e)
        onBack?.()
      }}
      className={composeRenderProps(className, (c) =>
        cn(
          "-ml-1.5 inline-flex h-8 items-center gap-0.5 rounded-md pl-1 pr-2.5 text-sm font-medium text-muted-foreground outline-none transition-colors @2xl/split:hidden",
          "data-[hovered]:bg-accent data-[hovered]:text-foreground data-[focus-visible]:ring-[3px] data-[focus-visible]:ring-ring",
          c,
        ),
      )}
    >
      <ChevronLeft aria-hidden className="size-4" />
      {children}
    </AriaButton>
  )
}

/** Placeholder for the detail pane when nothing is selected (wide containers only). */
export function SplitViewEmpty({ icon, title = "Nothing selected", description, className }: { icon?: React.ReactNode; title?: React.ReactNode; description?: React.ReactNode; className?: string }) {
  return (
    <div className={cn("m-auto flex max-w-xs flex-col items-center gap-2 p-8 text-center", className)}>
      {icon ? <div className="mb-1 flex size-12 items-center justify-center rounded-2xl bg-muted text-muted-foreground [&_svg]:size-5">{icon}</div> : null}
      <div className="text-sm font-medium">{title}</div>
      {description ? <div className="text-sm text-muted-foreground">{description}</div> : null}
    </div>
  )
}
`;export{e as default};