var e=`// SPDX-License-Identifier: MIT
// Copyright (c) 2026 Senova Systems LLC and contributors
"use client"
import * as React from "react"
import { ArrowRight, ArrowUpRight } from "@/components/ui/icons"
import { Link } from "react-aria-components"
import { SegmentedControl, SegmentedControlItem } from "@/components/ui/segmented-control"
import { Toaster, toast } from "@/components/ui/toast"
import { cn } from "@/lib/utils"
import type { Meta } from "@/lib/meta"

export const meta = {
  title: "Categories: bento tiles with illustrations",
  description: "A shop-by-category section: an asymmetric bento of illustrated category tiles with item counts and hover reveals, plus an audience switch that swaps the set.",
  category: "E-commerce",
  tags: ["ecommerce", "categories", "collections", "bento", "tiles", "navigation", "shop by"],
  agent: "Use on a storefront home or /collections. Replace SETS (title, count, href, hue, shape). Tiles are links; the first tile spans two rows on desktop.",
  height: 760,
} satisfies Meta

type Shape = "jacket" | "boot" | "tent" | "pack" | "bottle" | "beanie"
interface Cat { title: string; count: number; blurb: string; hue: number; shape: Shape }

const SETS: Record<string, Cat[]> = {
  women: [
    { title: "Insulated jackets", count: 48, blurb: "Warm when wet, packs to nothing", hue: 145, shape: "jacket" },
    { title: "Trail footwear", count: 36, blurb: "Grippy, light, broken in on day one", hue: 40, shape: "boot" },
    { title: "Backpacks", count: 22, blurb: "Daypacks to 60 L", hue: 255, shape: "pack" },
    { title: "Camp", count: 31, blurb: "Tents, quilts and stoves", hue: 95, shape: "tent" },
    { title: "Hydration", count: 18, blurb: "Bottles & filters", hue: 210, shape: "bottle" },
    { title: "Hats & gloves", count: 27, blurb: "Merino everything", hue: 20, shape: "beanie" },
  ],
  men: [
    { title: "Shells & rain", count: 41, blurb: "3-layer, fully taped seams", hue: 230, shape: "jacket" },
    { title: "Hiking boots", count: 29, blurb: "Waterproof, resoleable", hue: 55, shape: "boot" },
    { title: "Packs", count: 24, blurb: "Fast & light to expedition", hue: 15, shape: "pack" },
    { title: "Shelter", count: 19, blurb: "1–4 person tents", hue: 130, shape: "tent" },
    { title: "Bottles", count: 16, blurb: "Insulated steel", hue: 190, shape: "bottle" },
    { title: "Beanies", count: 21, blurb: "Recycled wool", hue: 300, shape: "beanie" },
  ],
}

function Art({ shape, hue }: { shape: Shape; hue: number }) {
  const main = \`oklch(0.55 0.11 \${hue})\`
  const dark = \`oklch(0.4 0.1 \${hue})\`
  const light = \`oklch(0.85 0.06 \${hue})\`
  return (
    <svg viewBox="0 0 120 120" className="size-full drop-shadow-[0_14px_14px_rgba(0,0,0,0.15)]" aria-hidden>
      {shape === "jacket" && <><path d="M44 22 32 28 18 46l-4 46 12 2 4-34 2 48h52l2-48 4 34 12-2-4-46-14-18-12-6q-16 10-32 0z" fill={main} /><path d="M60 30v76" stroke={dark} strokeWidth="2.5" />{[50, 64, 78].map((y) => <path key={y} d={\`M32 \${y}q28 6 56 0\`} stroke={dark} fill="none" opacity=".6" />)}</>}
      {shape === "boot" && <><path d="M30 24h30v40l34 14c6 3 8 8 8 14v6H22V30z" fill={main} /><rect x="22" y="94" width="80" height="8" rx="3" fill={dark} />{[34, 44, 54].map((y) => <path key={y} d={\`M36 \${y}h20\`} stroke={light} strokeWidth="3" strokeLinecap="round" />)}</>}
      {shape === "tent" && <><path d="M60 22 16 98h88z" fill={main} /><path d="M60 22 46 98h28z" fill={dark} /><path d="M60 22v-8" stroke={dark} strokeWidth="3" /></>}
      {shape === "pack" && <><rect x="32" y="24" width="56" height="78" rx="16" fill={main} /><rect x="40" y="56" width="40" height="28" rx="8" fill={dark} /><path d="M46 24c0-12 28-12 28 0" stroke={dark} strokeWidth="5" fill="none" /><rect x="40" y="36" width="40" height="6" rx="3" fill={light} /></>}
      {shape === "bottle" && <><rect x="44" y="30" width="32" height="74" rx="12" fill={main} /><rect x="48" y="16" width="24" height="16" rx="5" fill={dark} /><rect x="44" y="56" width="32" height="18" fill={light} opacity=".7" /></>}
      {shape === "beanie" && <><path d="M24 80c0-34 16-52 36-52s36 18 36 52z" fill={main} /><rect x="20" y="76" width="80" height="20" rx="8" fill={dark} /><circle cx="60" cy="24" r="10" fill={light} />{[36, 48, 60, 72, 84].map((x) => <path key={x} d={\`M\${x} 78v16\`} stroke={main} strokeWidth="2" />)}</>}
    </svg>
  )
}

export default function CommerceCategories() {
  const [set, setSet] = React.useState("women")
  const cats = SETS[set]!

  return (
    <section className="min-h-[760px] bg-background px-4 py-16 text-foreground sm:px-6 lg:px-8">
      <div className="mx-auto max-w-6xl">
        <div className="flex flex-wrap items-end justify-between gap-4">
          <div>
            <p className="text-sm font-medium text-primary">Halcyon Outdoors</p>
            <h2 className="mt-1 text-3xl font-semibold tracking-tight sm:text-4xl">Shop by category</h2>
          </div>
          <SegmentedControl aria-label="Audience" value={set} onChange={setSet}>
            <SegmentedControlItem value="women">Women</SegmentedControlItem>
            <SegmentedControlItem value="men">Men</SegmentedControlItem>
          </SegmentedControl>
        </div>

        <div key={set} className="mt-10 grid animate-fade-in auto-rows-[200px] grid-cols-2 gap-4 md:grid-cols-4">
          {cats.map((c, i) => (
            <Link
              key={c.title}
              href="#"
              onPress={() => toast(\`Opening \${c.title}\`, { description: \`\${c.count} products · \${set === "women" ? "Women" : "Men"}\` })}
              className={cn(
                "group relative flex overflow-hidden rounded-3xl p-5 outline-none transition-shadow data-[hovered]:shadow-lg data-[focus-visible]:ring-[3px] data-[focus-visible]:ring-ring",
                i === 0 && "col-span-2 row-span-2",
                (i === 3 || i >= 4) && "md:col-span-2",
              )}
              style={{ background: \`linear-gradient(150deg, oklch(0.96 0.03 \${c.hue}), oklch(0.86 0.06 \${c.hue}))\` }}
            >
              <div className="relative z-[1] flex flex-col text-neutral-900">
                <span className={cn("font-semibold tracking-tight", i === 0 ? "text-2xl" : "text-base")}>{c.title}</span>
                <span className="text-sm text-neutral-600">{c.count} products</span>
                {i === 0 ? <span className="mt-2 max-w-48 text-sm text-neutral-700">{c.blurb}</span> : null}
              </div>
              <div className={cn("absolute transition-transform duration-500 ease-out-expo group-data-[hovered]:-translate-y-2 group-data-[hovered]:rotate-[-4deg]", i === 0 ? "bottom-4 right-4 size-[62%]" : "bottom-2 right-2 size-28")}>
                <Art shape={c.shape} hue={c.hue} />
              </div>
              <span className="absolute bottom-4 left-5 z-[1] flex size-9 items-center justify-center rounded-full bg-white/80 text-neutral-900 backdrop-blur transition-all group-data-[hovered]:bg-neutral-900 group-data-[hovered]:text-white">
                <ArrowUpRight className="size-4" />
              </span>
            </Link>
          ))}
        </div>

        <div className="mt-8 flex justify-center">
          <Link href="#" onPress={() => toast("All 14 categories", { description: "Opens the full category index." })} className="inline-flex items-center gap-1.5 text-sm font-medium outline-none data-[hovered]:underline data-[focus-visible]:ring-2 data-[focus-visible]:ring-ring">View all 14 categories <ArrowRight className="size-4" /></Link>
        </div>
      </div>
      <Toaster />
    </section>
  )
}
`;export{e as default};