var e=`// SPDX-License-Identifier: MIT
// Copyright (c) 2026 Senova Systems LLC and contributors
"use client"
import * as React from "react"
import { Cell, Column, Row, Table, TableBody, TableHeader } from "react-aria-components"
import { cn } from "@/lib/utils"
import { ChartTooltip, formatValue, type ChartTooltipItem } from "@/components/ui/chart"
import { SegmentedControl, SegmentedControlItem } from "@/components/ui/segmented-control"

/** One signup cohort: its name, how many joined, and how many were still active in each period (Month 0, 1, 2...). */
export interface Cohort {
  /** e.g. "Apr 2026". */
  label: string
  /** Users who joined in this cohort. */
  size: number
  /** Active users per period; index 0 is the signup period. Leave periods that haven't happened yet out (or null). */
  values: (number | null)[]
}

export type CohortDisplay = "percent" | "count"

export interface CohortTableProps extends Omit<React.ComponentProps<"div">, "children" | "title"> {
  cohorts: Cohort[]
  /** Number of period columns. Defaults to the longest cohort. */
  periods?: number
  /** Column heading for period i. Default "Month i" (shortened to "Mi" when the table is narrow). */
  periodLabel?: (i: number) => string
  /** Short heading for phones. Default "Mi". */
  periodShortLabel?: (i: number) => string
  /** Controlled display mode. */
  display?: CohortDisplay
  defaultDisplay?: CohortDisplay
  onDisplayChange?: (display: CohortDisplay) => void
  /** Show the % / Count switch in the header. Default true. */
  showDisplayToggle?: boolean
  /** Add a size-weighted average row. Default true. */
  showAverage?: boolean
  /** Show the colour scale key under the table. Default true. */
  showLegend?: boolean
  /** Base hue of the sequential scale. Default chart-1. */
  color?: string
  /** Noun for counts in tooltips. Default "users". */
  unit?: string
  /** Heading content shown left of the toggle. */
  title?: React.ReactNode
  /** Accessible name of the grid. */
  label?: string
}

const count = new Intl.NumberFormat("en")
const compact = (v: number) => (v >= 10000 ? formatValue(v, "compact") : count.format(v))

/** Cell fill: the chart hue mixed into the card by retention (0-1). */
function fill(color: string, t: number) {
  const pct = Math.round(6 + 88 * Math.max(0, Math.min(1, t)) ** 0.9)
  return \`color-mix(in oklab, \${color} \${pct}%, var(--color-card))\`
}

/** Light or dark text, picked from the fill's own lightness so it reads in every theme. */
const INK = "oklch(from var(--cell) clamp(0.2, (0.64 - l) * 100, 0.99) 0 0)"

interface ActiveCell {
  row: number // -1 = average row
  col: number
  x: number
  y: number
}

/**
 * Retention cohort heatmap: rows are signup cohorts with their size, columns are periods, cells show % (or counts) on a sequential scale.
 * A React Aria grid, so arrow keys move cell by cell; hover or focus shows the count and %. Future periods stay empty.
 */
export function CohortTable({
  cohorts,
  periods,
  periodLabel = (i) => \`Month \${i}\`,
  periodShortLabel = (i) => \`M\${i}\`,
  display,
  defaultDisplay = "percent",
  onDisplayChange,
  showDisplayToggle = true,
  showAverage = true,
  showLegend = true,
  color = "var(--color-chart-1)",
  unit = "users",
  title,
  label = "Retention by signup cohort",
  className,
  ...props
}: CohortTableProps) {
  const [own, setOwn] = React.useState<CohortDisplay>(defaultDisplay)
  const mode = display ?? own
  const setMode = (d: CohortDisplay) => {
    if (display === undefined) setOwn(d)
    onDisplayChange?.(d)
  }
  const n = periods ?? Math.max(0, ...cohorts.map((c) => c.values.length))
  const cols = Array.from({ length: n }, (_, i) => i)
  const wrapRef = React.useRef<HTMLDivElement>(null)
  const [active, setActive] = React.useState<ActiveCell | null>(null)

  const average = React.useMemo(
    () =>
      cols.map((i) => {
        const reached = cohorts.filter((c) => c.values[i] != null)
        if (!reached.length) return null
        const users = reached.reduce((a, c) => a + (c.values[i] ?? 0), 0)
        const base = reached.reduce((a, c) => a + c.size, 0)
        return { pct: base ? (users / base) * 100 : 0, count: users / reached.length, cohorts: reached.length }
      }),
    // eslint-disable-next-line react-hooks/exhaustive-deps
    [cohorts, n],
  )

  const show = (row: number, col: number, el: Element) => {
    const wrap = wrapRef.current
    if (!wrap) return
    const a = wrap.getBoundingClientRect()
    const b = el.getBoundingClientRect()
    setActive({ row, col, x: b.right - a.left - 4, y: b.top - a.top + b.height / 2 })
  }

  const fromEvent = (target: EventTarget) => {
    const el = target instanceof Element ? target.closest("[data-cell]") : null
    if (!el) return
    const [row, col] = el.getAttribute("data-cell")!.split(":").map(Number)
    if (active && active.row === row && active.col === col) return
    show(row!, col!, el)
  }

  const cellText = (pct: number, users: number) => {
    if (mode === "percent") return \`\${Math.round(pct)}%\`
    const u = Math.round(users)
    // Phones get "1.2k" so five-digit counts still fit a narrow cell.
    return (
      <>
        <span className="@xl:hidden">{u >= 1000 ? \`\${(u / 1000).toFixed(1)}k\` : u}</span>
        <span className="@max-xl:hidden">{compact(u)}</span>
      </>
    )
  }

  const tooltip = (() => {
    if (!active || !wrapRef.current) return null
    const { row, col } = active
    let title: string
    let items: ChartTooltipItem[]
    if (row === -1) {
      const avg = average[col]
      title = \`Average · \${periodLabel(col)}\`
      items = avg
        ? [
            { label: "Retention", value: formatValue(avg.pct, "percent"), color: fill(color, avg.pct / 100), shape: "square" },
            { label: \`Avg active \${unit}\`, value: count.format(Math.round(avg.count)) },
            { label: "Cohorts", value: String(avg.cohorts) },
          ]
        : [{ label: "No cohort has reached this period yet", value: "" }]
    } else {
      const c = cohorts[row]
      if (!c) return null
      const v = c.values[col]
      title = \`\${c.label} · \${periodLabel(col)}\`
      items =
        v == null
          ? [{ label: "Not reached yet", value: "" }]
          : [
              { label: "Retention", value: formatValue((v / c.size) * 100, "percent"), color: fill(color, v / c.size), shape: "square" },
              { label: \`Active \${unit}\`, value: \`\${count.format(v)} of \${count.format(c.size)}\` },
            ]
    }
    const w = wrapRef.current.offsetWidth
    const h = wrapRef.current.offsetHeight
    return <ChartTooltip x={active.x} y={active.y} containerWidth={w} containerHeight={h} title={title} items={items} />
  })()

  const headCls = "px-0 pb-1.5 @xl:px-1 text-center text-[11px] font-medium text-muted-foreground outline-none data-[focus-visible]:rounded-md data-[focus-visible]:ring-2 data-[focus-visible]:ring-ring"
  const dataCell = (row: number, col: number, pct: number | null, users: number | null, srText: string) => {
    const empty = pct == null || users == null
    return (
      <Cell
        key={col}
        textValue={empty ? "Not reached yet" : \`\${Math.round(pct)}%\`}
        data-cell={\`\${row}:\${col}\`}
        style={empty ? undefined : ({ "--cell": fill(color, pct / 100), background: "var(--cell)", color: INK } as React.CSSProperties)}
        className={cn(
          "h-8 rounded-md px-0 text-center text-[11px] font-medium @xl:h-9 @xl:px-1 @xl:text-xs tabular-nums outline-none transition-[background-color,box-shadow] duration-300",
          "data-[focus-visible]:ring-2 data-[focus-visible]:ring-ring data-[focus-visible]:ring-offset-1 data-[focus-visible]:ring-offset-card",
          "data-[hovered]:ring-2 data-[hovered]:ring-foreground/25",
          empty ? "bg-muted/40 text-transparent [background-image:repeating-linear-gradient(135deg,transparent_0_5px,var(--color-border)_5px_6px)] opacity-60" : "",
          row === -1 && "font-semibold shadow-[inset_0_0_0_1px_var(--color-border)]",
        )}
      >
        {empty ? <span className="sr-only">Not reached yet</span> : (
          <>
            {cellText(pct, users)}
            <span className="sr-only">{srText}</span>
          </>
        )}
      </Cell>
    )
  }

  return (
    <div {...props} className={cn("flex w-full min-w-0 flex-col gap-3", className)}>
      {title != null || showDisplayToggle ? (
        <div className="flex flex-wrap items-start justify-between gap-3">
          <div className="min-w-0">{title}</div>
          {showDisplayToggle ? (
            <SegmentedControl aria-label="Show cells as" size="sm" value={mode} onChange={(v) => setMode(v as CohortDisplay)}>
              <SegmentedControlItem value="percent">%</SegmentedControlItem>
              <SegmentedControlItem value="count">Count</SegmentedControlItem>
            </SegmentedControl>
          ) : null}
        </div>
      ) : null}

      <div
        ref={wrapRef}
        className="relative @container"
        onPointerLeave={() => setActive(null)}
        onPointerOver={(e) => fromEvent(e.target)}
        onFocus={(e) => fromEvent(e.target)}
        onBlur={(e) => {
          if (!e.currentTarget.contains(e.relatedTarget as Node | null)) setActive(null)
        }}
      >
        <div className="overflow-x-auto [scrollbar-width:thin]" onScroll={() => setActive(null)}>
          <Table aria-label={label} className="w-full border-separate border-spacing-0.5 text-sm @xl:border-spacing-[3px]">
            <TableHeader>
              <Column isRowHeader id="cohort" className={cn(headCls, "sticky left-0 z-[1] w-px bg-card text-left")}>
                Cohort
              </Column>
              {cols.map((i) => (
                <Column key={i} id={\`p\${i}\`} className={headCls}>
                  <span className="hidden whitespace-nowrap @xl:inline">{periodLabel(i)}</span>
                  <span className="@xl:hidden" aria-hidden>
                    {periodShortLabel(i)}
                  </span>
                </Column>
              ))}
            </TableHeader>
            <TableBody>
              {cohorts.map((c, r) => (
                <Row key={c.label} id={c.label} className="group outline-none data-[focus-visible]:[&>*]:ring-1 data-[focus-visible]:[&>*]:ring-ring/50">
                  <Cell className="sticky left-0 z-[1] whitespace-nowrap bg-card py-1 pr-2 text-left @xl:pr-3 outline-none data-[focus-visible]:rounded-md data-[focus-visible]:ring-2 data-[focus-visible]:ring-ring">
                    <span className="block text-xs font-medium text-foreground">{c.label}</span>
                    <span className="block text-[11px] tabular-nums text-muted-foreground">
                      {count.format(c.size)} <span className="@max-xl:sr-only">{unit}</span>
                    </span>
                  </Cell>
                  {cols.map((i) => {
                    const v = c.values[i]
                    return dataCell(r, i, v == null ? null : (v / c.size) * 100, v ?? null, \`, \${count.format(v ?? 0)} of \${count.format(c.size)} \${unit}\`)
                  })}
                </Row>
              ))}
              {showAverage ? (
                <Row id="__average" className="group outline-none">
                  <Cell className="sticky left-0 z-[1] whitespace-nowrap bg-card py-1 pr-2 text-left @xl:pr-3 outline-none data-[focus-visible]:rounded-md data-[focus-visible]:ring-2 data-[focus-visible]:ring-ring">
                    <span className="block text-xs font-semibold text-foreground">Average</span>
                    <span className="block text-[11px] text-muted-foreground">{mode === "percent" ? "weighted" : "per cohort"}</span>
                  </Cell>
                  {cols.map((i) => {
                    const a = average[i]
                    return dataCell(-1, i, a ? a.pct : null, a ? a.count : null, a ? \`, average across \${a.cohorts} cohorts\` : "")
                  })}
                </Row>
              ) : null}
            </TableBody>
          </Table>
        </div>
        {tooltip}
      </div>

      {showLegend ? (
        <div aria-hidden className="flex flex-wrap items-center justify-between gap-x-4 gap-y-2 text-[11px] text-muted-foreground">
          <span>Hover or focus a cell for counts. Arrow keys move through the grid.</span>
          <span className="inline-flex items-center gap-1.5">
            0%
            <span className="flex gap-0.5">
              {[0, 0.2, 0.4, 0.6, 0.8, 1].map((t) => (
                <span key={t} className="h-2.5 w-4 rounded-[2px]" style={{ background: fill(color, t) }} />
              ))}
            </span>
            100%
          </span>
        </div>
      ) : null}
    </div>
  )
}
`;export{e as default};