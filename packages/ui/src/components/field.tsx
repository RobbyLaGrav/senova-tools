// SPDX-License-Identifier: MIT
// Copyright (c) 2026 Senova Systems LLC and contributors
"use client"
import * as React from "react"
import { Label as AriaLabel, Text, FieldError as AriaFieldError, Group, type LabelProps, type TextProps, type FieldErrorProps, type GroupProps, composeRenderProps } from "react-aria-components"
import { cn } from "@/lib/utils"

/** Shared input surface styles. Use on any text-like control so every input looks the same. */
export const inputStyles = cn(
  "w-full min-w-0 rounded-lg border border-input bg-background dark:bg-input/30 px-3 text-sm shadow-xs outline-none transition-[border-color,box-shadow]",
  "placeholder:text-muted-foreground/70",
  "data-[hovered]:border-foreground/25",
  "data-[focused]:border-ring data-[focused]:ring-[3px] data-[focused]:ring-ring/40",
  "data-[invalid]:border-destructive data-[invalid]:data-[focused]:ring-destructive/25",
  "data-[disabled]:cursor-not-allowed data-[disabled]:opacity-50",
)

export function Label({ className, ...props }: LabelProps) {
  return <AriaLabel {...props} className={cn("text-sm font-medium leading-none text-foreground", className)} />
}

export function FieldDescription({ className, ...props }: TextProps) {
  return <Text {...props} slot="description" className={cn("text-xs text-muted-foreground", className)} />
}

export function FieldError({ className, ...props }: FieldErrorProps) {
  return <AriaFieldError {...props} className={composeRenderProps(className, (c) => cn("text-xs font-medium text-destructive", c))} />
}

/** A bordered group that holds an input with leading/trailing adornments (icons, buttons, units). */
export function FieldGroup({ className, ...props }: GroupProps) {
  return (
    <Group
      {...props}
      className={composeRenderProps(className, (c) =>
        cn(
          "flex h-9 items-center overflow-hidden rounded-lg border border-input bg-background dark:bg-input/30 shadow-xs transition-[border-color,box-shadow]",
          "data-[hovered]:border-foreground/25 data-[focus-within]:border-ring data-[focus-within]:ring-[3px] data-[focus-within]:ring-ring/40",
          "data-[invalid]:border-destructive data-[disabled]:opacity-50",
          "[&_input]:h-full [&_input]:border-0 [&_input]:bg-transparent [&_input]:shadow-none [&_input]:outline-none [&_input]:ring-0",
          c,
        ),
      )}
    />
  )
}
