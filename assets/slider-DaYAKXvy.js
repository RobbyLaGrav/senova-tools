var e=`// SPDX-License-Identifier: MIT
// Copyright (c) 2026 Senova Systems LLC and contributors
import { useState } from "react"
import { Volume1, Volume2, VolumeX } from "@/components/ui/icons"
import { Slider } from "@/components/ui/slider"
import type { Meta } from "@/lib/meta"

export const meta = {
  title: "Slider",
  description: "Pick a value by dragging or with the keyboard, with a live value label, tick marks and a drag tooltip.",
  category: "Inputs",
  tags: ["slider", "range", "volume", "input", "marks", "steps"],
  agent: "Use for approximate values where relative position matters (volume, opacity, zoom). For exact numbers use NumberField; for two thumbs use RangeSlider. Props: label, value/onChange, minValue/maxValue/step, formatOptions (units, percent, currency), marks, showTooltip, size.",
} satisfies Meta

export default function Example() {
  const [volume, setVolume] = useState(64)
  const VolumeIcon = volume === 0 ? VolumeX : volume < 50 ? Volume1 : Volume2
  return (
    <div className="grid w-full max-w-2xl gap-x-12 gap-y-9 @xs:grid-cols-2">
      <Slider
        label={<span className="inline-flex items-center gap-1.5"><VolumeIcon className="size-4 text-muted-foreground" aria-hidden /> Volume</span>}
        value={volume}
        onChange={setVolume}
        showTooltip
        formatValue={(v) => \`\${v}%\`}
      />
      <Slider label="Opacity" defaultValue={0.8} minValue={0} maxValue={1} step={0.01} formatOptions={{ style: "percent" }} size="sm" />
      <Slider
        label="Team size"
        defaultValue={25}
        minValue={0}
        maxValue={100}
        step={25}
        marks={[{ value: 0, label: "1" }, { value: 25, label: "10" }, { value: 50, label: "50" }, { value: 75, label: "250" }, { value: 100, label: "1k+" }]}
        formatValue={(v) => ["Just me", "Up to 10", "Up to 50", "Up to 250", "1,000+"][v / 25]}
      />
      <Slider label="Monthly budget" defaultValue={1200} minValue={0} maxValue={5000} step={100} formatOptions={{ style: "currency", currency: "USD", maximumFractionDigits: 0 }} size="lg" showTooltip />
      <Slider label="Temperature" defaultValue={21} minValue={16} maxValue={28} step={0.5} formatOptions={{ style: "unit", unit: "celsius" }} marks={[16, 18, 20, 22, 24, 26, 28]} />
      <Slider label="Locked" defaultValue={40} isDisabled />
    </div>
  )
}
`;export{e as default};