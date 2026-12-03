var e=`// SPDX-License-Identifier: MIT
// Copyright (c) 2026 Senova Systems LLC and contributors
"use client"
import * as React from "react"
import { Slider as AriaSlider } from "react-aria-components"
import { cn } from "@/lib/utils"
import { NumberField } from "@/components/ui/number-field"
import { SliderBody } from "@/components/ui/slider"

/** Count values into \`bins\` equal-width buckets between min and max. */
export function binValues(values: number[], min: number, max: number, bins: number) {
  const counts = new Array<number>(bins).fill(0)
  const w = (max - min) / bins
  for (const v of values) {
    if (v < min || v > max) continue
    counts[Math.min(bins - 1, Math.floor((v - min) / w))]!++
  }
  return counts
}

export interface RangeHistogramProps {
  /** Raw values (e.g. every product price). They are binned for the bars and counted for the "in range" readout. */
  values: number[]
  minValue: number
  maxValue: number
  step?: number
  /** Number of bars. Default 32. */
  bins?: number
  value?: [number, number]
  defaultValue?: [number, number]
  onChange?: (value: [number, number]) => void
  /** Fires when a drag ends or a field is committed: a good moment to refetch results. */
  onChangeEnd?: (value: [number, number]) => void
  label?: React.ReactNode
  /** Intl number format for the fields and readout, e.g. { style: "currency", currency: "USD", maximumFractionDigits: 0 }. */
  formatOptions?: Intl.NumberFormatOptions
  /** Noun for the readout, e.g. "homes" → "214 of 1,240 homes". Default "results". */
  noun?: string
  /** Bar area height in px. Default 64. */
  histogramHeight?: number
  className?: string
}

/**
 * A range filter with the distribution on top: bars above a two-thumb slider, dimmed outside the range (partly lit at the
 * edges), plus min/max number fields and an "N of M" readout. Pass raw \`values\`; control with \`value\` / \`onChange\`.
 */
export function RangeHistogram({
  values,
  minValue,
  maxValue,
  step = 1,
  bins = 32,
  value,
  defaultValue,
  onChange,
  onChangeEnd,
  label,
  formatOptions,
  noun = "results",
  histogramHeight = 64,
  className,
}: RangeHistogramProps) {
  const [internal, setInternal] = React.useState<[number, number]>(defaultValue ?? [minValue, maxValue])
  const current = value ?? internal
  const set = (v: [number, number]) => {
    const next: [number, number] = [Math.max(minValue, Math.min(v[0], v[1])), Math.min(maxValue, Math.max(v[0], v[1]))]
    if (value === undefined) setInternal(next)
    onChange?.(next)
    return next
  }
  const counts = React.useMemo(() => binValues(values, minValue, maxValue, bins), [values, minValue, maxValue, bins])
  const peak = Math.max(1, ...counts)
  const inRange = React.useMemo(() => values.filter((v) => v >= current[0] && v <= current[1]).length, [values, current])
  const fmt = React.useMemo(() => new Intl.NumberFormat(undefined, formatOptions), [formatOptions])
  const span = maxValue - minValue
  const binW = span / bins
  const labelId = React.useId()
  const atMax = current[1] >= maxValue

  return (
    <div data-slot="range-histogram" className={cn("flex w-full flex-col gap-3", className)}>
      <div className="flex items-baseline justify-between gap-3">
        {label ? <span id={labelId} className="text-sm font-medium">{label}</span> : <span />}
        <span className="text-xs text-muted-foreground tabular-nums" aria-live="polite">
          <span className="font-medium text-foreground">{inRange.toLocaleString()}</span> of {values.length.toLocaleString()} {noun}
        </span>
      </div>
      <div>
        <div aria-hidden className="flex items-end gap-[2px] px-2.5" style={{ height: histogramHeight }}>
          {counts.map((n, i) => {
            const b0 = minValue + i * binW
            const b1 = b0 + binW
            // Fraction of this bar inside the range, so edge bars light up partially.
            const lo = Math.max(b0, current[0])
            const hi = Math.min(b1, current[1])
            const frac = Math.max(0, Math.min(1, (hi - lo) / binW))
            const left = frac > 0 ? Math.max(0, (current[0] - b0) / binW) : 0
            return (
              <div key={i} className="relative flex-1 overflow-hidden rounded-t-[3px] bg-muted-foreground/25" style={{ height: n ? \`\${Math.max(6, (n / peak) * 100)}%\` : 2 }}>
                {frac > 0 ? (
                  <div className="absolute inset-y-0 bg-primary/70 transition-[left,width] duration-75" style={{ left: \`\${left * 100}%\`, width: \`\${frac * 100}%\` }} />
                ) : null}
              </div>
            )
          })}
        </div>
        <AriaSlider
          aria-labelledby={label ? labelId : undefined}
          aria-label={label ? undefined : "Range"}
          value={current}
          minValue={minValue}
          maxValue={maxValue}
          step={step}
          formatOptions={formatOptions}
          onChange={(v) => set([v[0]!, v[1]!])}
          onChangeEnd={(v) => onChangeEnd?.([v[0]!, v[1]!])}
          className="-mt-2.5 px-2.5"
        >
          <SliderBody min={minValue} max={maxValue} format={(v) => fmt.format(v)} thumbLabels={["Minimum", "Maximum"]} />
        </AriaSlider>
        <div aria-hidden className="mt-1 flex justify-between px-0.5 text-[11px] text-muted-foreground tabular-nums">
          <span>{fmt.format(minValue)}</span>
          <span>{fmt.format(maxValue)}+</span>
        </div>
      </div>
      <div className="flex items-end gap-3">
        <NumberField
          className="flex-1"
          label={<span className="text-xs text-muted-foreground">Minimum</span>}
          variant="stacked"
          value={current[0]}
          minValue={minValue}
          maxValue={current[1]}
          step={step}
          formatOptions={formatOptions}
          onChange={(v) => {
            if (Number.isNaN(v)) return
            onChangeEnd?.(set([v, current[1]]))
          }}
        />
        <span aria-hidden className="mb-2.5 h-px w-3 bg-border" />
        <NumberField
          className="flex-1"
          label={<span className="text-xs text-muted-foreground">Maximum{atMax ? " (no limit)" : ""}</span>}
          variant="stacked"
          value={current[1]}
          minValue={current[0]}
          maxValue={maxValue}
          step={step}
          formatOptions={formatOptions}
          onChange={(v) => {
            if (Number.isNaN(v)) return
            onChangeEnd?.(set([current[0], v]))
          }}
        />
      </div>
    </div>
  )
}

`;export{e as default};