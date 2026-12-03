var e=`// SPDX-License-Identifier: MIT
// Copyright (c) 2026 Senova Systems LLC and contributors
"use client"
import * as React from "react"
import { Button as AriaButton, Input, ListBox, Select, SelectValue, TextField, composeRenderProps, type ButtonProps as AriaButtonProps, type Key, type TextFieldProps, type ValidationResult } from "react-aria-components"
import { ChevronDown } from "@/components/ui/icons"
import { cn } from "@/lib/utils"
import { FieldDescription, FieldError, FieldGroup, Label } from "@/components/ui/field"
import { PopoverSurface } from "@/components/ui/popover"
import { ListBoxItem } from "@/components/ui/list-box"

export interface InputGroupProps extends TextFieldProps {
  label?: React.ReactNode
  description?: React.ReactNode
  errorMessage?: string | ((v: ValidationResult) => string)
  placeholder?: string
  /** Content before the input: an icon, an InputAddon, InputAddonSelect or InputAddonButton. */
  leading?: React.ReactNode
  /** Content after the input. */
  trailing?: React.ReactNode
  size?: "sm" | "md" | "lg"
  inputClassName?: string
}

/**
 * A labelled text input with leading and trailing addons (icons, "https://" prefixes, unit suffixes, buttons, selects)
 * inside one focus ring. Built on FieldGroup so the whole group highlights on focus.
 */
export function InputGroup({ label, description, errorMessage, placeholder, leading, trailing, size = "md", className, inputClassName, ...props }: InputGroupProps) {
  const h = size === "sm" ? "h-8" : size === "lg" ? "h-11" : "h-9"
  return (
    <TextField {...props} className={composeRenderProps(className, (c) => cn("group flex flex-col gap-1.5", c))}>
      {label ? <Label>{label}</Label> : null}
      <FieldGroup className={cn(h, "w-full")}>
        {leading}
        <Input
          placeholder={placeholder}
          className={cn("w-full min-w-0 flex-1 bg-transparent px-3 outline-none placeholder:text-muted-foreground/70", size === "lg" ? "text-base" : "text-sm", inputClassName)}
        />
        {trailing}
      </FieldGroup>
      {description ? <FieldDescription>{description}</FieldDescription> : null}
      <FieldError>{errorMessage}</FieldError>
    </TextField>
  )
}

/** A static addon: an icon (\`variant="icon"\`, sits inside the field) or a text segment like "https://" (\`variant="text"\`, shaded). */
export function InputAddon({ className, variant = "icon", side = "start", ...props }: React.ComponentProps<"span"> & { variant?: "icon" | "text"; side?: "start" | "end" }) {
  return (
    <span
      data-slot="input-addon"
      className={cn(
        "flex h-full shrink-0 select-none items-center text-sm text-muted-foreground [&_svg]:size-4",
        variant === "icon" ? (side === "start" ? "-mr-1.5 pl-3" : "-ml-1.5 pr-3") : cn("bg-muted/60 px-3", side === "start" ? "border-r" : "border-l"),
        className,
      )}
      {...props}
    />
  )
}

/** A button addon inside an InputGroup, e.g. "Copy", "Generate" or an icon. */
export function InputAddonButton({ className, side = "end", ...props }: AriaButtonProps & { side?: "start" | "end" }) {
  return (
    <AriaButton
      {...props}
      className={composeRenderProps(className, (c) =>
        cn(
          "flex h-full shrink-0 cursor-default items-center gap-1.5 px-3 text-sm font-medium text-foreground outline-none transition-colors",
          "data-[hovered]:bg-accent data-[pressed]:bg-accent/70 data-[focus-visible]:bg-accent data-[disabled]:opacity-50 [&_svg]:size-4",
          side === "start" ? "border-r" : "border-l",
          c,
        ),
      )}
    />
  )
}

export interface InputAddonSelectProps<T extends { id: Key; label: string }> {
  items: T[]
  selectedKey?: Key | null
  defaultSelectedKey?: Key
  onSelectionChange?: (key: Key | null) => void
  "aria-label": string
  side?: "start" | "end"
  className?: string
}

/** A compact select addon inside an InputGroup (currency, protocol, unit). Needs an \`aria-label\`. */
export function InputAddonSelect<T extends { id: Key; label: string }>({ items, side = "start", className, ...props }: InputAddonSelectProps<T>) {
  return (
    <Select {...props} className={cn("h-full shrink-0", className)}>
      <AriaButton
        className={cn(
          "flex h-full cursor-default items-center gap-1 bg-muted/60 px-2.5 text-sm font-medium outline-none transition-colors",
          "data-[hovered]:bg-accent data-[focus-visible]:bg-accent data-[pressed]:bg-accent",
          side === "start" ? "border-r" : "border-l",
        )}
      >
        <SelectValue />
        <ChevronDown aria-hidden className="size-3.5 text-muted-foreground" />
      </AriaButton>
      <PopoverSurface className="min-w-32">
        <ListBox items={items} className="max-h-72 overflow-auto p-1 outline-none">
          {(item) => <ListBoxItem id={item.id}>{item.label}</ListBoxItem>}
        </ListBox>
      </PopoverSurface>
    </Select>
  )
}
`;export{e as default};