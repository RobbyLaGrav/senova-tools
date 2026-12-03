var e=`// SPDX-License-Identifier: MIT
// Copyright (c) 2026 Senova Systems LLC and contributors
import { ColorSwatch } from "@/components/ui/color-swatch"
import type { Meta } from "@/lib/meta"

export const meta = {
  title: "Color Swatch",
  description: "A colour preview with alpha checkerboard, five sizes, three shapes and a spoken colour name.",
  category: "Pickers",
  tags: ["color", "swatch", "palette", "preview", "chip"],
  agent: "Use to display a colour (palettes, tokens, product variants). Props: color (string or Color), size xs-xl, shape circle|square|rounded, colorName for a custom spoken name. To let users pick one use ColorSwatchPicker.",
} satisfies Meta

const PALETTE = [
  { name: "Ember", scale: ["#fff1eb", "#ffd3c0", "#ffa585", "#f9734a", "#e2522a", "#b83d1d", "#8a2f18"] },
  { name: "Lagoon", scale: ["#e9f7fb", "#c4ebf4", "#8dd7ea", "#4dbbd9", "#2299bd", "#1b7899", "#195e77"] },
  { name: "Moss", scale: ["#eef7ec", "#d3ecce", "#a9d9a0", "#76c06a", "#52a246", "#3f8136", "#33652e"] },
]

const SIZES = [
  { label: "xs", size: "xs", shape: "circle", color: "#6d5dfc" },
  { label: "sm", size: "sm", shape: "circle", color: "#6d5dfc" },
  { label: "md", size: "md", shape: "circle", color: "#6d5dfc" },
  { label: "lg", size: "lg", shape: "square", color: "#6d5dfc" },
  { label: "xl · 45%", size: "xl", shape: undefined, color: "rgba(109, 93, 252, 0.45)", name: "Iris at 45% opacity" },
  { label: "xl · 20%", size: "xl", shape: "circle", color: "hsla(150, 70%, 45%, 0.2)" },
] as const

export default function Example() {
  return (
    <div className="flex min-w-0 max-w-full flex-col items-center gap-8">
      <div className="flex min-w-0 flex-col gap-3">
        {PALETTE.map((p) => (
          <div key={p.name} className="flex flex-col gap-1.5 @md:flex-row @md:items-center @md:gap-4">
            <span className="text-sm font-medium @md:w-14">{p.name}</span>
            <div className="flex flex-wrap gap-1.5">
              {p.scale.map((c, i) => (
                <div key={c} className="flex flex-col items-center gap-1">
                  <ColorSwatch color={c} size="lg" />
                  <span className="font-mono text-[10px] text-muted-foreground">{(i + 1) * 100}</span>
                </div>
              ))}
            </div>
          </div>
        ))}
      </div>
      <div className="flex flex-wrap items-end justify-center gap-4">
        {SIZES.map((x) => (
          <div key={x.label} className="flex flex-col items-center gap-1.5">
            <ColorSwatch color={x.color} size={x.size} shape={x.shape} colorName={"name" in x ? x.name : undefined} />
            <span className="font-mono text-[10px] text-muted-foreground">{x.label}</span>
          </div>
        ))}
      </div>
    </div>
  )
}
`;export{e as default};