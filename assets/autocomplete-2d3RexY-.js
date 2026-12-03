var e=`// SPDX-License-Identifier: MIT
// Copyright (c) 2026 Senova Systems LLC and contributors
"use client"
import * as React from "react"
import {
  Autocomplete as AriaAutocomplete,
  Button as AriaButton,
  Input as AriaInput,
  ListBox as AriaListBox,
  Popover as AriaPopover,
  SearchField,
  useFilter,
  type Key,
  type ListBoxProps,
} from "react-aria-components"
import { Search, SearchX, X } from "@/components/ui/icons"
import { cn } from "@/lib/utils"
import { Label } from "@/components/ui/field"
import { popoverSurface } from "@/components/ui/popover"

export { ComboBoxItem as AutocompleteItem } from "@/components/ui/combobox"
export { ListBoxHeader as AutocompleteHeader, ListBoxSection as AutocompleteSection } from "@/components/ui/list-box"

export interface AutocompleteProps<T extends object> extends Omit<ListBoxProps<T>, "children" | "onAction"> {
  label?: React.ReactNode
  placeholder?: string
  /** AutocompleteSection / AutocompleteItem elements, or a render function with \`items\`. */
  children: React.ReactNode | ((item: T) => React.ReactNode)
  /** Called with the chosen item's key. The field keeps its text; return a string to replace it. */
  onAction?: (key: Key) => string | void
  /** Show suggestions on focus even before typing (e.g. recent searches). */
  openOnFocus?: boolean
  /** Shown when nothing matches. */
  emptyState?: React.ReactNode
  /** Keyboard hint shown at the right of the field, e.g. "/". */
  shortcut?: string
  className?: string
}

/**
 * A search field with grouped suggestions in a dropdown. Typing filters, arrow keys move through suggestions while focus stays in the input,
 * Enter runs \`onAction\`. Built on React Aria Autocomplete. For a full-screen command launcher use Command.
 */
export function Autocomplete<T extends object>({ label, placeholder = "Search", children, items, onAction, openOnFocus = false, emptyState, shortcut, className, ...props }: AutocompleteProps<T>) {
  const { contains } = useFilter({ sensitivity: "base" })
  const [value, setValue] = React.useState("")
  const [focused, setFocused] = React.useState(false)
  const [dismissed, setDismissed] = React.useState(false)
  const fieldRef = React.useRef<HTMLDivElement>(null)
  const [width, setWidth] = React.useState<number>()
  React.useEffect(() => {
    const el = fieldRef.current
    if (!el) return
    const ro = new ResizeObserver(() => setWidth(el.offsetWidth))
    ro.observe(el)
    return () => ro.disconnect()
  }, [])
  const isOpen = focused && !dismissed && (openOnFocus || value.length > 0)

  return (
    <div
      className={cn("flex w-full flex-col gap-1.5", className)}
      onFocus={() => setFocused(true)}
      onBlur={(e) => {
        if (!e.currentTarget.contains(e.relatedTarget as Node | null)) setFocused(false)
      }}
    >
      <AriaAutocomplete inputValue={value} onInputChange={(v) => { setValue(v); setDismissed(false) }} filter={contains}>
        <SearchField
          aria-label={typeof label === "string" ? label : placeholder}
          className="group flex flex-col gap-1.5"
          onKeyDown={(e) => {
            if (e.key === "Escape" && isOpen) {
              setDismissed(true)
            } else e.continuePropagation()
          }}
        >
          {label ? <Label>{label}</Label> : null}
          <div
            ref={fieldRef}
            className={cn(
              "flex h-10 items-center gap-2 rounded-xl border border-input bg-background px-3 shadow-xs transition-[border-color,box-shadow]",
              "focus-within:border-ring focus-within:ring-[3px] focus-within:ring-ring/40",
            )}
          >
            <Search aria-hidden className="size-4 shrink-0 text-muted-foreground" />
            <AriaInput placeholder={placeholder} className="h-full min-w-0 flex-1 bg-transparent text-sm outline-none placeholder:text-muted-foreground/70 [&::-webkit-search-cancel-button]:hidden" />
            <AriaButton className="inline-flex size-6 items-center justify-center rounded-md text-muted-foreground outline-none data-[hovered]:bg-accent group-data-[empty]:hidden">
              <X aria-hidden className="size-3.5" />
            </AriaButton>
            {shortcut ? <kbd className="rounded border bg-muted px-1.5 font-sans text-[11px] text-muted-foreground group-focus-within:hidden">{shortcut}</kbd> : null}
          </div>
        </SearchField>
        <AriaPopover
          isOpen={isOpen}
          onOpenChange={(o) => !o && setDismissed(true)}
          triggerRef={fieldRef}
          isNonModal
          placement="bottom start"
          offset={6}
          style={{ width }}
          className={cn(popoverSurface, "overflow-hidden")}
        >
          <AriaListBox
            {...props}
            items={items}
            onAction={(key) => {
              const next = onAction?.(key)
              if (typeof next === "string") setValue(next)
              setDismissed(true)
            }}
            renderEmptyState={() => (
              <div className="flex flex-col items-center gap-1.5 px-3 py-8 text-center text-sm text-muted-foreground">
                {emptyState ?? (
                  <>
                    <SearchX aria-hidden className="size-5 text-muted-foreground/70" />
                    <span>No suggestions for “<span className="font-medium text-foreground">{value}</span>”</span>
                  </>
                )}
              </div>
            )}
            className="max-h-80 overflow-auto p-1 outline-none"
          >
            {children}
          </AriaListBox>
        </AriaPopover>
      </AriaAutocomplete>
    </div>
  )
}
`;export{e as default};