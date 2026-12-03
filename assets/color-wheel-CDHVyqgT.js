var e=`// SPDX-License-Identifier: MIT
// Copyright (c) 2026 Senova Systems LLC and contributors
"use client"
import * as React from "react"
import { ColorThumb, ColorWheel as AriaColorWheel, ColorWheelTrack, composeRenderProps, type ColorWheelProps as AriaColorWheelProps } from "react-aria-components"
import { cn } from "@/lib/utils"
import { colorThumbStyles } from "@/components/ui/color-slider"

export interface ColorWheelProps extends Omit<AriaColorWheelProps, "outerRadius" | "innerRadius"> {
  /** Outer diameter in px. */
  size?: number
  /** Ring thickness in px. */
  thickness?: number
  /** Content in the hole of the ring, e.g. a swatch or ColorArea. */
  children?: React.ReactNode
}

/**
 * A circular hue ring. Drag around it or use arrow keys; place a swatch or ColorArea inside via children.
 * Controls hue only: pair with ColorArea or sliders for saturation and lightness.
 */
export function ColorWheel({ size = 192, thickness = 24, className, children, ...props }: ColorWheelProps) {
  const outer = size / 2
  const inner = outer - thickness
  return (
    <AriaColorWheel
      {...props}
      outerRadius={outer}
      innerRadius={inner}
      className={composeRenderProps(className, (c) => cn("relative shrink-0 data-[disabled]:opacity-40", c))}
    >
      <ColorWheelTrack />
      <div aria-hidden className="pointer-events-none absolute inset-0 rounded-full shadow-[inset_0_0_0_1px_rgb(0_0_0/0.1)]" />
      {children ? (
        <div className="absolute flex items-center justify-center" style={{ inset: thickness + 8 }}>{children}</div>
      ) : null}
      <ColorThumb className={colorThumbStyles} />
    </AriaColorWheel>
  )
}
`;export{e as default};