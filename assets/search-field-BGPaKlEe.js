var e=`// SPDX-License-Identifier: MIT
// Copyright (c) 2026 Senova Systems LLC and contributors
"use client"
import * as React from "react"
import { Button as AriaButton, Input, SearchField as AriaSearchField, composeRenderProps, type SearchFieldProps as AriaSearchFieldProps, type ValidationResult } from "react-aria-components"
import { Search, X } from "@/components/ui/icons"
import { cn } from "@/lib/utils"
import { FieldDescription, FieldError, FieldGroup, Label } from "@/components/ui/field"
import { Spinner } from "@/components/ui/spinner"
import { KbdCombo } from "@/components/ui/kbd"

export interface SearchFieldProps extends AriaSearchFieldProps {
  label?: React.ReactNode
  description?: React.ReactNode
  errorMessage?: string | ((v: ValidationResult) => string)
  placeholder?: string
  /**
   * A global shortcut that focuses the field, e.g. "mod+k" or "/". Shown as a key hint while the field is empty.
   * "mod" is ⌘ on Apple platforms and Ctrl elsewhere.
   */
  shortcut?: string
  /** Show a spinner in place of the search icon (e.g. while results load). */
  isPending?: boolean
  size?: "sm" | "md" | "lg"
  /** Rounded pill shape. */
  pill?: boolean
}

function matches(e: KeyboardEvent, shortcut: string) {
  const parts = shortcut.toLowerCase().split("+")
  const key = parts[parts.length - 1]
  const mod = parts.includes("mod")
  const isMac = /mac|iphone|ipad/i.test(navigator.platform || navigator.userAgent)
  if (mod && !(isMac ? e.metaKey : e.ctrlKey)) return false
  if (!mod && (e.metaKey || e.ctrlKey)) return false
  if (parts.includes("shift") !== e.shiftKey && key.length > 1) return false
  return e.key.toLowerCase() === key
}

/**
 * A search input with icon, clear button (Escape clears too), optional pending spinner and ⌘K-style focus shortcut.
 * Use \`onSubmit\` for Enter and \`onChange\` for live filtering.
 */
export function SearchField({ label, description, errorMessage, placeholder = "Search", shortcut, isPending, size = "md", pill, className, ...props }: SearchFieldProps) {
  const inputRef = React.useRef<HTMLInputElement>(null)
  const [isMac, setIsMac] = React.useState(true)

  React.useEffect(() => {
    setIsMac(/mac|iphone|ipad/i.test(navigator.platform || navigator.userAgent))
    if (!shortcut) return
    const onKey = (e: KeyboardEvent) => {
      const target = e.target as HTMLElement | null
      const typing = target && (target.isContentEditable || /input|textarea|select/i.test(target.tagName))
      if (typing && !shortcut.includes("mod")) return
      if (matches(e, shortcut)) {
        e.preventDefault()
        inputRef.current?.focus()
        inputRef.current?.select()
      }
    }
    window.addEventListener("keydown", onKey)
    return () => window.removeEventListener("keydown", onKey)
  }, [shortcut])

  const h = size === "sm" ? "h-8" : size === "lg" ? "h-11" : "h-9"
  const keys = shortcut?.split("+").map((k) => (k.toLowerCase() === "mod" ? (isMac ? "mod" : "Ctrl") : k))

  return (
    <AriaSearchField {...props} className={composeRenderProps(className, (c) => cn("group flex flex-col gap-1.5", c))}>
      {label ? <Label>{label}</Label> : null}
      <FieldGroup className={cn(h, pill && "rounded-full", "w-full")}>
        <span className="flex shrink-0 items-center pl-3 text-muted-foreground" aria-hidden>
          {isPending ? <Spinner size={size === "lg" ? 18 : 16} role="presentation" aria-label={undefined} /> : <Search className={size === "lg" ? "size-[18px]" : "size-4"} />}
        </span>
        <Input
          ref={inputRef}
          placeholder={placeholder}
          className={cn(
            "w-full min-w-0 flex-1 bg-transparent px-2 outline-none placeholder:text-muted-foreground/70 [&::-webkit-search-cancel-button]:hidden",
            size === "lg" ? "text-base" : "text-sm",
          )}
        />
        {keys ? (
          <KbdCombo keys={keys} size="sm" className="mr-2 shrink-0 group-data-[empty]:flex [.group:not([data-empty])_&]:hidden" />
        ) : null}
        <AriaButton
          className={cn(
            "mr-1.5 flex size-6 shrink-0 cursor-default items-center justify-center rounded-md text-muted-foreground outline-none transition-[background-color,color,opacity,transform]",
            "data-[hovered]:bg-accent data-[hovered]:text-foreground data-[pressed]:scale-90 data-[focus-visible]:ring-2 data-[focus-visible]:ring-ring",
            "group-data-[empty]:pointer-events-none group-data-[empty]:scale-75 group-data-[empty]:opacity-0",
            keys && "group-data-[empty]:hidden",
            pill && "rounded-full",
          )}
        >
          <X aria-hidden className="size-3.5" />
        </AriaButton>
      </FieldGroup>
      {description ? <FieldDescription>{description}</FieldDescription> : null}
      <FieldError>{errorMessage}</FieldError>
    </AriaSearchField>
  )
}
`;export{e as default};