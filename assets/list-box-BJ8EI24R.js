var e=`// SPDX-License-Identifier: MIT
// Copyright (c) 2026 Senova Systems LLC and contributors
"use client"
import * as React from "react"
import { ListBox as AriaListBox, ListBoxItem as AriaListBoxItem, ListBoxSection, Header, Separator, type ListBoxProps, type ListBoxItemProps, composeRenderProps } from "react-aria-components"
import { Check } from "@/components/ui/icons"
import { cn } from "@/lib/utils"

/** Row styles shared by listbox options and menu items. */
export const itemStyles = cn(
  "group relative flex cursor-default select-none items-center gap-2 rounded-md px-2 py-1.5 text-sm outline-none",
  "data-[focused]:bg-accent data-[focused]:text-accent-foreground data-[disabled]:opacity-50",
  "[&_svg]:size-4 [&_svg]:shrink-0 [&_svg]:text-muted-foreground",
)

export function ListBox<T extends object>({ className, ...props }: ListBoxProps<T>) {
  return <AriaListBox {...props} className={composeRenderProps(className, (c) => cn("max-h-72 overflow-auto p-1 outline-none", c))} />
}

/** An option with a check mark when selected. Pass \`textValue\` when children are not plain text. */
export function ListBoxItem({ className, children, ...props }: ListBoxItemProps) {
  const textValue = props.textValue ?? (typeof children === "string" ? children : undefined)
  return (
    <AriaListBoxItem {...props} textValue={textValue} className={composeRenderProps(className, (c) => cn(itemStyles, "pr-8", c))}>
      {composeRenderProps(children, (kids, { isSelected }) => (
        <>
          {kids}
          {isSelected ? <Check className="absolute right-2 !text-primary" /> : null}
        </>
      ))}
    </AriaListBoxItem>
  )
}

export function ListBoxHeader({ className, ...props }: React.ComponentProps<typeof Header>) {
  return <Header {...props} className={cn("px-2 pb-1 pt-2 text-xs font-medium text-muted-foreground", className)} />
}

export function ListBoxSeparator({ className, ...props }: React.ComponentProps<typeof Separator>) {
  return <Separator {...props} className={cn("-mx-1 my-1 h-px bg-border", className)} />
}

export { ListBoxSection }
`;export{e as default};