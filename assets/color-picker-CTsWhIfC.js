var e=`// SPDX-License-Identifier: MIT
// Copyright (c) 2026 Senova Systems LLC and contributors
import { useState } from "react"
import { parseColor, type Color } from "react-aria-components"
import { Bold, Highlighter, Italic } from "@/components/ui/icons"
import { ColorPicker } from "@/components/ui/color-picker"
import type { Meta } from "@/lib/meta"

export const meta = {
  title: "Color Picker",
  description: "A complete colour picker in a popover: 2D area, hue and alpha sliders, hex input, eyedropper and presets.",
  category: "Pickers",
  tags: ["color", "picker", "popover", "hex", "eyedropper", "theme editor"],
  agent: "Use for any free colour choice (themes, charts, editors). Props: value/onChange (string or Color), showAlpha, presets (hex[] or []), variant 'field' (swatch + hex) or 'swatch' (toolbars), label. For a fixed palette use ColorSwatchPicker.",
} satisfies Meta

export default function Example() {
  const [primary, setPrimary] = useState<Color>(parseColor("#F26B3A"))
  const [surface, setSurface] = useState<Color>(parseColor("#FFF8F3"))
  const [highlight, setHighlight] = useState<Color>(parseColor("hsla(48, 100%, 60%, 0.6)"))
  return (
    <div className="grid w-full max-w-2xl items-start gap-10 @xl:grid-cols-2">
      <div className="flex flex-col gap-4 rounded-xl border bg-card p-5 shadow-xs">
        <p className="font-semibold tracking-tight">Brand theme</p>
        <div className="flex items-center justify-between gap-4">
          <span className="text-sm text-muted-foreground">Primary</span>
          <ColorPicker label="Primary colour" value={primary} onChange={setPrimary} />
        </div>
        <div className="flex items-center justify-between gap-4">
          <span className="text-sm text-muted-foreground">Surface</span>
          <ColorPicker label="Surface colour" value={surface} onChange={setSurface} />
        </div>
        <div className="flex items-center justify-between gap-4">
          <span className="text-sm text-muted-foreground">Highlight</span>
          <ColorPicker label="Highlight colour" value={highlight} onChange={setHighlight} showAlpha />
        </div>
      </div>
      <div className="flex flex-col gap-4">
        <div className="rounded-xl border p-5 shadow-xs" style={{ background: surface.toString("css") }}>
          <p className="text-sm leading-relaxed text-black/80">
            Orbit turns your notes into <span className="rounded px-0.5" style={{ background: highlight.toString("css") }}>shareable briefs</span> in seconds.
          </p>
          <span className="mt-4 inline-flex rounded-lg px-3 py-1.5 text-sm font-medium text-white shadow-sm" style={{ background: primary.toString("css") }}>Start free trial</span>
        </div>
        <div className="flex w-fit items-center gap-1 rounded-xl border bg-card p-1 shadow-xs">
          <span className="flex size-8 items-center justify-center rounded-md text-muted-foreground"><Bold className="size-4" /></span>
          <span className="flex size-8 items-center justify-center rounded-md text-muted-foreground"><Italic className="size-4" /></span>
          <span className="mx-1 h-5 w-px bg-border" />
          <Highlighter className="ml-1 size-4 text-muted-foreground" aria-hidden />
          <ColorPicker label="Text highlight" variant="swatch" value={highlight} onChange={setHighlight} showAlpha />
        </div>
      </div>
    </div>
  )
}
`;export{e as default};