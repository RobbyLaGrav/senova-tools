var e=`// SPDX-License-Identifier: MIT
// Copyright (c) 2026 Senova Systems LLC and contributors
"use client"
import * as React from "react"
import { CreditCard, DollarSign, Download, Package, ShoppingCart, Users } from "@/components/ui/icons"
import { Stat } from "@/components/ui/stat"
import { Sparkline } from "@/components/ui/sparkline"
import { ChartCard } from "@/components/ui/chart-card"
import { AreaChart } from "@/components/ui/area-chart"
import { Table, TableContainer, TableHeader, TableBody, Column, Row, Cell } from "@/components/ui/table"
import { ActivityFeed, type Activity } from "@/components/ui/activity-feed"
import { Badge } from "@/components/ui/badge"
import { Avatar } from "@/components/ui/avatar"
import { Button } from "@/components/ui/button"
import { Toaster, toast } from "@/components/ui/toast"
import { Dialog, DialogContent, DialogHeader, DialogTitle, DialogDescription, DialogFooter } from "@/components/ui/dialog"
import { TextField } from "@/components/ui/text-field"
import { SegmentedControl, SegmentedControlItem } from "@/components/ui/segmented-control"
import type { Meta } from "@/lib/meta"

export const meta = {
  title: "Dashboard: business overview",
  description: "The classic home dashboard: four KPI tiles with sparklines, a revenue area chart with period switcher, a recent orders table and a live activity feed.",
  category: "Dashboard",
  tags: ["dashboard", "overview", "kpi", "revenue", "orders", "activity"],
  agent: "Default landing page inside an app shell. Replace KPIS, REVENUE (one dataset per period), ORDERS and ACTIVITY with API data. Period picker and the segmented filter are wired to local state.",
  height: 900,
} satisfies Meta

const KPIS = [
  { label: "Revenue", value: "$184,920", delta: 12.4, icon: <DollarSign />, spark: [32, 38, 35, 42, 48, 46, 55, 58, 62, 66, 71, 76] },
  { label: "Orders", value: "3,842", delta: 8.1, icon: <ShoppingCart />, spark: [20, 22, 21, 26, 27, 30, 29, 33, 35, 34, 38, 41] },
  { label: "New customers", value: "1,206", delta: -3.2, icon: <Users />, spark: [40, 42, 39, 41, 37, 38, 36, 35, 37, 34, 33, 34] },
  { label: "Avg. order value", value: "$48.13", delta: 4.0, icon: <CreditCard />, spark: [44, 45, 44, 46, 45, 47, 46, 47, 48, 47, 48, 48] },
]

const MONTHS = ["Jan", "Feb", "Mar", "Apr", "May", "Jun", "Jul", "Aug", "Sep", "Oct", "Nov", "Dec"]
const REVENUE: Record<string, { label: string; revenue: number; previous: number }[]> = {
  "12m": MONTHS.map((m, i) => ({ label: m, revenue: Math.round(98000 + i * 7600 + Math.sin(i * 1.3) * 9000), previous: Math.round(84000 + i * 5200 + Math.cos(i) * 6000) })),
  "30d": Array.from({ length: 30 }, (_, i) => ({ label: \`Nov \${i + 1}\`, revenue: Math.round(5200 + i * 60 + Math.sin(i / 2) * 900 + (i % 7 === 5 ? 1400 : 0)), previous: Math.round(4800 + i * 40 + Math.cos(i / 3) * 600) })),
  "7d": ["Sat", "Sun", "Mon", "Tue", "Wed", "Thu", "Fri"].map((d, i) => ({ label: d, revenue: [7100, 6400, 5900, 6200, 6800, 7300, 8900][i], previous: [6300, 5800, 5600, 5700, 6100, 6600, 7400][i] })),
}

type OrderStatus = "Paid" | "Pending" | "Refunded" | "Shipped"
const ORDERS: { id: string; customer: string; product: string; amount: number; status: OrderStatus; date: string }[] = [
  { id: "ORD-7712", customer: "Olivia Martin", product: "Aero Desk Lamp", amount: 129, status: "Paid", date: "2m ago" },
  { id: "ORD-7711", customer: "Jackson Lee", product: "Studio Headphones", amount: 349, status: "Shipped", date: "18m ago" },
  { id: "ORD-7710", customer: "Isabella Nguyen", product: "Linen Throw, Oat", amount: 89, status: "Pending", date: "41m ago" },
  { id: "ORD-7709", customer: "William Kim", product: "Ceramic Pour-over Set", amount: 64, status: "Paid", date: "1h ago" },
  { id: "ORD-7708", customer: "Sofia Davis", product: "Walnut Monitor Stand", amount: 189, status: "Refunded", date: "2h ago" },
  { id: "ORD-7707", customer: "Lucas Brown", product: "Wool Runner, Grey", amount: 115, status: "Shipped", date: "3h ago" },
]
const STATUS_VARIANT: Record<OrderStatus, "success" | "warning" | "destructive" | "info"> = { Paid: "success", Pending: "warning", Refunded: "destructive", Shipped: "info" }

const NOW = new Date("2026-11-28T15:00:00")
const ACTIVITY: Activity[] = [
  { id: "a1", actor: { name: "Olivia Martin" }, action: <>placed order <b className="font-medium text-foreground">ORD-7712</b></>, timestamp: new Date("2026-11-28T14:58:00"), icon: <ShoppingCart className="size-3" /> },
  { id: "a2", actor: { name: "Priya Raman" }, action: <>restocked <b className="font-medium text-foreground">Studio Headphones</b> (+120)</>, timestamp: new Date("2026-11-28T14:21:00"), icon: <Package className="size-3" /> },
  { id: "a3", actor: { name: "Marcus Bell" }, action: "commented on the holiday campaign", type: "comment", comment: "Let's push the bundle discount to 20% for Cyber Monday.", timestamp: new Date("2026-11-28T13:05:00") },
  { id: "a4", actor: { name: "Sofia Davis" }, action: <>requested a refund for <b className="font-medium text-foreground">ORD-7708</b></>, timestamp: new Date("2026-11-28T12:40:00") },
]

const money = (n: number) => new Intl.NumberFormat("en", { style: "currency", currency: "USD", maximumFractionDigits: 0 }).format(n)

export default function DashboardOverview() {
  const [period, setPeriod] = React.useState("12m")
  const [filter, setFilter] = React.useState("all")
  const [reportName, setReportName] = React.useState("")
  const data = REVENUE[period]
  const total = data.reduce((s, d) => s + d.revenue, 0)
  const prev = data.reduce((s, d) => s + d.previous, 0)
  const orders = filter === "all" ? ORDERS : ORDERS.filter((o) => (filter === "open" ? o.status === "Pending" || o.status === "Paid" : o.status === "Shipped"))

  return (
    <div className="min-h-svh bg-background">
      <div className="mx-auto flex max-w-7xl flex-col gap-6 p-4 sm:p-6 lg:p-8">
        <div className="flex flex-col gap-3 sm:flex-row sm:items-end sm:justify-between">
          <div>
            <p className="text-sm text-muted-foreground">Friday, November 28</p>
            <h1 className="mt-0.5 text-2xl font-semibold tracking-tight">Welcome back, Olivia</h1>
          </div>
          <div className="flex gap-2">
            <Button variant="outline" size="sm" onPress={() => toast.success("Export ready", { description: \`overview-\${period}.csv · \${orders.length} orders and \${data.length} revenue rows\` })}><Download /> Export</Button>
            <Dialog>
              <Button size="sm">Create report</Button>
              <DialogContent size="sm">
                {({ close }) => (
                  <form
                    className="flex flex-col gap-4"
                    onSubmit={(e) => {
                      e.preventDefault()
                      toast.success(\`“\${reportName.trim()}” created\`, { description: "It will refresh every Monday at 9am and email your team." })
                      setReportName("")
                      close()
                    }}
                  >
                    <DialogHeader>
                      <DialogTitle>Create a report</DialogTitle>
                      <DialogDescription>Saves the current period and filters as a report you can schedule and share.</DialogDescription>
                    </DialogHeader>
                    <TextField label="Report name" value={reportName} onChange={setReportName} placeholder="Weekly revenue" isRequired autoFocus />
                    <DialogFooter>
                      <Button variant="outline" onPress={close}>Cancel</Button>
                      <Button type="submit" isDisabled={!reportName.trim()}>Create report</Button>
                    </DialogFooter>
                  </form>
                )}
              </DialogContent>
            </Dialog>
          </div>
        </div>

        <div className="grid gap-4 sm:grid-cols-2 xl:grid-cols-4">
          {KPIS.map((k) => (
            <Stat
              key={k.label}
              label={k.label}
              value={k.value}
              delta={k.delta}
              deltaLabel="vs last month"
              icon={k.icon}
              sparkline={<Sparkline data={k.spark} width="100%" height={36} color={k.delta >= 0 ? "var(--color-chart-1)" : "var(--color-destructive)"} type="area" label={\`\${k.label} trend\`} />}
            />
          ))}
        </div>

        <div className="grid gap-4 lg:grid-cols-3">
          <ChartCard
            className="lg:col-span-2"
            title="Revenue"
            value={money(total)}
            delta={((total - prev) / prev) * 100}
            deltaLabel="vs previous period"
            periods={[{ id: "7d", label: "Last 7 days" }, { id: "30d", label: "Last 30 days" }, { id: "12m", label: "Last 12 months" }]}
            period={period}
            onPeriodChange={setPeriod}
          >
            <AreaChart
              data={data}
              index="label"
              series={[{ key: "revenue", label: "This period" }, { key: "previous", label: "Previous", color: "var(--color-muted-foreground)" }]}
              valueFormat="currency"
              height={260}
              legendPosition="top"
            />
          </ChartCard>
          <section className="flex flex-col rounded-xl border bg-card shadow-xs">
            <div className="flex items-center justify-between px-5 pt-5">
              <h2 className="text-sm font-medium text-muted-foreground">Activity</h2>
              <Badge variant="success" dot size="sm">Live</Badge>
            </div>
            <ActivityFeed items={ACTIVITY} now={NOW} groupByDay={false} className="flex-1 px-5 pb-5 pt-4" />
          </section>
        </div>

        <section className="flex flex-col gap-3">
          <div className="flex flex-col gap-3 sm:flex-row sm:items-center sm:justify-between">
            <h2 className="text-base font-semibold tracking-tight">Recent orders</h2>
            <SegmentedControl aria-label="Filter orders" value={filter} onChange={setFilter} size="sm">
              <SegmentedControlItem value="all">All</SegmentedControlItem>
              <SegmentedControlItem value="open">Open</SegmentedControlItem>
              <SegmentedControlItem value="shipped">Shipped</SegmentedControlItem>
            </SegmentedControl>
          </div>
          <TableContainer>
            <Table aria-label="Recent orders" className="min-w-[640px]">
              <TableHeader>
                <Column isRowHeader>Customer</Column>
                <Column>Order</Column>
                <Column>Product</Column>
                <Column>Status</Column>
                <Column align="end">Amount</Column>
                <Column align="end">Date</Column>
              </TableHeader>
              <TableBody items={orders}>
                {(o) => (
                  <Row id={o.id}>
                    <Cell>
                      <span className="flex items-center gap-2.5">
                        <Avatar name={o.customer} size="xs" />
                        <span className="font-medium">{o.customer}</span>
                      </span>
                    </Cell>
                    <Cell><span className="font-mono text-xs text-muted-foreground">{o.id}</span></Cell>
                    <Cell>{o.product}</Cell>
                    <Cell><Badge variant={STATUS_VARIANT[o.status]} size="sm">{o.status}</Badge></Cell>
                    <Cell align="end"><span className="tabular-nums">{money(o.amount)}</span></Cell>
                    <Cell align="end"><span className="text-muted-foreground">{o.date}</span></Cell>
                  </Row>
                )}
              </TableBody>
            </Table>
          </TableContainer>
        </section>
      </div>
      <Toaster />
    </div>
  )
}
`;export{e as default};