var e=`// SPDX-License-Identifier: MIT
// Copyright (c) 2026 Senova Systems LLC and contributors
import { useState } from "react"
import { parseColor, type Color } from "react-aria-components"
import { ColorField } from "@/components/ui/color-field"
import type { Meta } from "@/lib/meta"

export const meta = {
  title: "Color Field",
  description: "Hex colour input with a live swatch preview, shorthand parsing and arrow-key nudging; also edits single channels.",
  category: "Pickers",
  tags: ["color", "hex", "input", "brand color", "field"],
  agent: "Use where people type or paste exact colours (brand settings, tokens). Props: value/onChange (Color | null), label, showSwatch, channel ('hue', 'red'…) for numeric channel editing, isRequired. For visual picking use ColorPicker.",
} satisfies Meta

export default function Example() {
  const [brand, setBrand] = useState<Color | null>(parseColor("#F26B3A"))
  const [hsl, setHsl] = useState<Color | null>(parseColor("hsl(220, 75%, 55%)"))
  return (
    <div className="grid w-full max-w-2xl items-start gap-x-10 gap-y-6 @xl:grid-cols-2">
      <div className="flex flex-col gap-3">
        <ColorField label="Brand colour" value={brand} onChange={setBrand} description="Used for buttons, links and focus rings." />
        <div className="flex items-center gap-3 rounded-xl border bg-card p-3 shadow-xs">
          <span className="rounded-md px-3 py-1.5 text-sm font-medium text-white shadow-sm" style={{ background: brand?.toString("css") ?? "transparent" }}>Get started</span>
          <span className="text-sm font-medium underline underline-offset-4" style={{ color: brand?.toString("css") }}>Read the docs</span>
        </div>
      </div>
      <div className="flex flex-col gap-3">
        <span className="text-sm font-medium">Edit by channel</span>
        <div className="grid grid-cols-3 gap-3">
          <ColorField label="Hue" channel="hue" value={hsl} onChange={setHsl} />
          <ColorField label="Sat." channel="saturation" value={hsl} onChange={setHsl} />
          <ColorField label="Light." channel="lightness" value={hsl} onChange={setHsl} />
        </div>
        <div className="h-12 rounded-xl ring-1 ring-inset ring-foreground/10" style={{ background: hsl?.toString("css") }} />
      </div>
      <ColorField label="Background" defaultValue="#0F172A" />
      <ColorField label="Accent" placeholder="e.g. #22C55E" isInvalid errorMessage="Enter a valid hex colour." />
    </div>
  )
}
`;export{e as default};