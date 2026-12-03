var e=`// SPDX-License-Identifier: MIT
// Copyright (c) 2026 Senova Systems LLC and contributors
"use client"
import * as React from "react"
import { Check, ChevronRight, Heart, Leaf, Package, RotateCcw, Ruler, ShieldCheck, ShoppingBag, Truck } from "@/components/ui/icons"
import { Radio, RadioGroup, Button as AriaButton, ToggleButton } from "react-aria-components"
import { Accordion, AccordionItem } from "@/components/ui/accordion"
import { Badge } from "@/components/ui/badge"
import { Button } from "@/components/ui/button"
import { NumberField } from "@/components/ui/number-field"
import { RatingDisplay } from "@/components/ui/rating"
import { ColorSwatchPicker, ColorSwatchPickerItem } from "@/components/ui/color-swatch-picker"
import { cn } from "@/lib/utils"
import type { Meta } from "@/lib/meta"

export const meta = {
  title: "Product page: gallery, variants and reviews",
  description: "A product detail page: thumbnail gallery, colour swatches, size radio with sold-out states, quantity stepper, add to bag with confirmation, review summary and accordion details.",
  category: "E-commerce",
  tags: ["ecommerce", "product page", "pdp", "variants", "gallery", "size picker", "add to cart"],
  agent: "Use as /products/[handle]. Replace PRODUCT, COLORS, SIZES and DETAILS; the gallery draws CSS views per colour, swap in images. Add to bag is local; call your cart API.",
  height: 900,
} satisfies Meta

const PRODUCT = { brand: "Halcyon Outdoors", name: "Ridgeline Insulated Jacket", price: 248, rating: 4.7, reviews: 1284, sku: "HAL-RJ-24" }

const COLORS = [
  { id: "#3f4a3c", name: "Moss", body: "oklch(0.42 0.04 140)", bg: "from-emerald-100 to-stone-200" },
  { id: "#c2683c", name: "Ember", body: "oklch(0.6 0.14 45)", bg: "from-orange-100 to-amber-100" },
  { id: "#25324a", name: "Night", body: "oklch(0.3 0.05 260)", bg: "from-slate-200 to-indigo-100" },
  { id: "#e7e1d6", name: "Chalk", body: "oklch(0.92 0.015 85)", bg: "from-stone-100 to-neutral-200" },
]

const SIZES = [
  { id: "XS", stock: 4 }, { id: "S", stock: 12 }, { id: "M", stock: 2 }, { id: "L", stock: 9 }, { id: "XL", stock: 0 }, { id: "XXL", stock: 6 },
]

const VIEWS = ["Front", "Back", "Detail", "On model"]

function JacketArt({ color, view }: { color: string; view: number }) {
  const shade = \`color-mix(in oklab, \${color} 75%, black)\`
  if (view === 2) {
    return (
      <svg viewBox="0 0 200 200" className="size-full" aria-hidden>
        <rect x="20" y="20" width="160" height="160" rx="16" fill={color} />
        {Array.from({ length: 6 }, (_, i) => <path key={i} d={\`M20 \${44 + i * 24} Q100 \${54 + i * 24} 180 \${44 + i * 24}\`} stroke={shade} strokeWidth="2" fill="none" />)}
        <rect x="96" y="20" width="8" height="160" fill={shade} />
        {Array.from({ length: 16 }, (_, i) => <rect key={i} x="94" y={24 + i * 10} width="12" height="4" rx="1" fill="#c9c9c9" />)}
      </svg>
    )
  }
  return (
    <svg viewBox="0 0 200 200" className="size-full drop-shadow-[0_20px_20px_rgba(0,0,0,0.15)]" aria-hidden>
      <path d="M70 34 L52 42 L30 70 L22 142 L40 146 L48 92 L50 170 L150 170 L152 92 L160 146 L178 142 L170 70 L148 42 L130 34 Q100 48 70 34Z" fill={color} />
      {[70, 92, 114, 136].map((y) => <path key={y} d={\`M50 \${y} Q100 \${y + 8} 150 \${y}\`} stroke={shade} strokeWidth="1.5" fill="none" opacity="0.7" />)}
      <path d="M70 34 Q100 52 130 34 L124 26 Q100 38 76 26Z" fill={shade} />
      {view === 0 ? <><line x1="100" y1="44" x2="100" y2="170" stroke={shade} strokeWidth="3" /><rect x="60" y="118" width="22" height="3" rx="1.5" fill={shade} /><rect x="118" y="118" width="22" height="3" rx="1.5" fill={shade} /></> : null}
      {view === 3 ? <circle cx="100" cy="20" r="14" fill="oklch(0.78 0.06 60)" /> : null}
    </svg>
  )
}

export default function CommerceProductDetail() {
  const [colorId, setColorId] = React.useState(COLORS[0]!.id)
  const color = COLORS.find((c) => c.id === colorId)!
  const [size, setSize] = React.useState<string | null>("M")
  const [qty, setQty] = React.useState(1)
  const [view, setView] = React.useState(0)
  const [added, setAdded] = React.useState(false)
  const [saved, setSaved] = React.useState(false)
  const stock = SIZES.find((s) => s.id === size)?.stock ?? 0

  return (
    <div className="min-h-[900px] bg-background text-foreground">
      <div className="mx-auto max-w-6xl px-4 py-6 sm:px-6 lg:px-8">
        <nav aria-label="Breadcrumb" className="flex items-center gap-1 text-xs text-muted-foreground">
          <span>Men</span><ChevronRight className="size-3" /><span>Jackets</span><ChevronRight className="size-3" /><span className="text-foreground">Insulated</span>
        </nav>

        <div className="mt-6 grid grid-cols-1 gap-10 lg:grid-cols-[minmax(0,1.1fr)_minmax(0,1fr)]">
          {/* Gallery */}
          <div className="flex flex-col-reverse gap-3 self-start sm:flex-row lg:sticky lg:top-6">
            <div className="flex gap-3 sm:flex-col">
              {VIEWS.map((v, i) => (
                <AriaButton
                  key={v}
                  aria-label={\`\${v} view\`}
                  aria-pressed={view === i}
                  onPress={() => setView(i)}
                  className={cn("relative size-16 overflow-hidden rounded-xl bg-gradient-to-br p-1.5 outline-none ring-offset-2 ring-offset-background transition-shadow data-[focus-visible]:ring-2 data-[focus-visible]:ring-ring sm:size-20", color.bg, view === i ? "ring-2 ring-foreground" : "opacity-70 data-[hovered]:opacity-100")}
                >
                  <JacketArt color={color.body} view={i} />
                </AriaButton>
              ))}
            </div>
            <div className={cn("relative flex aspect-square min-w-0 flex-1 items-center justify-center overflow-hidden rounded-3xl bg-gradient-to-br p-10 transition-colors", color.bg)}>
              <div key={\`\${colorId}-\${view}\`} className="size-full animate-fade-in"><JacketArt color={color.body} view={view} /></div>
              <Badge className="absolute left-4 top-4 bg-white/90 text-neutral-900" variant="outline"><Leaf /> Recycled fill</Badge>
              <span className="absolute bottom-4 right-4 rounded-full bg-black/60 px-2.5 py-1 text-xs text-white">{view + 1} / {VIEWS.length}</span>
            </div>
          </div>

          {/* Buy box */}
          <div className="flex flex-col gap-6">
            <div>
              <p className="text-sm font-medium text-muted-foreground">{PRODUCT.brand}</p>
              <h1 className="mt-1 text-3xl font-semibold tracking-tight">{PRODUCT.name}</h1>
              <div className="mt-3 flex flex-wrap items-center gap-3">
                <span className="text-2xl font-semibold tabular-nums">\${PRODUCT.price}</span>
                <span className="text-sm text-muted-foreground">or 4 × \${(PRODUCT.price / 4).toFixed(2)}</span>
                <a href="#reviews" className="ml-auto text-sm"><RatingDisplay value={PRODUCT.rating} size="sm" showValue count={PRODUCT.reviews} /></a>
              </div>
            </div>

            <div className="flex flex-col gap-3">
              <div className="text-sm"><span className="font-medium">Colour:</span> <span className="text-muted-foreground">{color.name}</span></div>
              <ColorSwatchPicker aria-label="Colour" value={colorId} onChange={(c) => setColorId(c.toString("hex").toLowerCase())} size="lg">
                {COLORS.map((c) => <ColorSwatchPickerItem key={c.id} color={c.id} colorName={c.name} />)}
              </ColorSwatchPicker>
            </div>

            <div className="flex flex-col gap-3">
              <div className="flex items-center justify-between text-sm">
                <span><span className="font-medium">Size:</span> <span className="text-muted-foreground">{size ?? "Select"}</span></span>
                <Button variant="link" size="xs"><Ruler /> Size guide</Button>
              </div>
              <RadioGroup aria-label="Size" value={size} onChange={setSize} orientation="horizontal" className="grid grid-cols-6 gap-2">
                {SIZES.map((s) => (
                  <Radio
                    key={s.id}
                    value={s.id}
                    isDisabled={s.stock === 0}
                    className={cn(
                      "relative flex h-11 cursor-default items-center justify-center rounded-lg border text-sm font-medium outline-none transition-colors",
                      "data-[hovered]:border-foreground/40 data-[selected]:border-foreground data-[selected]:bg-foreground data-[selected]:text-background",
                      "data-[focus-visible]:ring-2 data-[focus-visible]:ring-ring data-[focus-visible]:ring-offset-2 data-[focus-visible]:ring-offset-background",
                      "data-[disabled]:cursor-not-allowed data-[disabled]:text-muted-foreground/50 data-[disabled]:[background:linear-gradient(to_top_right,transparent_calc(50%-0.5px),var(--color-border)_50%,transparent_calc(50%+0.5px))]",
                    )}
                  >
                    {s.id}
                  </Radio>
                ))}
              </RadioGroup>
              {size && stock > 0 && stock <= 4 ? <p className="text-sm font-medium text-warning-foreground dark:text-warning">Only {stock} left in {size}</p> : null}
            </div>

            <div className="flex gap-3">
              <NumberField aria-label="Quantity" value={qty} onChange={(v) => setQty(Number.isNaN(v) ? 1 : v)} minValue={1} maxValue={Math.max(1, stock)} size="lg" className="w-32" />
              <Button size="lg" className="h-11 flex-1" isDisabled={!size} onPress={() => { setAdded(true); window.setTimeout(() => setAdded(false), 2200) }}>
                {added ? <><Check /> Added to bag</> : <><ShoppingBag /> Add to bag · \${PRODUCT.price * qty}</>}
              </Button>
              <ToggleButton
                aria-label={saved ? "Remove from wishlist" : "Save to wishlist"}
                isSelected={saved}
                onChange={setSaved}
                className="flex size-11 shrink-0 items-center justify-center rounded-lg border outline-none transition-colors data-[hovered]:bg-accent data-[selected]:border-rose-300 data-[selected]:text-rose-600 data-[focus-visible]:ring-2 data-[focus-visible]:ring-ring"
              >
                <Heart className={cn("size-5", saved && "fill-current")} />
              </ToggleButton>
            </div>

            <ul className="grid gap-2 rounded-xl border bg-muted/30 p-4 text-sm sm:grid-cols-3">
              <li className="flex items-center gap-2"><Truck className="size-4 text-muted-foreground" /> Free 2-day shipping</li>
              <li className="flex items-center gap-2"><RotateCcw className="size-4 text-muted-foreground" /> 60-day returns</li>
              <li className="flex items-center gap-2"><ShieldCheck className="size-4 text-muted-foreground" /> Lifetime repairs</li>
            </ul>

            <div id="reviews" className="flex items-center gap-5 rounded-xl border p-4">
              <div className="text-center">
                <div className="text-4xl font-semibold tabular-nums tracking-tight">{PRODUCT.rating}</div>
                <RatingDisplay value={PRODUCT.rating} size="sm" />
              </div>
              <div className="flex-1 space-y-1">
                {[78, 14, 5, 2, 1].map((p, i) => (
                  <div key={i} className="flex items-center gap-2 text-xs">
                    <span className="w-3 tabular-nums text-muted-foreground">{5 - i}</span>
                    <div className="h-1.5 flex-1 overflow-hidden rounded-full bg-muted"><div className="h-full rounded-full bg-warning" style={{ width: \`\${p}%\` }} /></div>
                    <span className="w-8 text-right tabular-nums text-muted-foreground">{p}%</span>
                  </div>
                ))}
              </div>
            </div>

            <Accordion defaultExpandedKeys={["details"]}>
              <AccordionItem id="details" title="Details & fit">
                <ul className="list-disc space-y-1 pl-5 text-sm text-muted-foreground">
                  <li>Regular fit, hits at the hip. Model is 6′1″ wearing M.</li>
                  <li>100% recycled ripstop shell with PFC-free water repellent.</li>
                  <li>Packs into its own chest pocket.</li>
                </ul>
              </AccordionItem>
              <AccordionItem id="materials" title="Materials & care">
                <p className="text-sm text-muted-foreground">Shell and lining: 100% recycled nylon. Insulation: 120g PrimaLoft® Gold Eco. Machine wash cold, tumble dry low.</p>
              </AccordionItem>
              <AccordionItem id="shipping" title="Shipping & returns">
                <p className="flex items-start gap-2 text-sm text-muted-foreground"><Package className="mt-0.5 size-4 shrink-0" /> Ships in 1 business day from Portland, OR. Free returns within 60 days, even if worn outside.</p>
              </AccordionItem>
            </Accordion>
            <p className="text-xs text-muted-foreground">SKU {PRODUCT.sku}-{color.name.toUpperCase()}-{size ?? "—"}</p>
          </div>
        </div>
      </div>
    </div>
  )
}
`;export{e as default};