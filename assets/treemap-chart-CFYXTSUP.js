var e=`// SPDX-License-Identifier: MIT
// Copyright (c) 2026 Senova Systems LLC and contributors
"use client"
import * as React from "react"
import { ChartLegend, ChartShell, ChartTooltip, chartColor, formatValue, textWidth, type ValueFormat } from "@/components/ui/chart"

export interface TreemapItem {
  name: string
  value: number
  /** Optional secondary number (e.g. month-over-month change in %) used when colouring by "change". */
  change?: number
}

export interface TreemapGroup {
  name: string
  /** Any CSS colour or token var. Defaults to the chart palette. */
  color?: string
  children: TreemapItem[]
}

export interface TreemapRect {
  x: number
  y: number
  w: number
  h: number
}

/**
 * Squarified treemap layout (Bruls, Huizing, van Wijk): fills \`rect\` with one rectangle per value,
 * keeping aspect ratios close to 1. Values must be sorted descending for the best result.
 */
export function squarify(values: number[], rect: TreemapRect): TreemapRect[] {
  const out: TreemapRect[] = new Array(values.length)
  const total = values.reduce((a, b) => a + b, 0)
  if (!total || rect.w <= 0 || rect.h <= 0) return values.map(() => ({ x: rect.x, y: rect.y, w: 0, h: 0 }))
  const scale = (rect.w * rect.h) / total
  const areas = values.map((v) => v * scale)
  let { x, y, w, h } = rect
  let i = 0
  const worst = (row: number[], side: number) => {
    const s = row.reduce((a, b) => a + b, 0)
    const max = Math.max(...row)
    const min = Math.min(...row)
    return Math.max((side * side * max) / (s * s), (s * s) / (side * side * min))
  }
  while (i < areas.length) {
    const side = Math.min(w, h)
    const row = [areas[i]!]
    let j = i + 1
    while (j < areas.length && worst([...row, areas[j]!], side) <= worst(row, side)) row.push(areas[j++]!)
    const s = row.reduce((a, b) => a + b, 0)
    if (w >= h) {
      const rw = s / h
      let yy = y
      row.forEach((a, k) => {
        const rh = a / rw
        out[i + k] = { x, y: yy, w: rw, h: rh }
        yy += rh
      })
      x += rw
      w -= rw
    } else {
      const rh = s / w
      let xx = x
      row.forEach((a, k) => {
        const rw = a / rh
        out[i + k] = { x: xx, y, w: rw, h: rh }
        xx += rw
      })
      y += rh
      h -= rh
    }
    i = j
  }
  return out
}

export interface TreemapChartProps extends Omit<React.ComponentProps<"div">, "children"> {
  data: TreemapGroup[]
  /** Plot height in px. Default 340. */
  height?: number
  /** "category": each group has its colour. "value": shade by size. "change": diverging by \`change\` (green up, red down). */
  colorBy?: "category" | "value" | "change"
  valueFormat?: ValueFormat
  label?: string
  /** Show group headers above their tiles. Default true. */
  showGroupLabels?: boolean
  showLegend?: boolean
}

interface Leaf extends TreemapRect {
  group: number
  item: TreemapItem
  color: string
  /** Light fill: draw labels in the foreground colour instead of white. */
  light: boolean
}

/**
 * Treemap of grouped values with a squarified layout. Labels show only when they fit; hover or arrow keys show a tooltip
 * with the share of the group and of the total. Colour by category, by value or by \`change\`.
 */
export function TreemapChart({ data, height = 340, colorBy = "category", valueFormat = "number", label = "Treemap", showGroupLabels = true, showLegend = true, className, ...props }: TreemapChartProps) {
  const [active, setActive] = React.useState<number | null>(null)
  const groups = React.useMemo(
    () =>
      data
        .map((g, i) => ({ ...g, color: g.color ?? chartColor(i), children: [...g.children].filter((c) => c.value > 0).sort((a, b) => b.value - a.value) }))
        .map((g) => ({ ...g, total: g.children.reduce((a, c) => a + c.value, 0) }))
        .filter((g) => g.total > 0)
        .sort((a, b) => b.total - a.total),
    [data],
  )
  const total = groups.reduce((a, g) => a + g.total, 0)
  const allValues = groups.flatMap((g) => g.children.map((c) => c.value))
  const vMax = Math.max(1, ...allValues)
  const vMin = Math.min(...allValues)
  const chMax = Math.max(1, ...groups.flatMap((g) => g.children.map((c) => Math.abs(c.change ?? 0))))

  const layout = React.useCallback(
    (width: number) => {
      const groupRects = squarify(groups.map((g) => g.total), { x: 0, y: 0, w: width, h: height })
      const leaves: Leaf[] = []
      const heads: (TreemapRect & { name: string; color: string; total: number; showHead: boolean })[] = []
      groups.forEach((g, gi) => {
        const r = groupRects[gi]!
        const pad = 2
        const showHead = showGroupLabels && r.h > 52 && r.w > 64
        const head = showHead ? 22 : 0
        heads.push({ ...r, name: g.name, color: g.color, total: g.total, showHead })
        const inner = { x: r.x + pad, y: r.y + pad + head, w: Math.max(0, r.w - pad * 2), h: Math.max(0, r.h - pad * 2 - head) }
        squarify(g.children.map((c) => c.value), inner).forEach((cr, ci) => {
          const item = g.children[ci]!
          let color = g.color
          let light = false
          if (colorBy === "value") {
            const t = vMax === vMin ? 1 : (Math.log(item.value) - Math.log(vMin)) / (Math.log(vMax) - Math.log(vMin))
            color = \`color-mix(in oklch, var(--color-primary) \${Math.round(28 + t * 72)}%, var(--color-muted))\`
            light = t < 0.4
          } else if (colorBy === "change") {
            const c = item.change ?? 0
            const t = Math.min(1, Math.abs(c) / chMax)
            color = \`color-mix(in oklch, var(--color-\${c >= 0 ? "success" : "destructive"}) \${Math.round(18 + t * 72)}%, var(--color-muted))\`
            light = t < 0.45
          } else {
            // Slightly lighter shades for smaller tiles inside a category.
            color = ci === 0 ? g.color : \`color-mix(in oklch, \${g.color} \${Math.max(76, 94 - ci * 5)}%, var(--color-background))\`
          }
          leaves.push({ ...cr, group: gi, item, color, light })
        })
      })
      return { leaves, heads }
    },
    [groups, height, colorBy, vMax, vMin, chMax, showGroupLabels],
  )

  const flat = groups.flatMap((g) => g.children.map((c) => ({ group: g.name, item: c, groupTotal: g.total })))
  const describe = (i: number) => {
    const f = flat[i]!
    return \`\${f.group}, \${f.item.name}: \${formatValue(f.item.value, valueFormat)}, \${((f.item.value / total) * 100).toFixed(1)}% of total\`
  }
  const top = flat.slice().sort((a, b) => b.item.value - a.item.value)[0]
  const summary = \`\${label}: \${formatValue(total, valueFormat)} across \${groups.length} groups.\${top ? \` Largest: \${top.item.name} (\${top.group}), \${formatValue(top.item.value, valueFormat)}.\` : ""}\`

  return (
    <ChartShell
      {...props}
      className={className}
      height={height}
      summary={summary}
      count={flat.length}
      active={active}
      onActiveChange={setActive}
      describe={describe}
      indexAt={(x, y, size) => {
        const { leaves } = layout(size.width)
        const i = leaves.findIndex((l) => x >= l.x && x < l.x + l.w && y >= l.y && y < l.y + l.h)
        return i < 0 ? null : i
      }}
      legendPosition="bottom"
      legend={
        showLegend && colorBy === "category" ? (
          <ChartLegend align="start" items={groups.map((g) => ({ key: g.name, label: g.name, color: g.color, detail: formatValue(g.total, valueFormat) }))} />
        ) : showLegend && colorBy === "change" ? (
          <div className="flex items-center gap-2 text-xs text-muted-foreground">
            <span>−{chMax.toFixed(0)}%</span>
            <span aria-hidden className="h-2 w-40 rounded-full bg-gradient-to-r from-destructive via-muted to-success" />
            <span>+{chMax.toFixed(0)}%</span>
          </div>
        ) : showLegend ? (
          <div className="flex items-center gap-2 text-xs text-muted-foreground">
            <span>{formatValue(vMin, valueFormat)}</span>
            <span aria-hidden className="h-2 w-40 rounded-full bg-gradient-to-r from-muted to-primary" />
            <span>{formatValue(vMax, valueFormat)}</span>
          </div>
        ) : null
      }
      table={{ caption: label, columns: ["Item", "Group", "Value", "Share"], rows: flat.map((f) => [f.item.name, f.group, formatValue(f.item.value, valueFormat), \`\${((f.item.value / total) * 100).toFixed(1)}%\`]) }}
      overlay={(size) => {
        if (active == null) return null
        const { leaves } = layout(size.width)
        const l = leaves[active]
        const f = flat[active]
        if (!l || !f) return null
        return (
          <ChartTooltip
            x={l.x + l.w / 2}
            y={l.y + l.h / 2}
            containerWidth={size.width}
            containerHeight={height}
            title={
              <span>
                <span className="text-muted-foreground">{f.group} › </span>
                {f.item.name}
              </span>
            }
            items={[
              { label: "Value", value: formatValue(f.item.value, valueFormat), color: l.color, shape: "square" },
              { label: \`Share of \${f.group}\`, value: \`\${((f.item.value / f.groupTotal) * 100).toFixed(1)}%\` },
              { label: "Share of total", value: \`\${((f.item.value / total) * 100).toFixed(1)}%\` },
              ...(f.item.change != null ? [{ label: "Change", value: \`\${f.item.change > 0 ? "+" : ""}\${f.item.change.toFixed(1)}%\` }] : []),
            ]}
          />
        )
      }}
    >
      {(size) => {
        const { leaves, heads } = layout(size.width)
        return (
          <g>
            {heads.map((h) => (
              <g key={h.name}>
                <rect x={h.x + 0.5} y={h.y + 0.5} width={Math.max(0, h.w - 1)} height={Math.max(0, h.h - 1)} rx={6} className="fill-muted/50 stroke-border" />
                {h.showHead ? (
                  <text x={h.x + 8} y={h.y + 15} className="fill-muted-foreground text-[11px] font-medium">
                    <tspan className="fill-foreground">{fit(h.name, h.w - 70, 11)}</tspan>
                    <tspan dx={6} className="tabular-nums">{formatValue(h.total, valueFormat)}</tspan>
                  </text>
                ) : null}
              </g>
            ))}
            {leaves.map((l, i) => {
              const inset = 1
              const w = Math.max(0, l.w - inset * 2)
              const hh = Math.max(0, l.h - inset * 2)
              const nameFits = w > textWidth(l.item.name, 12) + 14 && hh > 22
              const short = !nameFits && w > 34 && hh > 20 ? fit(l.item.name, w - 12, 12) : null
              const valueFits = (nameFits || short) && hh > 40 && w > textWidth(formatValue(l.item.value, valueFormat), 11) + 14
              const dim = active != null && active !== i
              return (
                <g key={i} className="transition-opacity duration-200" opacity={dim ? 0.55 : 1}>
                  <rect
                    x={l.x + inset}
                    y={l.y + inset}
                    width={w}
                    height={hh}
                    rx={4}
                    fill={l.color}
                    className={active === i ? "stroke-foreground" : "stroke-transparent"}
                    strokeWidth={1.5}
                  />
                  {nameFits || short ? (
                    <text x={l.x + inset + 7} y={l.y + inset + 16} className={l.light ? "pointer-events-none fill-foreground text-xs font-medium" : "pointer-events-none fill-white text-xs font-medium [text-shadow:0_1px_2px_rgb(0_0_0/0.3)]"}>
                      {nameFits ? l.item.name : short}
                    </text>
                  ) : null}
                  {valueFits ? (
                    <text x={l.x + inset + 7} y={l.y + inset + 31} className={l.light ? "pointer-events-none fill-foreground/70 text-[11px] tabular-nums" : "pointer-events-none fill-white/85 text-[11px] tabular-nums"}>
                      {formatValue(l.item.value, valueFormat)}
                    </text>
                  ) : null}
                </g>
              )
            })}
          </g>
        )
      }}
    </ChartShell>
  )
}

/** Truncate with an ellipsis to fit \`px\` at the given font size, or return null if even one letter won't fit. */
function fit(text: string, px: number, size: number) {
  const per = size * 0.6
  const max = Math.floor(px / per)
  if (max >= text.length) return text
  if (max < 3) return null
  return text.slice(0, max - 1).trimEnd() + "…"
}
`;export{e as default};