var e=`// SPDX-License-Identifier: MIT
// Copyright (c) 2026 Senova Systems LLC and contributors
import { useState } from "react"
import { parseColor } from "react-aria-components"
import { ColorArea } from "@/components/ui/color-area"
import { ColorSlider } from "@/components/ui/color-slider"
import { ColorSwatch } from "@/components/ui/color-swatch"
import type { Meta } from "@/lib/meta"

export const meta = {
  title: "Color Area",
  description: "A 2D gradient for choosing two colour channels at once, keyboard accessible on both axes.",
  category: "Pickers",
  tags: ["color", "area", "saturation", "brightness", "gradient", "2d picker"],
  agent: "Use as the main surface of a colour editor, paired with a hue ColorSlider. Props: value/onChange (Color), xChannel/yChannel (default saturation/brightness for HSB), className for size. For a complete picker use ColorPicker.",
} satisfies Meta

export default function Example() {
  const [color, setColor] = useState(parseColor("hsb(219, 72%, 86%)"))
  return (
    <div className="flex flex-wrap items-center justify-center gap-10">
      <div className="flex w-64 flex-col gap-4 rounded-2xl border bg-card p-4 shadow-sm">
        <ColorArea value={color} onChange={setColor} xChannel="saturation" yChannel="brightness" className="h-44 w-full" />
        <ColorSlider aria-label="Hue" channel="hue" value={color} onChange={setColor} showValue={false} />
        <div className="flex items-center gap-3">
          <ColorSwatch color={color} size="md" />
          <div className="flex flex-col font-mono text-xs">
            <span>{color.toString("hex")}</span>
            <span className="text-muted-foreground">{color.toFormat("hsl").toString("hsl")}</span>
          </div>
        </div>
      </div>
      <div className="flex flex-col items-center gap-2">
        <ColorArea defaultValue="rgb(120, 80, 220)" xChannel="red" yChannel="blue" className="size-40 rounded-full" aria-label="Red and blue" />
        <span className="text-xs text-muted-foreground">Circular · red × blue channels</span>
      </div>
    </div>
  )
}
`;export{e as default};