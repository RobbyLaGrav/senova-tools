var e=`// SPDX-License-Identifier: MIT
// Copyright (c) 2026 Senova Systems LLC and contributors
"use client"
import * as React from "react"
import { Button as AriaButton, Dialog as AriaDialog, Form, Heading, Link as AriaLink, Modal, ModalOverlay } from "react-aria-components"
import { ArrowLeft, ArrowRight, Check, ChevronRight, Heart, Lock, Menu as MenuIcon, Minus, Package, Plus, RotateCcw, Search, ShoppingBag, Star, Truck, X } from "@/components/ui/icons"
import { Accordion, AccordionItem } from "@/components/ui/accordion"
import { Avatar } from "@/components/ui/avatar"
import { Menu, MenuItem, MenuPopover, MenuSection, MenuTrigger } from "@/components/ui/menu"
import { Badge } from "@/components/ui/badge"
import { Button } from "@/components/ui/button"
import { Checkbox } from "@/components/ui/checkbox"
import { RadioCards, RadioCard } from "@/components/ui/radio-cards"
import { Select, SelectItem } from "@/components/ui/select"
import { TextField } from "@/components/ui/text-field"
import { cn, formatCurrency } from "@/lib/utils"
import { Toaster, toast } from "@/components/ui/toast"
import type { Meta } from "@/lib/meta"

export const meta = {
  title: "Template: e-commerce storefront",
  description: "Fern & Field, a complete homeware store: home page with hero and collections, category page with filters and sort, product page with gallery, variants and reviews, a slide-over cart and a checkout with shipping options and order summary.",
  category: "Templates",
  tags: ["template", "ecommerce", "store", "shop", "product", "cart", "checkout", "storefront", "app"],
  agent: "Starting point for a storefront. Replace PRODUCTS (name, price, category, colours, art) with your catalogue; product art is generated SVG, swap <ProductArt> for images. Routing is state-based (\`page\`); cart state lives in the root and the cart sheet opens from the bag icon or after Add to bag.",
  height: 860,
} satisfies Meta

type Kind = "vase" | "mug" | "lamp" | "chair" | "pot" | "throw" | "bowl" | "candle"
type Cat = "Ceramics" | "Lighting" | "Furniture" | "Textiles"
interface Product { id: string; name: string; price: number; cat: Cat; kind: Kind; bg: number; colors: { name: string; hue: number }[]; rating: number; reviews: number; badge?: string }

const PRODUCTS: Product[] = [
  { id: "p1", name: "Dune Stoneware Vase", price: 68, cat: "Ceramics", kind: "vase", bg: 60, colors: [{ name: "Sand", hue: 70 }, { name: "Clay", hue: 35 }, { name: "Moss", hue: 130 }], rating: 4.8, reviews: 214, badge: "Bestseller" },
  { id: "p2", name: "Morning Ritual Mug", price: 28, cat: "Ceramics", kind: "mug", bg: 200, colors: [{ name: "Ocean", hue: 220 }, { name: "Chalk", hue: 80 }], rating: 4.9, reviews: 532 },
  { id: "p3", name: "Halo Table Lamp", price: 189, cat: "Lighting", kind: "lamp", bg: 40, colors: [{ name: "Brass", hue: 80 }, { name: "Black", hue: 260 }], rating: 4.7, reviews: 98, badge: "New" },
  { id: "p4", name: "Alder Lounge Chair", price: 640, cat: "Furniture", kind: "chair", bg: 150, colors: [{ name: "Oat", hue: 75 }, { name: "Forest", hue: 150 }], rating: 4.6, reviews: 41 },
  { id: "p5", name: "Terrace Planter", price: 54, cat: "Ceramics", kind: "pot", bg: 25, colors: [{ name: "Terracotta", hue: 40 }, { name: "Bone", hue: 85 }], rating: 4.8, reviews: 176 },
  { id: "p6", name: "Wool Waffle Throw", price: 129, cat: "Textiles", kind: "throw", bg: 300, colors: [{ name: "Plum", hue: 330 }, { name: "Fog", hue: 250 }], rating: 4.9, reviews: 302, badge: "Restocked" },
  { id: "p7", name: "Ripple Serving Bowl", price: 46, cat: "Ceramics", kind: "bowl", bg: 180, colors: [{ name: "Celadon", hue: 165 }, { name: "Snow", hue: 90 }], rating: 4.7, reviews: 87 },
  { id: "p8", name: "Cedar & Smoke Candle", price: 36, cat: "Lighting", kind: "candle", bg: 90, colors: [{ name: "Amber", hue: 70 }], rating: 4.8, reviews: 421 },
]
const CATS: Cat[] = ["Ceramics", "Lighting", "Furniture", "Textiles"]
const DESC: Record<Cat, string> = {
  Ceramics: "Thrown by hand in our partner studio in Porto from locally dug stoneware clay, then finished with a soft matte glaze. Every piece is slightly different.",
  Lighting: "Warm, dimmable light for evenings at home. Spun brass and hand-blown glass, finished by a family workshop in Valencia.",
  Furniture: "Solid FSC-certified alder with a removable wool cover, built to be repaired rather than replaced.",
  Textiles: "Woven from undyed merino on traditional looms in the Scottish Borders. Gets softer with every wash.",
}

function ProductArt({ kind, bg, hue, className }: { kind: Kind; bg: number; hue: number; className?: string }) {
  const body = \`oklch(0.7 0.09 \${hue})\`, shade = \`oklch(0.58 0.09 \${hue})\`
  return (
    <div aria-hidden className={cn("relative overflow-hidden", className)} style={{ background: \`radial-gradient(120% 90% at 50% 20%, oklch(0.96 0.025 \${bg}), oklch(0.89 0.04 \${bg}))\` }}>
      <svg viewBox="0 0 200 200" className="absolute inset-0 size-full">
        <ellipse cx="100" cy="172" rx="58" ry="8" fill="black" opacity="0.08" />
        {kind === "vase" && <path d="M82 40h36v10c0 10 22 26 22 62 0 32-18 56-40 56s-40-24-40-56c0-36 22-52 22-62z" fill={body} />}
        {kind === "vase" && <path d="M100 50c0 30 30 40 30 70" stroke={shade} strokeWidth="6" fill="none" opacity="0.4" />}
        {kind === "mug" && <><rect x="62" y="82" width="62" height="86" rx="14" fill={body} /><path d="M124 100h10a16 16 0 0 1 0 32h-10" stroke={body} strokeWidth="10" fill="none" /><ellipse cx="93" cy="84" rx="31" ry="6" fill={shade} /></>}
        {kind === "lamp" && <><path d="M64 70 80 30h40l16 40z" fill={body} /><rect x="96" y="70" width="8" height="84" fill={shade} /><ellipse cx="100" cy="164" rx="30" ry="8" fill={shade} /><circle cx="100" cy="78" r="30" fill="white" opacity="0.25" /></>}
        {kind === "chair" && <><path d="M60 70q40-30 80 0v60H60z" fill={body} /><rect x="54" y="118" width="92" height="22" rx="10" fill={shade} /><path d="M66 140l-6 30M134 140l6 30" stroke="oklch(0.45 0.05 60)" strokeWidth="6" strokeLinecap="round" /></>}
        {kind === "pot" && <><path d="M64 96h72l-10 72H74z" fill={body} /><rect x="58" y="88" width="84" height="14" rx="4" fill={shade} /><path d="M100 88c-4-30-28-36-36-34 6 16 20 30 36 34zM100 88c4-34 30-44 40-40-6 18-24 36-40 40z" fill="oklch(0.6 0.12 145)" /></>}
        {kind === "throw" && <><rect x="48" y="64" width="104" height="96" rx="12" fill={body} />{[0, 1, 2, 3, 4].map((i) => <line key={i} x1="48" x2="152" y1={80 + i * 16} y2={80 + i * 16} stroke={shade} strokeWidth="3" />)}<path d="M48 150h104" stroke={shade} strokeWidth="2" strokeDasharray="4 4" /></>}
        {kind === "bowl" && <><path d="M44 110h112c0 34-26 56-56 56s-56-22-56-56z" fill={body} /><ellipse cx="100" cy="110" rx="56" ry="10" fill={shade} />{[0, 1, 2].map((i) => <path key={i} d={\`M\${58 + i * 6} \${122 + i * 12}h\${84 - i * 12}\`} stroke="white" opacity="0.3" strokeWidth="2" />)}</>}
        {kind === "candle" && <><rect x="70" y="86" width="60" height="80" rx="8" fill={body} /><rect x="70" y="112" width="60" height="26" fill="white" opacity="0.5" /><line x1="100" y1="86" x2="100" y2="74" stroke="oklch(0.3 0 0)" strokeWidth="2" /><path d="M100 50c-8 10-8 18 0 22 8-4 8-12 0-22z" fill="oklch(0.8 0.16 75)" /></>}
      </svg>
    </div>
  )
}

function Stars({ value, className }: { value: number; className?: string }) {
  return <span className={cn("flex items-center gap-0.5", className)} aria-label={\`\${value} out of 5 stars\`}>{[1, 2, 3, 4, 5].map((i) => <Star key={i} className={cn("size-3.5", i <= Math.round(value) ? "fill-foreground text-foreground" : "text-muted-foreground/40")} />)}</span>
}

type Page = { name: "home" } | { name: "category"; cat: Cat | "All"; q?: string } | { name: "product"; id: string } | { name: "checkout" } | { name: "confirmed" }
interface Line { id: string; color: string; qty: number }

function ProductCard({ p, onOpen }: { p: Product; onOpen: () => void }) {
  return (
    <AriaButton onPress={onOpen} className="group w-full text-left outline-none">
      <div className="relative overflow-hidden rounded-2xl ring-offset-2 ring-offset-background group-data-[focus-visible]:ring-2 group-data-[focus-visible]:ring-ring">
        <ProductArt kind={p.kind} bg={p.bg} hue={p.colors[0].hue} className="aspect-[4/5] transition-transform duration-500 ease-out-expo group-data-[hovered]:scale-105" />
        {p.badge ? <span className="absolute left-3 top-3 rounded-full bg-background/90 px-2.5 py-1 text-[11px] font-medium backdrop-blur">{p.badge}</span> : null}
      </div>
      <div className="mt-3 flex items-start justify-between gap-2">
        <div className="min-w-0"><p className="break-words font-medium">{p.name}</p><p className="text-sm text-muted-foreground">{p.colors.length} colour{p.colors.length > 1 ? "s" : ""}</p></div>
        <p className="font-medium tabular-nums">{formatCurrency(p.price)}</p>
      </div>
    </AriaButton>
  )
}

function Home({ go }: { go: (p: Page) => void }) {
  return (
    <div>
      <section className="px-4 pt-6 sm:px-6">
        <div className="relative isolate mx-auto grid max-w-7xl overflow-hidden rounded-3xl bg-[oklch(0.93_0.03_70)] dark:bg-[oklch(0.3_0.03_70)] md:grid-cols-2">
          <div className="flex flex-col justify-center p-8 sm:p-12 lg:p-16">
            <p className="text-sm font-medium uppercase tracking-[0.2em] text-foreground/60">Winter collection</p>
            <h1 className="mt-4 text-balance font-display text-5xl leading-[1.02] sm:text-6xl lg:text-7xl">Slow living, made by hand.</h1>
            <p className="mt-5 max-w-md text-pretty text-lg text-foreground/70">Stoneware, wool and warm light from 40 small studios. Designed to be used every day and kept for decades.</p>
            <div className="mt-8 flex flex-wrap gap-3"><Button size="xl" onPress={() => go({ name: "category", cat: "All" })}>Shop the collection<ArrowRight /></Button><Button size="xl" variant="ghost" onPress={() => go({ name: "category", cat: "Ceramics" })}>Ceramics</Button></div>
          </div>
          <div className="grid grid-cols-2 gap-3 p-3 sm:p-6">
            <ProductArt kind="vase" bg={60} hue={70} className="row-span-2 rounded-2xl" />
            <ProductArt kind="lamp" bg={40} hue={80} className="aspect-square rounded-2xl" />
            <ProductArt kind="throw" bg={300} hue={330} className="aspect-square rounded-2xl" />
          </div>
        </div>
      </section>
      <section className="mx-auto max-w-7xl px-4 py-16 sm:px-6">
        <div className="flex items-end justify-between"><h2 className="text-2xl font-semibold tracking-tight">Shop by category</h2></div>
        <div className="mt-6 grid grid-cols-2 gap-4 lg:grid-cols-4">
          {CATS.map((c) => {
            const p = PRODUCTS.find((x) => x.cat === c)!
            return (
              <AriaButton key={c} onPress={() => go({ name: "category", cat: c })} className="group relative overflow-hidden rounded-2xl text-left outline-none data-[focus-visible]:ring-2 data-[focus-visible]:ring-ring">
                <ProductArt kind={p.kind} bg={p.bg} hue={p.colors[0].hue} className="aspect-square transition-transform duration-500 group-data-[hovered]:scale-105" />
                <span className="absolute inset-x-3 bottom-3 flex items-center justify-between rounded-xl bg-background/90 px-3 py-2 text-sm font-medium backdrop-blur">{c}<ArrowRight className="size-4 transition-transform group-data-[hovered]:translate-x-0.5" /></span>
              </AriaButton>
            )
          })}
        </div>
      </section>
      <section className="mx-auto max-w-7xl px-4 pb-16 sm:px-6">
        <div className="flex items-end justify-between"><h2 className="text-2xl font-semibold tracking-tight">Customer favourites</h2><AriaButton onPress={() => go({ name: "category", cat: "All" })} className="text-sm font-medium outline-none data-[hovered]:underline">View all</AriaButton></div>
        <div className="mt-6 grid grid-cols-2 gap-x-4 gap-y-8 lg:grid-cols-4">{PRODUCTS.slice(0, 4).map((p) => <ProductCard key={p.id} p={p} onOpen={() => go({ name: "product", id: p.id })} />)}</div>
      </section>
      <section className="border-t bg-muted/40 px-4 py-10 sm:px-6">
        <ul className="mx-auto grid max-w-7xl gap-6 sm:grid-cols-3">
          {[{ i: Truck, t: "Free shipping over $100", d: "Carbon-neutral delivery in 2–4 days" }, { i: RotateCcw, t: "60-day returns", d: "Changed your mind? No problem." }, { i: Package, t: "Plastic-free packaging", d: "Recycled paper and wool padding" }].map((x) => (
            <li key={x.t} className="flex items-center gap-4"><span className="grid size-11 place-items-center rounded-full bg-background"><x.i className="size-5" /></span><div><p className="font-medium">{x.t}</p><p className="text-sm text-muted-foreground">{x.d}</p></div></li>
          ))}
        </ul>
      </section>
    </div>
  )
}

function Category({ cat, go, q = "" }: { cat: Cat | "All"; go: (p: Page) => void; q?: string }) {
  const [cats, setCats] = React.useState<Set<Cat>>(new Set(cat === "All" ? [] : [cat]))
  const [max, setMax] = React.useState(700)
  const [sort, setSort] = React.useState("featured")
  React.useEffect(() => setCats(new Set(cat === "All" ? [] : [cat])), [cat])
  let list = PRODUCTS.filter((p) => (cats.size === 0 || cats.has(p.cat)) && p.price <= max && p.name.toLowerCase().includes(q.toLowerCase()))
  if (sort === "low") list = [...list].sort((a, b) => a.price - b.price)
  if (sort === "high") list = [...list].sort((a, b) => b.price - a.price)
  if (sort === "rating") list = [...list].sort((a, b) => b.rating - a.rating)
  return (
    <div className="mx-auto max-w-7xl px-4 py-8 sm:px-6">
      <nav aria-label="Breadcrumb" className="flex items-center gap-1.5 text-sm text-muted-foreground"><AriaButton onPress={() => go({ name: "home" })} className="outline-none data-[hovered]:text-foreground">Home</AriaButton><ChevronRight className="size-3.5" /><span className="text-foreground">{q ? \`Results for “\${q}”\` : cats.size === 1 ? [...cats][0] : "All products"}</span></nav>
      <div className="mt-4 flex flex-col gap-4 sm:flex-row sm:items-end sm:justify-between">
        <div><h1 className="font-display text-4xl sm:text-5xl">{cats.size === 1 ? [...cats][0] : "All products"}</h1><p className="mt-1 text-sm text-muted-foreground">{list.length} products</p></div>
        <Select aria-label="Sort by" selectedKey={sort} onSelectionChange={(k) => setSort(String(k))} className="sm:w-48">
          <SelectItem id="featured">Featured</SelectItem><SelectItem id="low">Price: low to high</SelectItem><SelectItem id="high">Price: high to low</SelectItem><SelectItem id="rating">Top rated</SelectItem>
        </Select>
      </div>
      <div className="mt-8 grid gap-8 lg:grid-cols-[14rem_minmax(0,1fr)]">
        <aside className="space-y-6">
          <fieldset><legend className="text-sm font-medium">Category</legend>
            <div className="mt-3 flex flex-wrap gap-x-4 gap-y-2.5 lg:flex-col">
              {CATS.map((c) => <Checkbox key={c} isSelected={cats.has(c)} onChange={(on) => setCats((s) => { const n = new Set(s); if (on) n.add(c); else n.delete(c); return n })}>{c} <span className="text-muted-foreground">({PRODUCTS.filter((p) => p.cat === c).length})</span></Checkbox>)}
            </div>
          </fieldset>
          <div>
            <label htmlFor="price-max" className="flex justify-between text-sm font-medium">Max price<span className="tabular-nums text-muted-foreground">{formatCurrency(max)}</span></label>
            <input id="price-max" type="range" min={30} max={700} step={10} value={max} onChange={(e) => setMax(Number(e.target.value))} className="mt-3 w-full accent-[var(--color-primary)]" />
          </div>
        </aside>
        {list.length ? (
          <div className="grid grid-cols-2 gap-x-4 gap-y-8 md:grid-cols-3">{list.map((p) => <ProductCard key={p.id} p={p} onOpen={() => go({ name: "product", id: p.id })} />)}</div>
        ) : (
          <div className="flex flex-col items-center rounded-2xl border border-dashed py-16 text-center"><p className="font-medium">Nothing matches those filters</p><Button variant="outline" size="sm" className="mt-4" onPress={() => { setCats(new Set()); setMax(700) }}>Reset filters</Button></div>
        )}
      </div>
    </div>
  )
}

function ProductPage({ id, go, add }: { id: string; go: (p: Page) => void; add: (l: Line) => void }) {
  const p = PRODUCTS.find((x) => x.id === id)!
  const [color, setColor] = React.useState(p.colors[0].name)
  const [qty, setQty] = React.useState(1)
  const [view, setView] = React.useState(0)
  const [fav, setFav] = React.useState(false)
  const hue = p.colors.find((c) => c.name === color)!.hue
  const views = [p.bg, (p.bg + 40) % 360, (p.bg + 200) % 360]
  return (
    <div className="mx-auto max-w-7xl px-4 py-8 sm:px-6">
      <AriaButton onPress={() => go({ name: "category", cat: p.cat })} className="flex items-center gap-1.5 text-sm text-muted-foreground outline-none data-[hovered]:text-foreground"><ArrowLeft className="size-3.5" />{p.cat}</AriaButton>
      <div className="mt-6 grid gap-10 lg:grid-cols-2">
        <div className="flex flex-col-reverse gap-3 sm:flex-row">
          <div className="flex gap-3 sm:flex-col">{views.map((b, i) => <AriaButton key={i} onPress={() => setView(i)} aria-label={\`View \${i + 1}\`} className={cn("overflow-hidden rounded-xl outline-none ring-offset-2 ring-offset-background data-[focus-visible]:ring-2 data-[focus-visible]:ring-ring", view === i ? "ring-2 ring-foreground" : "opacity-70 data-[hovered]:opacity-100")}><ProductArt kind={p.kind} bg={b} hue={hue} className="size-16 sm:size-20" /></AriaButton>)}</div>
          <ProductArt key={\`\${view}-\${hue}\`} kind={p.kind} bg={views[view]} hue={hue} className="aspect-square flex-1 animate-fade-in rounded-3xl" />
        </div>
        <div>
          {p.badge ? <Badge variant="soft" size="sm">{p.badge}</Badge> : null}
          <h1 className="mt-3 font-display text-4xl sm:text-5xl">{p.name}</h1>
          <div className="mt-3 flex items-center gap-2 text-sm"><Stars value={p.rating} /><span className="font-medium">{p.rating}</span><span className="text-muted-foreground">· {p.reviews} reviews</span></div>
          <p className="mt-5 text-2xl font-medium tabular-nums">{formatCurrency(p.price)}</p>
          <p className="mt-4 max-w-md text-pretty text-muted-foreground">{DESC[p.cat]}</p>
          <div className="mt-6">
            <p className="text-sm font-medium">Colour: <span className="text-muted-foreground">{color}</span></p>
            <div className="mt-3 flex gap-2">{p.colors.map((c) => <AriaButton key={c.name} onPress={() => setColor(c.name)} aria-label={c.name} aria-pressed={color === c.name} className={cn("size-9 rounded-full outline-none ring-offset-2 ring-offset-background transition-shadow data-[focus-visible]:ring-2 data-[focus-visible]:ring-ring", color === c.name ? "ring-2 ring-foreground" : "ring-1 ring-border")} style={{ background: \`oklch(0.7 0.09 \${c.hue})\` }} />)}</div>
          </div>
          <div className="mt-6 flex gap-3">
            <div className="flex h-12 items-center rounded-xl border">
              <Button variant="ghost" size="icon" aria-label="Decrease quantity" onPress={() => setQty((q) => Math.max(1, q - 1))}><Minus /></Button>
              <span className="w-8 text-center tabular-nums" aria-live="polite">{qty}</span>
              <Button variant="ghost" size="icon" aria-label="Increase quantity" onPress={() => setQty((q) => q + 1)}><Plus /></Button>
            </div>
            <Button size="xl" className="flex-1" onPress={() => add({ id: p.id, color, qty })}><ShoppingBag />Add to bag<span className="hidden sm:inline"> · {formatCurrency(p.price * qty)}</span></Button>
            <Button size="icon-lg" variant="outline" className="size-12 rounded-xl" aria-label={fav ? "Remove from wishlist" : "Add to wishlist"} onPress={() => setFav((f) => !f)}><Heart className={cn(fav && "fill-destructive text-destructive")} /></Button>
          </div>
          <p className="mt-4 flex items-center gap-2 text-sm text-muted-foreground"><Truck className="size-4" />Order in the next 4 hours for delivery by Thursday</p>
          <Accordion className="mt-8 border-t" defaultExpandedKeys={["details"]}>
            <AccordionItem id="details" title="Details"><ul className="list-disc space-y-1 pl-5 text-sm text-muted-foreground"><li>Dimensions on the size guide</li><li>Free repairs for the first two years</li><li>Ships in plastic-free packaging</li></ul></AccordionItem>
            <AccordionItem id="care" title="Care"><p className="text-sm text-muted-foreground">Wash by hand to keep the glaze looking its best. Avoid sudden temperature changes.</p></AccordionItem>
            <AccordionItem id="shipping" title="Shipping & returns"><p className="text-sm text-muted-foreground">Free over $100. Returns within 60 days, free in the US and EU.</p></AccordionItem>
          </Accordion>
        </div>
      </div>
      <section className="mt-16 border-t pt-10">
        <div className="flex items-end justify-between"><h2 className="text-2xl font-semibold tracking-tight">Reviews</h2><div className="flex items-center gap-2"><Stars value={p.rating} /><span className="text-sm">{p.rating} · {p.reviews}</span></div></div>
        <ul className="mt-6 grid gap-4 md:grid-cols-3">
          {[["Hannah K.", "Even nicer in person. The glaze has this lovely depth and it holds a big bunch of eucalyptus without tipping."], ["Marco D.", "Arrived beautifully packed, no plastic anywhere. Bought a second one as a gift."], ["Aiko T.", "The colour is slightly warmer than the photos, which I actually prefer."]].map(([n, t]) => (
            <li key={n} className="rounded-2xl border bg-card p-5"><Stars value={5} /><p className="mt-3 text-sm leading-relaxed">{t}</p><p className="mt-4 flex items-center gap-2 text-sm"><Avatar name={n} size="xs" />{n}<span className="flex items-center gap-1 text-xs text-success"><Check className="size-3" />Verified</span></p></li>
          ))}
        </ul>
      </section>
    </div>
  )
}

function Checkout({ lines, go, done }: { lines: Line[]; go: (p: Page) => void; done: () => void }) {
  const [ship, setShip] = React.useState("standard")
  const subtotal = lines.reduce((s, l) => s + PRODUCTS.find((p) => p.id === l.id)!.price * l.qty, 0)
  const shipping = ship === "express" ? 18 : subtotal >= 100 ? 0 : 8
  const tax = Math.round(subtotal * 0.08 * 100) / 100
  return (
    <div className="mx-auto max-w-6xl px-4 py-8 sm:px-6">
      <AriaButton onPress={() => go({ name: "home" })} className="flex items-center gap-1.5 text-sm text-muted-foreground outline-none data-[hovered]:text-foreground"><ArrowLeft className="size-3.5" />Continue shopping</AriaButton>
      <h1 className="mt-4 text-3xl font-semibold tracking-tight">Checkout</h1>
      <div className="mt-8 grid gap-10 lg:grid-cols-[minmax(0,1fr)_24rem]">
        <Form className="space-y-8" onSubmit={(e) => { e.preventDefault(); done() }}>
          <section className="space-y-4"><h2 className="font-medium">Contact</h2><TextField label="Email" type="email" isRequired placeholder="you@example.com" /></section>
          <section className="space-y-4">
            <h2 className="font-medium">Shipping address</h2>
            <div className="grid gap-4 sm:grid-cols-2">
              <TextField label="First name" isRequired /><TextField label="Last name" isRequired />
              <TextField label="Address" isRequired className="sm:col-span-2" />
              <TextField label="City" isRequired /><TextField label="Postal code" isRequired />
            </div>
          </section>
          <section className="space-y-4">
            <h2 className="font-medium">Delivery</h2>
            <RadioCards aria-label="Delivery method" value={ship} onChange={setShip} columns={2}>
              <RadioCard value="standard" title="Standard" description="2–4 business days" price={subtotal >= 100 ? "Free" : "$8"} />
              <RadioCard value="express" title="Express" description="Next business day" price="$18" />
            </RadioCards>
          </section>
          <section className="space-y-4">
            <h2 className="font-medium">Payment</h2>
            <div className="grid gap-4 rounded-2xl border p-4 sm:grid-cols-[2fr_1fr_1fr]">
              <TextField label="Card number" placeholder="1234 1234 1234 1234" isRequired /><TextField label="Expiry" placeholder="MM / YY" isRequired /><TextField label="CVC" placeholder="123" isRequired />
            </div>
          </section>
          <Button type="submit" size="xl" className="w-full" isDisabled={!lines.length}><Lock />Pay {formatCurrency(subtotal + shipping + tax)}</Button>
        </Form>
        <aside className="h-fit rounded-2xl border bg-muted/30 p-5 lg:sticky lg:top-24">
          <h2 className="font-medium">Order summary</h2>
          <ul className="mt-4 space-y-4">
            {lines.map((l) => { const p = PRODUCTS.find((x) => x.id === l.id)!; return (
              <li key={l.id + l.color} className="flex gap-3"><span className="relative"><ProductArt kind={p.kind} bg={p.bg} hue={p.colors.find((c) => c.name === l.color)?.hue ?? p.colors[0].hue} className="size-16 rounded-lg" /><span className="absolute -right-1.5 -top-1.5 grid size-5 place-items-center rounded-full bg-foreground text-[10px] font-semibold text-background">{l.qty}</span></span><span className="flex-1 text-sm"><span className="block font-medium">{p.name}</span><span className="text-muted-foreground">{l.color}</span></span><span className="text-sm tabular-nums">{formatCurrency(p.price * l.qty)}</span></li>
            ) })}
          </ul>
          <dl className="mt-5 space-y-2 border-t pt-4 text-sm">
            <div className="flex justify-between"><dt className="text-muted-foreground">Subtotal</dt><dd className="tabular-nums">{formatCurrency(subtotal)}</dd></div>
            <div className="flex justify-between"><dt className="text-muted-foreground">Shipping</dt><dd className="tabular-nums">{shipping ? formatCurrency(shipping) : "Free"}</dd></div>
            <div className="flex justify-between"><dt className="text-muted-foreground">Tax</dt><dd className="tabular-nums">{formatCurrency(tax)}</dd></div>
            <div className="flex justify-between border-t pt-3 text-base font-semibold"><dt>Total</dt><dd className="tabular-nums">{formatCurrency(subtotal + shipping + tax)}</dd></div>
          </dl>
        </aside>
      </div>
    </div>
  )
}

function CartSheet({ isOpen, onOpenChange, lines, setQty, checkout }: { isOpen: boolean; onOpenChange: (o: boolean) => void; lines: Line[]; setQty: (i: number, q: number) => void; checkout: () => void }) {
  const subtotal = lines.reduce((s, l) => s + PRODUCTS.find((p) => p.id === l.id)!.price * l.qty, 0)
  const toFree = Math.max(0, 100 - subtotal)
  return (
    <ModalOverlay isOpen={isOpen} onOpenChange={onOpenChange} isDismissable className="fixed inset-0 z-50 bg-black/30 data-[entering]:animate-fade-in data-[exiting]:animate-fade-out">
      <Modal className="fixed inset-y-0 right-0 flex w-full max-w-md flex-col bg-background shadow-xl outline-none data-[entering]:animate-slide-in-right data-[exiting]:animate-slide-out-right">
        <AriaDialog aria-label="Shopping bag" className="flex h-full flex-col outline-none">
          {({ close }) => (
            <>
              <div className="flex items-center justify-between border-b px-5 py-4"><Heading slot="title" className="text-lg font-semibold">Your bag <span className="text-muted-foreground">({lines.reduce((s, l) => s + l.qty, 0)})</span></Heading><Button variant="ghost" size="icon-sm" aria-label="Close" onPress={close}><X /></Button></div>
              <div className="border-b px-5 py-3 text-sm">
                {toFree > 0 ? <p>You're <b className="font-medium">{formatCurrency(toFree)}</b> away from free shipping</p> : <p className="flex items-center gap-1.5 text-success"><Check className="size-4" />You've unlocked free shipping</p>}
                <div className="mt-2 h-1.5 rounded-full bg-muted"><div className="h-full rounded-full bg-primary transition-[width] duration-500" style={{ width: \`\${Math.min(100, (subtotal / 100) * 100)}%\` }} /></div>
              </div>
              <ul className="flex-1 divide-y overflow-y-auto px-5">
                {lines.length === 0 ? <li className="py-16 text-center text-sm text-muted-foreground">Your bag is empty.</li> : lines.map((l, i) => { const p = PRODUCTS.find((x) => x.id === l.id)!; return (
                  <li key={l.id + l.color} className="flex gap-4 py-4">
                    <ProductArt kind={p.kind} bg={p.bg} hue={p.colors.find((c) => c.name === l.color)?.hue ?? p.colors[0].hue} className="size-20 rounded-xl" />
                    <div className="flex flex-1 flex-col">
                      <div className="flex justify-between gap-2"><p className="font-medium">{p.name}</p><p className="tabular-nums">{formatCurrency(p.price * l.qty)}</p></div>
                      <p className="text-sm text-muted-foreground">{l.color}</p>
                      <div className="mt-auto flex items-center justify-between">
                        <div className="flex items-center rounded-lg border"><Button variant="ghost" size="icon-xs" aria-label="Decrease" onPress={() => setQty(i, l.qty - 1)}><Minus /></Button><span className="w-6 text-center text-sm tabular-nums">{l.qty}</span><Button variant="ghost" size="icon-xs" aria-label="Increase" onPress={() => setQty(i, l.qty + 1)}><Plus /></Button></div>
                        <AriaButton onPress={() => setQty(i, 0)} className="text-xs text-muted-foreground underline-offset-4 outline-none data-[hovered]:underline">Remove</AriaButton>
                      </div>
                    </div>
                  </li>
                ) })}
              </ul>
              <div className="border-t p-5">
                <div className="flex justify-between font-medium"><span>Subtotal</span><span className="tabular-nums">{formatCurrency(subtotal)}</span></div>
                <p className="mt-1 text-xs text-muted-foreground">Shipping and taxes calculated at checkout.</p>
                <Button size="xl" className="mt-4 w-full" isDisabled={!lines.length} onPress={() => { close(); checkout() }}>Checkout<ArrowRight /></Button>
              </div>
            </>
          )}
        </AriaDialog>
      </Modal>
    </ModalOverlay>
  )
}

export default function TemplateEcommerceStore() {
  const [page, setPage] = React.useState<Page>({ name: "home" })
  const [lines, setLines] = React.useState<Line[]>([{ id: "p2", color: "Ocean", qty: 2 }])
  const [cartOpen, setCartOpen] = React.useState(false)
  const [menu, setMenu] = React.useState(false)
  const [visit, setVisit] = React.useState(0)
  const [searching, setSearching] = React.useState(false)
  const [query, setQuery] = React.useState("")
  const go = (p: Page) => { setPage(p); setVisit((v) => v + 1); setMenu(false); window.scrollTo({ top: 0 }) }
  const add = (l: Line) => {
    setLines((ls) => { const i = ls.findIndex((x) => x.id === l.id && x.color === l.color); if (i < 0) return [...ls, l]; const n = [...ls]; n[i] = { ...n[i], qty: n[i].qty + l.qty }; return n })
    setCartOpen(true)
  }
  const count = lines.reduce((s, l) => s + l.qty, 0)
  const navLink = (label: string, target: Page, active: boolean) => (
    <AriaButton key={label} onPress={() => go(target)} className={cn("rounded-md px-3 py-1.5 text-sm outline-none transition-colors data-[focus-visible]:ring-2 data-[focus-visible]:ring-ring", active ? "font-medium text-foreground" : "text-muted-foreground data-[hovered]:text-foreground")}>{label}</AriaButton>
  )

  return (
    <div className="min-h-svh bg-background text-foreground">
      <div className="bg-foreground px-4 py-2 text-center text-xs text-background">Free carbon-neutral shipping on orders over $100 · <AriaLink href="#" onPress={() => toast("Gift cards", { description: "Digital cards from $25, delivered by email in minutes." })} className="underline underline-offset-2">Gift cards</AriaLink></div>
      <header className="sticky top-0 z-30 border-b bg-background/90 backdrop-blur-md">
        <nav aria-label="Store" className="mx-auto flex h-16 max-w-7xl items-center gap-4 px-4 sm:px-6">
          <Button variant="ghost" size="icon-sm" className="-ml-2 md:hidden" aria-label="Menu" aria-expanded={menu} onPress={() => setMenu((m) => !m)}>{menu ? <X /> : <MenuIcon />}</Button>
          <AriaButton onPress={() => go({ name: "home" })} className="font-display text-2xl outline-none data-[focus-visible]:ring-2 data-[focus-visible]:ring-ring">Fern &amp; Field</AriaButton>
          <div className="ml-6 hidden gap-1 md:flex">
            {navLink("Shop all", { name: "category", cat: "All" }, page.name === "category" && page.cat === "All")}
            {CATS.map((c) => navLink(c, { name: "category", cat: c }, page.name === "category" && page.cat === c))}
          </div>
          <div className="ml-auto flex items-center gap-1">
            <Button variant="ghost" size="icon-sm" aria-label="Search" aria-expanded={searching} onPress={() => setSearching((v) => !v)}><Search /></Button>
            <MenuTrigger>
              <Button variant="ghost" size="icon-sm" aria-label="Wishlist" className="hidden sm:inline-flex"><Heart /></Button>
              <MenuPopover placement="bottom end" className="w-64">
                <Menu aria-label="Wishlist" onAction={(k) => go({ name: "product", id: String(k) })}>
                  <MenuSection title="Your wishlist">
                    {PRODUCTS.filter((p) => p.id === "p3" || p.id === "p4").map((p) => <MenuItem key={p.id} id={p.id} description={formatCurrency(p.price)}>{p.name}</MenuItem>)}
                  </MenuSection>
                </Menu>
              </MenuPopover>
            </MenuTrigger>
            <Button variant="ghost" size="icon-sm" aria-label={\`Bag, \${count} items\`} onPress={() => setCartOpen(true)} className="relative"><ShoppingBag />{count ? <span className="absolute -right-0.5 -top-0.5 grid size-4 place-items-center rounded-full bg-primary text-[10px] font-semibold text-primary-foreground">{count}</span> : null}</Button>
          </div>
        </nav>
        {searching ? (
          <form role="search" onSubmit={(e) => { e.preventDefault(); go({ name: "category", cat: "All", q: query.trim() }); setSearching(false) }} className="animate-fade-in border-t px-4 py-3 sm:px-6">
            <div className="mx-auto flex max-w-7xl items-center gap-2"><Search className="size-4 text-muted-foreground" /><input autoFocus aria-label="Search products" value={query} onChange={(e) => setQuery(e.target.value)} placeholder="Search vases, lamps, chairs…" className="h-9 flex-1 bg-transparent text-sm outline-none" /><Button type="submit" size="sm">Search</Button></div>
          </form>
        ) : null}
        {menu ? <div className="animate-fade-in border-t px-4 py-2 md:hidden">{[["Shop all", "All"], ...CATS.map((c) => [c, c])].map(([l, c]) => <AriaButton key={l} onPress={() => go({ name: "category", cat: c as Cat | "All" })} className="flex w-full items-center justify-between py-2.5 text-left outline-none">{l}<ChevronRight className="size-4 text-muted-foreground" /></AriaButton>)}</div> : null}
      </header>
      <main key={\`\${JSON.stringify(page)}-\${visit}\`} className="animate-fade-in">
        {page.name === "home" && <Home go={go} />}
        {page.name === "category" && <Category cat={page.cat} q={page.q} go={go} />}
        {page.name === "product" && <ProductPage id={page.id} go={go} add={add} />}
        {page.name === "checkout" && <Checkout lines={lines} go={go} done={() => { setLines([]); go({ name: "confirmed" }) }} />}
        {page.name === "confirmed" && (
          <div className="mx-auto flex max-w-md flex-col items-center px-4 py-24 text-center">
            <span className="grid size-14 place-items-center rounded-full bg-success/12 text-success"><Check className="size-7" /></span>
            <h1 className="mt-6 font-display text-4xl">Thank you!</h1>
            <p className="mt-3 text-muted-foreground">Order #FF-20931 is confirmed. We'll email you tracking details as soon as it ships.</p>
            <Button className="mt-8" onPress={() => go({ name: "home" })}>Back to the shop</Button>
          </div>
        )}
      </main>
      <footer className="border-t px-4 py-10 text-sm text-muted-foreground sm:px-6"><div className="mx-auto flex max-w-7xl flex-col justify-between gap-4 sm:flex-row"><span className="font-display text-xl text-foreground">Fern &amp; Field</span><span>© 2026 Fern &amp; Field Goods Co. · Made with care in Lisbon</span></div></footer>
      <CartSheet isOpen={cartOpen} onOpenChange={setCartOpen} lines={lines} setQty={(i, q) => setLines((ls) => (q <= 0 ? ls.filter((_, k) => k !== i) : ls.map((l, k) => (k === i ? { ...l, qty: q } : l))))} checkout={() => go({ name: "checkout" })} />
      <Toaster />
    </div>
  )
}
`;export{e as default};