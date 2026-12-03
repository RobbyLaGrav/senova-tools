var e=`// SPDX-License-Identifier: MIT
// Copyright (c) 2026 Senova Systems LLC and contributors
import * as React from "react"
import { Button } from "@/components/ui/button"
import { RangeHistogram } from "@/components/ui/range-histogram"
import { Toaster, toast } from "@/components/ui/toast"
import type { Meta } from "@/lib/meta"

export const meta = {
  title: "Range Histogram",
  description: "A price-range filter with the distribution drawn above a two-thumb slider, dimmed bars outside the range and min/max fields.",
  category: "Inputs",
  tags: ["price filter", "range", "histogram", "slider", "facet", "distribution", "marketplace"],
  agent: "Use as a search facet when the spread of values matters (prices, sizes, durations). Pass raw \`values\` (they are binned), \`minValue\`/\`maxValue\`/\`step\`, \`formatOptions\` for currency and \`noun\` for the readout. Refetch on \`onChangeEnd\`, not \`onChange\`. For a plain range without data use RangeSlider.",
} satisfies Meta

// Deterministic, right-skewed nightly prices for 1,240 stays.
function prices() {
  let s = 20261129
  const rand = () => ((s = (s * 1664525 + 1013904223) % 4294967296) / 4294967296)
  return Array.from({ length: 1240 }, () => {
    const g = Math.sqrt(-2 * Math.log(rand() || 1e-9)) * Math.cos(2 * Math.PI * rand())
    return Math.round(Math.min(480, Math.max(40, Math.exp(5.05 + 0.48 * g))))
  })
}
const PRICES = prices()
const USD: Intl.NumberFormatOptions = { style: "currency", currency: "USD", maximumFractionDigits: 0 }

export default function Example() {
  const [range, setRange] = React.useState<[number, number]>([90, 260])
  const count = PRICES.filter((p) => p >= range[0] && p <= range[1]).length
  return (
    <div className="w-full max-w-md rounded-2xl border bg-card p-5 shadow-xs">
      <div className="mb-4">
        <h3 className="text-sm font-semibold tracking-tight">Price per night</h3>
        <p className="text-xs text-muted-foreground">Nightly prices before fees and taxes</p>
      </div>
      <RangeHistogram label="Price range" values={PRICES} minValue={40} maxValue={480} step={5} value={range} onChange={setRange} formatOptions={USD} noun="stays" />
      <div className="mt-5 flex items-center justify-between border-t pt-4">
        <Button variant="ghost" size="sm" isDisabled={range[0] === 40 && range[1] === 480} onPress={() => setRange([40, 480])}>
          Reset
        </Button>
        <Button size="sm" onPress={() => toast.success(\`Showing \${count} stays\`, { description: \`$\${range[0]} to $\${range[1]}\${range[1] >= 480 ? "+" : ""} per night\` })}>
          Show {count} stays
        </Button>
      </div>
      <Toaster />
    </div>
  )
}
`;export{e as default};