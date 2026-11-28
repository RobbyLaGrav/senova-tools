// SPDX-License-Identifier: MIT
// Copyright (c) 2026 Senova Systems LLC and contributors
"use client"
import * as React from "react"
import { Button as AriaButton } from "react-aria-components"
import {
  Box,
  ChartColumn,
  Copy,
  CreditCard,
  Home,
  MapPin,
  MoreHorizontal,
  Package,
  PanelRightClose,
  PanelRightOpen,
  Receipt,
  RotateCcw,
  Settings,
  Tag,
  Truck,
  Users,
} from "lucide-react"
import {
  Sidebar,
  SidebarContent,
  SidebarGroup,
  SidebarGroupLabel,
  SidebarHeader,
  SidebarInset,
  SidebarMenu,
  SidebarMenuButton,
  SidebarMenuItem,
  SidebarProvider,
  SidebarTrigger,
} from "@/components/ui/sidebar"
import { SearchField } from "@/components/ui/search-field"
import { Button } from "@/components/ui/button"
import { Badge } from "@/components/ui/badge"
import { Avatar } from "@/components/ui/avatar"
import { Timeline, TimelineItem } from "@/components/ui/timeline"
import { cn } from "@/lib/utils"
import type { Meta } from "@/lib/meta"

export const meta = {
  title: "Shell: navigation plus inspector panel",
  description: "Dual-sidebar layout: app navigation on the left, a selectable orders list in the middle and a right-hand inspector with customer, items and fulfilment timeline.",
  category: "Application Shells",
  tags: ["app shell", "inspector", "detail panel", "orders", "master detail", "dual sidebar"],
  agent: "Use for master-detail admin screens (orders, tickets, assets). Replace ORDERS and the inspector sections. The inspector toggles from the header and hides below lg.",
  height: 820,
} satisfies Meta

type Status = "Paid" | "Fulfilled" | "Refunded" | "Pending"

interface Order {
  id: string
  customer: string
  email: string
  total: number
  status: Status
  date: string
  city: string
  items: { name: string; qty: number; price: number }[]
}

const ORDERS: Order[] = [
  { id: "#4821", customer: "Hana Sato", email: "hana@tidepool.dev", total: 248, status: "Paid", date: "Nov 28, 09:42", city: "Portland, OR", items: [{ name: "Merino crew, Slate", qty: 2, price: 89 }, { name: "Canvas tote", qty: 1, price: 70 }] },
  { id: "#4820", customer: "Felix Grant", email: "felix@grant.studio", total: 129, status: "Fulfilled", date: "Nov 28, 08:15", city: "Austin, TX", items: [{ name: "Trail runner, Moss", qty: 1, price: 129 }] },
  { id: "#4819", customer: "Lucia Ortiz", email: "lucia@mosaichealth.org", total: 412, status: "Pending", date: "Nov 27, 21:03", city: "Miami, FL", items: [{ name: "Down parka, Ink", qty: 1, price: 340 }, { name: "Wool beanie", qty: 2, price: 36 }] },
  { id: "#4818", customer: "Omar Haddad", email: "omar@brightwave.com", total: 58, status: "Refunded", date: "Nov 27, 16:48", city: "Chicago, IL", items: [{ name: "Everyday socks, 3-pack", qty: 2, price: 29 }] },
  { id: "#4817", customer: "Ida Berg", email: "ida@fjord.no", total: 186, status: "Fulfilled", date: "Nov 27, 11:20", city: "Seattle, WA", items: [{ name: "Linen shirt, Sand", qty: 2, price: 93 }] },
  { id: "#4816", customer: "Ben Adler", email: "ben@adler.co", total: 94, status: "Paid", date: "Nov 26, 19:37", city: "Denver, CO", items: [{ name: "Cap, Forest", qty: 1, price: 34 }, { name: "Water bottle", qty: 2, price: 30 }] },
  { id: "#4815", customer: "Grace Moyo", email: "grace@moyo.io", total: 315, status: "Fulfilled", date: "Nov 26, 10:02", city: "Brooklyn, NY", items: [{ name: "Weekender bag", qty: 1, price: 315 }] },
]

const STATUS_VARIANT: Record<Status, "success" | "info" | "destructive" | "warning"> = { Paid: "info", Fulfilled: "success", Refunded: "destructive", Pending: "warning" }
const money = (n: number) => `$${n.toLocaleString("en", { minimumFractionDigits: 2 })}`

