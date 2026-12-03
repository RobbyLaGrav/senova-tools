var e=`// SPDX-License-Identifier: MIT
// Copyright (c) 2026 Senova Systems LLC and contributors
"use client"
import * as React from "react"
import { ToggleButton } from "react-aria-components"
import { cn, formatCompact, formatCurrency } from "@/lib/utils"

/* ------------------------------------------------------------------ */
/* Types                                                               */
/* ------------------------------------------------------------------ */

/** One row of chart data: an index field (e.g. "month") plus numeric series fields. */
export type ChartDatum = Record<string, string | number | null | undefined>

/** A series is a data key, optionally with a display label and a colour (any CSS colour or token var). */
export interface ChartSeriesConfig {
  key: string
  label?: string
  color?: string
}
export type ChartSeriesInput = string | ChartSeriesConfig

export interface ResolvedSeries {
  key: string
  label: string
  color: string
  index: number
}

/** Value formatting: a preset or your own function. "percent" expects values in 0-100. */
export type ValueFormat = "number" | "compact" | "currency" | "percent" | ((value: number) => string)

/* ------------------------------------------------------------------ */
/* Colour + formatting                                                 */
/* ------------------------------------------------------------------ */

/** The five theme chart colours, as CSS variables. They follow the active theme and dark mode. */
export const CHART_COLORS = [1, 2, 3, 4, 5].map((i) => \`var(--color-chart-\${i})\`)

/** Colour for the nth series. Past five, mixes the palette toward the foreground instead of inventing hues. */
export function chartColor(i: number) {
  const base = CHART_COLORS[i % 5]!
  const cycle = Math.floor(i / 5)
  if (cycle === 0) return base
  return \`color-mix(in oklch, \${base} \${cycle === 1 ? 62 : 38}%, var(--color-muted-foreground))\`
}

/** Normalise \`series\` input into keys, labels and colours. */
export function resolveSeries(series: ChartSeriesInput[]): ResolvedSeries[] {
  return series.map((s, i) => {
    const c = typeof s === "string" ? { key: s } : s
    return { key: c.key, label: c.label ?? humanize(c.key), color: c.color ?? chartColor(i), index: i }
  })
}

function humanize(key: string) {
  const s = key.replace(/[_-]+/g, " ").replace(/([a-z])([A-Z])/g, "$1 $2")
  return s.charAt(0).toUpperCase() + s.slice(1)
}

const numberFmt = new Intl.NumberFormat("en", { maximumFractionDigits: 2 })

/** Format a number with a preset ("number", "compact", "currency", "percent") or a custom function. */
export function formatValue(value: number | null | undefined, format: ValueFormat = "number"): string {
  if (value == null || Number.isNaN(value)) return "–"
  if (typeof format === "function") return format(value)
  switch (format) {
    case "compact":
      return Math.abs(value) < 1000 ? numberFmt.format(value) : formatCompact(value)
    case "currency":
      return (value < 0 ? "−" : "") + (Math.abs(value) >= 1000000 ? "$" + formatCompact(Math.abs(value)) : formatCurrency(Math.abs(value)))
    case "percent":
      return \`\${new Intl.NumberFormat("en", { maximumFractionDigits: 1 }).format(value)}%\`
    default:
      return numberFmt.format(value)
  }
}

/** Axis ticks read best compact: 0 / 10K / 20K. Keeps presets, compacts plain numbers past 10,000. */
export function formatTick(value: number, format: ValueFormat = "number") {
  const sign = value < 0 ? "−" : ""
  const abs = Math.abs(value)
  if (format === "number") return sign + (abs >= 10000 ? formatCompact(abs) : numberFmt.format(abs))
  if (format === "currency") return sign + (abs >= 10000 ? "$" + formatCompact(abs) : formatCurrency(abs))
  return formatValue(value, format)
}

export function toNumber(v: unknown): number | null {
  if (typeof v === "number" && Number.isFinite(v)) return v
  if (typeof v === "string" && v.trim() !== "" && Number.isFinite(Number(v))) return Number(v)
  return null
}

/* ------------------------------------------------------------------ */
/* Scales                                                              */
/* ------------------------------------------------------------------ */

function niceStep(span: number, count: number) {
  const raw = span / Math.max(1, count)
  const mag = 10 ** Math.floor(Math.log10(raw))
  const n = raw / mag
  return (n <= 1 ? 1 : n <= 2 ? 2 : n <= 2.5 ? 2.5 : n <= 5 ? 5 : 10) * mag
}

const clean = (v: number) => parseFloat(v.toFixed(10))

/** Round a domain out to clean numbers and return evenly spaced ticks (0, 250, 500...). */
export function niceTicks(min: number, max: number, count = 5): { min: number; max: number; ticks: number[] } {
  if (!Number.isFinite(min) || !Number.isFinite(max)) return { min: 0, max: 1, ticks: [0, 1] }
  if (min === max) {
    if (min === 0) max = 1
    else if (min > 0) min = 0
    else max = 0
  }
  const step = niceStep(max - min, count)
  const lo = Math.floor(clean(min / step)) * step
  const hi = Math.ceil(clean(max / step)) * step
  const ticks: number[] = []
  for (let v = lo; v <= hi + step / 2; v += step) ticks.push(clean(v))
  return { min: clean(lo), max: clean(hi), ticks }
}

export interface LinearScale {
  (value: number): number
  domain: [number, number]
  range: [number, number]
  ticks: number[]
  invert: (px: number) => number
}

/** Map a numeric domain onto pixels. With \`nice\`, the domain is rounded out and ticks are generated. */
export function linearScale(domain: [number, number], range: [number, number], opts: { nice?: boolean; tickCount?: number } = {}): LinearScale {
  let [d0, d1] = domain
  let ticks: number[]
  if (opts.nice !== false) {
    const n = niceTicks(d0, d1, opts.tickCount ?? 5)
    d0 = n.min
    d1 = n.max
    ticks = n.ticks
  } else {
    ticks = niceTicks(d0, d1, opts.tickCount ?? 5).ticks.filter((t) => t >= d0 && t <= d1)
  }
  const [r0, r1] = range
  const k = d1 === d0 ? 0 : (r1 - r0) / (d1 - d0)
  const scale = ((v: number) => r0 + (v - d0) * k) as LinearScale
  scale.domain = [d0, d1]
  scale.range = range
  scale.ticks = ticks
  scale.invert = (px: number) => (k === 0 ? d0 : d0 + (px - r0) / k)
  return scale
}

export interface BandScale {
  (index: number): number
  bandwidth: number
  step: number
  count: number
  /** Index of the band under a pixel position, clamped. */
  indexAt: (px: number) => number
}

/** Split a pixel range into \`count\` equal bands with inner/outer padding (0-1 of a step). */
export function bandScale(count: number, range: [number, number], paddingInner = 0.25, paddingOuter = 0.12): BandScale {
  const [r0, r1] = range
  const n = Math.max(1, count)
  const step = (r1 - r0) / Math.max(1, n - paddingInner + paddingOuter * 2)
  const bandwidth = step * (1 - paddingInner)
  const start = r0 + step * paddingOuter
  const scale = ((i: number) => start + i * step) as BandScale
  scale.bandwidth = bandwidth
  scale.step = step
  scale.count = count
  scale.indexAt = (px: number) => Math.max(0, Math.min(count - 1, Math.floor((px - start + (step - bandwidth) / 2) / step)))
  return scale
}

/** Evenly spaced points across a range (first and last at the edges). */
export function pointScale(count: number, range: [number, number]) {
  const [r0, r1] = range
  const step = count > 1 ? (r1 - r0) / (count - 1) : 0
  const scale = (i: number) => (count > 1 ? r0 + i * step : (r0 + r1) / 2)
  scale.step = step
  scale.indexAt = (px: number) => (count > 1 ? Math.max(0, Math.min(count - 1, Math.round((px - r0) / step))) : 0)
  return scale
}

/* ------------------------------------------------------------------ */
/* Paths                                                               */
/* ------------------------------------------------------------------ */

export type Point = [number, number]
export type Curve = "monotone" | "linear" | "step"

const f = (n: number) => Math.round(n * 100) / 100

/** Straight segments through the points. */
export function linearPath(points: Point[]) {
  return points.map(([x, y], i) => \`\${i ? "L" : "M"}\${f(x)},\${f(y)}\`).join("")
}

/** Step curve, changing value at the midpoint between points. */
export function stepPath(points: Point[]) {
  if (points.length < 2) return linearPath(points)
  let d = \`M\${f(points[0]![0])},\${f(points[0]![1])}\`
  for (let i = 1; i < points.length; i++) {
    const [x0] = points[i - 1]!
    const [x1, y1] = points[i]!
    const mx = (x0 + x1) / 2
    d += \`H\${f(mx)}V\${f(y1)}H\${f(x1)}\`
  }
  return d
}

/** Smooth monotone-cubic (Fritsch-Carlson) curve: no overshoot past the data, like d3.curveMonotoneX. */
export function monotonePath(points: Point[]) {
  const n = points.length
  if (n < 3) return linearPath(points)
  const dx: number[] = []
  const m: number[] = []
  for (let i = 0; i < n - 1; i++) {
    const h = points[i + 1]![0] - points[i]![0]
    dx.push(h)
    m.push(h === 0 ? 0 : (points[i + 1]![1] - points[i]![1]) / h)
  }
  const t: number[] = [m[0]!]
  for (let i = 1; i < n - 1; i++) {
    const a = m[i - 1]!
    const b = m[i]!
    if (a * b <= 0) t.push(0)
    else {
      const h0 = dx[i - 1]!
      const h1 = dx[i]!
      t.push((3 * (h0 + h1)) / ((2 * h1 + h0) / a + (h1 + 2 * h0) / b))
    }
  }
  t.push(m[n - 2]!)
  let d = \`M\${f(points[0]![0])},\${f(points[0]![1])}\`
  for (let i = 0; i < n - 1; i++) {
    const [x0, y0] = points[i]!
    const [x1, y1] = points[i + 1]!
    const h = dx[i]! / 3
    d += \`C\${f(x0 + h)},\${f(y0 + t[i]! * h)},\${f(x1 - h)},\${f(y1 - t[i + 1]! * h)},\${f(x1)},\${f(y1)}\`
  }
  return d
}

/** Path through points with the chosen curve. */
export function curvePath(points: Point[], curve: Curve = "monotone") {
  return curve === "linear" ? linearPath(points) : curve === "step" ? stepPath(points) : monotonePath(points)
}

/** Closed area between a top line and a bottom line (both left-to-right). */
export function areaPath(top: Point[], bottom: Point[], curve: Curve = "monotone") {
  if (!top.length) return ""
  const back = curvePath([...bottom].reverse(), curve).replace(/^M/, "L")
  return \`\${curvePath(top, curve)}\${back}Z\`
}

/** Rectangle with only the data end rounded (r px), square at the baseline. */
export function barPath(x: number, y: number, w: number, h: number, r: number, end: "top" | "right" | "bottom" | "left" = "top") {
  if (w <= 0 || h <= 0) return ""
  const rr = Math.max(0, Math.min(r, end === "top" || end === "bottom" ? w / 2 : h / 2, end === "top" || end === "bottom" ? h : w))
  const X = f(x), Y = f(y), W = f(w), H = f(h), R = f(rr)
  switch (end) {
    case "top":
      return \`M\${X},\${f(Y + H)}V\${f(Y + R)}Q\${X},\${Y} \${f(X + R)},\${Y}H\${f(X + W - R)}Q\${f(X + W)},\${Y} \${f(X + W)},\${f(Y + R)}V\${f(Y + H)}Z\`
    case "bottom":
      return \`M\${X},\${Y}V\${f(Y + H - R)}Q\${X},\${f(Y + H)} \${f(X + R)},\${f(Y + H)}H\${f(X + W - R)}Q\${f(X + W)},\${f(Y + H)} \${f(X + W)},\${f(Y + H - R)}V\${Y}Z\`
    case "right":
      return \`M\${X},\${Y}H\${f(X + W - R)}Q\${f(X + W)},\${Y} \${f(X + W)},\${f(Y + R)}V\${f(Y + H - R)}Q\${f(X + W)},\${f(Y + H)} \${f(X + W - R)},\${f(Y + H)}H\${X}Z\`
    case "left":
      return \`M\${f(X + W)},\${Y}H\${f(X + R)}Q\${X},\${Y} \${X},\${f(Y + R)}V\${f(Y + H - R)}Q\${X},\${f(Y + H)} \${f(X + R)},\${f(Y + H)}H\${f(X + W)}Z\`
  }
}

/** SVG arc segment (donut slice) from angle a0 to a1 in radians, 0 at 12 o'clock, clockwise. */
export function arcPath(cx: number, cy: number, r0: number, r1: number, a0: number, a1: number): string {
  const span = a1 - a0
  if (span <= 0) return ""
  if (span >= Math.PI * 2 - 1e-6) {
    // full ring: two halves
    const mid = a0 + Math.PI
    return arcPath(cx, cy, r0, r1, a0, mid) + arcPath(cx, cy, r0, r1, mid, a1 - 1e-6)
  }
  const p = (r: number, a: number) => \`\${f(cx + r * Math.sin(a))},\${f(cy - r * Math.cos(a))}\`
  const large = span > Math.PI ? 1 : 0
  if (r0 <= 0) return \`M\${f(cx)},\${f(cy)}L\${p(r1, a0)}A\${f(r1)},\${f(r1)} 0 \${large} 1 \${p(r1, a1)}Z\`
  return \`M\${p(r1, a0)}A\${f(r1)},\${f(r1)} 0 \${large} 1 \${p(r1, a1)}L\${p(r0, a1)}A\${f(r0)},\${f(r0)} 0 \${large} 0 \${p(r0, a0)}Z\`
}

/* ------------------------------------------------------------------ */
/* Hooks                                                               */
/* ------------------------------------------------------------------ */

export const useIsoLayoutEffect = typeof window !== "undefined" ? React.useLayoutEffect : React.useEffect

/** Measure an element's content box with ResizeObserver. Returns 0×0 until mounted (SSR-safe). */
export function useElementSize<T extends HTMLElement = HTMLDivElement>() {
  const ref = React.useRef<T>(null)
  const [size, setSize] = React.useState({ width: 0, height: 0 })
  useIsoLayoutEffect(() => {
    const el = ref.current
    if (!el) return
    const update = (w: number, h: number) => setSize((s) => (Math.abs(s.width - w) < 0.5 && Math.abs(s.height - h) < 0.5 ? s : { width: w, height: h }))
    const r = el.getBoundingClientRect()
    update(r.width, r.height)
    const ro = new ResizeObserver(([entry]) => entry && update(entry.contentRect.width, entry.contentRect.height))
    ro.observe(el)
    return () => ro.disconnect()
  }, [])
  return [ref, size] as const
}

export function prefersReducedMotion() {
  return typeof window !== "undefined" && window.matchMedia?.("(prefers-reduced-motion: reduce)").matches
}

/** Run a Web Animation on an element once, when it mounts. Skipped under reduced motion. */
export function useEnterAnimation<T extends Element>(keyframes: Keyframe[], options: KeyframeAnimationOptions, enabled = true) {
  const ref = React.useRef<T>(null)
  const done = React.useRef(false)
  React.useEffect(() => {
    const el = ref.current
    if (!el || done.current || !enabled || prefersReducedMotion() || typeof el.animate !== "function") return
    done.current = true
    el.animate(keyframes, { easing: "cubic-bezier(0.16, 1, 0.3, 1)", fill: "backwards", ...options })
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [enabled])
  return ref
}

/** A stable, CSS-safe id for gradients and clip paths. */
export function useSafeId(prefix = "c") {
  return prefix + React.useId().replace(/[^a-zA-Z0-9_-]/g, "")
}

/** Track which series are hidden by the legend. Hiding the last visible series is ignored. */
export function useHiddenSeries(keys: string[]) {
  const [hidden, setHidden] = React.useState<Set<string>>(() => new Set())
  const toggle = React.useCallback(
    (key: string) =>
      setHidden((prev) => {
        const next = new Set(prev)
        if (next.has(key)) next.delete(key)
        else if (keys.filter((k) => !next.has(k)).length > 1) next.add(key)
        return next
      }),
    [keys],
  )
  return [hidden, toggle] as const
}

/* ------------------------------------------------------------------ */
/* Layout helpers                                                      */
/* ------------------------------------------------------------------ */

/** Approximate rendered width of 11px tabular text. */
export function textWidth(text: string, px = 11) {
  return text.length * px * 0.6
}

/** Every nth label so x-axis labels never collide. */
export function labelStep(count: number, available: number, labels: string[]) {
  const widest = Math.max(1, ...labels.map((l) => textWidth(l)))
  const fit = Math.max(1, Math.floor(available / (widest + 14)))
  return Math.max(1, Math.ceil(count / fit))
}

/* ------------------------------------------------------------------ */
/* SVG pieces                                                          */
/* ------------------------------------------------------------------ */

const axisText = "fill-muted-foreground text-[11px] tabular-nums"

export interface ChartGridProps {
  /** Pixel y positions of horizontal lines. */
  y?: number[]
  /** Pixel x positions of vertical lines. */
  x?: number[]
  x0: number
  x1: number
  y0: number
  y1: number
}

/** Hairline gridlines, pixel-snapped so they stay crisp. */
export function ChartGrid({ y = [], x = [], x0, x1, y0, y1 }: ChartGridProps) {
  return (
    <g aria-hidden className="stroke-border" shapeRendering="crispEdges">
      {y.map((py, i) => (
        <line key={"y" + i} x1={x0} x2={x1} y1={Math.round(py) + 0.5} y2={Math.round(py) + 0.5} strokeWidth={1} className="transition-[y1,y2] duration-500 ease-out-expo" />
      ))}
      {x.map((px, i) => (
        <line key={"x" + i} y1={y0} y2={y1} x1={Math.round(px) + 0.5} x2={Math.round(px) + 0.5} strokeWidth={1} />
      ))}
    </g>
  )
}

export interface YAxisProps {
  ticks: number[]
  scale: (v: number) => number
  x: number
  format?: ValueFormat
  align?: "left" | "right"
}

/** Value labels for a vertical axis. No axis line: gridlines carry it. */
export function YAxis({ ticks, scale, x, format = "number", align = "left" }: YAxisProps) {
  return (
    <g aria-hidden>
      {ticks.map((t) => (
        <text key={t} x={x} y={scale(t)} dy="0.32em" textAnchor={align === "left" ? "end" : "start"} className={axisText}>
          {formatTick(t, format)}
        </text>
      ))}
    </g>
  )
}

export interface XAxisProps {
  items: { x: number; label: string }[]
  y: number
  /** Keep the first/last label inside the plot instead of centring them on the edge. */
  clampEdges?: { left: number; right: number }
}

/** Category or value labels along the bottom. */
export function XAxis({ items, y, clampEdges }: XAxisProps) {
  return (
    <g aria-hidden>
      {items.map((it, i) => {
        let anchor: "start" | "middle" | "end" = "middle"
        if (clampEdges) {
          const half = textWidth(it.label) / 2
          if (it.x - half < clampEdges.left) anchor = "start"
          else if (it.x + half > clampEdges.right) anchor = "end"
        }
        return (
          <text key={i} x={it.x} y={y} dy="0.71em" textAnchor={anchor} className={axisText}>
            {it.label}
          </text>
        )
      })}
    </g>
  )
}

/* ------------------------------------------------------------------ */
/* Tooltip                                                             */
/* ------------------------------------------------------------------ */

export interface ChartTooltipItem {
  label: string
  value: string
  color?: string
  /** Render the swatch as a line key instead of a dot. */
  shape?: "dot" | "line" | "square"
  muted?: boolean
}

export interface ChartTooltipProps {
  /** Anchor in container pixels. */
  x: number
  y: number
  containerWidth: number
  containerHeight: number
  title?: React.ReactNode
  items: ChartTooltipItem[]
  footer?: React.ReactNode
  visible?: boolean
  className?: string
}

/** Floating tooltip that follows the active point, flips to stay inside the chart, and lists series with colour keys. */
export function ChartTooltip({ x, y, containerWidth, containerHeight, title, items, footer, visible = true, className }: ChartTooltipProps) {
  const ref = React.useRef<HTMLDivElement>(null)
  const [box, setBox] = React.useState({ w: 160, h: 60 })
  useIsoLayoutEffect(() => {
    const el = ref.current
    if (!el) return
    const w = el.offsetWidth
    const h = el.offsetHeight
    setBox((b) => (b.w === w && b.h === h ? b : { w, h }))
  })
  const gap = 14
  let left = x + gap
  if (left + box.w > containerWidth && x - gap - box.w >= -8) left = x - gap - box.w
  left = Math.max(-8, Math.min(left, containerWidth - box.w + 8))
  const top = Math.max(-4, Math.min(y - box.h / 2, containerHeight - box.h + 4))
  return (
    <div
      ref={ref}
      aria-hidden
      style={{ transform: \`translate3d(\${Math.round(left)}px, \${Math.round(top)}px, 0)\` }}
      className={cn(
        "pointer-events-none absolute left-0 top-0 z-10 min-w-36 rounded-lg border bg-popover/95 px-3 py-2 text-xs text-popover-foreground shadow-lg backdrop-blur-sm",
        "transition-[transform,opacity] duration-150 ease-out",
        visible ? "opacity-100" : "opacity-0",
        className,
      )}
    >
      {title != null ? <div className="mb-1.5 font-medium text-foreground">{title}</div> : null}
      <div className="grid gap-1">
        {items.map((it, i) => (
          <div key={i} className={cn("flex items-center gap-2", it.muted && "opacity-50")}>
            {it.color ? <ChartSwatch color={it.color} shape={it.shape} /> : null}
            <span className="text-muted-foreground">{it.label}</span>
            <span className="ml-auto pl-4 font-medium tabular-nums text-foreground">{it.value}</span>
          </div>
        ))}
      </div>
      {footer ? <div className="mt-1.5 border-t pt-1.5 text-muted-foreground">{footer}</div> : null}
    </div>
  )
}

/** Small colour key used in tooltips and legends. */
export function ChartSwatch({ color, shape = "dot", className }: { color: string; shape?: "dot" | "line" | "square"; className?: string }) {
  return (
    <span
      aria-hidden
      style={{ background: color }}
      className={cn("inline-block shrink-0", shape === "line" ? "h-0.5 w-3 rounded-full" : shape === "square" ? "size-2.5 rounded-[3px]" : "size-2 rounded-full", className)}
    />
  )
}

/* ------------------------------------------------------------------ */
/* Legend                                                              */
/* ------------------------------------------------------------------ */

export interface ChartLegendProps {
  items: { key: string; label: string; color: string; detail?: React.ReactNode }[]
  hidden?: Set<string>
  /** Make entries toggle buttons that show/hide their series. */
  onToggle?: (key: string) => void
  onHover?: (key: string | null) => void
  /** Emphasise one entry and fade the rest (e.g. the hovered slice). */
  activeKey?: string | null
  align?: "start" | "center" | "end"
  orientation?: "horizontal" | "vertical"
  className?: string
}

/** Series legend. Pass \`onToggle\` to make each entry a toggle button (aria-pressed). */
export function ChartLegend({ items, hidden, onToggle, onHover, activeKey, align = "end", orientation = "horizontal", className }: ChartLegendProps) {
  return (
    <div
      className={cn(
        "flex gap-x-4 gap-y-1.5 text-xs",
        orientation === "vertical" ? "flex-col" : "flex-wrap",
        orientation === "horizontal" && (align === "start" ? "justify-start" : align === "center" ? "justify-center" : "justify-end"),
        className,
      )}
    >
      {items.map((it) => {
        const off = hidden?.has(it.key) ?? false
        const content = (
          <>
            <span
              aria-hidden
              className="size-2 shrink-0 rounded-full transition-[background-color,box-shadow]"
              style={{ background: off ? "transparent" : it.color, boxShadow: off ? \`inset 0 0 0 1.5px \${it.color}\` : undefined }}
            />
            <span className={cn("truncate text-muted-foreground transition-colors", !off && "group-data-[hovered]:text-foreground")}>{it.label}</span>
            {it.detail != null ? <span className="ml-auto pl-3 font-medium tabular-nums text-foreground">{it.detail}</span> : null}
          </>
        )
        const cls = cn("group flex min-w-0 items-center gap-1.5 rounded-md py-0.5 outline-none transition-opacity duration-200", (off || (activeKey != null && activeKey !== it.key)) && "opacity-50")
        return onToggle ? (
          <ToggleButton
            key={it.key}
            isSelected={!off}
            onChange={() => onToggle(it.key)}
            onHoverStart={() => onHover?.(it.key)}
            onHoverEnd={() => onHover?.(null)}
            aria-label={\`\${it.label}: \${off ? "hidden" : "shown"}\`}
            className={cn(cls, "cursor-default px-1 -mx-1 data-[focus-visible]:ring-2 data-[focus-visible]:ring-ring")}
          >
            {content}
          </ToggleButton>
        ) : (
          <div key={it.key} className={cls} onMouseEnter={() => onHover?.(it.key)} onMouseLeave={() => onHover?.(null)}>
            {content}
          </div>
        )
      })}
    </div>
  )
}

/* ------------------------------------------------------------------ */
/* Accessible data table                                               */
/* ------------------------------------------------------------------ */

export interface ChartTableProps {
  caption: string
  columns: string[]
  rows: (string | number)[][]
}

/** Visually hidden table with the chart's data, for screen readers. */
export function ChartTable({ caption, columns, rows }: ChartTableProps) {
  return (
    // The wrapper (not the table) is visually hidden: a table ignores width: 1px, so a hidden table alone can still widen the page.
    <div className="sr-only">
    <table>
      <caption>{caption}</caption>
      <thead>
        <tr>
          {columns.map((c, i) => (
            <th key={i} scope="col">{c}</th>
          ))}
        </tr>
      </thead>
      <tbody>
        {rows.map((r, i) => (
          <tr key={i}>
            {r.map((c, j) => (j === 0 ? <th key={j} scope="row">{c}</th> : <td key={j}>{c}</td>))}
          </tr>
        ))}
      </tbody>
    </table>
    </div>
  )
}

/* ------------------------------------------------------------------ */
/* Chart shell: sizing, keyboard + pointer interaction, a11y           */
/* ------------------------------------------------------------------ */

export interface ChartSize {
  width: number
  height: number
}

export interface ChartShellProps extends Omit<React.ComponentProps<"div">, "children"> {
  /** Plot height in px. Width follows the container. */
  height: number
  /** Accessible summary read for the chart image. */
  summary: string
  /** Number of items arrow keys step through (points, bars, slices). */
  count: number
  active: number | null
  onActiveChange: (index: number | null) => void
  /** Map a pointer position (container px) to an item index, or null. */
  indexAt?: (x: number, y: number, size: ChartSize) => number | null
  /** Text announced when an item becomes active via keyboard. */
  describe?: (index: number) => string
  legend?: React.ReactNode
  legendPosition?: "top" | "bottom"
  table?: ChartTableProps
  /** SVG content. */
  children: (size: ChartSize) => React.ReactNode
  /** HTML overlay (tooltips, labels) positioned over the plot. */
  overlay?: (size: ChartSize) => React.ReactNode
  /** Render as a fixed-aspect square plot (for radial charts). */
  plotClassName?: string
}

/**
 * The frame every Senova chart uses: a responsive, measured SVG with role="img" and a summary,
 * a focusable plot that arrow keys step through (announced politely), a legend slot and a hidden data table.
 */
export function ChartShell({
  height,
  summary,
  count,
  active,
  onActiveChange,
  indexAt,
  describe,
  legend,
  legendPosition = "top",
  table,
  children,
  overlay,
  className,
  plotClassName,
  ...props
}: ChartShellProps) {
  const [ref, size] = useElementSize<HTMLDivElement>()
  const [announce, setAnnounce] = React.useState("")
  const s = { width: size.width, height }

  const setActive = (i: number | null, viaKeyboard = false) => {
    onActiveChange(i)
    if (viaKeyboard && i != null && describe) setAnnounce(describe(i))
  }

  const onKeyDown = (e: React.KeyboardEvent) => {
    if (!count) return
    const cur = active ?? -1
    let next: number | null = null
    if (e.key === "ArrowRight" || e.key === "ArrowDown") next = Math.min(count - 1, cur + 1)
    else if (e.key === "ArrowLeft" || e.key === "ArrowUp") next = cur < 0 ? count - 1 : Math.max(0, cur - 1)
    else if (e.key === "Home") next = 0
    else if (e.key === "End") next = count - 1
    else if (e.key === "Escape") {
      setActive(null)
      return
    } else return
    e.preventDefault()
    setActive(next, true)
  }

  const onPointer = (e: React.PointerEvent<HTMLDivElement>) => {
    if (!indexAt || !size.width) return
    const r = e.currentTarget.getBoundingClientRect()
    const i = indexAt(e.clientX - r.left, e.clientY - r.top, s)
    if (i !== active) setActive(i)
  }

  return (
    <div {...props} className={cn("relative flex w-full min-w-0 flex-col gap-3", className)}>
      {legend && legendPosition === "top" ? legend : null}
      <div
        ref={ref}
        tabIndex={count ? 0 : undefined}
        role={count ? "group" : undefined}
        aria-label={count ? \`\${summary} Use the arrow keys to inspect values.\` : undefined}
        onKeyDown={onKeyDown}
        onPointerMove={onPointer}
        onPointerDown={onPointer}
        onPointerLeave={(e) => e.pointerType === "mouse" && setActive(null)}
        onBlur={() => setActive(null)}
        style={{ height }}
        className={cn("relative w-full touch-pan-y select-none rounded-md outline-none focus-visible:ring-2 focus-visible:ring-ring focus-visible:ring-offset-4 focus-visible:ring-offset-background", plotClassName)}
      >
        {size.width > 0 ? (
          <>
            <svg role="img" aria-label={summary} width={size.width} height={height} className="block overflow-visible">
              {children(s)}
            </svg>
            {overlay?.(s)}
          </>
        ) : null}
      </div>
      {legend && legendPosition === "bottom" ? legend : null}
      <div className="sr-only" aria-live="polite" aria-atomic>
        {announce}
      </div>
      {table ? <ChartTable {...table} /> : null}
    </div>
  )
}

/* ------------------------------------------------------------------ */
/* Cartesian helpers shared by line, area and bar charts               */
/* ------------------------------------------------------------------ */

export interface CartesianMargins {
  top: number
  right: number
  bottom: number
  left: number
}

/** Margins that leave room for y-axis labels and the x-axis row. */
export function cartesianMargins(opts: { yLabels: string[]; showXAxis: boolean; showYAxis: boolean; xLabelOverhang?: number }): CartesianMargins {
  const yw = opts.showYAxis ? Math.ceil(Math.max(...opts.yLabels.map((l) => textWidth(l)), 8)) + 10 : 0
  return { top: 8, right: Math.max(8, opts.xLabelOverhang ?? 0), bottom: opts.showXAxis ? 26 : 6, left: Math.max(yw, opts.xLabelOverhang ?? 0, 4) }
}

/** Summarise series for screen readers: range, first and last values. */
export function summarizeSeries(label: string, data: ChartDatum[], index: string, series: ResolvedSeries[], format: ValueFormat) {
  if (!data.length) return \`\${label}. No data.\`
  const first = String(data[0]![index] ?? "")
  const last = String(data[data.length - 1]![index] ?? "")
  const parts = series.map((s) => {
    const vals = data.map((d) => toNumber(d[s.key])).filter((v): v is number => v != null)
    if (!vals.length) return \`\${s.label}: no data\`
    return \`\${s.label} ranges from \${formatValue(Math.min(...vals), format)} to \${formatValue(Math.max(...vals), format)}, ending at \${formatValue(vals[vals.length - 1], format)}\`
  })
  return \`\${label}, \${first} to \${last}. \${parts.join(". ")}.\`
}

/** Build the hidden-table props for index-by-series data. */
export function seriesTable(label: string, data: ChartDatum[], index: string, series: ResolvedSeries[], format: ValueFormat): ChartTableProps {
  return {
    caption: label,
    columns: [humanize(index), ...series.map((s) => s.label)],
    rows: data.map((d) => [String(d[index] ?? ""), ...series.map((s) => formatValue(toNumber(d[s.key]), format))]),
  }
}
`;export{e as default};