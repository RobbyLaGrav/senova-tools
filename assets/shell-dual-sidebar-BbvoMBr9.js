var e=`// SPDX-License-Identifier: MIT
// Copyright (c) 2026 Senova Systems LLC and contributors
"use client"
import * as React from "react"
import { Button as AriaButton } from "react-aria-components"
import { Box, ChartColumn, Copy, CreditCard, Home, MapPin, MoreHorizontal, Package, PanelRightClose, PanelRightOpen, Receipt, RotateCcw, Settings, Tag, Truck, Users } from "@/components/ui/icons"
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
import { AlertDialog, AlertDialogTrigger } from "@/components/ui/alert-dialog"
import { Dialog, DialogContent, DialogHeader, DialogTitle, DialogDescription, DialogFooter } from "@/components/ui/dialog"
import { Menu, MenuItem, MenuPopover, MenuTrigger } from "@/components/ui/menu"
import { TextField } from "@/components/ui/text-field"
import { Toaster, toast } from "@/components/ui/toast"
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
const money = (n: number) => \`$\${n.toLocaleString("en", { minimumFractionDigits: 2 })}\`

const NAV = [
  { label: "Home", icon: <Home /> },
  { label: "Orders", icon: <Receipt />, badge: 14, active: true },
  { label: "Products", icon: <Package /> },
  { label: "Customers", icon: <Users /> },
  { label: "Discounts", icon: <Tag /> },
  { label: "Analytics", icon: <ChartColumn /> },
]

export default function ShellDualSidebar() {
  const [orders, setOrders] = React.useState(ORDERS)
  const [section, setSection] = React.useState("Orders")
  const [refresh, setRefresh] = React.useState(0)
  const [draft, setDraft] = React.useState({ customer: "", email: "", item: "", price: "" })
  const [confirmCancel, setConfirmCancel] = React.useState(false)
  const [selected, setSelected] = React.useState(ORDERS[0].id)
  const [inspector, setInspector] = React.useState(true)
  const [query, setQuery] = React.useState("")
  const rows = orders.filter((o) => (o.customer + o.id).toLowerCase().includes(query.toLowerCase()))
  const order = orders.find((o) => o.id === selected) ?? orders[0]
  const subtotal = order.items.reduce((s, i) => s + i.qty * i.price, 0)
  // Clicking the section you're on reloads it; any other section becomes the highlighted one.
  const go = (s: string) => (s === section ? setRefresh((n) => n + 1) : setSection(s))
  const setStatus = (status: Status) => setOrders((all) => all.map((o) => (o.id === order.id ? { ...o, status } : o)))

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
                  <SidebarMenuButton icon={n.icon} badge={n.badge} isActive={section === n.label} onPress={() => go(n.label)}>{n.label}</SidebarMenuButton>
                </SidebarMenuItem>
              ))}
            </SidebarMenu>
          </SidebarGroup>
          <SidebarGroup>
            <SidebarGroupLabel>Sales channels</SidebarGroupLabel>
            <SidebarMenu>
              <SidebarMenuItem><SidebarMenuButton icon={<span className="ml-1 mr-1 size-2 rounded-full bg-success" />} isActive={section === "Online store"} onPress={() => go("Online store")}>Online store</SidebarMenuButton></SidebarMenuItem>
              <SidebarMenuItem><SidebarMenuButton icon={<span className="ml-1 mr-1 size-2 rounded-full bg-chart-4" />} isActive={section === "Point of sale"} onPress={() => go("Point of sale")}>Point of sale</SidebarMenuButton></SidebarMenuItem>
            </SidebarMenu>
          </SidebarGroup>
          <SidebarGroup className="mt-auto">
            <SidebarMenu>
              <SidebarMenuItem><SidebarMenuButton icon={<Settings />} isActive={section === "Settings"} onPress={() => go("Settings")}>Settings</SidebarMenuButton></SidebarMenuItem>
            </SidebarMenu>
          </SidebarGroup>
        </SidebarContent>
      </Sidebar>
      <SidebarInset className="flex-row overflow-hidden">
        <div className="flex min-w-0 flex-1 flex-col">
          <header className="flex h-14 shrink-0 items-center gap-2 border-b px-3 sm:px-4">
            <SidebarTrigger />
            <h1 className="text-sm font-semibold">{section}</h1>
            <Badge variant="secondary" size="sm">{rows.length}</Badge>
            <div className="ml-auto flex items-center gap-1">
              <Button variant="outline" size="sm" className="hidden sm:inline-flex" onPress={() => toast.success(\`Exported \${rows.length} orders\`, { description: "orders-nov-28.csv" })}>Export</Button>
              <Dialog>
                <Button size="sm">Create order</Button>
                <DialogContent size="sm">
                  {({ close }) => (
                    <form
                      className="flex flex-col gap-4"
                      onSubmit={(e) => {
                        e.preventDefault()
                        const price = Number(draft.price)
                        const id = \`#\${4822 + orders.length - ORDERS.length}\`
                        setOrders((all) => [{ id, customer: draft.customer.trim(), email: draft.email.trim(), total: price, status: "Pending", date: "Nov 28, just now", city: "—", items: [{ name: draft.item.trim(), qty: 1, price }] }, ...all])
                        setSelected(id)
                        setInspector(true)
                        setQuery("")
                        toast.success(\`Order \${id} created\`, { description: \`\${draft.customer.trim()} · \${money(price)}\` })
                        setDraft({ customer: "", email: "", item: "", price: "" })
                        close()
                      }}
                    >
                      <DialogHeader>
                        <DialogTitle>Create order</DialogTitle>
                        <DialogDescription>A draft order you can send as an invoice or mark as paid.</DialogDescription>
                      </DialogHeader>
                      <TextField label="Customer" value={draft.customer} onChange={(customer) => setDraft((d) => ({ ...d, customer }))} isRequired autoFocus />
                      <TextField label="Email" type="email" value={draft.email} onChange={(email) => setDraft((d) => ({ ...d, email }))} />
                      <div className="grid grid-cols-[minmax(0,1fr)_7rem] gap-3">
                        <TextField label="Item" value={draft.item} onChange={(item) => setDraft((d) => ({ ...d, item }))} placeholder="Canvas tote" isRequired />
                        <TextField label="Price" inputMode="decimal" value={draft.price} onChange={(v) => setDraft((d) => ({ ...d, price: v.replace(/[^0-9.]/g, "") }))} isRequired />
                      </div>
                      <DialogFooter>
                        <Button variant="outline" onPress={close}>Cancel</Button>
                        <Button type="submit" isDisabled={!draft.customer.trim() || !draft.item.trim() || !Number(draft.price)}>Create order</Button>
                      </DialogFooter>
                    </form>
                  )}
                </DialogContent>
              </Dialog>
              <Button variant="ghost" size="icon-sm" className="hidden lg:inline-flex" aria-label={inspector ? "Hide inspector" : "Show inspector"} onPress={() => setInspector((v) => !v)}>
                {inspector ? <PanelRightClose /> : <PanelRightOpen />}
              </Button>
            </div>
          </header>
          <div className="border-b p-3 sm:px-4">
            <SearchField aria-label="Search orders" placeholder="Search by customer or order number" value={query} onChange={setQuery} size="sm" />
          </div>
          <ul key={\`\${section}-\${refresh}\`} className="min-h-0 flex-1 animate-fade-in overflow-y-auto" aria-label="Orders">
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
              <MenuTrigger>
                <Button variant="ghost" size="icon-xs" aria-label="More order actions"><MoreHorizontal /></Button>
                <MenuPopover placement="bottom end">
                  <Menu
                    aria-label="Order actions"
                    onAction={(k) => {
                      if (k === "cancel") setConfirmCancel(true)
                      else toast.success(k === "print" ? \`Packing slip for \${order.id} sent to printer\` : \`Duplicated \${order.id} as a draft\`)
                    }}
                  >
                    <MenuItem id="print">Print packing slip</MenuItem>
                    <MenuItem id="duplicate">Duplicate order</MenuItem>
                    <MenuItem id="cancel" variant="destructive">Cancel order</MenuItem>
                  </Menu>
                </MenuPopover>
              </MenuTrigger>
              <AlertDialog
                isOpen={confirmCancel}
                onOpenChange={setConfirmCancel}
                title={\`Cancel order \${order.id}?\`}
                description={\`\${order.customer} is refunded \${money(order.total)} and the shipping label is voided.\`}
                confirmLabel="Cancel order"
                cancelLabel="Keep order"
                onConfirm={() => { setStatus("Refunded"); toast(\`Order \${order.id} cancelled\`) }}
              />
            </div>
            <section className="border-b p-5">
              <h3 className="text-xs font-medium uppercase tracking-wide text-muted-foreground">Customer</h3>
              <div className="mt-3 flex items-center gap-3">
                <Avatar name={order.customer} />
                <div className="min-w-0 flex-1">
                  <p className="truncate text-sm font-medium">{order.customer}</p>
                  <p className="truncate text-xs text-muted-foreground">{order.email}</p>
                </div>
                <Button variant="ghost" size="icon-xs" aria-label="Copy email" onPress={() => { void navigator.clipboard?.writeText(order.email).catch(() => {}); toast.success("Email copied", { description: order.email }) }}><Copy /></Button>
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
              <AlertDialogTrigger>
                <Button variant="outline" size="sm" className="flex-1" isDisabled={order.status === "Refunded"}><RotateCcw /> Refund</Button>
                <AlertDialog
                  title={\`Refund \${money(order.total)} to \${order.customer}?\`}
                  description="The money goes back to their Visa ending 4242 in 5 to 10 business days. This can't be undone."
                  confirmLabel="Refund"
                  onConfirm={() => { setStatus("Refunded"); toast.success(\`Refunded \${money(order.total)}\`, { description: \`Order \${order.id}\` }) }}
                />
              </AlertDialogTrigger>
              <Button size="sm" className="flex-1" isDisabled={order.status === "Fulfilled" || order.status === "Refunded"} onPress={() => { setStatus("Fulfilled"); toast.success(\`Order \${order.id} fulfilled\`, { description: "The customer gets a shipping email with tracking." }) }}><Truck /> Fulfil</Button>
            </div>
          </aside>
        ) : null}
      </SidebarInset>
      <Toaster />
    </SidebarProvider>
  )
}
`;export{e as default};