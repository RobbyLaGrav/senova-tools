var e=`// SPDX-License-Identifier: MIT
// Copyright (c) 2026 Senova Systems LLC and contributors
import { useState } from "react"
import { parseColor, type Color } from "react-aria-components"
import { ColorSwatchPicker, ColorSwatchPickerItem } from "@/components/ui/color-swatch-picker"
import type { Meta } from "@/lib/meta"

export const meta = {
  title: "Color Swatch Picker",
  description: "Pick one colour from a palette of swatches with keyboard navigation, a selection ring and check.",
  category: "Pickers",
  tags: ["color", "swatch", "palette", "picker", "label color", "theme"],
  agent: "Use for choosing from a fixed palette (label colours, themes, product variants). Children: ColorSwatchPickerItem color='#hex'. Props: value/onChange (Color), size sm|md|lg, shape circle|rounded, aria-label. For any colour use ColorPicker.",
} satisfies Meta

const LABELS = ["#ef4444", "#f97316", "#eab308", "#22c55e", "#14b8a6", "#3b82f6", "#6366f1", "#a855f7", "#ec4899", "#64748b"]
const FINISHES = [
  { color: "#1f2937", name: "Midnight" },
  { color: "#e5e7eb", name: "Silver" },
  { color: "#d6b98c", name: "Starlight" },
  { color: "#3f5a46", name: "Sage" },
]

export default function Example() {
  const [label, setLabel] = useState<Color>(parseColor("#3b82f6"))
  const [finish, setFinish] = useState<Color>(parseColor("#d6b98c"))
  const finishName = FINISHES.find((f) => parseColor(f.color).toString("hex") === finish.toString("hex"))?.name
  return (
    <div className="flex flex-col gap-8">
      <div className="flex flex-col gap-3">
        <div className="flex items-center justify-between">
          <span className="text-sm font-medium">Label colour</span>
          <span className="inline-flex items-center gap-1.5 rounded-full px-2 py-0.5 text-xs font-medium" style={{ background: label.withChannelValue("alpha", 0.14).toString("css"), color: label.toString("css") }}>
            <span className="size-1.5 rounded-full bg-current" /> Design review
          </span>
        </div>
        <ColorSwatchPicker aria-label="Label colour" value={label} onChange={setLabel}>
          {LABELS.map((c) => <ColorSwatchPickerItem key={c} color={c} />)}
        </ColorSwatchPicker>
      </div>
      <div className="flex flex-col gap-3">
        <span className="text-sm font-medium">Finish: <span className="text-muted-foreground">{finishName}</span></span>
        <ColorSwatchPicker aria-label="Finish" value={finish} onChange={setFinish} size="lg" className="gap-3">
          {FINISHES.map((f) => <ColorSwatchPickerItem key={f.color} color={f.color} colorName={f.name} />)}
        </ColorSwatchPicker>
      </div>
      <div className="flex flex-col gap-3">
        <span className="text-sm font-medium">Accent (rounded, small)</span>
        <ColorSwatchPicker aria-label="Accent" defaultValue="#f97316" size="sm" shape="rounded" className="gap-1.5">
          {["#f97316", "#0ea5e9", "#10b981", "#8b5cf6", "#f43f5e", "#111827"].map((c) => <ColorSwatchPickerItem key={c} color={c} />)}
        </ColorSwatchPicker>
      </div>
    </div>
  )
}
`;export{e as default};