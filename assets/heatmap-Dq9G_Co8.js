var e=`// SPDX-License-Identifier: MIT
// Copyright (c) 2026 Senova Systems LLC and contributors
import * as React from "react"
import { Heatmap } from "@/components/ui/heatmap"
import type { Meta } from "@/lib/meta"

export const meta = {
  title: "Heatmap",
  description: "GitHub-style contribution calendar for a year plus a generic row-by-column matrix, with per-cell tooltips and arrow-key inspection.",
  category: "Charts",
  tags: ["heatmap", "calendar", "contributions", "activity", "matrix", "grid", "dataviz"],
  agent: "Calendar mode: values ({date:'YYYY-MM-DD', value}[]), endDate, unit. Matrix mode: mode='matrix', rows, columns, values[row][col], showValues. One sequential hue via color; don't use for signed data.",
} satisfies Meta

function rng(seed: number) {
  return () => {
    seed = (seed + 0x6d2b79f5) | 0
    let t = Math.imul(seed ^ (seed >>> 15), 1 | seed)
    t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t
    return ((t ^ (t >>> 14)) >>> 0) / 4294967296
  }
}

const rand = rng(7)
const END = Date.UTC(2026, 10, 28)
const VALUES = Array.from({ length: 371 }, (_, i) => {
  const t = END - (370 - i) * 86400000
  const dow = new Date(t).getUTCDay()
  const weekend = dow === 0 || dow === 6
  const busy = 0.6 + 0.4 * Math.sin(i / 23)
  const r = rand()
  const value = r < (weekend ? 0.65 : 0.18) ? 0 : Math.round(r * busy * (weekend ? 5 : 14))
  return { date: new Date(t).toISOString().slice(0, 10), value }
})

const HOURS = ["12a", "2a", "4a", "6a", "8a", "10a", "12p", "2p", "4p", "6p", "8p", "10p"]
const DAYS = ["Mon", "Tue", "Wed", "Thu", "Fri", "Sat", "Sun"]
const MATRIX = DAYS.map((_, d) =>
  HOURS.map((_, h) => {
    const work = h >= 4 && h <= 9 ? 1 : 0.25
    const weekday = d < 5 ? 1 : 0.45
    return Math.round((180 + 900 * work * weekday * (0.75 + 0.25 * Math.sin(h + d))) * (0.9 + rand() * 0.2))
  }),
)

export default function Example() {
  // A full year of day cells needs ~520px; a narrower frame (a phone, a side panel) shows the last six months.
  // Measure the example's own width rather than the screen's, so it also fits a narrow box on a wide screen.
  const frame = React.useRef<HTMLDivElement>(null)
  const [wide, setWide] = React.useState(true)
  React.useLayoutEffect(() => {
    const el = frame.current
    if (!el) return
    const ro = new ResizeObserver(([e]) => setWide((e?.contentRect.width ?? 0) >= 520))
    ro.observe(el)
    return () => ro.disconnect()
  }, [])
  return (
    <div ref={frame} className="grid w-full max-w-4xl grid-cols-1 gap-10">
      <div>
        <h3 className="mb-3 text-sm font-medium">Deploys · last {wide ? "12" : "6"} months</h3>
        <Heatmap values={VALUES} endDate="2026-11-28" weeks={wide ? 53 : 26} unit="deploys" label="Deploys per day" />
      </div>
      <div>
        <h3 className="mb-3 text-sm font-medium">Active users by weekday and hour</h3>
        <Heatmap mode="matrix" rows={DAYS} columns={HOURS} values={MATRIX} valueFormat="compact" showValues color="var(--color-chart-2)" label="Active users by weekday and hour" cellHeight={26} />
      </div>
    </div>
  )
}
`;export{e as default};