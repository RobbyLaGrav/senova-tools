var e=`// SPDX-License-Identifier: MIT
// Copyright (c) 2026 Senova Systems LLC and contributors
"use client"
import * as React from "react"
import { Slider as AriaSlider, SliderOutput, composeRenderProps, type SliderProps as AriaSliderProps } from "react-aria-components"
import { cn } from "@/lib/utils"
import { Label } from "@/components/ui/field"
import { SliderBody, type SliderMark } from "@/components/ui/slider"

export interface RangeSliderProps extends Omit<AriaSliderProps<number[]>, "children"> {
  label?: React.ReactNode
  showValue?: boolean
  showTooltip?: boolean
  marks?: (number | SliderMark)[]
  size?: "sm" | "md" | "lg"
  formatValue?: (value: number) => string
  /** Accessible labels for the two thumbs. */
  thumbLabels?: [string, string]
  /** Optional histogram heights (0–1) drawn above the track, e.g. price distribution. Bars inside the range are highlighted. */
  histogram?: number[]
}

/**
 * Select a range with two thumbs (price, dates, sizes). Thumbs can't cross; each is keyboard accessible.
 * Pass \`value\` as [min, max]; add \`histogram\` to show the distribution behind the range.
 */
export function RangeSlider({ label, showValue = true, showTooltip, marks, size = "md", formatValue, formatOptions, thumbLabels = ["Minimum", "Maximum"], histogram, className, minValue = 0, maxValue = 100, value, defaultValue, onChange, ...props }: RangeSliderProps) {
  const fmt = React.useMemo(() => new Intl.NumberFormat(undefined, formatOptions), [formatOptions])
  const format = formatValue ?? ((v: number) => fmt.format(v))
  const [internal, setInternal] = React.useState<number[]>(defaultValue ?? [minValue, maxValue])
  const current = value ?? internal
  return (
    <AriaSlider
      {...props}
      value={current}
      onChange={(v) => { if (value === undefined) setInternal(v); onChange?.(v) }}
      minValue={minValue}
      maxValue={maxValue}
      formatOptions={formatOptions}
      className={composeRenderProps(className, (c) => cn("flex w-full flex-col gap-2.5", c))}
    >
      {label || showValue ? (
        <div className="flex items-center justify-between gap-3">
          {label ? <Label>{label}</Label> : <span />}
          {showValue ? (
            <SliderOutput className="text-sm font-medium tabular-nums text-muted-foreground">
              {({ state }) => \`\${format(state.values[0])} – \${format(state.values[1])}\`}
            </SliderOutput>
          ) : null}
        </div>
      ) : null}
      {histogram?.length ? (
        <div aria-hidden className="-mb-2.5 flex h-14 items-end gap-[2px] px-0.5">
          {histogram.map((h, i) => {
            const v = minValue + ((i + 0.5) / histogram.length) * (maxValue - minValue)
            const inside = v >= current[0] && v <= current[1]
            return <span key={i} className={cn("flex-1 rounded-t-[2px] transition-colors duration-200", inside ? "bg-primary/45" : "bg-muted")} style={{ height: \`\${Math.max(4, h * 100)}%\` }} />
          })}
        </div>
      ) : null}
      <SliderBody marks={marks} min={minValue} max={maxValue} showTooltip={showTooltip} format={format} size={size} thumbLabels={thumbLabels} />
    </AriaSlider>
  )
}
`;export{e as default};