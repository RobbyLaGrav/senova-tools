var e=`// SPDX-License-Identifier: MIT
// Copyright (c) 2026 Senova Systems LLC and contributors
"use client"
import * as React from "react"
import { useInView } from "@/hooks/use-in-view"
import { cn } from "@/lib/utils"

export interface NumberTickerProps extends Omit<React.ComponentProps<"span">, "children"> {
  /** The number to count to. Changing it animates from the current value. */
  value: number
  /** Starting value for the first animation. Default 0. */
  from?: number
  /** Animation length in ms. Default 1800. */
  duration?: number
  /** Delay before the first animation, in ms. */
  delay?: number
  /** Intl.NumberFormat options: currency, percent, compact, fraction digits. */
  format?: Intl.NumberFormatOptions
  locale?: string
  /** Wait until scrolled into view before animating. Default true. */
  startOnView?: boolean
}

const decimalsOf = (n: number) => {
  const s = String(n)
  if (s.includes("e-")) return Math.min(20, Number(s.split("e-")[1]))
  return s.includes(".") ? s.split(".")[1]!.length : 0
}

const easeOutExpo = (t: number) => (t === 1 ? 1 : 1 - Math.pow(2, -10 * t))

/**
 * Animated number that counts up (or down) to \`value\` with an ease-out curve once it scrolls into view.
 * Uses tabular figures so width stays stable; screen readers get the final value only. Honours reduced motion.
 */
export function NumberTicker({ value, from = 0, duration = 1800, delay = 0, format, locale, startOnView = true, className, ...props }: NumberTickerProps) {
  const [ref, inView] = useInView<HTMLSpanElement>({ once: true, amount: 0.5 })
  const [display, setDisplay] = React.useState(from)
  const current = React.useRef(from)
  const fmt = React.useMemo(() => new Intl.NumberFormat(locale, format), [locale, JSON.stringify(format)]) // eslint-disable-line react-hooks/exhaustive-deps
  const active = !startOnView || inView

  React.useEffect(() => {
    if (!active) return
    const start = current.current
    if (start === value) return
    if (window.matchMedia("(prefers-reduced-motion: reduce)").matches) { current.current = value; setDisplay(value); return }
    let frame = 0
    let t0 = 0
    const step = (now: number) => {
      if (!t0) t0 = now
      const p = Math.min(1, (now - t0) / duration)
      const v = start + (value - start) * easeOutExpo(p)
      current.current = v
      setDisplay(v)
      if (p < 1) frame = requestAnimationFrame(step)
      else current.current = value
    }
    const timer = setTimeout(() => { frame = requestAnimationFrame(step) }, current.current === from ? delay : 0)
    return () => { clearTimeout(timer); cancelAnimationFrame(frame) }
  }, [active, value, duration, delay, from])

  // Round in-between frames to the precision of the target so "1,675.079" never flashes by.
  const places = Math.min(format?.maximumFractionDigits ?? decimalsOf(value), 20)
  const shown = display === value ? value : Number(display.toFixed(places))
  return (
    <span ref={ref} data-slot="number-ticker" className={cn("inline-block tabular-nums tracking-tight", className)} {...props}>
      <span aria-hidden>{fmt.format(shown)}</span>
      <span className="sr-only">{fmt.format(value)}</span>
    </span>
  )
}
`;export{e as default};