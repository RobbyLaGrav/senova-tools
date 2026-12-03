var e=`// SPDX-License-Identifier: MIT
// Copyright (c) 2026 Senova Systems LLC and contributors
"use client"
import * as React from "react"
import { ColorArea as AriaColorArea, ColorThumb, composeRenderProps, type ColorAreaProps as AriaColorAreaProps } from "react-aria-components"
import { cn } from "@/lib/utils"
import { colorThumbStyles } from "@/components/ui/color-slider"

export interface ColorAreaProps extends AriaColorAreaProps {}

/**
 * A 2D gradient for picking two colour channels at once (default saturation × brightness), with arrow-key support on both axes.
 * Set \`xChannel\` / \`yChannel\`; size it with className (default 192px square).
 */
export function ColorArea({ className, ...props }: ColorAreaProps) {
  return (
    <AriaColorArea
      {...props}
      className={composeRenderProps(className, (c) =>
        cn("relative size-48 shrink-0 rounded-xl shadow-[inset_0_0_0_1px_rgb(0_0_0/0.1)] data-[disabled]:opacity-40", c),
      )}
    >
      <ColorThumb className={colorThumbStyles} />
    </AriaColorArea>
  )
}
`;export{e as default};