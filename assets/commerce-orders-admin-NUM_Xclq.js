var e=`// SPDX-License-Identifier: MIT
// Copyright (c) 2026 Senova Systems LLC and contributors
"use client"
import * as React from "react"
import { Archive, Download, PackageCheck, Plus, Printer, Truck } from "@/components/ui/icons"
import { DataGrid, type DataGridColumn } from "@/components/ui/data-grid"
import { Stat, Sparkline } from "@/components/ui/stat"
import { Avatar } from "@/components/ui/avatar"
import { Badge } from "@/components/ui/badge"
import { Button } from "@/components/ui/button"
import { Tabs, TabList, Tab } from "@/components/ui/tabs"
import { Select, SelectItem } from "@/components/ui/select"
import type { Meta } from "@/lib/meta"

export const meta = {
  title: "Orders admin: data grid with fulfilment status",
  description: "A Shopify-style orders index: KPI tiles with sparklines, status tabs, channel filter, and a sortable, searchable order grid with payment and fulfilment badges and bulk fulfil.",
  category: "E-commerce",
  tags: ["ecommerce", "orders", "admin", "data grid", "fulfillment", "bulk actions", "back office"],
  agent: "Use as /admin/orders. Replace ORDERS. Tabs and channel select filter locally; bulk 'Mark fulfilled' updates state, call your fulfilment API there. Row click should open the order detail.",
  height: 880,
} satisfies Meta

type Payment = "paid" | "pending" | "refunded" | "partially_refunded"
type Fulfilment = "unfulfilled" | "fulfilled" | "partial" | "in_transit"

interface Order {
  id: string
  number: number
  date: string
  customer: string
  channel: "Online store" | "POS" | "Wholesale"
  total: number
  items: number
  payment: Payment
  fulfilment: Fulfilment
  delivery: string
}

const ORDERS: Order[] = [
  { id: "o1", number: 1048, date: "2026-11-28T09:41", customer: "Dana Whitfield", channel: "Online store", total: 133.24, items: 4, payment: "paid", fulfilment: "unfulfilled", delivery: "Standard" },
  { id: "o2", number: 1047, date: "2026-11-28T08:12", customer: "Marco Bianchi", channel: "Online store", total: 64.0, items: 1, payment: "paid", fulfilment: "unfulfilled", delivery: "Express" },
  { id: "o3", number: 1046, date: "2026-11-27T19:30", customer: "Juniper Café", channel: "Wholesale", total: 1240.0, items: 40, payment: "pending", fulfilment: "unfulfilled", delivery: "Freight" },
  { id: "o4", number: 1045, date: "2026-11-27T16:05", customer: "Aiko Tanaka", channel: "POS", total: 22.5, items: 2, payment: "paid", fulfilment: "fulfilled", delivery: "In store" },
  { id: "o5", number: 1044, date: "2026-11-27T11:48", customer: "Priya Shah", channel: "Online store", total: 156.0, items: 3, payment: "paid", fulfilment: "in_transit", delivery: "Standard" },
  { id: "o6", number: 1043, date: "2026-11-26T21:17", customer: "Luis Ortega", channel: "Online store", total: 38.0, items: 1, payment: "refunded", fulfilment: "fulfilled", delivery: "Standard" },
  { id: "o7", number: 1042, date: "2026-11-26T14:02", customer: "Emma Novak", channel: "Online store", total: 211.4, items: 5, payment: "paid", fulfilment: "partial", delivery: "Standard" },
  { id: "o8", number: 1041, date: "2026-11-26T10:20", customer: "The Daily Grind", channel: "Wholesale", total: 860.0, items: 24, payment: "paid", fulfilment: "in_transit", delivery: "Freight" },
  { id: "o9", number: 1040, date: "2026-11-25T18:44", customer: "Sam Okoro", channel: "Online store", total: 57.0, items: 2, payment: "partially_refunded", fulfilment: "fulfilled", delivery: "Express" },
  { id: "o10", number: 1039, date: "2026-11-25T09:15", customer: "Hannah Lee", channel: "POS", total: 14.0, items: 1, payment: "paid", fulfilment: "fulfilled", delivery: "In store" },
  { id: "o11", number: 1038, date: "2026-11-24T17:33", customer: "Oliver Brandt", channel: "Online store", total: 98.0, items: 2, payment: "paid", fulfilment: "fulfilled", delivery: "Standard" },
]

const PAY: Record<Payment, { label: string; variant: "success" | "warning" | "secondary" | "outline" }> = {
  paid: { label: "Paid", variant: "success" },
  pending: { label: "Payment pending", variant: "warning" },
  refunded: { label: "Refunded", variant: "secondary" },
  partially_refunded: { label: "Partially refunded", variant: "outline" },
}
const FUL: Record<Fulfilment, { label: string; variant: "warning" | "success" | "info" | "soft" }> = {
  unfulfilled: { label: "Unfulfilled", variant: "warning" },
  fulfilled: { label: "Fulfilled", variant: "success" },
  partial: { label: "Partially fulfilled", variant: "soft" },
  in_transit: { label: "In transit", variant: "info" },
}

const fmtDate = (iso: string) => new Date(iso).toLocaleString("en", { month: "short", day: "numeric", hour: "numeric", minute: "2-digit" })

export default function CommerceOrdersAdmin() {
  const [orders, setOrders] = React.useState(ORDERS)
  const [tab, setTab] = React.useState("all")
  const [channel, setChannel] = React.useState("all")

  const rows = orders.filter(
    (o) =>
      (tab === "all" || (tab === "unfulfilled" ? o.fulfilment === "unfulfilled" || o.fulfilment === "partial" : tab === "unpaid" ? o.payment === "pending" : o.fulfilment === "in_transit")) &&
      (channel === "all" || o.channel === channel),
  )

  const columns: DataGridColumn<Order>[] = [
    { id: "number", header: "Order", sortable: true, width: 100, cell: (o) => <span className="font-medium">#{o.number}</span> },
    { id: "date", header: "Date", sortable: true, cell: (o) => <span className="whitespace-nowrap text-muted-foreground">{fmtDate(o.date)}</span> },
    { id: "customer", header: "Customer", sortable: true, cell: (o) => <span className="inline-flex items-center gap-2 whitespace-nowrap"><Avatar name={o.customer} size="xs" />{o.customer}</span> },
    { id: "channel", header: "Channel", cell: (o) => <span className="whitespace-nowrap text-muted-foreground">{o.channel}</span> },
    { id: "total", header: "Total", sortable: true, align: "end", cell: (o) => <span className="tabular-nums">\${o.total.toFixed(2)}</span> },
    { id: "payment", header: "Payment", sortable: true, cell: (o) => <Badge variant={PAY[o.payment].variant} dot>{PAY[o.payment].label}</Badge> },
    { id: "fulfilment", header: "Fulfilment", sortable: true, cell: (o) => <Badge variant={FUL[o.fulfilment].variant} dot>{FUL[o.fulfilment].label}</Badge> },
    { id: "items", header: "Items", align: "end", cell: (o) => <span className="tabular-nums text-muted-foreground">{o.items}</span> },
    { id: "delivery", header: "Delivery", defaultHidden: true },
  ]

  const count = (f: (o: Order) => boolean) => orders.filter(f).length

  return (
    <div className="min-h-[880px] bg-background px-4 py-6 text-foreground sm:px-6 lg:px-8">
      <div className="mx-auto flex max-w-7xl flex-col gap-6">
        <div className="flex flex-wrap items-center justify-between gap-3">
          <div>
            <h1 className="text-2xl font-semibold tracking-tight">Orders</h1>
            <p className="text-sm text-muted-foreground">Orbit Coffee Roasters · last 7 days</p>
          </div>
          <div className="flex gap-2">
            <Button variant="outline" size="sm"><Download /> Export</Button>
            <Button size="sm"><Plus /> Create order</Button>
          </div>
        </div>

        <div className="grid grid-cols-2 gap-4 lg:grid-cols-4">
          <Stat label="Orders" value="312" delta={8.4} deltaLabel="vs last week" sparkline={<Sparkline data={[38, 41, 36, 44, 47, 52, 54]} height={28} />} />
          <Stat label="Gross sales" value="$18,920" delta={12.1} sparkline={<Sparkline data={[2.1, 2.4, 2.2, 2.8, 2.9, 3.1, 3.4]} height={28} />} />
          <Stat label="Avg. order value" value="$60.64" delta={3.5} sparkline={<Sparkline data={[56, 58, 57, 60, 59, 61, 60.6]} height={28} />} />
          <Stat label="Return rate" value="1.8%" delta={-0.4} invertTrend sparkline={<Sparkline data={[2.4, 2.2, 2.3, 2.0, 1.9, 1.9, 1.8]} height={28} tone="text-success" />} />
        </div>

        <div className="flex flex-wrap items-center justify-between gap-3">
          <Tabs selectedKey={tab} onSelectionChange={(k) => setTab(String(k))} className="min-w-0">
            <TabList aria-label="Order status">
              <Tab id="all" count={orders.length}>All</Tab>
              <Tab id="unfulfilled" count={count((o) => o.fulfilment === "unfulfilled" || o.fulfilment === "partial")}>Unfulfilled</Tab>
              <Tab id="unpaid" count={count((o) => o.payment === "pending")}>Unpaid</Tab>
              <Tab id="transit" count={count((o) => o.fulfilment === "in_transit")}>In transit</Tab>
            </TabList>
          </Tabs>
          <Select aria-label="Sales channel" selectedKey={channel} onSelectionChange={(k) => setChannel(String(k))} className="w-44 [&_button]:h-8">
            <SelectItem id="all">All channels</SelectItem>
            <SelectItem id="Online store">Online store</SelectItem>
            <SelectItem id="POS">Point of sale</SelectItem>
            <SelectItem id="Wholesale">Wholesale</SelectItem>
          </Select>
        </div>

        <DataGrid
          aria-label="Orders"
          columns={columns}
          rows={rows}
          searchPlaceholder="Search orders, customers…"
          defaultSort={{ column: "date", direction: "descending" }}
          defaultPageSize={8}
          pageSizeOptions={[8, 25, 50]}
          dense
          bulkActions={(selected, clear) => (
            <>
              <Button size="xs" variant="ghost" onPress={() => { const ids = new Set(selected.map((s) => s.id)); setOrders((all) => all.map((o) => (ids.has(o.id) ? { ...o, fulfilment: "fulfilled" } : o))); clear() }}><PackageCheck /> Mark fulfilled</Button>
              <Button size="xs" variant="ghost"><Printer /> Packing slips</Button>
              <Button size="xs" variant="ghost" className="hidden sm:inline-flex"><Truck /> Buy labels</Button>
              <Button size="xs" variant="ghost" className="hidden sm:inline-flex"><Archive /> Archive</Button>
            </>
          )}
        />
      </div>
    </div>
  )
}
`;export{e as default};