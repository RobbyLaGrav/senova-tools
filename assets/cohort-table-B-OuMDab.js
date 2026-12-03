var e=`// SPDX-License-Identifier: MIT
// Copyright (c) 2026 Senova Systems LLC and contributors
import * as React from "react"
import { CohortTable, type Cohort, type CohortDisplay } from "@/components/ui/cohort-table"
import type { Meta } from "@/lib/meta"

export const meta = {
  title: "Cohort Table",
  description: "A retention cohort heatmap: signup cohorts by month, a sequential colour scale, empty future periods, a % / count switch, a weighted average row and grid keyboard navigation.",
  category: "Charts",
  tags: ["cohort", "retention", "heatmap", "churn", "saas", "grid", "analytics", "dataviz"],
  agent: "Use for retention or repeat-purchase analysis by signup cohort. Props: cohorts ({label, size, values[] of active users per period; omit future periods}), periodLabel, display/defaultDisplay ('percent'|'count'), showAverage, color, unit. It is a React Aria grid. For a generic row-by-column matrix use Heatmap mode='matrix'.",
} satisfies Meta

const MONTHS = ["Apr 2026", "May 2026", "Jun 2026", "Jul 2026", "Aug 2026", "Sep 2026", "Oct 2026", "Nov 2026"]
const SIZES = [1184, 1236, 1092, 1318, 1407, 1529, 1688, 1742]
/** Typical B2B SaaS curve: a steep first-month drop, then a slow flattening tail. */
const CURVE = [1, 0.61, 0.5, 0.445, 0.405, 0.382, 0.366, 0.355]
/** Small per-cell wobble so rows don't look machine-made. Newer cohorts retain a little better (onboarding changes in July). */
const WOBBLE = [0.012, -0.018, 0.009, -0.006, 0.015, -0.011, 0.004, -0.013, 0.007, 0.018, -0.004]

const COHORTS: Cohort[] = MONTHS.map((label, r) => {
  const size = SIZES[r]!
  const lift = r >= 3 ? 0.035 : 0
  const reached = MONTHS.length - r
  return {
    label,
    size,
    values: Array.from({ length: reached }, (_, m) =>
      m === 0 ? size : Math.round(size * Math.min(1, CURVE[m]! + lift * Math.min(1, m / 2) + WOBBLE[(r * 3 + m) % WOBBLE.length]!)),
    ),
  }
})

export default function Example() {
  const [display, setDisplay] = React.useState<CohortDisplay>("percent")
  const m1Before = (COHORTS.slice(0, 3).reduce((a, c) => a + c.values[1]! / c.size, 0) / 3) * 100
  const m1After = (COHORTS.slice(3, 7).reduce((a, c) => a + c.values[1]! / c.size, 0) / 4) * 100

  return (
    <div className="w-full max-w-4xl rounded-xl border bg-card p-5 shadow-xs">
      <CohortTable
        cohorts={COHORTS}
        display={display}
        onDisplayChange={setDisplay}
        unit="accounts"
        label="Monthly account retention by signup cohort"
        title={
          <>
            <h3 className="text-sm font-medium">Account retention · Fieldnote Pro</h3>
            <p className="mt-0.5 text-sm text-muted-foreground">
              {display === "percent" ? "Share of each signup month still active" : "Active accounts from each signup month"} · Month 1 up{" "}
              <span className="font-medium tabular-nums text-success">+{(m1After - m1Before).toFixed(1)} pts</span> since the July onboarding change
            </p>
          </>
        }
      />
    </div>
  )
}
`;export{e as default};