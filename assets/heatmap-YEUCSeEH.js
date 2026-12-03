var e=`// SPDX-License-Identifier: MIT
// Copyright (c) 2026 Senova Systems LLC and contributors
"use client"
import * as React from "react"
import { cn } from "@/lib/utils"
import { ChartTable, ChartTooltip, formatValue, useElementSize, type ValueFormat } from "@/components/ui/chart"

interface HeatmapBaseProps extends Omit<React.ComponentProps<"div">, "children"> {
  /** Base colour of the scale (token var). Default chart-3. */
  color?: string
  valueFormat?: ValueFormat
  /** Accessible name. */
  label?: string
  /** Show the "Less ▢▢▢▢ More" legend. Default true. */
  showLegend?: boolean
}

export interface HeatmapCalendarProps extends HeatmapBaseProps {
  mode?: "calendar"
  /** Daily values; dates as "YYYY-MM-DD". Missing days count as 0. */
  values: { date: string; value: number }[]
  /** Last day shown ("YYYY-MM-DD"). Defaults to the latest date in values. */
  endDate?: string
  /** Weeks to show. Default 53 (a year). */
  weeks?: number
  /** Noun for tooltips: "12 contributions on Tue, Nov 4". Default "contributions". */
  unit?: string
}

export interface HeatmapMatrixProps extends HeatmapBaseProps {
  mode: "matrix"
  rows: string[]
  columns: string[]
  /** values[row][column] */
  values: number[][]
  /** Print values inside cells. */
  showValues?: boolean
  /** Cell height in px. Default 32. */
  cellHeight?: number
}

export type HeatmapProps = HeatmapCalendarProps | HeatmapMatrixProps

const DAY = 86400000
const MONTHS = ["Jan", "Feb", "Mar", "Apr", "May", "Jun", "Jul", "Aug", "Sep", "Oct", "Nov", "Dec"]
const WEEKDAYS = ["Sun", "Mon", "Tue", "Wed", "Thu", "Fri", "Sat"]

const parse = (s: string) => {
  const [y, m, d] = s.split("-").map(Number)
  return Date.UTC(y!, (m ?? 1) - 1, d ?? 1)
}
const iso = (t: number) => new Date(t).toISOString().slice(0, 10)

function levelColor(color: string, level: number, levels = 4) {
  if (level <= 0) return "var(--color-muted)"
  const pct = Math.round(22 + (78 * (level - 1)) / Math.max(1, levels - 1))
  return \`color-mix(in oklab, \${color} \${pct}%, transparent)\`
}

function scaleColor(color: string, t: number) {
  const pct = Math.round(10 + 90 * Math.max(0, Math.min(1, t)))
  return \`color-mix(in oklab, \${color} \${pct}%, transparent)\`
}

function Legend({ color, className }: { color: string; className?: string }) {
  return (
    <div className={cn("flex items-center gap-1.5 text-[11px] text-muted-foreground", className)} aria-hidden>
      <span>Less</span>
      {[0, 1, 2, 3, 4].map((l) => (
        <span key={l} className="size-2.5 rounded-[3px]" style={{ background: levelColor(color, l) }} />
      ))}
      <span>More</span>
    </div>
  )
}

/** Grid keyboard navigation: arrows move by cell, Home/End jump, Escape clears. */
function useGridNav(rows: number, cols: number, isValid: (r: number, c: number) => boolean) {
  const [cell, setCell] = React.useState<[number, number] | null>(null)
  const onKeyDown = (e: React.KeyboardEvent) => {
    const moves: Record<string, [number, number]> = { ArrowUp: [-1, 0], ArrowDown: [1, 0], ArrowLeft: [0, -1], ArrowRight: [0, 1] }
    if (e.key === "Escape") return setCell(null)
    let next: [number, number] | null = null
    if (moves[e.key]) {
      const [dr, dc] = moves[e.key]!
      const [r, c] = cell ?? [0, cols - 1]
      next = cell ? [Math.max(0, Math.min(rows - 1, r + dr)), Math.max(0, Math.min(cols - 1, c + dc))] : [r, c]
    } else if (e.key === "Home") next = [cell?.[0] ?? 0, 0]
    else if (e.key === "End") next = [cell?.[0] ?? 0, cols - 1]
    if (!next) return
    e.preventDefault()
    if (isValid(next[0], next[1])) setCell(next)
  }
  return { cell, setCell, onKeyDown }
}

function CalendarHeatmap({ values, endDate, weeks = 53, unit = "contributions", color = "var(--color-chart-3)", valueFormat = "number", label = "Activity calendar", showLegend = true, className, ...props }: HeatmapCalendarProps) {
  const [ref, size] = useElementSize<HTMLDivElement>()
  const map = React.useMemo(() => new Map(values.map((v) => [v.date, v.value])), [values])
  const end = endDate ? parse(endDate) : values.length ? Math.max(...values.map((v) => parse(v.date))) : parse("2026-01-01")
  const endDow = new Date(end).getUTCDay()
  const start = end - (weeks * 7 - 1 - (6 - endDow)) * DAY
  const days = React.useMemo(() => {
    const out: { t: number; date: string; value: number; col: number; row: number }[] = []
    for (let t = start, i = 0; t <= end; t += DAY, i++) {
      const date = iso(t)
      out.push({ t, date, value: map.get(date) ?? 0, col: Math.floor(i / 7), row: new Date(t).getUTCDay() })
    }
    return out
  }, [start, end, map])
  const nonZero = days.map((d) => d.value).filter((v) => v > 0).sort((a, b) => a - b)
  const q = (p: number) => nonZero[Math.min(nonZero.length - 1, Math.floor(p * nonZero.length))] ?? 0
  const cuts = [q(0.25), q(0.5), q(0.75)]
  const level = (v: number) => (v <= 0 ? 0 : v <= cuts[0]! ? 1 : v <= cuts[1]! ? 2 : v <= cuts[2]! ? 3 : 4)
  const total = days.reduce((a, d) => a + d.value, 0)
  const cols = Math.ceil(days.length / 7)
  const byPos = (r: number, c: number) => days[c * 7 + r - (days[0]?.row ?? 0)]
  const nav = useGridNav(7, cols, (r, c) => byPos(r, c) != null)

  const left = 30
  const top = 18
  const gap = 3
  const cellSize = size.width ? Math.max(6, Math.min(16, Math.floor((size.width - left) / cols) - gap)) : 11
  const pitch = cellSize + gap
  const gridW = left + cols * pitch
  const gridH = top + 7 * pitch
  const activeDay = nav.cell ? byPos(nav.cell[0], nav.cell[1]) : undefined
  const fmtDate = (t: number) => new Date(t).toLocaleDateString("en-US", { weekday: "short", month: "short", day: "numeric", year: "numeric", timeZone: "UTC" })

  const monthLabels: { col: number; text: string }[] = []
  days.forEach((d) => {
    if (new Date(d.t).getUTCDate() !== 1) return
    const last = monthLabels[monthLabels.length - 1]
    if (last && d.col - last.col < 3) return
    if (d.col > cols - 2) return
    monthLabels.push({ col: d.col, text: MONTHS[new Date(d.t).getUTCMonth()]! })
  })
  const best = days.reduce((a, d) => (d.value > a.value ? d : a), days[0]!)

  return (
    <div {...props} className={cn("flex w-full min-w-0 flex-col gap-3", className)}>
      <div
        ref={ref}
        tabIndex={0}
        role="group"
        aria-label={\`\${label}. \${formatValue(total, valueFormat)} \${unit} from \${fmtDate(start)} to \${fmtDate(end)}. Busiest day \${fmtDate(best.t)} with \${formatValue(best.value, valueFormat)}. Use arrow keys to inspect days.\`}
        onKeyDown={nav.onKeyDown}
        onBlur={() => nav.setCell(null)}
        onPointerLeave={() => nav.setCell(null)}
        className="relative w-full rounded-md outline-none focus-visible:ring-2 focus-visible:ring-ring focus-visible:ring-offset-4 focus-visible:ring-offset-background"
        style={{ height: gridH }}
      >
        <svg width={gridW} height={gridH} className="block overflow-visible" aria-hidden>
          {monthLabels.map((m) => (
            <text key={m.col} x={left + m.col * pitch} y={10} className="fill-muted-foreground text-[11px]">
              {m.text}
            </text>
          ))}
          {[1, 3, 5].map((r) => (
            <text key={r} x={0} y={top + r * pitch + cellSize / 2} dy="0.32em" className="fill-muted-foreground text-[10px]">
              {WEEKDAYS[r]}
            </text>
          ))}
          {days.map((d) => {
            const on = activeDay === d
            return (
              <rect
                key={d.date}
                x={left + d.col * pitch}
                y={top + d.row * pitch}
                width={cellSize}
                height={cellSize}
                rx={Math.min(3, cellSize / 4)}
                style={{ fill: levelColor(color, level(d.value)) }}
                className={cn("transition-[stroke-width] duration-100", on ? "stroke-foreground" : "stroke-foreground/5")}
                strokeWidth={on ? 1.5 : 0.5}
                onPointerEnter={() => nav.setCell([d.row, d.col])}
              />
            )
          })}
        </svg>
        {activeDay ? (
          <ChartTooltip
            x={left + activeDay.col * pitch + cellSize / 2}
            y={top + activeDay.row * pitch + cellSize / 2}
            containerWidth={size.width}
            containerHeight={gridH}
            title={fmtDate(activeDay.t)}
            items={[{ label: unit.charAt(0).toUpperCase() + unit.slice(1), value: formatValue(activeDay.value, valueFormat), color: levelColor(color, level(activeDay.value)), shape: "square" }]}
          />
        ) : null}
      </div>
      <div className="flex flex-wrap items-center justify-between gap-2" style={{ maxWidth: gridW }}>
        <p className="text-xs text-muted-foreground">
          <span className="font-medium tabular-nums text-foreground">{formatValue(total, valueFormat)}</span> {unit} {weeks >= 52 ? "in the last year" : \`in the last \${weeks} weeks\`}
        </p>
        {showLegend ? <Legend color={color} /> : null}
      </div>
      <div className="sr-only" aria-live="polite">
        {activeDay ? \`\${fmtDate(activeDay.t)}: \${formatValue(activeDay.value, valueFormat)} \${unit}\` : ""}
      </div>
    </div>
  )
}

function MatrixHeatmap({ rows, columns, values, showValues = false, cellHeight = 32, color = "var(--color-chart-1)", valueFormat = "number", label = "Heatmap", showLegend = true, className, ...props }: HeatmapMatrixProps) {
  const [ref, size] = useElementSize<HTMLDivElement>()
  const flat = values.flat()
  const min = Math.min(...flat)
  const max = Math.max(...flat)
  const t = (v: number) => (max === min ? 1 : (v - min) / (max - min))
  const nav = useGridNav(rows.length, columns.length, () => true)
  const left = Math.min(120, Math.max(...rows.map((r) => r.length * 7)) + 12)
  const top = 4
  const bottom = 22
  const gap = 3
  const cellW = size.width ? (size.width - left) / columns.length : 0
  const height = top + rows.length * (cellHeight + gap) + bottom
  const active = nav.cell
  const step = cellW && cellW < 28 ? Math.ceil(28 / cellW) : 1
  const [maxR, maxC] = values.reduce<[number, number]>((best, row, r) => row.reduce<[number, number]>((b, v, c) => (v > values[b[0]]![b[1]]! ? [r, c] : b), best), [0, 0])

  return (
    <div {...props} className={cn("flex w-full min-w-0 flex-col gap-3", className)}>
      <div
        ref={ref}
        tabIndex={0}
        role="group"
        aria-label={\`\${label}. \${rows.length} rows by \${columns.length} columns, values \${formatValue(min, valueFormat)} to \${formatValue(max, valueFormat)}. Highest: \${rows[maxR]}, \${columns[maxC]}. Use arrow keys to inspect cells.\`}
        onKeyDown={nav.onKeyDown}
        onBlur={() => nav.setCell(null)}
        onPointerLeave={() => nav.setCell(null)}
        className="relative w-full rounded-md outline-none focus-visible:ring-2 focus-visible:ring-ring focus-visible:ring-offset-4 focus-visible:ring-offset-background"
        style={{ height }}
      >
        {size.width ? (
          <svg width={size.width} height={height} className="block overflow-visible" aria-hidden>
            {rows.map((r, ri) => (
              <text key={r} x={left - 10} y={top + ri * (cellHeight + gap) + cellHeight / 2} dy="0.32em" textAnchor="end" className={cn("text-[11px]", active?.[0] === ri ? "fill-foreground" : "fill-muted-foreground")}>
                {r}
              </text>
            ))}
            {columns.map((c, ci) =>
              ci % step === 0 ? (
                <text key={c} x={left + ci * cellW + (cellW - gap) / 2} y={height - bottom + 14} textAnchor="middle" className={cn("text-[11px] tabular-nums", active?.[1] === ci ? "fill-foreground" : "fill-muted-foreground")}>
                  {c}
                </text>
              ) : null,
            )}
            {values.map((row, ri) =>
              row.map((v, ci) => {
                const on = active?.[0] === ri && active?.[1] === ci
                const x = left + ci * cellW
                const y = top + ri * (cellHeight + gap)
                return (
                  <g key={\`\${ri}-\${ci}\`} onPointerEnter={() => nav.setCell([ri, ci])}>
                    <rect
                      x={x}
                      y={y}
                      width={Math.max(1, cellW - gap)}
                      height={cellHeight}
                      rx={4}
                      style={{ fill: scaleColor(color, t(v)) }}
                      className={on ? "stroke-foreground" : "stroke-transparent"}
                      strokeWidth={1.5}
                    />
                    {showValues && cellW > 30 ? (
                      <text x={x + (cellW - gap) / 2} y={y + cellHeight / 2} dy="0.32em" textAnchor="middle" className={cn("pointer-events-none text-[10.5px] font-medium tabular-nums", t(v) > 0.55 ? "fill-white" : "fill-foreground/80")}>
                        {formatValue(v, valueFormat)}
                      </text>
                    ) : null}
                  </g>
                )
              }),
            )}
          </svg>
        ) : null}
        {active && size.width ? (
          <ChartTooltip
            x={left + active[1] * cellW + (cellW - gap) / 2}
            y={top + active[0] * (cellHeight + gap) + cellHeight / 2}
            containerWidth={size.width}
            containerHeight={height}
            title={\`\${rows[active[0]]} · \${columns[active[1]]}\`}
            items={[{ label: "Value", value: formatValue(values[active[0]]![active[1]], valueFormat), color: scaleColor(color, t(values[active[0]]![active[1]]!)), shape: "square" }]}
          />
        ) : null}
      </div>
      {showLegend ? (
        <div className="flex items-center justify-end gap-2 text-[11px] tabular-nums text-muted-foreground" aria-hidden>
          <span>{formatValue(min, valueFormat)}</span>
          <span className="h-2 w-28 rounded-full" style={{ background: \`linear-gradient(to right, \${scaleColor(color, 0)}, \${scaleColor(color, 0.5)}, \${scaleColor(color, 1)})\` }} />
          <span>{formatValue(max, valueFormat)}</span>
        </div>
      ) : null}
      <div className="sr-only" aria-live="polite">
        {active ? \`\${rows[active[0]]}, \${columns[active[1]]}: \${formatValue(values[active[0]]![active[1]], valueFormat)}\` : ""}
      </div>
      <ChartTable caption={label} columns={["", ...columns]} rows={rows.map((r, ri) => [r, ...values[ri]!.map((v) => formatValue(v, valueFormat))])} />
    </div>
  )
}

/**
 * Heatmap in two modes: a GitHub-style year calendar (\`values: {date, value}[]\`) or a generic row×column matrix (\`mode="matrix"\`).
 * Every cell has a tooltip and arrow-key inspection. Use a sequential single hue; never encode negative/positive here.
 */
export function Heatmap(props: HeatmapProps) {
  if (props.mode === "matrix") return <MatrixHeatmap {...props} />
  return <CalendarHeatmap {...props} />
}
`;export{e as default};