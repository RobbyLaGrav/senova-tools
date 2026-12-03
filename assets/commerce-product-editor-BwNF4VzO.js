var e=`// SPDX-License-Identifier: MIT
// Copyright (c) 2026 Senova Systems LLC and contributors
"use client"
import * as React from "react"
import { ArrowLeft, Eye, GripVertical, ImagePlus, Plus, Trash2 } from "@/components/ui/icons"
import { FileUpload } from "@/components/ui/file-upload"
import { Badge } from "@/components/ui/badge"
import { Button } from "@/components/ui/button"
import { Checkbox } from "@/components/ui/checkbox"
import { NumberField } from "@/components/ui/number-field"
import { Select, SelectItem } from "@/components/ui/select"
import { Switch } from "@/components/ui/switch"
import { TagField } from "@/components/ui/tag-field"
import { TextField } from "@/components/ui/text-field"
import { Toaster, toast } from "@/components/ui/toast"
import type { Meta } from "@/lib/meta"

export const meta = {
  title: "Product editor: media, variants, pricing and SEO",
  description: "An admin product form: title and description, media gallery with upload, pricing with margin, inventory and SKU, an editable variants table, SEO preview and a status sidebar.",
  category: "E-commerce",
  tags: ["ecommerce", "product editor", "admin", "form", "variants", "inventory", "seo", "media upload"],
  agent: "Use as /admin/products/[id]. Replace PRODUCT and VARIANTS. Fields are local state; Save is a stub. Margin and SEO preview update live from price, cost, title and description.",
  height: 1200,
} satisfies Meta

interface Variant { id: string; option: string; price: number; stock: number; sku: string }

const MEDIA = [
  { id: "m1", hue: 140, label: "Moss front" },
  { id: "m2", hue: 45, label: "Ember front" },
  { id: "m3", hue: 260, label: "Night front" },
  { id: "m4", hue: 85, label: "Detail" },
]

export default function CommerceProductEditor() {
  const [title, setTitle] = React.useState("Ridgeline Insulated Jacket")
  const [desc, setDesc] = React.useState("A lightweight, packable jacket with recycled synthetic insulation that stays warm when wet. Built for shoulder-season ridgelines and city commutes alike.")
  const [price, setPrice] = React.useState(248)
  const [compare, setCompare] = React.useState(279)
  const [cost, setCost] = React.useState(92)
  const [track, setTrack] = React.useState(true)
  const [status, setStatus] = React.useState("active")
  const [media, setMedia] = React.useState(MEDIA)
  const [saved, setSaved] = React.useState(false)
  const [variants, setVariants] = React.useState<Variant[]>([
    { id: "v1", option: "Moss / S", price: 248, stock: 12, sku: "HAL-RJ-MOS-S" },
    { id: "v2", option: "Moss / M", price: 248, stock: 2, sku: "HAL-RJ-MOS-M" },
    { id: "v3", option: "Moss / L", price: 248, stock: 9, sku: "HAL-RJ-MOS-L" },
    { id: "v4", option: "Ember / M", price: 248, stock: 0, sku: "HAL-RJ-EMB-M" },
    { id: "v5", option: "Night / L", price: 258, stock: 18, sku: "HAL-RJ-NGT-L" },
  ])
  const margin = price ? Math.round(((price - cost) / price) * 100) : 0
  const slug = title.toLowerCase().replace(/[^a-z0-9]+/g, "-").replace(/(^-|-$)/g, "")
  const total = variants.reduce((s, v) => s + v.stock, 0)
  const upd = (id: string, p: Partial<Variant>) => setVariants((vs) => vs.map((v) => (v.id === id ? { ...v, ...p } : v)))

  return (
    <div className="min-h-[1200px] bg-muted/30 text-foreground">
      <div className="sticky top-0 z-10 border-b bg-background/90 backdrop-blur">
        <div className="mx-auto flex max-w-6xl items-center gap-3 px-4 py-3 sm:px-6">
          <Button variant="ghost" size="icon-sm" aria-label="Back" onPress={() => toast("Back to products", { description: saved ? "All changes saved." : "Your edits are kept as a draft." })}><ArrowLeft /></Button>
          <h1 className="min-w-0 truncate font-semibold tracking-tight">{title || "Untitled product"}</h1>
          <Badge variant={status === "active" ? "success" : "secondary"} dot className="hidden sm:inline-flex">{status === "active" ? "Active" : "Draft"}</Badge>
          <div className="ml-auto flex gap-2">
            <Button variant="outline" size="sm" className="hidden sm:inline-flex" onPress={() => toast(\`Previewing \${title || "Untitled product"}\`, { description: \`halcyon.shop/products/\${slug}\` })}><Eye /> Preview</Button>
            <Button size="sm" onPress={() => { setSaved(true); window.setTimeout(() => setSaved(false), 1600) }}>{saved ? "Saved" : "Save"}</Button>
          </div>
        </div>
      </div>

      <div className="mx-auto grid max-w-6xl gap-6 px-4 py-6 sm:px-6 lg:grid-cols-[minmax(0,1fr)_300px]">
        <div className="flex min-w-0 flex-col gap-6">
          <section className="flex flex-col gap-4 rounded-xl border bg-card p-5">
            <TextField label="Title" value={title} onChange={setTitle} isRequired />
            <TextField label="Description" multiline rows={4} value={desc} onChange={setDesc} description={\`\${desc.length} / 5,000 characters\`} />
          </section>

          <section className="rounded-xl border bg-card p-5">
            <div className="flex items-center justify-between">
              <h2 className="text-sm font-semibold">Media</h2>
              <span className="text-xs text-muted-foreground">First image is the thumbnail</span>
            </div>
            <ul className="mt-4 grid grid-cols-3 gap-3 sm:grid-cols-5">
              {media.map((m, i) => (
                <li key={m.id} className={\`group relative overflow-hidden rounded-xl border \${i === 0 ? "col-span-2 row-span-2" : ""}\`}>
                  <div className="aspect-square" style={{ background: \`radial-gradient(circle at 40% 35%, oklch(0.9 0.05 \${m.hue}), oklch(0.6 0.09 \${m.hue}))\` }} />
                  <span className="absolute bottom-1.5 left-1.5 rounded bg-black/55 px-1.5 py-0.5 text-[10px] text-white">{m.label}</span>
                  <div className="absolute right-1.5 top-1.5 flex gap-1 opacity-0 transition-opacity group-hover:opacity-100 group-focus-within:opacity-100">
                    <Button size="icon-xs" variant="secondary" aria-label={\`Reorder \${m.label}\`}><GripVertical /></Button>
                    <Button size="icon-xs" variant="secondary" aria-label={\`Remove \${m.label}\`} onPress={() => setMedia((all) => all.filter((x) => x.id !== m.id))}><Trash2 /></Button>
                  </div>
                </li>
              ))}
              <li className="flex aspect-square flex-col items-center justify-center gap-1 rounded-xl border border-dashed text-xs text-muted-foreground"><ImagePlus className="size-5" />Add</li>
            </ul>
            <div className="mt-4"><FileUpload accept={["image/*", "video/mp4"]} maxSize={20 * 1024 * 1024} title="Drop images or video" hint="PNG, JPG, WebP or MP4 up to 20 MB" /></div>
          </section>

          <section className="rounded-xl border bg-card p-5">
            <h2 className="text-sm font-semibold">Pricing</h2>
            <div className="mt-4 grid gap-4 sm:grid-cols-3">
              <NumberField label="Price" variant="stacked" value={price} onChange={setPrice} minValue={0} formatOptions={{ style: "currency", currency: "USD" }} />
              <NumberField label="Compare-at price" variant="stacked" value={compare} onChange={setCompare} minValue={0} formatOptions={{ style: "currency", currency: "USD" }} description={compare > price ? \`Shows \${Math.round((1 - price / compare) * 100)}% off\` : "Not on sale"} />
              <NumberField label="Cost per item" variant="stacked" value={cost} onChange={setCost} minValue={0} formatOptions={{ style: "currency", currency: "USD" }} description="Customers won’t see this" />
            </div>
            <div className="mt-4 grid grid-cols-2 gap-3 rounded-lg bg-muted/50 p-3 text-sm">
              <div><div className="text-xs text-muted-foreground">Profit</div><div className="font-semibold tabular-nums">\${(price - cost).toFixed(2)}</div></div>
              <div><div className="text-xs text-muted-foreground">Margin</div><div className={\`font-semibold tabular-nums \${margin < 40 ? "text-destructive" : "text-success"}\`}>{margin}%</div></div>
            </div>
            <Checkbox defaultSelected className="mt-4">Charge tax on this product</Checkbox>
          </section>

          <section className="rounded-xl border bg-card">
            <div className="flex flex-wrap items-center justify-between gap-2 p-5 pb-3">
              <div>
                <h2 className="text-sm font-semibold">Variants</h2>
                <p className="text-xs text-muted-foreground">Colour × Size · {total} in stock across {variants.length} variants</p>
              </div>
              <Switch isSelected={track} onChange={setTrack} size="sm">Track inventory</Switch>
            </div>
            <div className="overflow-x-auto">
              <table className="w-full min-w-[620px] text-sm">
                <thead className="border-y bg-muted/40 text-left text-xs text-muted-foreground">
                  <tr><th className="px-5 py-2 font-medium">Variant</th><th className="w-36 px-3 py-2 font-medium">Price</th><th className="w-36 px-3 py-2 font-medium">Available</th><th className="px-3 py-2 font-medium">SKU</th><th className="w-10" /></tr>
                </thead>
                <tbody className="divide-y">
                  {variants.map((v) => (
                    <tr key={v.id}>
                      <td className="px-5 py-2">
                        <div className="flex items-center gap-2 font-medium">
                          {v.option}
                          {track && v.stock === 0 ? <Badge size="sm" variant="destructive">Sold out</Badge> : track && v.stock < 5 ? <Badge size="sm" variant="warning">Low</Badge> : null}
                        </div>
                      </td>
                      <td className="px-3 py-2"><NumberField aria-label={\`\${v.option} price\`} size="sm" variant="stacked" value={v.price} onChange={(n) => upd(v.id, { price: n })} formatOptions={{ style: "currency", currency: "USD" }} /></td>
                      <td className="px-3 py-2"><NumberField aria-label={\`\${v.option} stock\`} size="sm" value={v.stock} minValue={0} isDisabled={!track} onChange={(n) => upd(v.id, { stock: Number.isNaN(n) ? 0 : n })} /></td>
                      <td className="px-3 py-2 font-mono text-xs text-muted-foreground">{v.sku}</td>
                      <td className="pr-3"><Button variant="ghost" size="icon-xs" aria-label={\`Delete \${v.option}\`} onPress={() => setVariants((vs) => vs.filter((x) => x.id !== v.id))}><Trash2 /></Button></td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
            <div className="border-t p-3"><Button variant="ghost" size="sm" onPress={() => setVariants((vs) => [...vs, { id: \`v\${Date.now()}\`, option: "Chalk / M", price, stock: 0, sku: "HAL-RJ-CHK-M" }])}><Plus /> Add variant</Button></div>
          </section>

          <section className="flex flex-col gap-4 rounded-xl border bg-card p-5">
            <h2 className="text-sm font-semibold">Search engine listing</h2>
            <div className="rounded-lg border bg-background p-4">
              <div className="text-xs text-muted-foreground">halcyonoutdoors.com › products › {slug}</div>
              <div className="mt-1 truncate text-lg text-info">{title} | Halcyon Outdoors</div>
              <p className="mt-1 break-words text-sm text-muted-foreground">{desc.length > 155 ? \`\${desc.slice(0, 155).trimEnd()}…\` : desc}</p>
            </div>
            <TextField label="URL handle" value={slug} isReadOnly description="Generated from the title" />
          </section>
        </div>

        <aside className="flex flex-col gap-4 lg:sticky lg:top-20 lg:self-start">
          <section className="flex flex-col gap-3 rounded-xl border bg-card p-4">
            <Select label="Status" selectedKey={status} onSelectionChange={(k) => setStatus(String(k))}>
              <SelectItem id="active">Active</SelectItem>
              <SelectItem id="draft">Draft</SelectItem>
            </Select>
            <p className="text-xs text-muted-foreground">{status === "active" ? "Visible on Online store, POS and Shop." : "Hidden from all sales channels."}</p>
          </section>
          <section className="flex flex-col gap-4 rounded-xl border bg-card p-4">
            <h2 className="text-sm font-semibold">Organisation</h2>
            <Select label="Category" defaultSelectedKey="jackets">
              <SelectItem id="jackets">Apparel › Outerwear › Jackets</SelectItem>
              <SelectItem id="vests">Apparel › Outerwear › Vests</SelectItem>
            </Select>
            <TextField label="Vendor" defaultValue="Halcyon" />
            <TagField label="Tags" defaultValue={["insulated", "recycled", "winter-26"]} />
          </section>
          <section className="rounded-xl border bg-card p-4 text-sm">
            <h2 className="font-semibold">Insights</h2>
            <p className="mt-1 text-muted-foreground">Sold 412 units in the last 90 days · 4.7★ from 1,284 reviews.</p>
          </section>
        </aside>
      </div>
      <Toaster />
    </div>
  )
}
`;export{e as default};