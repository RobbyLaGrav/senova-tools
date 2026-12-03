var e=`// SPDX-License-Identifier: MIT
// Copyright (c) 2026 Senova Systems LLC and contributors
"use client"
import * as React from "react"
import {
  Autocomplete,
  Dialog as AriaDialog,
  Input as AriaInput,
  Modal,
  ModalOverlay,
  SearchField,
  useFilter,
  type Key,
  type ModalOverlayProps,
} from "react-aria-components"
import { CornerDownLeft, Search, SearchX } from "@/components/ui/icons"
import { cn } from "@/lib/utils"
import { overlayStyles } from "@/components/ui/dialog"
import { Menu, MenuItem, MenuSection, MenuSeparator, type MenuItemProps, type MenuSectionProps } from "@/components/ui/menu"

export interface CommandItemProps extends MenuItemProps {
  /** Extra search terms that should match this item (synonyms, ids). */
  keywords?: string[]
}

/** One command: icon, label, optional description and shortcut hint. Runs its \`onAction\` (or the list's) on Enter or click. */
export function CommandItem({ keywords, textValue, children, className, ...props }: CommandItemProps) {
  const base = textValue ?? (typeof children === "string" ? children : "")
  return <MenuItem {...props} textValue={[base, ...(keywords ?? [])].join(" ")} className={cn("min-h-9 rounded-lg px-2.5 [&_svg]:size-4", className)}>{children}</MenuItem>
}

/** A titled group of commands. Groups with no matches hide while filtering. */
export function CommandGroup<T extends object>({ className, ...props }: MenuSectionProps<T>) {
  return <MenuSection {...props} className={cn("[&_header]:px-2.5 [&_header]:pt-2.5", className)} />
}

export { MenuSeparator as CommandSeparator }

export interface CommandProps {
  /** CommandGroup / CommandItem elements. */
  children: React.ReactNode
  placeholder?: string
  /** Called with the chosen item's id (in addition to the item's own onAction). */
  onAction?: (key: Key) => void
  /** Shown when nothing matches. */
  emptyState?: React.ReactNode
  /** Footer hint row (pass null to hide). */
  footer?: React.ReactNode
  autoFocus?: boolean
  className?: string
}

/**
 * The command palette panel: a search field filtering a grouped, keyboard-navigable menu of commands.
 * Render inline, or use CommandDialog for the ⌘K modal. Arrow keys move while focus stays in the field.
 */
export function Command({ children, placeholder = "Type a command or search…", onAction, emptyState, footer, autoFocus = true, className }: CommandProps) {
  const { contains } = useFilter({ sensitivity: "base" })
  const [query, setQuery] = React.useState("")
  return (
    <div className={cn("flex max-h-[min(30rem,70dvh)] w-full flex-col overflow-hidden rounded-2xl border bg-popover text-sm text-popover-foreground", className)}>
      <Autocomplete filter={contains} inputValue={query} onInputChange={setQuery}>
        <SearchField aria-label="Search commands" autoFocus={autoFocus} className="flex shrink-0 items-center gap-3 border-b px-4">
          <Search aria-hidden className="size-[18px] shrink-0 text-muted-foreground" />
          <AriaInput placeholder={placeholder} className="h-13 min-w-0 flex-1 bg-transparent py-4 text-[15px] outline-none placeholder:text-muted-foreground/70 [&::-webkit-search-cancel-button]:hidden" />
          <kbd className="rounded-md border bg-muted px-1.5 py-0.5 font-sans text-[11px] text-muted-foreground">Esc</kbd>
        </SearchField>
        <Menu
          aria-label="Commands"
          onAction={onAction}
          renderEmptyState={() => (
            <div className="flex flex-col items-center gap-2 px-4 py-12 text-center text-sm text-muted-foreground">
              {emptyState ?? (
                <>
                  <SearchX aria-hidden className="size-6 text-muted-foreground/60" />
                  <span>No commands match “<span className="font-medium text-foreground">{query}</span>”</span>
                </>
              )}
            </div>
          )}
          className="min-h-0 flex-1 overflow-y-auto p-1.5 [&_[role=group]+[role=group]]:mt-1"
        >
          {children}
        </Menu>
      </Autocomplete>
      {footer !== null ? (
        <div className="flex shrink-0 items-center gap-4 border-t bg-muted/40 px-4 py-2 text-[11px] text-muted-foreground">
          {footer ?? (
            <>
              <span className="flex items-center gap-1.5"><kbd className="rounded border bg-background px-1 font-sans">↑</kbd><kbd className="rounded border bg-background px-1 font-sans">↓</kbd> Navigate</span>
              <span className="flex items-center gap-1.5"><kbd className="flex h-[18px] items-center rounded border bg-background px-1"><CornerDownLeft className="size-3" /></kbd> Run</span>
              <span className="ml-auto">Senova</span>
            </>
          )}
        </div>
      ) : null}
    </div>
  )
}

export interface CommandDialogProps extends Omit<ModalOverlayProps, "children">, Omit<CommandProps, "autoFocus" | "className"> {
  className?: string
}

/**
 * The command palette in a modal, positioned high on the screen. Control it with isOpen/onOpenChange and
 * open it with useCommandShortcut(). Choosing a command closes it.
 */
export function CommandDialog({ children, placeholder, onAction, emptyState, footer, className, isDismissable = true, ...props }: CommandDialogProps) {
  return (
    <ModalOverlay isDismissable={isDismissable} {...props} className={cn(overlayStyles, "items-start pt-[12vh]")}>
      <Modal className={cn("w-full max-w-xl outline-none data-[entering]:animate-zoom-in data-[exiting]:animate-zoom-out", className)}>
        <AriaDialog aria-label="Command palette" className="outline-none">
          {({ close }) => (
            <Command
              placeholder={placeholder}
              emptyState={emptyState}
              footer={footer}
              className="shadow-xl"
              onAction={(key) => {
                onAction?.(key)
                close()
              }}
            >
              {children}
            </Command>
          )}
        </AriaDialog>
      </Modal>
    </ModalOverlay>
  )
}

/** Calls \`onTrigger\` on ⌘K (macOS) or Ctrl+K (elsewhere). Pass another key to change it. */
export function useCommandShortcut(onTrigger: () => void, key = "k") {
  const handler = React.useRef(onTrigger)
  handler.current = onTrigger
  React.useEffect(() => {
    const onKeyDown = (e: KeyboardEvent) => {
      if (e.key.toLowerCase() === key && (e.metaKey || e.ctrlKey) && !e.altKey) {
        e.preventDefault()
        handler.current()
      }
    }
    document.addEventListener("keydown", onKeyDown)
    return () => document.removeEventListener("keydown", onKeyDown)
  }, [key])
}
`;export{e as default};