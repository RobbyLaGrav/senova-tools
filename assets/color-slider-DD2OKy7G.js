var e=`// SPDX-License-Identifier: MIT
// Copyright (c) 2026 Senova Systems LLC and contributors
"use client"
import * as React from "react"
import { ColorSlider as AriaColorSlider, ColorThumb, Label, SliderOutput, SliderTrack, composeRenderProps, type ColorSliderProps as AriaColorSliderProps } from "react-aria-components"
import { cn } from "@/lib/utils"

/** Thumb styles shared by ColorSlider, ColorArea and ColorWheel: a white ring that shows the colour inside. */
export const colorThumbStyles = cn(
  "size-5 rounded-full border-[3px] border-white shadow-[0_0_0_1px_rgb(0_0_0/0.25),0_2px_6px_rgb(0_0_0/0.25)] outline-none",
  "transition-[width,height,box-shadow] duration-150",
  "data-[dragging]:size-6 data-[focus-visible]:size-6 data-[focus-visible]:shadow-[0_0_0_1px_rgb(0_0_0/0.25),0_0_0_4px_var(--color-ring)]",
)

/** Checkerboard behind alpha tracks so transparency is visible. */
export const checkerboard = "repeating-conic-gradient(rgb(0 0 0 / 0.08) 0% 25%, transparent 0% 50%) 50% / 12px 12px"

export interface ColorSliderProps extends AriaColorSliderProps {
  label?: React.ReactNode
  /** Show the channel value next to the label. */
  showValue?: boolean
}

/**
 * A slider for one colour channel (hue, saturation, lightness, alpha, red…), with a live gradient track.
 * Pass \`channel\` and a \`value\`/\`defaultValue\` colour; \`orientation="vertical"\` is supported.
 */
export function ColorSlider({ label, showValue = true, className, orientation = "horizontal", ...props }: ColorSliderProps) {
  const vertical = orientation === "vertical"
  return (
    <AriaColorSlider
      {...props}
      orientation={orientation}
      className={composeRenderProps(className, (c) => cn("flex gap-2", vertical ? "h-48 flex-col items-center" : "w-full flex-col", c))}
    >
      {label || showValue ? (
        <div className="flex items-center justify-between gap-3">
          {label ? <Label className="text-sm font-medium">{label}</Label> : null}
          {showValue ? <SliderOutput className="text-sm tabular-nums text-muted-foreground" /> : null}
        </div>
      ) : null}
      <SliderTrack
        className={cn("relative rounded-full", vertical ? "w-6 flex-1" : "h-6 w-full")}
        style={({ defaultStyle }) => ({ background: \`\${defaultStyle.background}, \${checkerboard}\` })}
      >
        <div aria-hidden className="pointer-events-none absolute inset-0 rounded-full shadow-[inset_0_0_0_1px_rgb(0_0_0/0.1)]" />
        <ColorThumb className={cn(colorThumbStyles, vertical ? "left-1/2" : "top-1/2")} />
      </SliderTrack>
    </AriaColorSlider>
  )
}
`;export{e as default};