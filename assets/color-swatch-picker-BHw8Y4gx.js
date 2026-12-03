var e=`// SPDX-License-Identifier: MIT
// Copyright (c) 2026 Senova Systems LLC and contributors
"use client"
import * as React from "react"
import { ColorSwatchPicker as AriaColorSwatchPicker, ColorSwatchPickerItem as AriaColorSwatchPickerItem, composeRenderProps, type ColorSwatchPickerItemProps as AriaItemProps, type ColorSwatchPickerProps as AriaColorSwatchPickerProps } from "react-aria-components"
import { Check } from "@/components/ui/icons"
import { cn } from "@/lib/utils"
import { ColorSwatch } from "@/components/ui/color-swatch"

type Size = "sm" | "md" | "lg"
const Ctx = React.createContext<{ size: Size; shape: "circle" | "rounded" }>({ size: "md", shape: "circle" })

export interface ColorSwatchPickerProps extends AriaColorSwatchPickerProps {
  size?: Size
  shape?: "circle" | "rounded"
}

/**
 * Pick one colour from a set of swatches. A listbox underneath: arrow keys move, the selected swatch gets a ring and check.
 * Children are ColorSwatchPickerItem with a \`color\`; control with \`value\` / \`onChange\`. Needs an aria-label.
 */
export function ColorSwatchPicker({ size = "md", shape = "circle", className, ...props }: ColorSwatchPickerProps) {
  return (
    <Ctx.Provider value={{ size, shape }}>
      <AriaColorSwatchPicker {...props} className={composeRenderProps(className, (c) => cn("flex flex-wrap gap-2", c))} />
    </Ctx.Provider>
  )
}

export interface ColorSwatchPickerItemProps extends AriaItemProps {
  /** Spoken name override, e.g. "Brand orange". */
  colorName?: string
}

const sizeCls = { sm: "size-6", md: "size-8", lg: "size-10" }

/** One swatch in a ColorSwatchPicker. */
export function ColorSwatchPickerItem({ className, colorName, ...props }: ColorSwatchPickerItemProps) {
  const { size, shape } = React.useContext(Ctx)
  const radius = shape === "circle" ? "rounded-full" : "rounded-lg"
  return (
    <AriaColorSwatchPickerItem
      {...props}
      className={composeRenderProps(className, (c) =>
        cn(
          "group/sw relative cursor-default outline-none transition-transform duration-150 ease-spring",
          "data-[hovered]:scale-110 data-[pressed]:scale-95 data-[disabled]:opacity-40",
          radius,
          c,
        ),
      )}
    >
      <ColorSwatch colorName={colorName} className={cn(sizeCls[size], radius)} />
      <span
        aria-hidden
        className={cn(
          "pointer-events-none absolute -inset-[3px] border-2 border-transparent transition-colors",
          "group-data-[selected]/sw:border-foreground group-data-[focus-visible]/sw:border-ring group-data-[focus-visible]/sw:ring-2 group-data-[focus-visible]/sw:ring-ring/40",
          shape === "circle" ? "rounded-full" : "rounded-[11px]",
        )}
      />
      <Check
        aria-hidden
        strokeWidth={3}
        className="pointer-events-none absolute inset-0 m-auto size-3.5 scale-50 text-white opacity-0 drop-shadow-[0_1px_1px_rgb(0_0_0/0.5)] transition-all duration-200 ease-spring group-data-[selected]/sw:scale-100 group-data-[selected]/sw:opacity-100"
      />
    </AriaColorSwatchPickerItem>
  )
}
`;export{e as default};