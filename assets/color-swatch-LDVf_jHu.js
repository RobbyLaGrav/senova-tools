var e=`// SPDX-License-Identifier: MIT
// Copyright (c) 2026 Senova Systems LLC and contributors
"use client"
import * as React from "react"
import { ColorSwatch as AriaColorSwatch, composeRenderProps, type ColorSwatchProps as AriaColorSwatchProps } from "react-aria-components"
import { cva, type VariantProps } from "class-variance-authority"
import { cn } from "@/lib/utils"

export const colorSwatchVariants = cva(
  "relative shrink-0 shadow-[inset_0_0_0_1px_rgb(0_0_0/0.1)] dark:shadow-[inset_0_0_0_1px_rgb(255_255_255/0.12)]",
  {
    variants: {
      size: { xs: "size-4", sm: "size-6", md: "size-8", lg: "size-10", xl: "size-14" },
      shape: { circle: "rounded-full", square: "rounded-md", rounded: "rounded-lg" },
    },
    defaultVariants: { size: "md", shape: "rounded" },
  },
)

export interface ColorSwatchProps extends AriaColorSwatchProps, VariantProps<typeof colorSwatchVariants> {}

/**
 * A preview of a colour, with a checkerboard behind transparent colours and an accessible colour name (e.g. "dark vibrant blue").
 * Pass \`color\` as a string ("#f97316", "hsl(…)") or a Color object; use \`colorName\` to override the spoken name.
 */
export function ColorSwatch({ size, shape, className, ...props }: ColorSwatchProps) {
  return <AriaColorSwatch {...props} className={composeRenderProps(className, (c) => cn(colorSwatchVariants({ size, shape }), c))} />
}
`;export{e as default};