var e=`// SPDX-License-Identifier: MIT
// Copyright (c) 2026 Senova Systems LLC and contributors
"use client"
import * as React from "react"
import { Slider as AriaSlider, SliderFill, SliderOutput, SliderThumb, SliderTrack, composeRenderProps, type SliderProps as AriaSliderProps, type SliderState } from "react-aria-components"
import { cn } from "@/lib/utils"
import { Label } from "@/components/ui/field"

/** Thumb styles shared by Slider and RangeSlider. */
export const sliderThumbStyles = cn(
  "top-1/2 size-5 rounded-full border-2 border-primary bg-background shadow-md outline-none",
  "transition-[box-shadow,scale] duration-150",
  "data-[hovered]:ring-[6px] data-[hovered]:ring-primary/12 data-[dragging]:scale-110 data-[dragging]:ring-[8px] data-[dragging]:ring-primary/15",
  "data-[focus-visible]:ring-[6px] data-[focus-visible]:ring-ring/50",
  "data-[disabled]:border-muted-foreground",
)

export interface SliderMark {
  value: number
  label?: React.ReactNode
}

/** Track rail, fill, tick marks and thumbs. Shared by Slider and RangeSlider; render inside a React Aria Slider. */
export function SliderBody({
  marks,
  min,
  max,
  thumbLabels,
  showTooltip,
  format,
  size = "md",
}: {
  marks?: (number | SliderMark)[]
  min: number
  max: number
  thumbLabels?: string[]
  showTooltip?: boolean
  format: (v: number) => string
  size?: "sm" | "md" | "lg"
}) {
  const normalized = marks?.map((m) => (typeof m === "number" ? { value: m } : m)) ?? []
  const pct = (v: number) => ((v - min) / (max - min)) * 100
  const hasLabels = normalized.some((m) => m.label != null)
  return (
    <div className={cn("relative", hasLabels && "pb-6")}>
      <SliderTrack className={cn("group/track relative h-5 w-full cursor-pointer data-[disabled]:cursor-not-allowed data-[disabled]:opacity-50")}>
        {({ state }: { state: SliderState }) => (
          <>
            <div className={cn("absolute inset-x-0 top-1/2 -translate-y-1/2 overflow-hidden rounded-full bg-muted", size === "sm" ? "h-1" : size === "lg" ? "h-2.5" : "h-1.5")}>
              <SliderFill className="rounded-full bg-primary group-data-[disabled]/track:bg-muted-foreground" />
            </div>
            {normalized.map((m) => {
              const active = state.values.length > 1 ? m.value >= state.values[0] && m.value <= state.values[state.values.length - 1] : m.value <= state.values[0]
              return (
                <span
                  key={m.value}
                  aria-hidden
                  className={cn("pointer-events-none absolute top-1/2 size-1 -translate-x-1/2 -translate-y-1/2 rounded-full transition-colors", active ? "bg-primary-foreground/80" : "bg-foreground/25")}
                  style={{ left: \`\${pct(m.value)}%\` }}
                />
              )
            })}
            {state.values.map((v, i) => (
              <SliderThumb key={i} index={i} aria-label={thumbLabels?.[i]} className={cn(sliderThumbStyles, size === "sm" && "size-4", size === "lg" && "size-6")}>
                {showTooltip ? (
                  <span
                    aria-hidden
                    className={cn(
                      "pointer-events-none absolute bottom-full left-1/2 mb-2.5 -translate-x-1/2 whitespace-nowrap rounded-md bg-foreground px-2 py-1 text-xs font-medium tabular-nums text-background shadow-md",
                      "translate-y-1 scale-90 opacity-0 transition-all duration-150",
                      "[[data-dragging]>&]:translate-y-0 [[data-dragging]>&]:scale-100 [[data-dragging]>&]:opacity-100 [[data-focus-visible]>&]:translate-y-0 [[data-focus-visible]>&]:scale-100 [[data-focus-visible]>&]:opacity-100",
                    )}
                  >
                    {format(v)}
                  </span>
                ) : null}
              </SliderThumb>
            ))}
          </>
        )}
      </SliderTrack>
      {hasLabels ? (
        <div aria-hidden className="absolute inset-x-0 bottom-0 h-5">
          {normalized.map((m) =>
            m.label != null ? (
              // Edge labels hug the track ends instead of centring past them.
              <span key={m.value} className={cn("absolute top-1 whitespace-nowrap text-xs text-muted-foreground tabular-nums", pct(m.value) <= 0 ? "translate-x-0" : pct(m.value) >= 100 ? "-translate-x-full" : "-translate-x-1/2")} style={{ left: \`\${pct(m.value)}%\` }}>
                {m.label}
              </span>
            ) : null,
          )}
        </div>
      ) : null}
    </div>
  )
}

export interface SliderProps extends Omit<AriaSliderProps<number>, "children"> {
  label?: React.ReactNode
  /** Show the formatted value next to the label. */
  showValue?: boolean
  /** Show a value bubble above the thumb while dragging or focused. */
  showTooltip?: boolean
  /** Tick marks, as values or { value, label }. */
  marks?: (number | SliderMark)[]
  size?: "sm" | "md" | "lg"
  /** Custom value text (overrides formatOptions in the visible label). */
  formatValue?: (value: number) => string
}

/**
 * Select a number in a range by dragging or with arrow keys (Page Up/Down, Home/End too).
 * Use \`formatOptions\` for units and currency, \`marks\` for ticks, \`showTooltip\` for a value bubble.
 */
export function Slider({ label, showValue = true, showTooltip, marks, size = "md", formatValue, formatOptions, className, minValue = 0, maxValue = 100, ...props }: SliderProps) {
  const fmt = React.useMemo(() => new Intl.NumberFormat(undefined, formatOptions), [formatOptions])
  const format = formatValue ?? ((v: number) => fmt.format(v))
  return (
    <AriaSlider
      {...props}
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
              {({ state }) => state.values.map((v) => format(v)).join(" – ")}
            </SliderOutput>
          ) : null}
        </div>
      ) : null}
      <SliderBody marks={marks} min={minValue} max={maxValue} showTooltip={showTooltip} format={format} size={size} />
    </AriaSlider>
  )
}
`;export{e as default};