var e=`// SPDX-License-Identifier: MIT
// Copyright (c) 2026 Senova Systems LLC and contributors
"use client"
import * as React from "react"
import { Slider, SliderThumb, SliderTrack } from "react-aria-components"
import { ChevronsLeftRight } from "@/components/ui/icons"
import { cn } from "@/lib/utils"

export interface ImageCompareProps extends Omit<React.ComponentProps<"div">, "children" | "defaultValue" | "onChange"> {
  /** Shown on the left of the handle (an <img>, Image or any node that fills its box). */
  before: React.ReactNode
  /** Shown on the right of the handle. */
  after: React.ReactNode
  beforeLabel?: string
  afterLabel?: string
  /** Handle position 0-100. */
  value?: number
  defaultValue?: number
  onChange?: (value: number) => void
  /** Box aspect ratio. Default 16/10. */
  ratio?: number
  "aria-label"?: string
}

/**
 * Before/after comparison with a draggable divider. The handle is a React Aria slider: drag, click anywhere, or use arrow keys.
 * \`before\` and \`after\` should be the same size and framing.
 */
export function ImageCompare({ before, after, beforeLabel = "Before", afterLabel = "After", value, defaultValue = 50, onChange, ratio = 16 / 10, className, ...props }: ImageCompareProps) {
  const [inner, setInner] = React.useState(defaultValue)
  const pos = value ?? inner
  const set = (v: number) => {
    setInner(v)
    onChange?.(v)
  }
  return (
    <div {...props} className={cn("relative w-full select-none overflow-hidden rounded-xl border bg-muted shadow-sm", className)} style={{ aspectRatio: String(ratio), ...props.style }}>
      <Slider aria-label={props["aria-label"] ?? \`\${beforeLabel} and \${afterLabel} comparison\`} value={pos} onChange={set} minValue={0} maxValue={100} step={1} className="absolute inset-0">
        <SliderTrack className="relative h-full w-full cursor-ew-resize">
          <div className="absolute inset-0 [&>*]:size-full">{after}</div>
          <div className="absolute inset-0 [&>*]:size-full" style={{ clipPath: \`inset(0 \${100 - pos}% 0 0)\` }}>
            {before}
          </div>
          <span className={cn("pointer-events-none absolute left-3 top-3 rounded-md bg-black/55 px-2 py-0.5 text-xs font-medium text-white backdrop-blur transition-opacity", pos < 14 && "opacity-0")}>{beforeLabel}</span>
          <span className={cn("pointer-events-none absolute right-3 top-3 rounded-md bg-black/55 px-2 py-0.5 text-xs font-medium text-white backdrop-blur transition-opacity", pos > 86 && "opacity-0")}>{afterLabel}</span>
          <SliderThumb
            aria-valuetext={\`\${Math.round(pos)}% \${beforeLabel.toLowerCase()}\`}
            className="group/thumb top-1/2 h-full w-10 cursor-ew-resize outline-none"
          >
            <span aria-hidden className="absolute inset-y-0 left-1/2 w-0.5 -translate-x-1/2 bg-white shadow-md ring-1 ring-black/10" />
            <span
              aria-hidden
              className="absolute left-1/2 top-1/2 flex size-10 -translate-x-1/2 -translate-y-1/2 items-center justify-center rounded-full bg-white text-black/80 shadow-lg ring-1 ring-black/10 transition-transform group-data-[dragging]/thumb:scale-110 group-data-[focus-visible]/thumb:ring-4 group-data-[focus-visible]/thumb:ring-ring"
            >
              <ChevronsLeftRight className="size-4" />
            </span>
          </SliderThumb>
        </SliderTrack>
      </Slider>
    </div>
  )
}
`;export{e as default};