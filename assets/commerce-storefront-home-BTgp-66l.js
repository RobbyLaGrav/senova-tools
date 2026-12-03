var e=`// SPDX-License-Identifier: MIT
// Copyright (c) 2026 Senova Systems LLC and contributors
"use client"
import * as React from "react"
import { ArrowRight, Heart, Leaf, Menu as MenuIcon, RotateCcw, Search, ShieldCheck, ShoppingBag, Star, Truck, User } from "@/components/ui/icons"
import { Link, ToggleButton } from "react-aria-components"
import { Badge } from "@/components/ui/badge"
import { Button, LinkButton } from "@/components/ui/button"
import { TextField } from "@/components/ui/text-field"
import { Tabs, TabList, Tab } from "@/components/ui/tabs"
import { Toaster, toast } from "@/components/ui/toast"
import { cn } from "@/lib/utils"
import type { Meta } from "@/lib/meta"

export const meta = {
  title: "Storefront home: full page",
  description: "A complete store homepage: announcement bar, navigation with bag count, editorial hero, category rail, featured products with tabs and quick add, brand values, newsletter and footer.",
  category: "E-commerce",
  tags: ["ecommerce", "storefront", "homepage", "shop", "hero", "featured products", "footer"],
  agent: "Use as the / route of a store. Replace BRAND copy, CATEGORIES and PRODUCTS (hue drives CSS product art; swap in images). Quick add updates the bag count locally.",
  height: 1800,
} satisfies Meta

const CATEGORIES = [
  { name: "Mugs & cups", count: 42, hue: 40 },
  { name: "Vases", count: 28, hue: 15 },
  { name: "Lighting", count: 19, hue: 80 },
  { name: "Tableware", count: 36, hue: 150 },
  { name: "Candles", count: 24, hue: 300 },
  { name: "Textiles", count: 31, hue: 220 },
]

const PRODUCTS = [
  { id: "p1", name: "Arc Stoneware Mug", price: 28, rating: 4.8, tab: "best", hue: 45, tag: "Bestseller" },
  { id: "p2", name: "Dune Bud Vase", price: 42, rating: 4.6, tab: "new", hue: 20, tag: "New" },
  { id: "p3", name: "Halo Table Lamp", price: 189, rating: 4.9, tab: "best", hue: 85, tag: "" },
  { id: "p4", name: "Tide Serving Bowl", price: 64, rating: 4.7, tab: "best", hue: 160, tag: "" },
  { id: "p5", name: "Linen Table Runner", price: 54, rating: 4.5, tab: "new", hue: 230, tag: "New" },
  { id: "p6", name: "Ember Soy Candle", price: 34, rating: 4.9, tab: "gifts", hue: 30, tag: "Gift pick" },
  { id: "p7", name: "Pebble Espresso Set", price: 72, rating: 4.7, tab: "gifts", hue: 300, tag: "" },
  { id: "p8", name: "Ridge Planter", price: 76, rating: 4.8, tab: "new", hue: 120, tag: "New" },
]

function Pot({ hue, variant = 0 }: { hue: number; variant?: number }) {
  const shapes = ["rounded-t-[45%] rounded-b-[35%] h-[58%] w-[44%]", "rounded-[40%] h-[46%] w-[52%]", "rounded-t-full rounded-b-xl h-[62%] w-[34%]", "rounded-b-full rounded-t-lg h-[34%] w-[62%]"]
  return <span aria-hidden className={cn("block shadow-[0_24px_30px_-12px_rgba(0,0,0,0.25)]", shapes[variant % shapes.length])} style={{ background: \`linear-gradient(160deg, oklch(0.72 0.1 \${hue}), oklch(0.5 0.11 \${hue}))\` }} />
}

export default function CommerceStorefrontHome() {
  const [bag, setBag] = React.useState(1)
  const [tab, setTab] = React.useState("best")
  const [liked, setLiked] = React.useState<Set<string>>(new Set())
  const [email, setEmail] = React.useState("")
  const [subscribed, setSubscribed] = React.useState(false)
  const [emailError, setEmailError] = React.useState(false)
  const [nav, setNav] = React.useState("Shop")
  const [searchOpen, setSearchOpen] = React.useState(false)
  const [query, setQuery] = React.useState("")
  const go = (title: string, description?: string) => toast(title, { description })
  const matches = query.trim() ? PRODUCTS.filter((p) => p.name.toLowerCase().includes(query.trim().toLowerCase())) : []

  return (
    <div className="min-h-[1800px] bg-background text-foreground">
      <div className="bg-foreground px-4 py-2 text-center text-xs text-background">Free shipping over $75 · Holiday orders by Dec 18 <span className="underline underline-offset-2">Shop gifts</span></div>

      <header className="sticky top-0 z-20 border-b bg-background/90 backdrop-blur">
        <div className="mx-auto flex max-w-7xl items-center gap-4 px-4 py-4 sm:px-6 lg:px-8">
          <Button variant="ghost" size="icon-sm" aria-label="Menu" className="md:hidden" onPress={() => go("Menu", "Shop · New arrivals · Gifts · Studio · Journal")}><MenuIcon /></Button>
          <span className="font-display text-2xl tracking-tight">Lumen &amp; Clay</span>
          <nav aria-label="Main" className="ml-8 hidden gap-6 text-sm md:flex">
            {["Shop", "New arrivals", "Gifts", "Studio", "Journal"].map((n) => <Link key={n} href="#" aria-current={nav === n ? "page" : undefined} onPress={() => { setNav(n); go(n, \`Opens the \${n.toLowerCase()} page.\`) }} className={cn("outline-none data-[hovered]:text-foreground data-[focus-visible]:ring-2 data-[focus-visible]:ring-ring", nav === n ? "font-medium" : "text-muted-foreground")}>{n}</Link>)}
          </nav>
          <div className="ml-auto flex items-center gap-1">
            <Button variant="ghost" size="icon-sm" aria-label="Search" aria-expanded={searchOpen} onPress={() => setSearchOpen((o) => !o)}><Search /></Button>
            <Button variant="ghost" size="icon-sm" aria-label="Account" className="hidden sm:inline-flex" onPress={() => go("Your account", "Orders, addresses and saved pieces.")}><User /></Button>
            <Button variant="ghost" size="sm" aria-label={\`Bag, \${bag} items\`} onPress={() => toast(\`\${bag} item\${bag === 1 ? "" : "s"} in your bag\`, { description: "Free shipping over $75.", action: { label: "Checkout", onAction: () => toast.success("Opening checkout") } })}><ShoppingBag /><span className="tabular-nums">{bag}</span></Button>
          </div>
        </div>
        {searchOpen ? (
          <div className="mx-auto max-w-7xl animate-fade-in px-4 pb-4 sm:px-6 lg:px-8">
            <TextField aria-label="Search the shop" placeholder="Search mugs, vases, lamps…" value={query} onChange={setQuery} autoFocus />
            {query.trim() ? (
              <ul className="mt-2 flex flex-wrap gap-2 text-sm">
                {matches.length ? matches.map((p) => <li key={p.id} className="rounded-full border px-3 py-1">{p.name} <span className="text-muted-foreground">\${p.price}</span></li>) : <li className="text-muted-foreground">No pieces match “{query.trim()}”.</li>}
              </ul>
            ) : null}
          </div>
        ) : null}
      </header>

      <section className="mx-auto grid max-w-7xl gap-6 px-4 py-8 sm:px-6 lg:grid-cols-[minmax(0,1.15fr)_minmax(0,1fr)] lg:px-8">
        <div className="relative flex min-h-[540px] flex-col justify-end overflow-hidden rounded-[2rem] bg-[oklch(0.9_0.04_60)] p-8 text-neutral-900 sm:p-12">
          <div aria-hidden className="absolute right-6 top-8 flex h-[34%] w-[52%] items-end justify-end gap-3 sm:right-10">
            <Pot hue={35} variant={0} /><Pot hue={20} variant={2} /><Pot hue={60} variant={1} />
          </div>
          <div className="relative max-w-md">
            <Badge variant="outline" className="border-neutral-900/20 bg-white/60 text-neutral-900"><Leaf /> Winter collection</Badge>
            <h1 className="mt-4 font-display text-5xl leading-[1.02] tracking-tight sm:text-6xl">Made slowly, for slow evenings</h1>
            <p className="mt-4 text-neutral-700">Hand-thrown stoneware and warm light from twelve small studios. Each piece a little different.</p>
            <div className="mt-6 flex flex-wrap gap-3">
              <LinkButton href="#" onPress={() => go("Winter collection", "64 hand-thrown pieces from twelve studios.")} size="lg" className="bg-neutral-900 text-white data-[hovered]:bg-neutral-800">Shop the collection <ArrowRight /></LinkButton>
              <LinkButton href="#" onPress={() => go("Meet the makers", "Twelve small studios, from Asheville to Oaxaca.")} size="lg" variant="ghost" className="text-neutral-900 data-[hovered]:bg-black/5">Meet the makers</LinkButton>
            </div>
          </div>
        </div>
        <div className="grid gap-6 sm:grid-cols-2 lg:grid-cols-1">
          <Link href="#" onPress={() => go("The glow edit", "19 lamps and lights.")} className="group relative flex min-h-[257px] items-end overflow-hidden rounded-[2rem] bg-[oklch(0.3_0.04_260)] p-7 text-white outline-none data-[focus-visible]:ring-[3px] data-[focus-visible]:ring-ring">
            <div aria-hidden className="absolute right-8 top-6 size-28 rounded-full bg-[oklch(0.85_0.12_85)] opacity-90 blur-[2px] transition-transform duration-700 group-data-[hovered]:scale-110" />
            <div aria-hidden className="absolute right-[4.5rem] top-[7.5rem] h-16 w-2 bg-white/40" />
            <div className="relative"><div className="text-xs uppercase tracking-widest text-white/60">Lighting</div><div className="mt-1 text-2xl font-semibold tracking-tight">The glow edit</div><div className="mt-1 inline-flex items-center gap-1 text-sm text-white/80">Shop lamps <ArrowRight className="size-4" /></div></div>
          </Link>
          <Link href="#" onPress={() => go("Gifts under $50", "Small joys, wrapped for free through Dec 20.")} className="group relative flex min-h-[257px] items-end overflow-hidden rounded-[2rem] bg-[oklch(0.88_0.05_150)] p-7 text-neutral-900 outline-none data-[focus-visible]:ring-[3px] data-[focus-visible]:ring-ring">
            <div aria-hidden className="absolute bottom-6 right-8 flex h-28 w-40 items-end justify-center"><Pot hue={160} variant={3} /></div>
            <div className="relative"><div className="text-xs uppercase tracking-widest text-neutral-600">Gifts under $50</div><div className="mt-1 text-2xl font-semibold tracking-tight">Small joys</div><div className="mt-1 inline-flex items-center gap-1 text-sm">Shop gifts <ArrowRight className="size-4" /></div></div>
          </Link>
        </div>
      </section>

      <section className="mx-auto max-w-7xl px-4 py-10 sm:px-6 lg:px-8">
        <div className="flex items-end justify-between">
          <h2 className="text-2xl font-semibold tracking-tight">Shop by category</h2>
          <Link href="#" onPress={() => go("All categories", "Mugs, vases, lighting, tableware, candles and textiles.")} className="hidden text-sm text-muted-foreground outline-none data-[hovered]:text-foreground sm:block">All categories →</Link>
        </div>
        <ul className="-mx-4 mt-6 flex snap-x gap-4 overflow-x-auto px-4 pb-2 [scrollbar-width:none] sm:mx-0 sm:grid sm:grid-cols-3 sm:px-0 lg:grid-cols-6">
          {CATEGORIES.map((c, i) => (
            <li key={c.name} className="w-36 shrink-0 snap-start sm:w-auto">
              <Link href="#" onPress={() => go(c.name, \`\${c.count} pieces\`)} className="group block outline-none data-[focus-visible]:ring-2 data-[focus-visible]:ring-ring">
                <div className="flex aspect-square items-end justify-center overflow-hidden rounded-full pb-[18%] transition-transform duration-300 group-data-[hovered]:scale-[1.03]" style={{ background: \`oklch(0.94 0.035 \${c.hue})\` }}>
                  <Pot hue={c.hue} variant={i} />
                </div>
                <div className="mt-3 text-center text-sm font-medium">{c.name}</div>
                <div className="text-center text-xs text-muted-foreground">{c.count} pieces</div>
              </Link>
            </li>
          ))}
        </ul>
      </section>

      <section className="mx-auto max-w-7xl px-4 py-10 sm:px-6 lg:px-8">
        <div className="flex flex-wrap items-end justify-between gap-4">
          <h2 className="text-2xl font-semibold tracking-tight">Featured</h2>
          <Tabs variant="pills" selectedKey={tab} onSelectionChange={(k) => setTab(String(k))}>
            <TabList aria-label="Featured products">
              <Tab id="best">Bestsellers</Tab>
              <Tab id="new">New in</Tab>
              <Tab id="gifts">Gifts</Tab>
            </TabList>
          </Tabs>
        </div>
        <ul key={tab} className="mt-6 grid animate-fade-in grid-cols-2 gap-x-5 gap-y-8 md:grid-cols-4">
          {PRODUCTS.filter((p) => p.tab === tab || tab === "best").slice(0, 4).map((p, i) => (
            <li key={p.id} className="group">
              <div className="relative flex aspect-[4/5] items-center justify-center overflow-hidden rounded-2xl" style={{ background: \`linear-gradient(180deg, oklch(0.96 0.02 \${p.hue}), oklch(0.89 0.04 \${p.hue}))\` }}>
                <div className="flex size-full items-center justify-center transition-transform duration-500 ease-out-expo group-hover:scale-105"><Pot hue={p.hue} variant={i} /></div>
                {p.tag ? <span className="absolute left-3 top-3 rounded-full bg-white/90 px-2 py-0.5 text-[11px] font-medium text-neutral-900">{p.tag}</span> : null}
                <ToggleButton aria-label={\`Save \${p.name}\`} isSelected={liked.has(p.id)} onChange={(v) => setLiked((s) => { const n = new Set(s); if (v) n.add(p.id); else n.delete(p.id); return n })} className="absolute right-3 top-3 flex size-8 items-center justify-center rounded-full bg-white/85 text-neutral-700 outline-none data-[selected]:text-rose-600 data-[focus-visible]:ring-2 data-[focus-visible]:ring-ring">
                  <Heart className={cn("size-4", liked.has(p.id) && "fill-current")} />
                </ToggleButton>
                <Button size="sm" onPress={() => setBag((b) => b + 1)} className="absolute inset-x-3 bottom-3 bg-neutral-900 text-white opacity-0 transition-opacity data-[hovered]:bg-neutral-800 group-hover:opacity-100 data-[focus-visible]:opacity-100"><ShoppingBag /> Add to bag</Button>
              </div>
              <div className="mt-3 flex items-start justify-between gap-2 text-sm">
                <div><div className="font-medium">{p.name}</div><div className="flex items-center gap-1 text-xs text-muted-foreground"><Star className="size-3 fill-warning text-warning" />{p.rating}</div></div>
                <span className="tabular-nums">\${p.price}</span>
              </div>
            </li>
          ))}
        </ul>
      </section>

      <section className="border-y bg-muted/30">
        <div className="mx-auto grid max-w-7xl gap-8 px-4 py-12 sm:grid-cols-2 sm:px-6 lg:grid-cols-4 lg:px-8">
          {[{ i: <Truck />, t: "Free shipping over $75", d: "Carbon-neutral, plastic-free packing" }, { i: <RotateCcw />, t: "30-day returns", d: "Changed your mind? No problem" }, { i: <ShieldCheck />, t: "Breakage covered", d: "We replace anything that arrives chipped" }, { i: <Leaf />, t: "Fairly made", d: "Makers paid upfront, always" }].map((v) => (
            <div key={v.t} className="flex gap-3"><span className="flex size-10 shrink-0 items-center justify-center rounded-xl bg-background text-primary shadow-xs [&_svg]:size-5">{v.i}</span><div><div className="font-medium">{v.t}</div><div className="text-sm text-muted-foreground">{v.d}</div></div></div>
          ))}
        </div>
      </section>

      <section className="mx-auto max-w-7xl px-4 py-16 sm:px-6 lg:px-8">
        <div className="relative overflow-hidden rounded-[2rem] bg-gradient-to-br from-brand-from to-brand-to px-6 py-12 text-center text-white sm:px-12">
          <h2 className="font-display text-4xl tracking-tight">Studio notes, once a month</h2>
          <p className="mx-auto mt-2 max-w-md text-white/80">Kiln openings, maker stories and 10% off your first order.</p>
          {subscribed ? (
            <p className="mt-6 font-medium">You’re in. Check your inbox for your code.</p>
          ) : (
            <form className="mx-auto mt-6 flex max-w-md flex-col gap-2 sm:flex-row" onSubmit={(e) => { e.preventDefault(); if (email.includes("@")) setSubscribed(true); else setEmailError(true) }}>
              <TextField aria-label="Email" type="email" placeholder="you@example.com" value={email} onChange={(v) => { setEmail(v); setEmailError(false) }} isInvalid={emailError} errorMessage="Enter your email to subscribe" className="flex-1 [&_input]:h-11 [&_input]:border-white/30 [&_input]:bg-white/15 [&_input]:text-white [&_input]:placeholder:text-white/60" />
              <Button type="submit" size="lg" className="h-11 bg-white text-neutral-900 data-[hovered]:bg-white/90">Subscribe</Button>
            </form>
          )}
        </div>
      </section>

      <footer className="border-t">
        <div className="mx-auto grid max-w-7xl gap-8 px-4 py-12 sm:px-6 md:grid-cols-[1.5fr_repeat(3,1fr)] lg:px-8">
          <div>
            <span className="font-display text-2xl">Lumen &amp; Clay</span>
            <p className="mt-2 max-w-xs text-sm text-muted-foreground">Ceramics and lighting from independent studios. Shipped from Asheville, NC.</p>
          </div>
          {[{ h: "Shop", l: ["New arrivals", "Bestsellers", "Gift cards", "Sale"] }, { h: "Help", l: ["Shipping", "Returns", "Care guide", "Contact"] }, { h: "Company", l: ["Our makers", "Journal", "Wholesale", "Careers"] }].map((c) => (
            <div key={c.h}>
              <div className="text-sm font-medium">{c.h}</div>
              <ul className="mt-3 space-y-2 text-sm text-muted-foreground">{c.l.map((x) => <li key={x}><Link href="#" onPress={() => go(x)} className="outline-none data-[hovered]:text-foreground">{x}</Link></li>)}</ul>
            </div>
          ))}
        </div>
        <div className="border-t px-4 py-5 text-center text-xs text-muted-foreground">© 2026 Lumen &amp; Clay Co. · Privacy · Terms</div>
      </footer>
      <Toaster />
    </div>
  )
}
`;export{e as default};