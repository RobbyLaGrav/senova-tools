var e=`// SPDX-License-Identifier: MIT
// Copyright (c) 2026 Senova Systems LLC and contributors
"use client"
import * as React from "react"
import { ColorField as AriaColorField, ColorFieldStateContext, ColorSwatch, Input, composeRenderProps, type ColorFieldProps as AriaColorFieldProps, type ValidationResult } from "react-aria-components"
import { cn } from "@/lib/utils"
import { FieldDescription, FieldError, FieldGroup, Label } from "@/components/ui/field"

function FieldSwatch() {
  const state = React.useContext(ColorFieldStateContext)
  const color = state?.colorValue
  return (
    <span className="ml-1.5 flex size-6 shrink-0 overflow-hidden rounded-md">
      {color ? (
        <ColorSwatch color={color} className="size-full rounded-md shadow-[inset_0_0_0_1px_rgb(0_0_0/0.12)] transition-[background] duration-150" />
      ) : (
        <span aria-hidden className="size-full rounded-md border border-dashed border-input" />
      )}
    </span>
  )
}

export interface ColorFieldProps extends AriaColorFieldProps {
  label?: React.ReactNode
  description?: React.ReactNode
  errorMessage?: string | ((v: ValidationResult) => string)
  placeholder?: string
  /** Show the live swatch before the input (hex mode only). */
  showSwatch?: boolean
}

/**
 * A text input for a colour in hex (or a single channel via \`channel\`), with a live swatch preview.
 * Accepts "#f80", "ff8800" and "#ff8800"; arrow keys nudge the value. Controlled with \`value\` / \`onChange\` (Color | null).
 */
export function ColorField({ label, description, errorMessage, placeholder = "#000000", showSwatch = true, className, ...props }: ColorFieldProps) {
  const swatch = showSwatch && !props.channel
  return (
    <AriaColorField {...props} className={composeRenderProps(className, (c) => cn("group flex flex-col gap-1.5", c))}>
      {label ? <Label>{label}</Label> : null}
      <FieldGroup className="w-full">
        {swatch ? <FieldSwatch /> : null}
        <Input placeholder={placeholder} className={cn("w-full min-w-0 flex-1 bg-transparent px-3 font-mono text-sm uppercase tabular-nums outline-none placeholder:normal-case placeholder:text-muted-foreground/60", swatch && "pl-2")} />
      </FieldGroup>
      {description ? <FieldDescription>{description}</FieldDescription> : null}
      <FieldError>{errorMessage}</FieldError>
    </AriaColorField>
  )
}
`;export{e as default};