var e=`// SPDX-License-Identifier: MIT
// Copyright (c) 2026 Senova Systems LLC and contributors
"use client"
import * as React from "react"
import { Heart, LayoutGrid, Rows2, ShoppingBag, SlidersHorizontal, Star, X } from "@/components/ui/icons"
import { Button as AriaButton, ToggleButton } from "react-aria-components"
import { Badge } from "@/components/ui/badge"
import { Button } from "@/components/ui/button"
import { Checkbox } from "@/components/ui/checkbox"
import { CheckboxGroup } from "@/components/ui/checkbox-group"
import { RangeSlider } from "@/components/ui/range-slider"
import { Select, SelectItem } from "@/components/ui/select"
import { Switch } from "@/components/ui/switch"
import { SegmentedControl, SegmentedControlItem } from "@/components/ui/segmented-control"
import { Toaster, toast } from "@/components/ui/toast"
import { cn } from "@/lib/utils"
import type { Meta } from "@/lib/meta"

export const meta = {
  title: "Product grid: filters sidebar and sorting",
  description: "A storefront collection page: category, colour, price-range and in-stock filters in a sidebar, active filter chips, sort and density controls, and product cards with quick add.",
  category: "E-commerce",
  tags: ["ecommerce", "product grid", "collection", "filters", "sort", "catalog", "shop"],
  agent: "Use as /collections/[slug]. Replace PRODUCTS (shape drives the CSS illustration; swap for real images). All filters and sort run client-side; move them to query params for large catalogs.",
  height: 1000,
} satisfies Meta

type Shape = "mug" | "vase" | "lamp" | "bowl" | "candle" | "carafe"
type Category = "Ceramics" | "Lighting" | "Tableware" | "Candles"

interface Product {
  id: string
  name: string
  category: Category
  price: number
  compareAt?: number
  rating: number
  reviews: number
  colors: { name: string; value: string }[]
  shape: Shape
  bg: string
  inStock: boolean
  badge?: string
}

const C = {
  sand: { name: "Sand", value: "oklch(0.86 0.04 75)" },
  clay: { name: "Clay", value: "oklch(0.62 0.12 45)" },
  sage: { name: "Sage", value: "oklch(0.72 0.06 145)" },
  ink: { name: "Ink", value: "oklch(0.32 0.03 260)" },
  bone: { name: "Bone", value: "oklch(0.95 0.015 85)" },
  dusk: { name: "Dusk", value: "oklch(0.62 0.08 290)" },
}

const PRODUCTS: Product[] = [
  { id: "p1", name: "Arc Stoneware Mug", category: "Ceramics", price: 28, rating: 4.8, reviews: 412, colors: [C.sand, C.ink, C.sage], shape: "mug", bg: "from-amber-100 to-orange-200", inStock: true, badge: "Bestseller" },
  { id: "p2", name: "Dune Bud Vase", category: "Ceramics", price: 42, rating: 4.6, reviews: 128, colors: [C.clay, C.bone], shape: "vase", bg: "from-rose-100 to-orange-100", inStock: true },
  { id: "p3", name: "Halo Table Lamp", category: "Lighting", price: 189, compareAt: 229, rating: 4.9, reviews: 86, colors: [C.bone, C.ink], shape: "lamp", bg: "from-stone-100 to-amber-100", inStock: true, badge: "Sale" },
  { id: "p4", name: "Tide Serving Bowl", category: "Tableware", price: 64, rating: 4.7, reviews: 203, colors: [C.sage, C.sand], shape: "bowl", bg: "from-emerald-50 to-teal-100", inStock: true },
  { id: "p5", name: "Ember Soy Candle", category: "Candles", price: 34, rating: 4.5, reviews: 657, colors: [C.clay], shape: "candle", bg: "from-orange-100 to-amber-200", inStock: true, badge: "New" },
  { id: "p6", name: "Still Water Carafe", category: "Tableware", price: 58, rating: 4.4, reviews: 74, colors: [C.bone, C.dusk], shape: "carafe", bg: "from-sky-50 to-indigo-100", inStock: false },
  { id: "p7", name: "Ridge Planter Vase", category: "Ceramics", price: 76, rating: 4.8, reviews: 51, colors: [C.ink, C.sand], shape: "vase", bg: "from-slate-100 to-stone-200", inStock: true },
  { id: "p8", name: "Glow Mini Lamp", category: "Lighting", price: 98, rating: 4.6, reviews: 142, colors: [C.dusk, C.bone], shape: "lamp", bg: "from-violet-100 to-fuchsia-100", inStock: true },
  { id: "p9", name: "Fig & Cedar Candle", category: "Candles", price: 38, rating: 4.9, reviews: 318, colors: [C.sage], shape: "candle", bg: "from-lime-50 to-emerald-100", inStock: true },
  { id: "p10", name: "Pebble Espresso Cup", category: "Ceramics", price: 22, compareAt: 26, rating: 4.3, reviews: 96, colors: [C.clay, C.ink, C.bone], shape: "mug", bg: "from-orange-50 to-rose-100", inStock: true },
  { id: "p11", name: "Shore Nesting Bowls", category: "Tableware", price: 88, rating: 4.7, reviews: 162, colors: [C.bone, C.sage], shape: "bowl", bg: "from-amber-50 to-yellow-100", inStock: false },
  { id: "p12", name: "Linen Oil Carafe", category: "Tableware", price: 46, rating: 4.5, reviews: 39, colors: [C.sand], shape: "carafe", bg: "from-stone-50 to-orange-100", inStock: true },
]

function ProductArt({ shape, color, className }: { shape: Shape; color: string; className?: string }) {
  const shade = \`color-mix(in oklab, \${color} 78%, black)\`
  return (
    <svg viewBox="0 0 120 120" className={cn("drop-shadow-[0_12px_14px_rgba(0,0,0,0.12)]", className)} aria-hidden>
      <ellipse cx="60" cy="104" rx="34" ry="5" fill="black" opacity="0.08" />
      {shape === "mug" && (<><rect x="30" y="38" width="48" height="62" rx="10" fill={color} /><path d="M78 52h6a12 12 0 0 1 0 24h-6" fill="none" stroke={color} strokeWidth="7" /><rect x="30" y="38" width="48" height="8" rx="4" fill={shade} opacity="0.35" /></>)}
      {shape === "vase" && (<><path d="M50 22h20v10c0 6 14 12 14 34 0 22-10 34-24 34S36 88 36 66c0-22 14-28 14-34z" fill={color} /><rect x="50" y="20" width="20" height="5" rx="2.5" fill={shade} opacity="0.4" /></>)}
      {shape === "lamp" && (<><path d="M34 54 44 22h32l10 32z" fill={color} /><rect x="57" y="54" width="6" height="34" fill={shade} /><ellipse cx="60" cy="96" rx="20" ry="6" fill={shade} /><ellipse cx="60" cy="54" rx="26" ry="3" fill="white" opacity="0.5" /></>)}
      {shape === "bowl" && (<><path d="M22 56h76c0 24-16 40-38 40S22 80 22 56z" fill={color} /><ellipse cx="60" cy="56" rx="38" ry="7" fill={shade} opacity="0.45" /></>)}
      {shape === "candle" && (<><rect x="36" y="44" width="48" height="56" rx="6" fill={color} /><rect x="36" y="62" width="48" height="18" fill="white" opacity="0.55" /><rect x="59" y="32" width="2" height="12" fill="#333" /><path d="M60 18c4 6 4 10 0 14-4-4-4-8 0-14z" fill="#f59e0b" /></>)}
      {shape === "carafe" && (<><path d="M52 18h16v18c12 8 18 20 18 36 0 18-12 28-26 28S34 90 34 72c0-16 6-28 18-36z" fill={color} opacity="0.85" /><path d="M42 70h36" stroke="white" strokeOpacity="0.6" strokeWidth="2" /><rect x="50" y="14" width="20" height="6" rx="3" fill={shade} /></>)}
    </svg>
  )
}

const CATEGORIES: Category[] = ["Ceramics", "Lighting", "Tableware", "Candles"]
const COLORS = Object.values(C)

export default function CommerceProductGrid() {
  const [cats, setCats] = React.useState<string[]>([])
  const [colors, setColors] = React.useState<string[]>([])
  const [price, setPrice] = React.useState<number[]>([0, 250])
  const [inStock, setInStock] = React.useState(false)
  const [sort, setSort] = React.useState("featured")
  const [cols, setCols] = React.useState("3")
  const [liked, setLiked] = React.useState<Set<string>>(new Set(["p3"]))
  const [added, setAdded] = React.useState<string | null>(null)
  const [cart, setCart] = React.useState(2)
  const [showFilters, setShowFilters] = React.useState(false)

  const shown = PRODUCTS.filter(
    (p) =>
      (!cats.length || cats.includes(p.category)) &&
      (!colors.length || p.colors.some((c) => colors.includes(c.name))) &&
      p.price >= price[0]! && p.price <= price[1]! &&
      (!inStock || p.inStock),
  ).sort((a, b) => (sort === "low" ? a.price - b.price : sort === "high" ? b.price - a.price : sort === "rating" ? b.rating - a.rating : 0))

  const chips = [
    ...cats.map((c) => ({ key: \`c-\${c}\`, label: c, clear: () => setCats((x) => x.filter((y) => y !== c)) })),
    ...colors.map((c) => ({ key: \`k-\${c}\`, label: c, clear: () => setColors((x) => x.filter((y) => y !== c)) })),
    ...(price[0] !== 0 || price[1] !== 250 ? [{ key: "price", label: \`$\${price[0]}–$\${price[1]}\`, clear: () => setPrice([0, 250]) }] : []),
    ...(inStock ? [{ key: "stock", label: "In stock", clear: () => setInStock(false) }] : []),
  ]

  const filters = (
    <div className="flex flex-col gap-7">
      <CheckboxGroup label="Category" value={cats} onChange={setCats}>
        {CATEGORIES.map((c) => (
          <Checkbox key={c} value={c}>
            <span className="flex w-40 justify-between">{c}<span className="text-xs text-muted-foreground">{PRODUCTS.filter((p) => p.category === c).length}</span></span>
          </Checkbox>
        ))}
      </CheckboxGroup>
      <div className="flex flex-col gap-2">
        <span className="text-sm font-medium">Colour</span>
        <div className="flex flex-wrap gap-2">
          {COLORS.map((c) => (
            <ToggleButton
              key={c.name}
              aria-label={c.name}
              isSelected={colors.includes(c.name)}
              onChange={(v) => setColors((x) => (v ? [...x, c.name] : x.filter((y) => y !== c.name)))}
              className="size-8 rounded-full border-2 border-background shadow-[0_0_0_1px_var(--color-border)] outline-none transition-shadow data-[selected]:shadow-[0_0_0_2px_var(--color-foreground)] data-[focus-visible]:ring-2 data-[focus-visible]:ring-ring"
              style={{ background: c.value }}
            />
          ))}
        </div>
      </div>
      <RangeSlider label="Price" minValue={0} maxValue={250} step={5} value={price} onChange={setPrice} formatOptions={{ style: "currency", currency: "USD", maximumFractionDigits: 0 }} />
      <Switch isSelected={inStock} onChange={setInStock}>In stock only</Switch>
    </div>
  )

  return (
    <div className="min-h-[1000px] bg-background text-foreground">
      <header className="border-b">
        <div className="mx-auto flex max-w-7xl items-center gap-6 px-4 py-4 sm:px-6 lg:px-8">
          <span className="font-display text-xl tracking-tight">Fieldnote Home</span>
          <nav className="hidden gap-5 text-sm text-muted-foreground md:flex">
            <span className="font-medium text-foreground">Shop</span><span>Journal</span><span>Studio</span><span>Gifts</span>
          </nav>
          <Button variant="ghost" size="sm" className="ml-auto" onPress={() => toast(\`\${cart} item\${cart === 1 ? "" : "s"} in your bag\`, { description: "Free shipping on orders over $75.", action: { label: "Checkout", onAction: () => toast.success("Opening checkout") } })}><ShoppingBag /> Bag <Badge size="sm" variant="default" className="tabular-nums">{cart}</Badge></Button>
        </div>
      </header>

      <div className="mx-auto max-w-7xl px-4 py-8 sm:px-6 lg:px-8">
        <div className="flex flex-col gap-2">
          <p className="text-sm text-muted-foreground">Shop / Home</p>
          <h1 className="font-display text-4xl tracking-tight">Objects for slow mornings</h1>
          <p className="max-w-xl text-muted-foreground">Hand-thrown ceramics, warm lighting and small-batch candles from studios we visit.</p>
        </div>

        <div className="mt-8 grid gap-8 lg:grid-cols-[220px_minmax(0,1fr)]">
          <aside className="hidden lg:block">{filters}</aside>

          <div className="min-w-0">
            <div className="flex flex-wrap items-center gap-2 border-b pb-4">
              <Button variant="outline" size="sm" className="lg:hidden" onPress={() => setShowFilters((s) => !s)}><SlidersHorizontal /> Filters {chips.length ? \`(\${chips.length})\` : ""}</Button>
              <span className="text-sm text-muted-foreground">{shown.length} products</span>
              <div className="ml-auto flex items-center gap-2">
                <Select aria-label="Sort by" selectedKey={sort} onSelectionChange={(k) => setSort(String(k))} className="w-44 [&_button]:h-8">
                  <SelectItem id="featured">Featured</SelectItem>
                  <SelectItem id="rating">Top rated</SelectItem>
                  <SelectItem id="low">Price: low to high</SelectItem>
                  <SelectItem id="high">Price: high to low</SelectItem>
                </Select>
                <SegmentedControl aria-label="Columns" size="sm" value={cols} onChange={setCols} className="hidden sm:inline-flex">
                  <SegmentedControlItem value="3" icon={<LayoutGrid />} aria-label="Three columns" />
                  <SegmentedControlItem value="2" icon={<Rows2 />} aria-label="Two columns" />
                </SegmentedControl>
              </div>
            </div>

            {showFilters ? <div className="mt-4 animate-fade-in rounded-xl border bg-card p-4 lg:hidden">{filters}</div> : null}

            {chips.length ? (
              <div className="mt-4 flex flex-wrap items-center gap-2">
                {chips.map((c) => (
                  <AriaButton key={c.key} onPress={c.clear} className="inline-flex h-7 items-center gap-1 rounded-full border bg-muted/50 pl-3 pr-2 text-xs font-medium outline-none data-[hovered]:bg-muted data-[focus-visible]:ring-2 data-[focus-visible]:ring-ring">
                    {c.label}<X className="size-3" />
                  </AriaButton>
                ))}
                <AriaButton onPress={() => { setCats([]); setColors([]); setPrice([0, 250]); setInStock(false) }} className="text-xs text-muted-foreground underline-offset-4 outline-none data-[hovered]:underline">Clear all</AriaButton>
              </div>
            ) : null}

            <ul className={cn("mt-6 grid gap-x-5 gap-y-10 grid-cols-2", cols === "3" ? "md:grid-cols-3" : "md:grid-cols-2")}>
              {shown.map((p) => (
                <li key={p.id} className="group flex flex-col">
                  <div className={cn("relative flex aspect-[4/5] items-center justify-center overflow-hidden rounded-2xl bg-gradient-to-br dark:opacity-90", p.bg)}>
                    <ProductArt shape={p.shape} color={p.colors[0]!.value} className="w-3/5 transition-transform duration-500 ease-out-expo group-hover:-translate-y-1 group-hover:scale-105" />
                    {p.badge ? <Badge size="sm" className="absolute left-3 top-3 bg-white/90 text-neutral-900" variant="outline">{p.badge}</Badge> : null}
                    {!p.inStock ? <span className="absolute inset-x-3 bottom-3 rounded-lg bg-white/85 py-1.5 text-center text-xs font-medium text-neutral-700 backdrop-blur">Back in stock soon</span> : null}
                    <ToggleButton
                      aria-label={liked.has(p.id) ? \`Remove \${p.name} from wishlist\` : \`Save \${p.name}\`}
                      isSelected={liked.has(p.id)}
                      onChange={(v) => setLiked((s) => { const n = new Set(s); if (v) n.add(p.id); else n.delete(p.id); return n })}
                      className="absolute right-3 top-3 flex size-8 items-center justify-center rounded-full bg-white/85 text-neutral-700 outline-none backdrop-blur transition-colors data-[selected]:text-rose-600 data-[focus-visible]:ring-2 data-[focus-visible]:ring-ring"
                    >
                      <Heart className={cn("size-4", liked.has(p.id) && "fill-current")} />
                    </ToggleButton>
                    {p.inStock ? (
                      <div className="absolute inset-x-3 bottom-3 translate-y-2 opacity-0 transition-all duration-300 group-hover:translate-y-0 group-hover:opacity-100 group-focus-within:translate-y-0 group-focus-within:opacity-100">
                        <Button size="sm" className="w-full bg-neutral-900 text-white data-[hovered]:bg-neutral-800" onPress={() => { setCart((c) => c + 1); setAdded(p.id); window.setTimeout(() => setAdded(null), 1400) }}>
                          <ShoppingBag /> {added === p.id ? "Added" : "Quick add"}
                        </Button>
                      </div>
                    ) : null}
                  </div>
                  <div className="mt-3 flex items-start justify-between gap-2">
                    <div className="min-w-0">
                      <h2 className="truncate text-sm font-medium">{p.name}</h2>
                      <p className="flex items-center gap-1 text-xs text-muted-foreground"><Star className="size-3 fill-warning text-warning" />{p.rating} <span>({p.reviews})</span></p>
                    </div>
                    <div className="text-right text-sm tabular-nums">
                      <div className={cn("font-medium", p.compareAt && "text-destructive")}>\${p.price}</div>
                      {p.compareAt ? <div className="text-xs text-muted-foreground line-through">\${p.compareAt}</div> : null}
                    </div>
                  </div>
                  <div className="mt-2 flex gap-1.5">
                    {p.colors.map((c) => <span key={c.name} title={c.name} className="size-3 rounded-full ring-1 ring-border" style={{ background: c.value }} />)}
                  </div>
                </li>
              ))}
            </ul>
            {!shown.length ? (
              <div className="mt-10 rounded-2xl border border-dashed p-12 text-center">
                <p className="font-medium">No products match those filters</p>
                <Button variant="outline" size="sm" className="mt-3" onPress={() => { setCats([]); setColors([]); setPrice([0, 250]); setInStock(false) }}>Clear filters</Button>
              </div>
            ) : null}
          </div>
        </div>
      </div>
      <Toaster />
    </div>
  )
}
`;export{e as default};