const NAV = [
  { label: "Home", icon: <Home /> },
  { label: "Orders", icon: <Receipt />, badge: 14, active: true },
  { label: "Products", icon: <Package /> },
  { label: "Customers", icon: <Users /> },
  { label: "Discounts", icon: <Tag /> },
  { label: "Analytics", icon: <ChartColumn /> },
]

export default function ShellDualSidebar() {
  const [selected, setSelected] = React.useState(ORDERS[0].id)
  const [inspector, setInspector] = React.useState(true)
  const [query, setQuery] = React.useState("")
  const rows = ORDERS.filter((o) => (o.customer + o.id).toLowerCase().includes(query.toLowerCase()))
  const order = ORDERS.find((o) => o.id === selected) ?? ORDERS[0]
  const subtotal = order.items.reduce((s, i) => s + i.qty * i.price, 0)

  return (
    <SidebarProvider>
      <Sidebar collapsible="icon" aria-label="Store navigation">
        <SidebarHeader>
          <div className="flex h-10 items-center gap-2 px-1.5">
            <span className="flex size-7 shrink-0 items-center justify-center rounded-lg bg-chart-2 text-white">
              <Box className="size-4" />
            </span>
            <span className="truncate text-sm font-semibold group-data-[collapsible=icon]/sidebar:hidden">Copperline Goods</span>
          </div>
        </SidebarHeader>
        <SidebarContent>
          <SidebarGroup>
            <SidebarMenu>
              {NAV.map((n) => (
                <SidebarMenuItem key={n.label}>
                  <SidebarMenuButton icon={n.icon} badge={n.badge} isActive={n.active}>{n.label}</SidebarMenuButton>
                </SidebarMenuItem>
              ))}
            </SidebarMenu>
          </SidebarGroup>
          <SidebarGroup>
            <SidebarGroupLabel>Sales channels</SidebarGroupLabel>
            <SidebarMenu>
              <SidebarMenuItem><SidebarMenuButton icon={<span className="ml-1 mr-1 size-2 rounded-full bg-success" />}>Online store</SidebarMenuButton></SidebarMenuItem>
              <SidebarMenuItem><SidebarMenuButton icon={<span className="ml-1 mr-1 size-2 rounded-full bg-chart-4" />}>Point of sale</SidebarMenuButton></SidebarMenuItem>
            </SidebarMenu>
          </SidebarGroup>
          <SidebarGroup className="mt-auto">
            <SidebarMenu>
              <SidebarMenuItem><SidebarMenuButton icon={<Settings />}>Settings</SidebarMenuButton></SidebarMenuItem>
            </SidebarMenu>
          </SidebarGroup>
        </SidebarContent>
      </Sidebar>
      <SidebarInset className="flex-row overflow-hidden">
        <div className="flex min-w-0 flex-1 flex-col">
          <header className="flex h-14 shrink-0 items-center gap-2 border-b px-3 sm:px-4">
            <SidebarTrigger />
            <h1 className="text-sm font-semibold">Orders</h1>
            <Badge variant="secondary" size="sm">{rows.length}</Badge>
            <div className="ml-auto flex items-center gap-1">
              <Button variant="outline" size="sm" className="hidden sm:inline-flex">Export</Button>
              <Button size="sm">Create order</Button>
              <Button variant="ghost" size="icon-sm" className="hidden lg:inline-flex" aria-label={inspector ? "Hide inspector" : "Show inspector"} onPress={() => setInspector((v) => !v)}>
                {inspector ? <PanelRightClose /> : <PanelRightOpen />}
              </Button>
            </div>
          </header>
          <div className="border-b p-3 sm:px-4">
            <SearchField aria-label="Search orders" placeholder="Search by customer or order number" value={query} onChange={setQuery} size="sm" />
          </div>
          <ul className="min-h-0 flex-1 overflow-y-auto" aria-label="Orders">
            {rows.map((o) => (
              <li key={o.id}>
                <AriaButton
                  onPress={() => {
                    setSelected(o.id)
                    setInspector(true)
                  }}
                  aria-pressed={o.id === selected}
                  className={cn(
                    "relative grid w-full grid-cols-[auto_minmax(0,1fr)_auto] items-center gap-3 border-b px-3 py-3 text-left text-sm outline-none transition-colors sm:px-4",
                    "data-[hovered]:bg-muted/50 data-[focus-visible]:bg-muted",
                    o.id === selected && "bg-primary/[0.06] data-[hovered]:bg-primary/[0.08]",
                  )}
                >
                  {o.id === selected ? <span className="absolute inset-y-0 left-0 w-0.5 bg-primary" /> : null}
                  <Avatar name={o.customer} size="sm" />
                  <span className="min-w-0">
                    <span className="flex items-center gap-2">
                      <span className="truncate font-medium">{o.customer}</span>
                      <span className="font-mono text-xs text-muted-foreground">{o.id}</span>
                    </span>
                    <span className="block truncate text-xs text-muted-foreground">{o.date} · {o.items.reduce((s, i) => s + i.qty, 0)} {o.items.reduce((s, i) => s + i.qty, 0) === 1 ? "item" : "items"}</span>
                  </span>
                  <span className="flex flex-col items-end gap-1">
                    <span className="font-medium tabular-nums">{money(o.total)}</span>
                    <Badge variant={STATUS_VARIANT[o.status]} size="sm">{o.status}</Badge>
                  </span>
                </AriaButton>
              </li>
            ))}
          </ul>
        </div>

        {inspector ? (
          <aside aria-label="Order inspector" className="hidden w-[22rem] shrink-0 flex-col overflow-y-auto border-l bg-card animate-fade-in lg:flex">
            <div className="flex items-start justify-between gap-3 border-b p-5">
              <div>
                <div className="flex items-center gap-2">
                  <h2 className="text-lg font-semibold tracking-tight">Order {order.id}</h2>
                  <Badge variant={STATUS_VARIANT[order.status]} dot>{order.status}</Badge>
                </div>
                <p className="mt-0.5 text-xs text-muted-foreground">{order.date}</p>
              </div>
              <Button variant="ghost" size="icon-xs" aria-label="More order actions"><MoreHorizontal /></Button>
            </div>
            <section className="border-b p-5">
              <h3 className="text-xs font-medium uppercase tracking-wide text-muted-foreground">Customer</h3>
              <div className="mt-3 flex items-center gap-3">
                <Avatar name={order.customer} />
                <div className="min-w-0 flex-1">
                  <p className="truncate text-sm font-medium">{order.customer}</p>
                  <p className="truncate text-xs text-muted-foreground">{order.email}</p>
                </div>
                <Button variant="ghost" size="icon-xs" aria-label="Copy email"><Copy /></Button>
              </div>
              <p className="mt-3 flex items-center gap-1.5 text-xs text-muted-foreground"><MapPin className="size-3.5" /> {order.city}</p>
            </section>
            <section className="border-b p-5">
              <h3 className="text-xs font-medium uppercase tracking-wide text-muted-foreground">Items</h3>
              <ul className="mt-3 space-y-3">
                {order.items.map((i) => (
                  <li key={i.name} className="flex items-center gap-3 text-sm">
                    <span className="flex size-10 shrink-0 items-center justify-center rounded-lg border bg-muted/50"><Package className="size-4 text-muted-foreground" /></span>
                    <span className="min-w-0 flex-1">
                      <span className="block truncate">{i.name}</span>
                      <span className="text-xs text-muted-foreground">Qty {i.qty} × {money(i.price)}</span>
                    </span>
                    <span className="tabular-nums">{money(i.qty * i.price)}</span>
                  </li>
                ))}
              </ul>
              <dl className="mt-4 space-y-1.5 border-t pt-3 text-sm">
                <div className="flex justify-between text-muted-foreground"><dt>Subtotal</dt><dd className="tabular-nums">{money(subtotal)}</dd></div>
                <div className="flex justify-between text-muted-foreground"><dt>Shipping</dt><dd className="tabular-nums">{money(Math.max(0, order.total - subtotal))}</dd></div>
                <div className="flex justify-between font-medium"><dt>Total</dt><dd className="tabular-nums">{money(order.total)}</dd></div>
              </dl>
            </section>
            <section className="p-5">
              <h3 className="mb-4 text-xs font-medium uppercase tracking-wide text-muted-foreground">Timeline</h3>
              <Timeline>
                <TimelineItem icon={<CreditCard className="size-3" />} title="Payment captured" time="09:42" tone="success">Visa ending 4242</TimelineItem>
                <TimelineItem icon={<Truck className="size-3" />} title="Label created" time="10:15">UPS Ground · 1Z 999 AA1</TimelineItem>
                <TimelineItem title="Awaiting pickup" pending />
              </Timeline>
            </section>
            <div className="mt-auto flex gap-2 border-t p-4">
              <Button variant="outline" size="sm" className="flex-1"><RotateCcw /> Refund</Button>
              <Button size="sm" className="flex-1"><Truck /> Fulfil</Button>
            </div>
          </aside>
        ) : null}
      </SidebarInset>
    </SidebarProvider>
  )
}
