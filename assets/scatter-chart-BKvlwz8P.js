var e=`// SPDX-License-Identifier: MIT
// Copyright (c) 2026 Senova Systems LLC and contributors
import { ScatterChart } from "@/components/ui/scatter-chart"
import type { Meta } from "@/lib/meta"

export const meta = {
  title: "Scatter Chart",
  description: "Scatter and bubble plot with category colours, sized bubbles, nearest-point tooltip, guide lines and keyboard stepping.",
  category: "Charts",
  tags: ["scatter", "bubble", "correlation", "xy", "plot", "dataviz"],
  agent: "Use for relationships between two measures. Props: data, x, y, size (bubble key), category (series key), name (label key), xLabel/yLabel, xFormat/yFormat. Always label axes.",
} satisfies Meta

const ACCOUNTS = [
  { account: "Northwind", segment: "Enterprise", seats: 1240, arr: 486000, nps: 52 },
  { account: "Halcyon", segment: "Enterprise", seats: 860, arr: 392000, nps: 61 },
  { account: "Orbit Freight", segment: "Enterprise", seats: 1520, arr: 512000, nps: 38 },
  { account: "Fieldnote", segment: "Mid-market", seats: 310, arr: 118000, nps: 67 },
  { account: "Lumen", segment: "Mid-market", seats: 420, arr: 164000, nps: 44 },
  { account: "Acme Labs", segment: "Mid-market", seats: 260, arr: 92000, nps: 71 },
  { account: "Brightline", segment: "Mid-market", seats: 540, arr: 201000, nps: 58 },
  { account: "Kestrel", segment: "Mid-market", seats: 380, arr: 129000, nps: 35 },
  { account: "Pinecone Co", segment: "SMB", seats: 64, arr: 21000, nps: 74 },
  { account: "Wren & Co", segment: "SMB", seats: 38, arr: 14000, nps: 62 },
  { account: "Tidewater", segment: "SMB", seats: 112, arr: 36000, nps: 48 },
  { account: "Mosaic", segment: "SMB", seats: 90, arr: 31000, nps: 80 },
  { account: "Sundial", segment: "SMB", seats: 150, arr: 47000, nps: 55 },
  { account: "Quarry", segment: "Mid-market", seats: 690, arr: 242000, nps: 49 },
  { account: "Atlas Bio", segment: "Enterprise", seats: 1080, arr: 438000, nps: 66 },
]

export default function Example() {
  return (
    <div className="w-full max-w-3xl">
      <div className="mb-2">
        <h3 className="text-sm font-medium">Seats vs ARR by account</h3>
        <p className="text-sm text-muted-foreground">Bubble size is NPS.</p>
      </div>
      <ScatterChart
        data={ACCOUNTS}
        x="seats"
        y="arr"
        size="nps"
        category="segment"
        name="account"
        xLabel="Seats"
        yLabel="ARR"
        sizeLabel="NPS"
        yFormat="currency"
        sizeRange={[5, 18]}
        label="Seats versus ARR by account, sized by NPS"
        height={300}
      />
    </div>
  )
}
`;export{e as default};