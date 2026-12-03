var e=`// SPDX-License-Identifier: MIT
// Copyright (c) 2026 Senova Systems LLC and contributors
"use client"
import * as React from "react"
import { AlertTriangle, Boxes, Download, PackageX, RefreshCw, Truck, Warehouse } from "@/components/ui/icons"
import { DataGrid, type DataGridColumn } from "@/components/ui/data-grid"
import { FilterBar, type FilterField, type FilterValue } from "@/components/ui/filter-bar"
import { Badge } from "@/components/ui/badge"
import { Button } from "@/components/ui/button"
import { DialogContent, DialogHeader, DialogTitle, DialogDescription, DialogFooter } from "@/components/ui/dialog"
import { NumberField } from "@/components/ui/number-field"
import { Select, SelectItem } from "@/components/ui/select"
import { Toaster, toast } from "@/components/ui/toast"
import { cn } from "@/lib/utils"
import type { Meta } from "@/lib/meta"

export const meta = {
  title: "Inventory: stock levels with reorder",
  description: "An inventory table: summary tiles, location and status filters, stock bars against reorder points, days of cover, incoming POs, low-stock warnings and a reorder dialog.",
  category: "E-commerce",
  tags: ["ecommerce", "inventory", "stock", "reorder", "warehouse", "purchase order", "admin"],
  agent: "Use as /admin/inventory. Replace SKUS (on hand, reorder point, daily sales, incoming). Status is derived; Reorder adds an incoming PO locally — send it to your purchasing system.",
  height: 900,
} satisfies Meta

interface Sku { id: string; name: string; variant: string; sku: string; location: string; onHand: number; reorderAt: number; perDay: number; incoming: number; supplier: string; hue: number }

const SKUS: Sku[] = [
  { id: "s1", name: "Huila Single-Origin", variant: "Whole bean · 340 g", sku: "HUI-340-WB", location: "Oakland", onHand: 42, reorderAt: 120, perDay: 14, incoming: 0, supplier: "Green Bean Co.", hue: 35 },
  { id: "s2", name: "House Espresso Blend", variant: "Whole bean · 1 kg", sku: "ESP-1K-WB", location: "Oakland", onHand: 310, reorderAt: 150, perDay: 18, incoming: 0, supplier: "Green Bean Co.", hue: 25 },
  { id: "s3", name: "Ceramic Pour-Over Dripper", variant: "Matte bone", sku: "DRP-02-BON", location: "Oakland", onHand: 18, reorderAt: 40, perDay: 3, incoming: 60, supplier: "Kiln & Co.", hue: 80 },
  { id: "s4", name: "Gooseneck Kettle", variant: "Stainless · 0.9 L", sku: "KTL-09-SS", location: "Reno", onHand: 0, reorderAt: 25, perDay: 2.5, incoming: 0, supplier: "Brewline", hue: 250 },
  { id: "s5", name: "Bamboo Filters (100)", variant: "Size 02", sku: "FLT-02-100", location: "Reno", onHand: 1240, reorderAt: 400, perDay: 22, incoming: 0, supplier: "Brewline", hue: 140 },
  { id: "s6", name: "Burr Hand Grinder", variant: "Walnut", sku: "GRD-HND-WAL", location: "Oakland", onHand: 64, reorderAt: 30, perDay: 1.2, incoming: 0, supplier: "Mill Works", hue: 40 },
  { id: "s7", name: "Glass Carafe", variant: "600 ml", sku: "CRF-600-GL", location: "Reno", onHand: 27, reorderAt: 35, perDay: 2, incoming: 0, supplier: "Kiln & Co.", hue: 210 },
  { id: "s8", name: "Ethiopia Guji", variant: "Whole bean · 340 g", sku: "GUJ-340-WB", location: "Oakland", onHand: 96, reorderAt: 90, perDay: 9, incoming: 200, supplier: "Green Bean Co.", hue: 15 },
  { id: "s9", name: "Travel Tumbler", variant: "Sage · 12 oz", sku: "TMB-12-SAG", location: "Reno", onHand: 210, reorderAt: 60, perDay: 4, incoming: 0, supplier: "Brewline", hue: 150 },
]

type Status = "out" | "low" | "ok" | "incoming"
const statusOf = (s: Sku): Status => (s.onHand === 0 ? (s.incoming ? "incoming" : "out") : s.onHand <= s.reorderAt ? (s.incoming ? "incoming" : "low") : "ok")
const STATUS: Record<Status, { label: string; variant: "destructive" | "warning" | "success" | "info" }> = {
  out: { label: "Out of stock", variant: "destructive" },
  low: { label: "Low stock", variant: "warning" },
  ok: { label: "In stock", variant: "success" },
  incoming: { label: "PO incoming", variant: "info" },
}

const FIELDS: FilterField[] = [
  { id: "status", label: "Status", icon: <AlertTriangle />, options: (Object.keys(STATUS) as Status[]).map((s) => ({ id: s, label: STATUS[s].label })) },
  { id: "location", label: "Location", icon: <Warehouse />, options: [{ id: "Oakland", label: "Oakland roastery" }, { id: "Reno", label: "Reno warehouse" }] },
  { id: "supplier", label: "Supplier", icon: <Truck />, options: [...new Set(SKUS.map((s) => s.supplier))].map((s) => ({ id: s, label: s })) },
]

export default function CommerceInventory() {
  const [skus, setSkus] = React.useState(SKUS)
  const [filters, setFilters] = React.useState<FilterValue>({ status: ["out", "low"] })
  const [target, setTarget] = React.useState<Sku | null>(null)
  const [qty, setQty] = React.useState(0)
  const [poOpen, setPoOpen] = React.useState(false)
  const [poSku, setPoSku] = React.useState("s1")
  const [poQty, setPoQty] = React.useState(200)
  const exportCsv = () => {
    const csv = ["SKU,Product,Variant,Location,On hand,Reorder point,Incoming", ...rows.map((s) => [s.sku, s.name, s.variant, s.location, s.onHand, s.reorderAt, s.incoming].map((v) => \`"\${v}"\`).join(","))].join("\\n")
    const a = document.createElement("a")
    a.href = URL.createObjectURL(new Blob([csv], { type: "text/csv" }))
    a.download = "inventory.csv"
    a.click()
    URL.revokeObjectURL(a.href)
    toast.success("Exported inventory.csv", { description: \`\${rows.length} SKUs with the current filters\` })
  }

  const rows = skus.filter((s) => (!filters.status?.length || filters.status.includes(statusOf(s))) && (!filters.location?.length || filters.location.includes(s.location)) && (!filters.supplier?.length || filters.supplier.includes(s.supplier)))
  const openReorder = (s: Sku) => { setTarget(s); setQty(Math.max(s.reorderAt * 2 - s.onHand, Math.ceil(s.perDay * 30))) }

  const columns: DataGridColumn<Sku>[] = [
    {
      id: "name", header: "Product", sortable: true, width: 280,
      cell: (s) => (
        <div className="flex items-center gap-3">
          <span className="size-9 shrink-0 rounded-lg border" style={{ background: \`linear-gradient(135deg, oklch(0.94 0.04 \${s.hue}), oklch(0.78 0.08 \${s.hue}))\` }} />
          <div className="min-w-0"><div className="truncate font-medium">{s.name}</div><div className="truncate text-xs text-muted-foreground">{s.variant} · <span className="font-mono">{s.sku}</span></div></div>
        </div>
      ),
    },
    { id: "location", header: "Location", sortable: true, cell: (s) => <span className="text-muted-foreground">{s.location}</span> },
    {
      id: "onHand", header: "On hand", sortable: true, width: 200,
      cell: (s) => {
        const max = Math.max(s.onHand, s.reorderAt * 2.5)
        const st = statusOf(s)
        return (
          <div className="flex items-center gap-3">
            <span className={cn("w-12 text-right font-medium tabular-nums", st === "out" && "text-destructive")}>{s.onHand.toLocaleString()}</span>
            <div className="relative h-1.5 w-24 rounded-full bg-muted">
              <div className={cn("h-full rounded-full", st === "ok" ? "bg-success" : st === "out" ? "bg-destructive" : "bg-warning")} style={{ width: \`\${Math.min(100, (s.onHand / max) * 100)}%\` }} />
              <span className="absolute -top-1 h-3.5 w-0.5 rounded-full bg-foreground/60" style={{ left: \`\${(s.reorderAt / max) * 100}%\` }} title={\`Reorder point \${s.reorderAt}\`} />
            </div>
          </div>
        )
      },
    },
    { id: "cover", header: "Days of cover", sortable: true, align: "end", value: (s) => s.onHand / s.perDay, cell: (s) => { const d = Math.floor(s.onHand / s.perDay); return <span className={cn("tabular-nums", d < 7 ? "font-medium text-destructive" : d < 14 ? "text-warning-foreground dark:text-warning" : "text-muted-foreground")}>{d}d</span> } },
    { id: "incoming", header: "Incoming", align: "end", cell: (s) => (s.incoming ? <span className="inline-flex items-center gap-1 tabular-nums text-info"><Truck className="size-3.5" />{s.incoming}</span> : <span className="text-muted-foreground">—</span>) },
    { id: "status", header: "Status", sortable: true, value: (s) => statusOf(s), cell: (s) => <Badge variant={STATUS[statusOf(s)].variant} dot>{STATUS[statusOf(s)].label}</Badge> },
    { id: "action", header: "", label: "Actions", hideable: false, searchable: false, cell: (s) => (statusOf(s) === "low" || statusOf(s) === "out" ? <Button size="xs" variant="outline" onPress={() => openReorder(s)}><RefreshCw /> Reorder</Button> : null) },
  ]

  const low = skus.filter((s) => statusOf(s) === "low").length
  const out = skus.filter((s) => statusOf(s) === "out").length

  return (
    <div className="min-h-[900px] bg-background px-4 py-6 text-foreground sm:px-6 lg:px-8">
      <div className="mx-auto flex max-w-7xl flex-col gap-6">
        <div className="flex flex-wrap items-center justify-between gap-3">
          <div>
            <h1 className="text-2xl font-semibold tracking-tight">Inventory</h1>
            <p className="text-sm text-muted-foreground">Orbit Coffee · 2 locations · synced 4 min ago</p>
          </div>
          <div className="flex gap-2"><Button variant="outline" size="sm" onPress={exportCsv}><Download /> Export</Button><Button size="sm" onPress={() => setPoOpen(true)}><Truck /> New purchase order</Button></div>
        </div>

        <div className="grid grid-cols-2 gap-4 lg:grid-cols-4">
          {[
            { icon: <Boxes />, label: "Units on hand", value: skus.reduce((s, x) => s + x.onHand, 0).toLocaleString(), tone: "" },
            { icon: <AlertTriangle />, label: "Low stock", value: low, tone: "text-warning-foreground dark:text-warning" },
            { icon: <PackageX />, label: "Out of stock", value: out, tone: "text-destructive" },
            { icon: <Truck />, label: "Units incoming", value: skus.reduce((s, x) => s + x.incoming, 0), tone: "text-info" },
          ].map((t) => (
            <div key={t.label} className="rounded-xl border bg-card p-4">
              <div className="flex items-center gap-2 text-sm text-muted-foreground [&_svg]:size-4">{t.icon}{t.label}</div>
              <div className={cn("mt-1 text-2xl font-semibold tabular-nums tracking-tight", t.tone)}>{t.value}</div>
            </div>
          ))}
        </div>

        {low + out > 0 ? (
          <div className="flex flex-wrap items-center gap-3 rounded-xl border border-warning/40 bg-warning/10 px-4 py-3 text-sm">
            <AlertTriangle className="size-4 text-warning" />
            <span><b className="font-medium">{low + out} products</b> are at or below their reorder point. Huila runs out in about 3 days.</span>
            <Button size="xs" variant="outline" className="ml-auto" onPress={() => setFilters({ status: ["out", "low"] })}>Show them</Button>
          </div>
        ) : null}

        <FilterBar fields={FIELDS} value={filters} onChange={setFilters} summary={\`\${rows.length} of \${skus.length} SKUs\`} />
        <DataGrid aria-label="Inventory" columns={columns} rows={rows} searchPlaceholder="Search product or SKU…" pagination={false} selectionMode="none" defaultSort={{ column: "cover", direction: "ascending" }} />
      </div>

      <DialogContent size="sm" isOpen={!!target} onOpenChange={(o) => { if (!o) setTarget(null) }}>
          {({ close }) => target ? (
            <>
              <DialogHeader>
                <DialogTitle>Reorder {target.name}</DialogTitle>
                <DialogDescription>{target.variant} · {target.onHand} on hand · sells ~{target.perDay}/day</DialogDescription>
              </DialogHeader>
              <Select label="Supplier" defaultSelectedKey={target.supplier}>
                {[...new Set(SKUS.map((s) => s.supplier))].map((s) => <SelectItem key={s} id={s}>{s}</SelectItem>)}
              </Select>
              <NumberField label="Quantity" value={qty} onChange={setQty} minValue={1} step={10} description={\`Covers about \${Math.round((target.onHand + qty) / target.perDay)} days of sales\`} />
              <DialogFooter>
                <Button variant="outline" onPress={close}>Cancel</Button>
                <Button onPress={() => { setSkus((all) => all.map((s) => (s.id === target.id ? { ...s, incoming: s.incoming + qty } : s))); toast.success(\`PO created for \${qty} × \${target.name}\`); close() }}><Truck /> Create PO</Button>
              </DialogFooter>
            </>
          ) : null}
      </DialogContent>

      <DialogContent size="sm" isOpen={poOpen} onOpenChange={setPoOpen}>
        {({ close }) => {
          const sku = skus.find((s) => s.id === poSku)!
          return (
            <>
              <DialogHeader>
                <DialogTitle>New purchase order</DialogTitle>
                <DialogDescription>Order stock from {sku.supplier}. It shows as incoming until received.</DialogDescription>
              </DialogHeader>
              <Select label="Product" selectedKey={poSku} onSelectionChange={(k) => setPoSku(String(k))}>
                {skus.map((s) => <SelectItem key={s.id} id={s.id}>{s.name} · {s.variant}</SelectItem>)}
              </Select>
              <NumberField label="Quantity" value={poQty} onChange={setPoQty} minValue={1} step={10} description={\`\${sku.onHand} on hand · about \${Math.round((sku.onHand + sku.incoming + poQty) / sku.perDay)} days of cover after delivery\`} />
              <DialogFooter>
                <Button variant="outline" onPress={close}>Cancel</Button>
                <Button onPress={() => { setSkus((all) => all.map((s) => (s.id === poSku ? { ...s, incoming: s.incoming + poQty } : s))); toast.success(\`PO sent to \${sku.supplier}\`, { description: \`\${poQty} × \${sku.name}\` }); close() }}><Truck /> Create PO</Button>
              </DialogFooter>
            </>
          )
        }}
      </DialogContent>
      <Toaster />
    </div>
  )
}
`;export{e as default};