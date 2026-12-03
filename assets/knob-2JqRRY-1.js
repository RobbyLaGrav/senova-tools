var e=`// SPDX-License-Identifier: MIT
// Copyright (c) 2026 Senova Systems LLC and contributors
"use client"
import * as React from "react"
import { Label, Slider, SliderOutput, SliderThumb, SliderTrack, type SliderProps } from "react-aria-components"
import { cn } from "@/lib/utils"

const SWEEP = 270
const START = -135

function polar(cx: number, cy: number, r: number, deg: number) {
  const rad = ((deg - 90) * Math.PI) / 180
  return { x: cx + r * Math.cos(rad), y: cy + r * Math.sin(rad) }
}
function arc(cx: number, cy: number, r: number, from: number, to: number) {
  const a = polar(cx, cy, r, from)
  const b = polar(cx, cy, r, to)
  const large = to - from > 180 ? 1 : 0
  return \`M \${a.x} \${a.y} A \${r} \${r} 0 \${large} 1 \${b.x} \${b.y}\`
}

export interface KnobProps extends Omit<SliderProps<number>, "children" | "orientation" | "value" | "defaultValue" | "onChange"> {
  label?: React.ReactNode
  value?: number
  defaultValue?: number
  onChange?: (value: number) => void
  /** Diameter in px. */
  size?: number
  /** Show the formatted value in the middle of the dial. */
  showValue?: boolean
  /** Pixels of vertical drag to sweep the full range. */
  dragDistance?: number
  /** Arc colour class (stroke), e.g. "stroke-chart-2". */
  arcClassName?: string
}

/**
 * A rotary dial (gain, pan, temperature). Drag up/down or use arrow keys, Page Up/Down, Home/End; it is a real slider to assistive tech.
 * Supports \`minValue\`, \`maxValue\`, \`step\` and \`formatOptions\` like Slider.
 */
export function Knob({ label, value, defaultValue, onChange, size = 88, showValue = true, dragDistance = 200, arcClassName, minValue = 0, maxValue = 100, step = 1, formatOptions, isDisabled, className, ...props }: KnobProps) {
  const [internal, setInternal] = React.useState(defaultValue ?? minValue)
  const current = value ?? internal
  const set = React.useCallback((v: number) => {
    const snapped = Math.min(maxValue, Math.max(minValue, Math.round((v - minValue) / step) * step + minValue))
    if (value === undefined) setInternal(snapped)
    onChange?.(snapped)
  }, [value, onChange, minValue, maxValue, step])

  const rootRef = React.useRef<HTMLDivElement>(null)
  const drag = React.useRef<{ y: number; v: number } | null>(null)
  const [dragging, setDragging] = React.useState(false)

  const pct = (current - minValue) / (maxValue - minValue)
  const angle = START + pct * SWEEP
  const c = size / 2
  const stroke = Math.max(3, size * 0.06)
  const r = c - stroke / 2 - 1
  const fmt = new Intl.NumberFormat(undefined, formatOptions)

  const onPointerDown = (e: React.PointerEvent) => {
    if (isDisabled) return
    e.preventDefault()
    ;(e.currentTarget as HTMLElement).setPointerCapture(e.pointerId)
    drag.current = { y: e.clientY, v: current }
    setDragging(true)
    rootRef.current?.querySelector("input")?.focus({ preventScroll: true })
  }
  const onPointerMove = (e: React.PointerEvent) => {
    if (!drag.current) return
    const fine = e.shiftKey ? 0.25 : 1
    const delta = ((drag.current.y - e.clientY) / dragDistance) * (maxValue - minValue) * fine
    set(drag.current.v + delta)
  }
  const end = () => { drag.current = null; setDragging(false) }

  return (
    <Slider
      {...props}
      ref={rootRef}
      value={current}
      onChange={set}
      minValue={minValue}
      maxValue={maxValue}
      step={step}
      formatOptions={formatOptions}
      isDisabled={isDisabled}
      className={(rp) => cn("group/knob inline-flex flex-col items-center gap-2 data-[disabled]:opacity-50", typeof className === "function" ? className(rp) : className)}
    >
      <div
        className="relative touch-none select-none"
        style={{ width: size, height: size, cursor: isDisabled ? "not-allowed" : dragging ? "grabbing" : "grab" }}
        onPointerDown={onPointerDown}
        onPointerMove={onPointerMove}
        onPointerUp={end}
        onPointerCancel={end}
        onDoubleClick={() => set(defaultValue ?? minValue)}
      >
        <svg width={size} height={size} viewBox={\`0 0 \${size} \${size}\`} aria-hidden className="absolute inset-0 overflow-visible">
          <path d={arc(c, c, r, START, START + SWEEP)} fill="none" strokeWidth={stroke} strokeLinecap="round" className="stroke-muted" />
          {pct > 0.001 ? (
            <path d={arc(c, c, r, START, angle)} fill="none" strokeWidth={stroke} strokeLinecap="round" className={cn("stroke-primary transition-[stroke] group-data-[disabled]/knob:stroke-muted-foreground", arcClassName)} />
          ) : null}
        </svg>
        <div
          className={cn(
            "absolute rounded-full border bg-gradient-to-b from-card to-muted shadow-md transition-[box-shadow,transform] duration-150",
            "group-has-[[data-focus-visible]]/knob:ring-[3px] group-has-[[data-focus-visible]]/knob:ring-ring/50",
            dragging && "scale-[0.97] shadow-sm",
          )}
          style={{ inset: stroke + size * 0.08, transform: \`rotate(\${angle}deg)\` }}
        >
          <span className="absolute left-1/2 top-[8%] h-[22%] w-[3px] -translate-x-1/2 rounded-full bg-foreground/80" />
        </div>
        {showValue ? (
          <SliderOutput className="pointer-events-none absolute inset-0 flex items-center justify-center pt-[38%] text-[11px] font-semibold tabular-nums text-foreground/80">
            {fmt.format(current)}
          </SliderOutput>
        ) : null}
        {/* Invisible track + thumb provide the accessible slider and keyboard support; pointer input is handled above. */}
        <SliderTrack className="pointer-events-none absolute inset-0 opacity-0">
          <SliderThumb className="pointer-events-none size-px" />
        </SliderTrack>
      </div>
      {label ? <Label className="text-xs font-medium text-muted-foreground">{label}</Label> : null}
    </Slider>
  )
}
`;export{e as default};