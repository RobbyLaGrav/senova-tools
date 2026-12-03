var e=`// SPDX-License-Identifier: MIT
// Copyright (c) 2026 Senova Systems LLC and contributors
"use client"
import * as React from "react"
import { Select as AriaSelect, SelectValue, Button as AriaButton, type SelectProps as AriaSelectProps, type ValidationResult, composeRenderProps } from "react-aria-components"
import { ChevronsUpDown } from "@/components/ui/icons"
import { cn } from "@/lib/utils"
import { Label, FieldDescription, FieldError } from "@/components/ui/field"
import { PopoverSurface } from "@/components/ui/popover"
import { ListBox } from "@/components/ui/list-box"

export { ListBoxItem as SelectItem, ListBoxHeader as SelectHeader, ListBoxSection as SelectSection, ListBoxSeparator as SelectSeparator } from "@/components/ui/list-box"

export interface SelectProps<T extends object> extends Omit<AriaSelectProps<T>, "children"> {
  label?: React.ReactNode
  description?: React.ReactNode
  errorMessage?: string | ((v: ValidationResult) => string)
  items?: Iterable<T>
  children: React.ReactNode | ((item: T) => React.ReactNode)
}

/**
 * Pick one option from a list. Children are SelectItem elements, or pass \`items\` and a render function.
 * Controlled with \`selectedKey\` / \`onSelectionChange\`.
 */
export function Select<T extends object>({ label, description, errorMessage, items, children, className, ...props }: SelectProps<T>) {
  return (
    <AriaSelect {...props} className={composeRenderProps(className, (c) => cn("group flex flex-col gap-1.5", c))}>
      {label ? <Label>{label}</Label> : null}
      <AriaButton
        className={cn(
          "flex h-9 w-full min-w-0 items-center justify-between gap-2 rounded-lg border border-input bg-background px-3 text-sm shadow-xs outline-none transition-[border-color,box-shadow]",
          "data-[hovered]:border-foreground/25 data-[focus-visible]:border-ring data-[focus-visible]:ring-[3px] data-[focus-visible]:ring-ring/40",
          "group-data-[invalid]:border-destructive data-[disabled]:opacity-50",
        )}
      >
        <SelectValue className="truncate text-left data-[placeholder]:text-muted-foreground" />
        <ChevronsUpDown aria-hidden className="size-4 shrink-0 text-muted-foreground" />
      </AriaButton>
      {description ? <FieldDescription>{description}</FieldDescription> : null}
      <FieldError>{errorMessage}</FieldError>
      <PopoverSurface className="min-w-[var(--trigger-width)]">
        <ListBox items={items}>{children}</ListBox>
      </PopoverSurface>
    </AriaSelect>
  )
}
`;export{e as default};