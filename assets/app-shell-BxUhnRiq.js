var e=`// SPDX-License-Identifier: MIT
// Copyright (c) 2026 Senova Systems LLC and contributors
"use client"
import * as React from "react"
import { Button as AriaButton, composeRenderProps, type ButtonProps as AriaButtonProps } from "react-aria-components"
import { Search } from "@/components/ui/icons"
import { cn } from "@/lib/utils"
import { Sidebar, SidebarInset, SidebarProvider, SidebarRail, SidebarTrigger, type SidebarProps, type SidebarProviderProps } from "@/components/ui/sidebar"

export interface AppShellProps extends Omit<SidebarProviderProps, "children"> {
  /** Sidebar contents: SidebarHeader, SidebarContent, SidebarFooter. Rendered inside a <Sidebar>. */
  sidebar: React.ReactNode
  /** Props for the inner Sidebar (variant, collapsible, side, aria-label). Defaults: variant "inset", collapsible "icon". */
  sidebarProps?: Omit<SidebarProps, "children">
  /** Left of the header, after the sidebar trigger. Usually <Breadcrumbs>. */
  breadcrumbs?: React.ReactNode
  /** Centre/right of the header. Usually <AppShellSearch>. */
  search?: React.ReactNode
  /** Right end of the header: notifications, help, avatar, primary button. */
  actions?: React.ReactNode
  /** Replace the whole header with your own (the sidebar trigger is then up to you). */
  header?: React.ReactNode
  /** Hide the header entirely. */
  hideHeader?: boolean
  /** Class for the scrollable main content wrapper (default adds padding). */
  contentClassName?: string
  /** Page content. */
  children: React.ReactNode
}

/**
 * Opinionated application layout: Sidebar + sticky top header (trigger, breadcrumbs, search, actions) + scrollable main.
 * Fill \`sidebar\` with SidebarHeader/Content/Footer; everything else is slots. Inherits ⌘B, persistence and the mobile sheet from SidebarProvider.
 */
export function AppShell({
  sidebar,
  sidebarProps,
  breadcrumbs,
  search,
  actions,
  header,
  hideHeader,
  contentClassName,
  children,
  ...providerProps
}: AppShellProps) {
  return (
    <SidebarProvider {...providerProps}>
      <Sidebar variant="inset" collapsible="icon" {...sidebarProps}>
        {sidebar}
        <SidebarRail />
      </Sidebar>
      <SidebarInset>
        {hideHeader ? null : header ?? <AppShellHeader breadcrumbs={breadcrumbs} search={search} actions={actions} />}
        <AppShellMain className={contentClassName}>{children}</AppShellMain>
      </SidebarInset>
    </SidebarProvider>
  )
}

export interface AppShellHeaderProps extends React.ComponentProps<"header"> {
  breadcrumbs?: React.ReactNode
  search?: React.ReactNode
  actions?: React.ReactNode
}

/** The sticky top bar used by AppShell. Use it directly when building a custom shell from Sidebar primitives. */
export function AppShellHeader({ breadcrumbs, search, actions, className, children, ...props }: AppShellHeaderProps) {
  return (
    <header
      data-slot="app-shell-header"
      className={cn("@container/app-header sticky top-0 z-20 flex h-14 shrink-0 items-center gap-2 border-b bg-background/85 px-3 backdrop-blur-md sm:px-4", className)}
      {...props}
    >
      {/* Sizes follow the header's own width (not the viewport) so the bar holds together beside an open sidebar. */}
      <SidebarTrigger className="-ml-1" />
      {breadcrumbs ? (
        <>
          <div aria-hidden className="mx-1 hidden h-4 w-px bg-border @xl/app-header:block" />
          <div className="hidden min-w-0 flex-1 @xl/app-header:block">{breadcrumbs}</div>
        </>
      ) : (
        <div className="flex-1" />
      )}
      {children}
      {search ? <div className="flex min-w-0 flex-1 justify-end">{search}</div> : null}
      {actions ? <div className="flex shrink-0 items-center gap-1">{actions}</div> : null}
    </header>
  )
}

/** The scrollable content region inside AppShell. Constrains and pads content. */
export function AppShellMain({ className, ...props }: React.ComponentProps<"div">) {
  return <div id="main-content" data-slot="app-shell-main" className={cn("flex flex-1 flex-col gap-6 p-4 sm:p-6", className)} {...props} />
}

export interface AppShellSearchProps extends Omit<AriaButtonProps, "children"> {
  placeholder?: string
  /** Shortcut hint shown on the right. Default "⌘K". Pass null to hide. */
  shortcut?: string | null
}

/**
 * A search-field-looking button that opens your command palette or search dialog via \`onPress\`.
 * It does not bind the shortcut itself; wire ⌘K where you mount the palette.
 */
export function AppShellSearch({ placeholder = "Search…", shortcut = "⌘K", className, ...props }: AppShellSearchProps) {
  return (
    <AriaButton
      aria-label={placeholder.replace(/…$/, "")}
      {...props}
      className={composeRenderProps(className, (c) =>
        cn(
          "flex h-8 w-full min-w-0 items-center gap-2 rounded-lg border border-input bg-muted/40 px-2.5 text-sm text-muted-foreground shadow-xs outline-none transition-colors @sm:w-64",
          "data-[hovered]:border-foreground/20 data-[hovered]:bg-muted/70 data-[focus-visible]:ring-[3px] data-[focus-visible]:ring-ring",
          c,
        ),
      )}
    >
      <Search aria-hidden className="size-4 shrink-0" />
      <span className="flex-1 truncate text-left">{placeholder}</span>
      {shortcut ? <kbd className="hidden rounded border bg-background px-1.5 font-mono text-[10px] font-medium @sm:inline">{shortcut}</kbd> : null}
    </AriaButton>
  )
}
`;export{e as default};