var e=`// SPDX-License-Identifier: MIT
// Copyright (c) 2026 Senova Systems LLC and contributors
"use client"
import * as React from "react"
import { mergeProps, useFocusRing } from "react-aria"
import { cn } from "@/lib/utils"
import { useControllableState } from "@/hooks/use-controllable-state"
import { usePrefersReducedMotion } from "@/hooks/use-media-query"

export type WheelValue = string | number

export interface WheelOption<T extends WheelValue = WheelValue> {
  value: T
  label: React.ReactNode
  /** Text read by screen readers when \`label\` is not a string. */
  textValue?: string
  isDisabled?: boolean
}

const WheelContext = React.createContext({ rowHeight: 36, visibleRows: 5 })

export interface WheelColumnProps<T extends WheelValue = WheelValue> {
  options: WheelOption<T>[]
  value?: T
  defaultValue?: T
  /** Called when the wheel settles on a new option (after a swipe, wheel, drag, click or key press). */
  onChange?: (value: T) => void
  /** Required: names the column for screen readers, e.g. "Hour". */
  "aria-label": string
  /** Text alignment of the options. Default "center". */
  align?: "start" | "center" | "end"
  /** Column width (CSS length). Defaults to sharing the space equally. */
  width?: number | string
  isDisabled?: boolean
  className?: string
}

const textOf = (o: WheelOption | undefined) => (o ? (o.textValue ?? (typeof o.label === "string" || typeof o.label === "number" ? String(o.label) : String(o.value))) : "")

/**
 * One scrolling column of a WheelPicker, announced as a spinbutton. Swipe, scroll, drag or click to choose;
 * Arrow Up/Down step, Page Up/Down jump five, Home/End go to the ends. Snaps to the centre row on release.
 */
export function WheelColumn<T extends WheelValue>({ options, value, defaultValue, onChange, "aria-label": ariaLabel, align = "center", width, isDisabled, className }: WheelColumnProps<T>) {
  const { rowHeight: rh, visibleRows } = React.useContext(WheelContext)
  const [current, setCurrent] = useControllableState<T | undefined>({ value, defaultValue: defaultValue ?? options[0]?.value, onChange: onChange as (v: T | undefined) => void })
  const index = Math.max(0, options.findIndex((o) => o.value === current))
  const scroller = React.useRef<HTMLDivElement>(null)
  const items = React.useRef<(HTMLDivElement | null)[]>([])
  const reduced = usePrefersReducedMotion()
  const { focusProps, isFocusVisible } = useFocusRing()
  const pad = (rh * (visibleRows - 1)) / 2
  const dragging = React.useRef<{ y: number; top: number; t: number; v: number; moved: boolean } | null>(null)
  const settleTimer = React.useRef<number>(0)
  const lastPointer = React.useRef("")
  const frame = React.useRef(0)

  /** Tilt, shrink and fade each row by its distance from the centre. Direct DOM writes: this runs on every scroll frame. */
  const paint = React.useCallback(() => {
    const el = scroller.current
    if (!el) return
    const pos = el.scrollTop / rh
    const limit = visibleRows / 2 + 1
    items.current.forEach((item, i) => {
      if (!item) return
      const o = i - pos
      const a = Math.abs(o)
      if (a > limit) {
        item.style.opacity = "0"
        return
      }
      item.style.transform = \`rotateX(\${(-o * 18).toFixed(2)}deg) scale(\${(1 - Math.min(a, 3) * 0.06).toFixed(3)})\`
      item.style.opacity = String(Math.max(0.12, 1 - a * 0.32).toFixed(3))
      item.dataset.center = a < 0.5 ? "true" : "false"
    })
  }, [rh, visibleRows])

  const nearestEnabled = React.useCallback(
    (i: number) => {
      const clamp = (n: number) => Math.min(options.length - 1, Math.max(0, n))
      i = clamp(i)
      if (!options[i]?.isDisabled) return i
      for (let d = 1; d < options.length; d++) {
        if (options[i + d] && !options[i + d]!.isDisabled) return i + d
        if (options[i - d] && !options[i - d]!.isDisabled) return i - d
      }
      return i
    },
    [options],
  )

  const scrollToIndex = React.useCallback(
    (i: number, smooth = true) => {
      const el = scroller.current
      if (!el) return
      el.scrollTo({ top: i * rh, behavior: smooth && !reduced ? "smooth" : "auto" })
    },
    [rh, reduced],
  )

  const commit = React.useCallback(
    (i: number) => {
      const j = nearestEnabled(i)
      const opt = options[j]
      if (!opt) return
      if (opt.value !== current) setCurrent(opt.value)
      return j
    },
    [nearestEnabled, options, current, setCurrent],
  )

  // Settle: once scrolling stops, snap to the nearest enabled row and report it.
  const settle = React.useCallback(() => {
    const el = scroller.current
    if (!el || dragging.current) return
    const i = Math.round(el.scrollTop / rh)
    const j = commit(i)
    if (j != null && Math.abs(el.scrollTop - j * rh) > 1) scrollToIndex(j)
  }, [rh, commit, scrollToIndex])

  const onScroll = () => {
    cancelAnimationFrame(frame.current)
    frame.current = requestAnimationFrame(paint)
    window.clearTimeout(settleTimer.current)
    settleTimer.current = window.setTimeout(settle, 140)
  }

  // First paint at the selected row, then follow outside changes (keyboard, controlled value).
  const mountedRef = React.useRef(false)
  React.useLayoutEffect(() => {
    const el = scroller.current
    if (!el) return
    if (!mountedRef.current) {
      mountedRef.current = true
      el.scrollTop = index * rh
      paint()
      return
    }
    if (!dragging.current && Math.round(el.scrollTop / rh) !== index) scrollToIndex(index)
  }, [index, rh, paint, scrollToIndex])

  React.useEffect(
    () => () => {
      cancelAnimationFrame(frame.current)
      window.clearTimeout(settleTimer.current)
    },
    [],
  )

  const step = (delta: number) => {
    if (isDisabled) return
    let i = Math.min(options.length - 1, Math.max(0, index + delta))
    // Skip disabled rows in the direction of travel.
    while (options[i]?.isDisabled && i > 0 && i < options.length - 1) i += Math.sign(delta) || 1
    commit(i)
  }

  const onKeyDown = (e: React.KeyboardEvent) => {
    const map: Record<string, () => void> = {
      ArrowUp: () => step(1),
      ArrowDown: () => step(-1),
      PageUp: () => step(5),
      PageDown: () => step(-5),
      Home: () => commit(0),
      End: () => commit(options.length - 1),
    }
    const fn = map[e.key]
    if (fn) {
      e.preventDefault()
      fn()
    }
  }

  // Mouse drag with momentum (touch and trackpads use native scrolling, which already has momentum and snap).
  const onPointerDown = (e: React.PointerEvent<HTMLDivElement>) => {
    lastPointer.current = e.pointerType
    if (e.pointerType !== "mouse" || e.button !== 0 || isDisabled) return
    const el = e.currentTarget
    dragging.current = { y: e.clientY, top: el.scrollTop, t: performance.now(), v: 0, moved: false }
    el.setPointerCapture(e.pointerId)
  }
  const onPointerMove = (e: React.PointerEvent<HTMLDivElement>) => {
    const d = dragging.current
    if (!d) return
    const el = e.currentTarget
    const dy = e.clientY - d.y
    if (!d.moved && Math.abs(dy) < 4) return
    if (!d.moved) {
      d.moved = true
      el.style.scrollSnapType = "none"
    }
    const now = performance.now()
    const prev = el.scrollTop
    el.scrollTop = d.top - dy
    const dt = Math.max(1, now - d.t)
    d.v = 0.8 * ((el.scrollTop - prev) / dt) + 0.2 * d.v
    d.t = now
  }
  const onPointerUp = (e: React.PointerEvent<HTMLDivElement>) => {
    const d = dragging.current
    if (!d) return
    dragging.current = null
    const el = e.currentTarget
    if (!d.moved) {
      // A click: choose the row under the pointer.
      const rect = el.getBoundingClientRect()
      const offset = Math.round((e.clientY - (rect.top + rect.height / 2)) / rh)
      commit(index + offset)
      return
    }
    const projected = el.scrollTop + d.v * (reduced ? 0 : 280)
    const j = nearestEnabled(Math.round(projected / rh))
    el.style.scrollSnapType = ""
    scrollToIndex(j)
    commit(j)
  }

  // Touch and pen taps arrive as clicks (mouse clicks are handled in onPointerUp).
  const onClick = (e: React.MouseEvent<HTMLDivElement>) => {
    if (lastPointer.current === "mouse" || isDisabled) return
    const rect = e.currentTarget.getBoundingClientRect()
    commit(index + Math.round((e.clientY - (rect.top + rect.height / 2)) / rh))
  }

  const valueText = textOf(options[index])

  return (
    <div
      {...mergeProps(focusProps, { onKeyDown })}
      role="spinbutton"
      tabIndex={isDisabled ? -1 : 0}
      aria-label={ariaLabel}
      aria-valuenow={index}
      aria-valuemin={0}
      aria-valuemax={options.length - 1}
      aria-valuetext={valueText}
      aria-disabled={isDisabled || undefined}
      data-focus-visible={isFocusVisible || undefined}
      className={cn(
        "relative min-w-0 flex-1 rounded-lg outline-none [perspective:520px]",
        "data-[focus-visible]:ring-2 data-[focus-visible]:ring-ring",
        isDisabled && "pointer-events-none opacity-50",
        className,
      )}
      style={width != null ? { flex: "none", width } : undefined}
    >
      <div
        ref={scroller}
        onScroll={onScroll}
        onPointerDown={onPointerDown}
        onPointerMove={onPointerMove}
        onPointerUp={onPointerUp}
        onPointerCancel={onPointerUp}
        onClick={onClick}
        className="snap-y snap-mandatory overflow-y-auto overscroll-contain [scrollbar-width:none] [&::-webkit-scrollbar]:hidden"
        style={{ height: rh * visibleRows, paddingTop: pad, paddingBottom: pad }}
      >
        {options.map((o, i) => (
          <div
            key={String(o.value)}
            ref={(n) => {
              items.current[i] = n
            }}
            aria-hidden
            data-disabled={o.isDisabled || undefined}
            className={cn(
              "flex snap-center select-none items-center whitespace-nowrap px-2.5 text-[17px] tabular-nums text-muted-foreground transition-colors duration-150 will-change-transform [backface-visibility:hidden]",
              "data-[center=true]:font-medium data-[center=true]:text-foreground data-[disabled]:text-muted-foreground/45",
              align === "start" ? "justify-start" : align === "end" ? "justify-end" : "justify-center",
            )}
            style={{ height: rh }}
          >
            {o.label}
          </div>
        ))}
      </div>
    </div>
  )
}

export interface WheelPickerProps<T extends WheelValue = WheelValue> extends Omit<React.ComponentProps<"div">, "onChange" | "defaultValue"> {
  /** Visible label above the wheel; also names the group. */
  label?: React.ReactNode
  /** Row height in px. Default 36. */
  rowHeight?: number
  /** Odd number of visible rows. Default 5. */
  visibleRows?: number
  /** Single-column shorthand: options, value, defaultValue, onChange (instead of WheelColumn children). */
  options?: WheelOption<T>[]
  value?: T
  defaultValue?: T
  onChange?: (value: T) => void
  /** Columns (WheelColumn), or nothing when using the single-column shorthand. */
  children?: React.ReactNode
}

/**
 * An iOS-style scroll-snap wheel picker for phones: one or more WheelColumn children over a shared highlight band.
 * Pass \`options\`/\`value\`/\`onChange\` for a single column. Each column is a keyboard spinbutton; prefer Select on desktop forms.
 */
export function WheelPicker<T extends WheelValue>({ label, rowHeight = 36, visibleRows = 5, options, value, defaultValue, onChange, children, className, "aria-label": ariaLabel, ...props }: WheelPickerProps<T>) {
  const id = React.useId()
  const rows = visibleRows % 2 ? visibleRows : visibleRows + 1
  const ctx = React.useMemo(() => ({ rowHeight, visibleRows: rows }), [rowHeight, rows])
  return (
    <WheelContext.Provider value={ctx}>
      <div {...props} role="group" aria-labelledby={label ? \`\${id}-l\` : undefined} aria-label={label ? undefined : ariaLabel} className={cn("flex flex-col gap-2", className)}>
        {label ? <span id={\`\${id}-l\`} className="text-sm font-medium text-foreground">{label}</span> : null}
        <div className="relative flex items-stretch gap-1 px-1" style={{ height: rowHeight * rows }}>
          <div aria-hidden className="pointer-events-none absolute inset-x-0 top-1/2 -translate-y-1/2 rounded-lg bg-muted" style={{ height: rowHeight }} />
          <div className="relative flex flex-1 items-stretch gap-1">
            {children ?? (options ? <WheelColumn options={options} value={value} defaultValue={defaultValue} onChange={onChange} aria-label={ariaLabel ?? (typeof label === "string" ? label : "Value")} /> : null)}
          </div>
        </div>
      </div>
    </WheelContext.Provider>
  )
}

export interface TimeWheelValue {
  /** 0–23. */
  hour: number
  /** 0–59. */
  minute: number
}

export interface TimeWheelProps extends Omit<WheelPickerProps<string>, "options" | "value" | "defaultValue" | "onChange" | "children"> {
  value?: TimeWheelValue
  defaultValue?: TimeWheelValue
  onChange?: (value: TimeWheelValue) => void
  /** 12 (with an AM/PM column, default) or 24. */
  hourCycle?: 12 | 24
  /** Minute increments. Default 5. */
  minuteStep?: number
  /** Disable times before or after these bounds (inclusive), e.g. opening hours. */
  minTime?: TimeWheelValue
  maxTime?: TimeWheelValue
}

const pad2 = (n: number) => String(n).padStart(2, "0")

/** A ready-made hour / minute (/ AM-PM) WheelPicker. Values are 24-hour \`{ hour, minute }\`; minutes snap to \`minuteStep\`. */
export function TimeWheel({ value, defaultValue, onChange, hourCycle = 12, minuteStep = 5, minTime, maxTime, ...props }: TimeWheelProps) {
  const [time, setTime] = useControllableState<TimeWheelValue>({ value, defaultValue: defaultValue ?? { hour: 9, minute: 0 }, onChange })
  const minute = Math.min(59, Math.round(time.minute / minuteStep) * minuteStep)
  const toMin = (t: TimeWheelValue) => t.hour * 60 + t.minute
  const outOfRange = (h: number, m: number) => (minTime && h * 60 + m < toMin(minTime)) || (maxTime && h * 60 + m > toMin(maxTime)) || false
  const isPm = time.hour >= 12
  const h12 = time.hour % 12 === 0 ? 12 : time.hour % 12

  const hours: WheelOption<string>[] =
    hourCycle === 12
      ? Array.from({ length: 12 }, (_, i) => {
          const h = i + 1
          const h24 = (h % 12) + (isPm ? 12 : 0)
          return { value: String(h), label: String(h), isDisabled: outOfRange(h24, 0) && outOfRange(h24, 59) }
        })
      : Array.from({ length: 24 }, (_, h) => ({ value: String(h), label: pad2(h), isDisabled: outOfRange(h, 0) && outOfRange(h, 59) }))
  const minutes: WheelOption<string>[] = Array.from({ length: Math.ceil(60 / minuteStep) }, (_, i) => {
    const m = i * minuteStep
    return { value: String(m), label: pad2(m), isDisabled: outOfRange(time.hour, m) }
  })
  const periods: WheelOption<string>[] = [
    { value: "AM", label: "AM", isDisabled: outOfRange(h12 % 12, minute) },
    { value: "PM", label: "PM", isDisabled: outOfRange((h12 % 12) + 12, minute) },
  ]

  const set = (hour: number, m: number) => setTime({ hour, minute: m })
  return (
    <WheelPicker aria-label="Time" {...props}>
      <WheelColumn
        aria-label="Hour"
        options={hours}
        value={String(hourCycle === 12 ? h12 : time.hour)}
        onChange={(v) => set(hourCycle === 12 ? (Number(v) % 12) + (isPm ? 12 : 0) : Number(v), minute)}
        align={hourCycle === 12 ? "end" : "center"}
      />
      <WheelColumn aria-label="Minute" options={minutes} value={String(minute)} onChange={(v) => set(time.hour, Number(v))} align={hourCycle === 12 ? "center" : "center"} />
      {hourCycle === 12 ? (
        <WheelColumn aria-label="AM or PM" options={periods} value={isPm ? "PM" : "AM"} onChange={(v) => set((time.hour % 12) + (v === "PM" ? 12 : 0), minute)} align="start" />
      ) : null}
    </WheelPicker>
  )
}
`;export{e as default};