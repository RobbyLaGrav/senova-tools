var e=`// SPDX-License-Identifier: MIT
// Copyright (c) 2026 Senova Systems LLC and contributors
"use client"
import * as React from "react"
import {
  TagGroup as AriaTagGroup,
  TagList,
  Tag as AriaTag,
  Button as AriaButton,
  composeRenderProps,
  type TagGroupProps as AriaTagGroupProps,
  type TagListProps,
  type TagProps as AriaTagProps,
} from "react-aria-components"
import { cva, type VariantProps } from "class-variance-authority"
import { X } from "@/components/ui/icons"
import { cn } from "@/lib/utils"
import { Label, FieldDescription } from "@/components/ui/field"

export const tagVariants = cva(
  [
    "group inline-flex h-7 cursor-default items-center gap-1.5 rounded-full border px-2.5 text-xs font-medium outline-none transition-[background-color,border-color,color,box-shadow]",
    "data-[focus-visible]:ring-[3px] data-[focus-visible]:ring-ring data-[disabled]:opacity-50",
    "data-[allows-removing]:pr-1 [&_svg]:size-3.5",
  ],
  {
    variants: {
      tone: {
        neutral: "bg-secondary text-secondary-foreground data-[hovered]:bg-secondary/70",
        outline: "bg-background text-foreground data-[hovered]:bg-accent",
        primary: "border-primary/20 bg-primary/10 text-primary",
        success: "border-success/20 bg-success/10 text-success",
        warning: "border-warning/30 bg-warning/15 text-warning-foreground dark:text-warning",
        destructive: "border-destructive/20 bg-destructive/10 text-destructive",
        info: "border-info/20 bg-info/10 text-info",
      },
      selectable: {
        true: "data-[selected]:border-primary data-[selected]:bg-primary data-[selected]:text-primary-foreground",
        false: "",
      },
    },
    defaultVariants: { tone: "neutral", selectable: false },
  },
)

export interface TagGroupProps<T extends object> extends Omit<AriaTagGroupProps, "children"> {
  label?: React.ReactNode
  description?: React.ReactNode
  items?: Iterable<T>
  children: React.ReactNode | ((item: T) => React.ReactNode)
  renderEmptyState?: TagListProps<T>["renderEmptyState"]
}

/**
 * An accessible group of tags (React Aria TagGroup): arrow-key navigation, optional selection, and removal with
 * the × button or Backspace when \`onRemove\` is set. Children are Tag elements, or \`items\` + a render function.
 */
export function TagGroup<T extends object>({ label, description, items, children, renderEmptyState, className, ...props }: TagGroupProps<T>) {
  const selectable = props.selectionMode != null && props.selectionMode !== "none"
  return (
    <AriaTagGroup {...props} className={cn("flex flex-col gap-2", className)}>
      {label ? <Label>{label}</Label> : null}
      <SelectableContext.Provider value={selectable}>
        <TagList items={items} renderEmptyState={renderEmptyState} className="flex flex-wrap gap-1.5">
          {children}
        </TagList>
      </SelectableContext.Provider>
      {description ? <FieldDescription>{description}</FieldDescription> : null}
    </AriaTagGroup>
  )
}

const SelectableContext = React.createContext(false)

export interface TagProps extends AriaTagProps, Omit<VariantProps<typeof tagVariants>, "selectable"> {
  /** Leading icon or coloured dot. */
  icon?: React.ReactNode
}

/** A tag. Shows a remove button automatically when the parent TagGroup has \`onRemove\`. */
export function Tag({ tone, icon, className, children, ...props }: TagProps) {
  const selectable = React.useContext(SelectableContext)
  const textValue = props.textValue ?? (typeof children === "string" ? children : undefined)
  return (
    <AriaTag {...props} textValue={textValue} className={composeRenderProps(className, (c) => cn(tagVariants({ tone, selectable }), c))}>
      {composeRenderProps(children, (kids, { allowsRemoving }) => (
        <>
          {icon}
          {kids}
          {allowsRemoving ? (
            <AriaButton
              slot="remove"
              className="flex size-5 items-center justify-center rounded-full opacity-60 outline-none transition-opacity data-[hovered]:bg-foreground/10 data-[hovered]:opacity-100 data-[focus-visible]:opacity-100"
            >
              <X className="!size-3" />
            </AriaButton>
          ) : null}
        </>
      ))}
    </AriaTag>
  )
}
`;export{e as default};