var e=`// SPDX-License-Identifier: MIT
// Copyright (c) 2026 Senova Systems LLC and contributors
import { useState } from "react"
import { RangeSlider } from "@/components/ui/range-slider"
import type { Meta } from "@/lib/meta"

export const meta = {
  title: "Range Slider",
  description: "Two-thumb range selection with a highlighted price histogram, live labels and keyboard support.",
  category: "Inputs",
  tags: ["range", "slider", "price", "filter", "min max", "histogram"],
  agent: "Use for min/max filters (price, size, dates as numbers). Props: value [min,max] / onChange, minValue/maxValue/step, formatOptions, histogram (0-1 heights), marks, thumbLabels. For a single value use Slider.",
} satisfies Meta

const HISTOGRAM = [0.12, 0.2, 0.34, 0.52, 0.7, 0.86, 1, 0.92, 0.78, 0.66, 0.58, 0.47, 0.4, 0.33, 0.3, 0.24, 0.2, 0.16, 0.14, 0.1, 0.09, 0.07, 0.05, 0.04]

export default function Example() {
  const [price, setPrice] = useState([120, 480])
  const usd = { style: "currency", currency: "USD", maximumFractionDigits: 0 } as const
  return (
    <div className="flex w-full max-w-lg flex-col gap-10">
      <div className="rounded-xl border bg-card p-5 shadow-xs">
        <RangeSlider
          label="Price per night"
          minValue={0}
          maxValue={1200}
          step={10}
          value={price}
          onChange={setPrice}
          formatOptions={usd}
          histogram={HISTOGRAM}
          thumbLabels={["Minimum price", "Maximum price"]}
        />
        <div className="mt-4 grid grid-cols-2 gap-3">
          {(["Minimum", "Maximum"] as const).map((l, i) => (
            <div key={l} className="rounded-lg border bg-background px-3 py-2">
              <p className="text-[11px] text-muted-foreground">{l}</p>
              <p className="text-sm font-medium tabular-nums">\${price[i].toLocaleString()}{i === 1 && price[1] === 1200 ? "+" : ""}</p>
            </div>
          ))}
        </div>
      </div>
      <RangeSlider
        label="Screen size"
        minValue={11}
        maxValue={17}
        step={0.1}
        defaultValue={[13, 15.6]}
        formatValue={(v) => \`\${v.toFixed(1)}″\`}
        marks={[{ value: 11, label: "11″" }, { value: 13, label: "13″" }, { value: 15, label: "15″" }, { value: 17, label: "17″" }]}
        showTooltip
        size="sm"
      />
    </div>
  )
}
`;export{e as default};