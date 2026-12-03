var e=`// SPDX-License-Identifier: MIT
// Copyright (c) 2026 Senova Systems LLC and contributors
import { useState } from "react"
import { parseColor } from "react-aria-components"
import { ColorWheel } from "@/components/ui/color-wheel"
import { ColorSwatch } from "@/components/ui/color-swatch"
import { ColorArea } from "@/components/ui/color-area"
import type { Meta } from "@/lib/meta"

export const meta = {
  title: "Color Wheel",
  description: "A circular hue ring with drag and arrow-key control, and a slot in the middle for a swatch or colour area.",
  category: "Pickers",
  tags: ["color", "wheel", "hue", "ring", "picker"],
  agent: "Use for hue selection in creative tools. Props: value/onChange (Color), size (px), thickness (px), children for the centre (ColorSwatch, ColorArea). Controls hue only.",
} satisfies Meta

export default function Example() {
  const [color, setColor] = useState(parseColor("hsl(24, 90%, 56%)"))
  const [color2, setColor2] = useState(parseColor("hsb(200, 70%, 90%)"))
  return (
    <div className="flex flex-wrap items-center justify-center gap-12">
      <div className="flex flex-col items-center gap-3">
        <ColorWheel value={color} onChange={setColor} size={200}>
          <ColorSwatch color={color} className="size-full rounded-full" />
        </ColorWheel>
        <span className="font-mono text-xs text-muted-foreground">hue {Math.round(color.getChannelValue("hue"))}° · {color.toString("hex")}</span>
      </div>
      <div className="flex flex-col items-center gap-3">
        <ColorWheel value={color2} onChange={setColor2} size={240} thickness={20}>
          <ColorArea value={color2} onChange={setColor2} xChannel="saturation" yChannel="brightness" className="size-[124px] rounded-lg" />
        </ColorWheel>
        <span className="font-mono text-xs text-muted-foreground">{color2.toString("hex")}</span>
      </div>
    </div>
  )
}
`;export{e as default};