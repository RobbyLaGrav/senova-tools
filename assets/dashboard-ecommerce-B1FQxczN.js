var e=`// SPDX-License-Identifier: MIT
// Copyright (c) 2026 Senova Systems LLC and contributors
"use client"
import * as React from "react"
import { Package, RotateCcw, ShoppingBag, Star, Store, Truck } from "@/components/ui/icons"
import { Stat } from "@/components/ui/stat"
import { Sparkline } from "@/components/ui/sparkline"
import { FunnelChart } from "@/components/ui/funnel-chart"
import { BarChart } from "@/components/ui/bar-chart"
import { Badge } from "@/components/ui/badge"
import { Button } from "@/components/ui/button"
import { Toaster, toast } from "@/components/ui/toast"
import { Select, SelectItem } from "@/components/ui/select"
import { Progress } from "@/components/ui/progress"
import { SegmentedControl, SegmentedControlItem } from "@/components/ui/segmented-control"
import { cn } from "@/lib/utils"
import type { Meta } from "@/lib/meta"

export const meta = {
  title: "Dashboard: e-commerce store",
  description: "Storefront dashboard with order KPIs, a checkout conversion funnel, sales by channel, top products with stock levels and a fulfilment queue.",
  category: "Dashboard",
  tags: ["ecommerce", "store", "funnel", "conversion", "products", "orders", "shopify"],
  agent: "Use as the home of a store admin. Replace FUNNEL, CHANNELS, PRODUCTS and QUEUE. The store select swaps the dataset; products sort by revenue or units.",
  height: 920,
} satisfies Meta

const STORES = {
  us: { name: "Halden Goods US", funnel: [48210, 21870, 9840, 5120, 3912] },
  eu: { name: "Halden Goods EU", funnel: [31240, 13650, 5980, 3010, 2244] },
}

const STAGES = ["Sessions", "Product viewed", "Added to cart", "Reached checkout", "Purchased"]

const CHANNELS = [
  { channel: "Online store", sales: 142 },
  { channel: "Instagram", sales: 48 },
  { channel: "Marketplace", sales: 36 },
  { channel: "Retail POS", sales: 29 },
  { channel: "Wholesale", sales: 18 },
]

const PRODUCTS = [
  { name: "Merino Crew, Slate", sku: "MC-SL-M", revenue: 28440, units: 316, stock: 42, hue: "from-chart-3/70 to-chart-3/30", rating: 4.8 },
  { name: "Weekender Bag, Tan", sku: "WB-TN", revenue: 25200, units: 80, stock: 9, hue: "from-chart-4/70 to-chart-4/30", rating: 4.9 },
  { name: "Trail Runner, Moss", sku: "TR-MS-10", revenue: 19350, units: 150, stock: 64, hue: "from-chart-2/70 to-chart-2/30", rating: 4.6 },
  { name: "Down Parka, Ink", sku: "DP-IN-L", revenue: 17000, units: 50, stock: 3, hue: "from-chart-5/70 to-chart-5/30", rating: 4.7 },
  { name: "Canvas Tote, Natural", sku: "CT-NA", revenue: 9800, units: 245, stock: 120, hue: "from-chart-1/60 to-chart-1/25", rating: 4.5 },
]

const QUEUE = [
  { label: "Unfulfilled", count: 38, icon: <Package />, tone: "text-warning" },
  { label: "In transit", count: 112, icon: <Truck />, tone: "text-info" },
  { label: "Returns to review", count: 6, icon: <RotateCcw />, tone: "text-destructive" },
]

export default function DashboardEcommerce() {
  const [store, setStore] = React.useState<keyof typeof STORES>("us")
  const [sort, setSort] = React.useState<"revenue" | "units">("revenue")
  const s = STORES[store]
  const funnel = STAGES.map((name, i) => ({ name, value: s.funnel[i] }))
  const conv = ((s.funnel[4] / s.funnel[0]) * 100).toFixed(2)
  const products = [...PRODUCTS].sort((a, b) => b[sort] - a[sort])
  const scale = store === "us" ? 1 : 0.64

  return (
    <div className="min-h-svh bg-background">
      <div className="border-b bg-muted/30">
        <div className="mx-auto flex max-w-7xl flex-col gap-4 px-4 py-5 sm:flex-row sm:items-center sm:justify-between sm:px-6 lg:px-8">
          <div className="flex items-center gap-3">
            <span className="flex size-10 items-center justify-center rounded-xl bg-foreground text-background"><Store className="size-5" /></span>
            <div>
              <h1 className="text-xl font-semibold tracking-tight">{s.name}</h1>
              <p className="text-sm text-muted-foreground">Today, Nov 28 · Black Friday</p>
            </div>
          </div>
          <div className="flex items-center gap-2">
            <Select aria-label="Store" selectedKey={store} onSelectionChange={(k) => setStore(k as keyof typeof STORES)} className="w-48">
              <SelectItem id="us">Halden Goods US</SelectItem>
              <SelectItem id="eu">Halden Goods EU</SelectItem>
            </Select>
            <Button onPress={() => toast.info(\`Opening \${s.name}\`, { description: "Your storefront opens in a new tab." })}><ShoppingBag /> View store</Button>
          </div>
        </div>
      </div>

      <div className="mx-auto flex max-w-7xl flex-col gap-5 p-4 sm:p-6 lg:p-8">
        <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-4">
          <Stat label="Gross sales" value={\`$\${Math.round(186420 * scale).toLocaleString()}\`} delta={42.6} deltaLabel="vs last Friday" sparkline={<Sparkline data={[3, 4, 3, 5, 6, 9, 14, 18, 16, 21, 24, 27]} width="100%" height={32} type="bar" label="Hourly sales" />} />
          <Stat label="Orders" value={Math.round(3912 * scale).toLocaleString()} delta={38.1} deltaLabel="vs last Friday" sparkline={<Sparkline data={[2, 3, 3, 4, 6, 8, 12, 15, 14, 18, 20, 22]} width="100%" height={32} type="bar" color="var(--color-chart-2)" label="Hourly orders" />} />
          <Stat label="Conversion rate" value={\`\${conv}%\`} delta={0.9} deltaLabel="vs last Friday" sparkline={<Sparkline data={[6, 6.4, 6.2, 7, 7.4, 7.9, 8.1, 7.8, 8.2, 8.0, 8.1, 8.1]} width="100%" height={32} color="var(--color-chart-3)" label="Conversion" />} />
          <Stat label="Return rate" value="2.4%" delta={-0.6} invertTrend deltaLabel="vs October" sparkline={<Sparkline data={[3.1, 3, 2.9, 2.8, 2.8, 2.7, 2.6, 2.6, 2.5, 2.5, 2.4, 2.4]} width="100%" height={32} color="var(--color-chart-4)" label="Returns" />} />
        </div>

        <div className="grid gap-5 lg:grid-cols-[minmax(0,1.4fr)_minmax(0,1fr)]">
          <section className="relative min-w-0 overflow-hidden rounded-xl border bg-card p-5 shadow-xs">
            <div className="flex flex-wrap items-baseline justify-between gap-2">
              <h2 className="text-sm font-medium text-muted-foreground">Checkout funnel</h2>
              <span className="text-xs text-muted-foreground"><span className="font-semibold text-foreground">{conv}%</span> sessions → purchase</span>
            </div>
            <FunnelChart key={store} className="mt-4" data={funnel} height={260} label="Checkout funnel" />
          </section>
          <section className="rounded-xl border bg-card p-5 shadow-xs">
            <h2 className="text-sm font-medium text-muted-foreground">Sales by channel</h2>
            <p className="mt-1 text-xl font-semibold tracking-tight tabular-nums">\${Math.round(273 * scale)}k <span className="text-sm font-normal text-muted-foreground">this week</span></p>
            <BarChart key={store} className="mt-3" data={CHANNELS.map((c) => ({ ...c, sales: Math.round(c.sales * scale) }))} index="channel" series={[{ key: "sales", label: "Sales" }]} layout="horizontal" valueFormat={(n) => \`$\${n}k\`} showValues height={240} barSize={20} showGrid={false} showXAxis={false} />
          </section>
        </div>

        <div className="grid gap-5 lg:grid-cols-[minmax(0,1.6fr)_minmax(0,1fr)]">
          <section className="rounded-xl border bg-card shadow-xs">
            <div className="flex items-center justify-between gap-3 px-5 pt-5">
              <h2 className="text-base font-semibold tracking-tight">Top products</h2>
              <SegmentedControl aria-label="Sort products" value={sort} onChange={(v) => setSort(v as "revenue" | "units")} size="sm">
                <SegmentedControlItem value="revenue">Revenue</SegmentedControlItem>
                <SegmentedControlItem value="units">Units</SegmentedControlItem>
              </SegmentedControl>
            </div>
            <ul className="mt-3 divide-y">
              {products.map((p, i) => (
                <li key={p.sku} className="flex items-center gap-3 px-5 py-3">
                  <span className="w-4 text-xs tabular-nums text-muted-foreground">{i + 1}</span>
                  <span className={cn("relative size-11 shrink-0 overflow-hidden rounded-lg bg-gradient-to-br", p.hue)}>
                    <span className="absolute inset-x-2 bottom-1.5 top-3 rounded-md bg-background/60" />
                  </span>
                  <div className="min-w-0 flex-1">
                    <p className="truncate text-sm font-medium">{p.name}</p>
                    <p className="flex items-center gap-2 text-xs text-muted-foreground">
                      <span className="font-mono">{p.sku}</span>
                      <span className="flex items-center gap-0.5"><Star className="size-3 fill-warning text-warning" />{p.rating}</span>
                    </p>
                  </div>
                  <div className="hidden w-24 sm:block">
                    {p.stock < 10 ? <Badge variant="destructive" size="sm">{p.stock} left</Badge> : <span className="text-xs text-muted-foreground">{p.stock} in stock</span>}
                  </div>
                  <div className="text-right">
                    <p className="text-sm font-semibold tabular-nums">\${Math.round(p.revenue * scale).toLocaleString()}</p>
                    <p className="text-xs tabular-nums text-muted-foreground">{Math.round(p.units * scale)} sold</p>
                  </div>
                </li>
              ))}
            </ul>
          </section>
          <section className="flex flex-col gap-4 rounded-xl border bg-card p-5 shadow-xs">
            <h2 className="text-base font-semibold tracking-tight">Fulfilment</h2>
            <ul className="grid gap-3">
              {QUEUE.map((q) => (
                <li key={q.label} className="flex items-center gap-3 rounded-lg border p-3">
                  <span className={cn("flex size-9 items-center justify-center rounded-lg bg-muted [&_svg]:size-4", q.tone)}>{q.icon}</span>
                  <span className="flex-1 text-sm">{q.label}</span>
                  <span className="text-lg font-semibold tabular-nums">{Math.round(q.count * scale)}</span>
                </li>
              ))}
            </ul>
            <div className="mt-auto rounded-lg bg-muted/50 p-4">
              <Progress label="Shipped within 24h" showValue value={93} tone="success" />
              <p className="mt-2 text-xs text-muted-foreground">Target 90% · warehouse closes at 6:00 PM</p>
            </div>
          </section>
        </div>
      </div>
      <Toaster />
    </div>
  )
}
`;export{e as default};