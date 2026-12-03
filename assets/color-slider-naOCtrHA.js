var e=`// SPDX-License-Identifier: MIT
// Copyright (c) 2026 Senova Systems LLC and contributors
import { useState } from "react"
import { parseColor } from "react-aria-components"
import { ColorSlider } from "@/components/ui/color-slider"
import { ColorSwatch } from "@/components/ui/color-swatch"
import type { Meta } from "@/lib/meta"

export const meta = {
  title: "Color Slider",
  description: "Adjust one colour channel (hue, saturation, lightness, RGB or alpha) on a live gradient track.",
  category: "Pickers",
  tags: ["color", "slider", "hue", "alpha", "saturation", "rgb", "hsl"],
  agent: "Use to edit individual channels of a colour. Props: channel ('hue' | 'saturation' | 'lightness' | 'alpha' | 'red' | …), value/onChange (Color from parseColor), label, showValue, orientation. Combine several for a full editor or use ColorPicker.",
} satisfies Meta

export default function Example() {
  const [hsl, setHsl] = useState(parseColor("hsla(18, 92%, 58%, 0.85)"))
  const [rgb, setRgb] = useState(parseColor("rgb(56, 132, 255)"))
  return (
    <div className="grid w-full max-w-2xl items-start gap-10 @xl:grid-cols-[1fr_1fr_auto]">
      <div className="flex flex-col gap-4">
        <div className="flex items-center gap-3">
          <ColorSwatch color={hsl} size="lg" shape="rounded" />
          <div className="font-mono text-xs text-muted-foreground">
            <div className="text-foreground">{hsl.toString("hsla")}</div>
            <div>{hsl.toString("hexa")}</div>
          </div>
        </div>
        <ColorSlider label="Hue" channel="hue" value={hsl} onChange={setHsl} />
        <ColorSlider label="Saturation" channel="saturation" value={hsl} onChange={setHsl} />
        <ColorSlider label="Lightness" channel="lightness" value={hsl} onChange={setHsl} />
        <ColorSlider label="Opacity" channel="alpha" value={hsl} onChange={setHsl} />
      </div>
      <div className="flex flex-col gap-4">
        <div className="flex items-center gap-3">
          <ColorSwatch color={rgb} size="lg" shape="rounded" />
          <span className="font-mono text-xs">{rgb.toString("hex")}</span>
        </div>
        <ColorSlider label="Red" channel="red" value={rgb} onChange={setRgb} />
        <ColorSlider label="Green" channel="green" value={rgb} onChange={setRgb} />
        <ColorSlider label="Blue" channel="blue" value={rgb} onChange={setRgb} />
      </div>
      <div className="flex flex-col items-center gap-2 justify-self-center">
        <div className="flex gap-4">
          <ColorSlider aria-label="Hue" channel="hue" orientation="vertical" defaultValue="hsl(280, 80%, 55%)" showValue={false} />
          <ColorSlider aria-label="Opacity" channel="alpha" orientation="vertical" defaultValue="hsla(280, 80%, 55%, 0.6)" showValue={false} />
        </div>
        <span className="text-xs text-muted-foreground">Vertical</span>
      </div>
    </div>
  )
}
`;export{e as default};