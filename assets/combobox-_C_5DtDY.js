var e=`// SPDX-License-Identifier: MIT
// Copyright (c) 2026 Senova Systems LLC and contributors
"use client"
import * as React from "react"
import {
  Button as AriaButton,
  ComboBox as AriaComboBox,
  Input as AriaInput,
  ListBoxItem as AriaListBoxItem,
  composeRenderProps,
  type ComboBoxProps as AriaComboBoxProps,
  type ListBoxItemProps,
  type ValidationResult,
} from "react-aria-components"
import { Check, ChevronsUpDown, SearchX } from "@/components/ui/icons"
import { cn } from "@/lib/utils"
import { FieldDescription, FieldError, FieldGroup, Label } from "@/components/ui/field"
import { PopoverSurface } from "@/components/ui/popover"
import { ListBox, itemStyles } from "@/components/ui/list-box"

export { ListBoxHeader as ComboBoxHeader, ListBoxSection as ComboBoxSection, ListBoxSeparator as ComboBoxSeparator } from "@/components/ui/list-box"

export interface ComboBoxProps<T extends object> extends Omit<AriaComboBoxProps<T>, "children"> {
  label?: React.ReactNode
  description?: React.ReactNode
  errorMessage?: string | ((v: ValidationResult) => string)
  placeholder?: string
  /** Leading adornment inside the field, e.g. a search icon or the selected item's flag. */
  icon?: React.ReactNode
  /** Shown when filtering matches nothing. Receives the current input text. */
  emptyState?: React.ReactNode | ((inputValue: string) => React.ReactNode)
  /** Extra classes for the popover (e.g. a wider min width). */
  popoverClassName?: string
  children: React.ReactNode | ((item: T) => React.ReactNode)
}

/**
 * A text input that filters a list of options as you type. Children are ComboBoxItem elements (or pass \`items\` + a render function; they are filtered for you unless you control \`inputValue\`).
 * Use \`allowsCustomValue\` for free text, \`emptyState\` for a friendly no-results message.
 */
export function ComboBox<T extends object>({ label, description, errorMessage, placeholder, icon, emptyState, popoverClassName, items, children, className, ...props }: ComboBoxProps<T>) {
  const [input, setInput] = React.useState(props.defaultInputValue ?? "")
  const inputValue = props.inputValue ?? input
  return (
    <AriaComboBox
      allowsEmptyCollection
      {...props}
      // Uncontrolled input: let React Aria filter \`items\`. Controlled input: \`items\` are used as given (filter them yourself).
      {...(props.inputValue === undefined ? { defaultItems: items ?? props.defaultItems } : { items })}
      onInputChange={(v) => {
        setInput(v)
        props.onInputChange?.(v)
      }}
      className={composeRenderProps(className, (c) => cn("group flex flex-col gap-1.5", c))}
    >
      {label ? <Label>{label}</Label> : null}
      <FieldGroup className="pr-1">
        {icon ? <span aria-hidden className="flex shrink-0 items-center pl-3 text-muted-foreground [&_svg]:size-4">{icon}</span> : null}
        <AriaInput placeholder={placeholder} className={cn("w-full min-w-0 bg-transparent text-sm outline-none placeholder:text-muted-foreground/70", icon ? "pl-2" : "pl-3")} />
        <AriaButton className="inline-flex size-7 shrink-0 cursor-default items-center justify-center rounded-md text-muted-foreground outline-none data-[hovered]:bg-accent data-[hovered]:text-foreground">
          <ChevronsUpDown aria-hidden className="size-4" />
        </AriaButton>
      </FieldGroup>
      {description ? <FieldDescription>{description}</FieldDescription> : null}
      <FieldError>{errorMessage}</FieldError>
      <PopoverSurface className={cn("w-[var(--trigger-width)] min-w-56", popoverClassName)}>
        <ListBox
          renderEmptyState={() => (
            <div className="flex flex-col items-center gap-1.5 px-3 py-6 text-center text-sm text-muted-foreground">
              {typeof emptyState === "function" ? (
                emptyState(inputValue)
              ) : emptyState ?? (
                <>
                  <SearchX aria-hidden className="size-5 text-muted-foreground/70" />
                  <span>No results{inputValue ? <> for “<span className="font-medium text-foreground">{inputValue}</span>”</> : null}</span>
                </>
              )}
            </div>
          )}
        >
          {children}
        </ListBox>
      </PopoverSurface>
    </AriaComboBox>
  )
}

export interface ComboBoxItemProps extends ListBoxItemProps {
  /** Leading icon, avatar or emoji. */
  icon?: React.ReactNode
  /** Secondary text under the label. */
  description?: React.ReactNode
  /** Right-aligned detail (count, code, shortcut). */
  detail?: React.ReactNode
}

/** An option with optional icon, description and right-aligned detail. Pass \`textValue\` when children are not plain text. */
export function ComboBoxItem({ icon, description, detail, children, className, ...props }: ComboBoxItemProps) {
  const textValue = props.textValue ?? (typeof children === "string" ? children : undefined)
  return (
    <AriaListBoxItem {...props} textValue={textValue} className={composeRenderProps(className, (c) => cn(itemStyles, "pr-8", description && "py-2", c))}>
      {composeRenderProps(children, (kids, { isSelected }) => (
        <>
          {icon ? <span aria-hidden className="flex size-5 shrink-0 items-center justify-center text-base leading-none [&_svg]:size-4">{icon}</span> : null}
          <span className="flex min-w-0 flex-1 flex-col">
            <span className="truncate">{kids}</span>
            {description ? <span className="truncate text-xs text-muted-foreground group-data-[focused]:text-accent-foreground/70">{description}</span> : null}
          </span>
          {detail ? <span className="ml-2 shrink-0 text-xs tabular-nums text-muted-foreground">{detail}</span> : null}
          {isSelected ? <Check aria-hidden className="absolute right-2 !text-primary" /> : null}
        </>
      ))}
    </AriaListBoxItem>
  )
}
`;export{e as default};