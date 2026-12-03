var e=`// SPDX-License-Identifier: MIT
// Copyright (c) 2026 Senova Systems LLC and contributors
"use client"
import * as React from "react"
import { ArrowUpRight, Bot, Cpu, Database, Download, FileText, HardDrive, Zap } from "@/components/ui/icons"
import { UsageMeter } from "@/components/ui/usage-meter"
import { BarChart } from "@/components/ui/bar-chart"
import { Table, TableContainer, TableHeader, TableBody, Column, Row, Cell } from "@/components/ui/table"
import { Badge } from "@/components/ui/badge"
import { Button } from "@/components/ui/button"
import { Toaster, toast } from "@/components/ui/toast"
import { Dialog, DialogContent, DialogHeader, DialogTitle, DialogDescription, DialogFooter } from "@/components/ui/dialog"
import { TextField } from "@/components/ui/text-field"
import { SegmentedControl, SegmentedControlItem } from "@/components/ui/segmented-control"
import type { Meta } from "@/lib/meta"

export const meta = {
  title: "Dashboard: billing and usage",
  description: "Usage-based billing page: current plan with projected bill, metered usage meters with warning thresholds, daily usage by product and an invoices table with downloads.",
  category: "Dashboard",
  tags: ["billing", "usage", "metering", "invoices", "plan", "quota", "api"],
  agent: "Use for usage-priced APIs and infrastructure products. Replace USAGE, DAILY and INVOICES with metering and billing data; the metric toggle switches the daily chart series.",
  height: 900,
} satisfies Meta

const USAGE = [
  { label: "API requests", used: 8_420_000, limit: 10_000_000, icon: <Zap className="size-4" />, format: (n: number) => \`\${(n / 1_000_000).toFixed(1)}M\` },
  { label: "Compute hours", used: 1_412, limit: 1_500, icon: <Cpu className="size-4" />, unit: "h" },
  { label: "AI tokens", used: 31_200_000, limit: 50_000_000, icon: <Bot className="size-4" />, format: (n: number) => \`\${(n / 1_000_000).toFixed(1)}M\` },
  { label: "Storage", used: 184, limit: 500, icon: <HardDrive className="size-4" />, unit: "GB" },
  { label: "Database rows", used: 2_100_000, limit: 5_000_000, icon: <Database className="size-4" />, format: (n: number) => \`\${(n / 1_000_000).toFixed(1)}M\` },
]

const DAILY = Array.from({ length: 28 }, (_, i) => ({
  day: \`Nov \${i + 1}\`,
  requests: Math.round(240 + i * 6 + Math.sin(i / 1.6) * 60 + (i % 7 >= 5 ? -80 : 0)),
  compute: Math.round(38 + i * 0.8 + Math.cos(i / 2) * 9 + (i % 7 >= 5 ? -12 : 0)),
  tokens: Math.round(800 + i * 30 + Math.sin(i / 3) * 220),
}))

const INVOICES = [
  { id: "INV-2026-011", period: "Oct 1 – Oct 31", amount: 1842.6, status: "Paid", date: "Nov 1" },
  { id: "INV-2026-010", period: "Sep 1 – Sep 30", amount: 1610.2, status: "Paid", date: "Oct 1" },
  { id: "INV-2026-009", period: "Aug 1 – Aug 31", amount: 1488.75, status: "Paid", date: "Sep 1" },
  { id: "INV-2026-008", period: "Jul 1 – Jul 31", amount: 1302.4, status: "Refunded", date: "Aug 1" },
]

const SERIES = {
  requests: { label: "Requests (thousands)", color: "var(--color-chart-1)", fmt: (n: number) => \`\${n}k\` },
  compute: { label: "Compute hours", color: "var(--color-chart-2)", fmt: (n: number) => \`\${n}h\` },
  tokens: { label: "Tokens (thousands)", color: "var(--color-chart-5)", fmt: (n: number) => \`\${n}k\` },
}

export default function DashboardBillingUsage() {
  const [metric, setMetric] = React.useState<keyof typeof SERIES>("requests")
  const s = SERIES[metric]
  const [cap, setCap] = React.useState("")
  const [capDraft, setCapDraft] = React.useState("2500")

  return (
    <div className="min-h-svh bg-muted/30">
      <div className="mx-auto flex max-w-6xl flex-col gap-5 p-4 sm:p-6 lg:p-8">
        <header>
          <h1 className="text-2xl font-semibold tracking-tight">Usage &amp; billing</h1>
          <p className="mt-1 text-sm text-muted-foreground">Current period Nov 1 – Nov 30 · resets in 2 days</p>
        </header>

        <div className="grid gap-5 lg:grid-cols-[minmax(0,1fr)_minmax(0,1.4fr)]">
          <section className="relative flex min-w-0 flex-col overflow-hidden rounded-2xl border bg-card p-6 shadow-xs">
            <div aria-hidden className="absolute inset-x-0 top-0 h-24 bg-gradient-to-b from-primary/10 to-transparent" />
            <div className="relative flex items-center justify-between">
              <Badge variant="soft">Scale plan</Badge>
              <Button variant="link" size="sm" onPress={() => toast.info("Plan comparison", { description: "Scale $499/mo · Enterprise from $1,999/mo with 5× included usage." })}>Compare plans <ArrowUpRight /></Button>
            </div>
            <p className="relative mt-5 text-sm text-muted-foreground">Projected bill</p>
            <p className="relative text-4xl font-semibold tracking-tight tabular-nums">$2,016<span className="text-xl text-muted-foreground">.40</span></p>
            <dl className="relative mt-5 space-y-2 border-t pt-4 text-sm">
              <div className="flex justify-between"><dt className="text-muted-foreground">Base subscription</dt><dd className="tabular-nums">$499.00</dd></div>
              <div className="flex justify-between"><dt className="text-muted-foreground">Usage so far</dt><dd className="tabular-nums">$1,318.22</dd></div>
              <div className="flex justify-between"><dt className="text-muted-foreground">Est. remaining usage</dt><dd className="tabular-nums">$199.18</dd></div>
            </dl>
            <div className="relative mt-auto flex items-center gap-3 rounded-xl border border-warning/30 bg-warning/10 p-3 text-xs">
              <Cpu className="size-4 shrink-0 text-warning" />
              <span>Compute is at 94% of the included hours. Overage is billed at $0.08/h.</span>
            </div>
            <div className="relative mt-4 flex gap-2">
              <Button size="sm" className="flex-1" onPress={() => toast.success("Upgrade requested", { description: "Sales will confirm your Enterprise quote within one business day." })}>Upgrade to Enterprise</Button>
              <Dialog>
                <Button variant="outline" size="sm">{cap ? \`Cap $\${Number(cap).toLocaleString("en")}\` : "Set spend cap"}</Button>
                <DialogContent size="sm">
                  {({ close }) => (
                    <form
                      className="flex flex-col gap-4"
                      onSubmit={(e) => {
                        e.preventDefault()
                        setCap(capDraft)
                        close()
                        toast.success(\`Spend cap set to $\${Number(capDraft).toLocaleString("en")}\`, { description: "Usage pauses once the monthly bill reaches the cap." })
                      }}
                    >
                      <DialogHeader>
                        <DialogTitle>Set a spend cap</DialogTitle>
                        <DialogDescription>{cap ? \`Current cap: $\${Number(cap).toLocaleString("en")} per month.\` : "No cap is set. Overage is billed as you go."}</DialogDescription>
                      </DialogHeader>
                      <TextField label="Monthly cap (USD)" inputMode="numeric" value={capDraft} onChange={(v) => setCapDraft(v.replace(/[^0-9]/g, ""))} autoFocus />
                      <DialogFooter>
                        <Button variant="outline" onPress={close}>Cancel</Button>
                        <Button type="submit" isDisabled={!capDraft}>Save cap</Button>
                      </DialogFooter>
                    </form>
                  )}
                </DialogContent>
              </Dialog>
            </div>
          </section>
          <UsageMeter className="min-w-0" title="Included usage" period="Nov 1 – Nov 30" items={USAGE} warnAt={80} criticalAt={92} />
        </div>

        <section className="relative min-w-0 overflow-hidden rounded-2xl border bg-card p-5 shadow-xs">
          <div className="flex flex-col gap-3 sm:flex-row sm:items-center sm:justify-between">
            <div>
              <h2 className="text-sm font-semibold">Daily usage</h2>
              <p className="text-xs text-muted-foreground">{s.label}</p>
            </div>
            <SegmentedControl aria-label="Usage metric" value={metric} onChange={(v) => setMetric(v as keyof typeof SERIES)} size="sm">
              <SegmentedControlItem value="requests">Requests</SegmentedControlItem>
              <SegmentedControlItem value="compute">Compute</SegmentedControlItem>
              <SegmentedControlItem value="tokens">Tokens</SegmentedControlItem>
            </SegmentedControl>
          </div>
          <BarChart key={metric} className="mt-4" data={DAILY} index="day" series={[{ key: metric, label: s.label, color: s.color }]} valueFormat={s.fmt} height={220} barSize={14} />
        </section>

        <section className="min-w-0">
          <div className="mb-3 flex items-center justify-between">
            <h2 className="text-base font-semibold tracking-tight">Invoices</h2>
            <Button variant="ghost" size="sm" onPress={() => toast.info("Billing details", { description: "Northwind Inc. · Visa ending 4242 · billing@northwind.com" })}><FileText /> Billing details</Button>
          </div>
          <TableContainer>
            <Table aria-label="Invoices" className="min-w-[560px]">
              <TableHeader>
                <Column isRowHeader>Invoice</Column>
                <Column>Billing period</Column>
                <Column>Status</Column>
                <Column align="end">Amount</Column>
                <Column align="end"><span className="sr-only">Download</span></Column>
              </TableHeader>
              <TableBody items={INVOICES}>
                {(inv) => (
                  <Row id={inv.id}>
                    <Cell><span className="font-mono text-xs">{inv.id}</span><span className="ml-2 text-xs text-muted-foreground">{inv.date}</span></Cell>
                    <Cell>{inv.period}</Cell>
                    <Cell><Badge variant={inv.status === "Paid" ? "success" : "secondary"} size="sm">{inv.status}</Badge></Cell>
                    <Cell align="end"><span className="tabular-nums">\${inv.amount.toLocaleString("en", { minimumFractionDigits: 2 })}</span></Cell>
                    <Cell align="end"><Button variant="ghost" size="icon-xs" aria-label={\`Download \${inv.id}\`} onPress={() => toast.success(\`Downloading \${inv.id}.pdf\`, { description: \`\${inv.period} · $\${inv.amount.toLocaleString("en", { minimumFractionDigits: 2 })}\` })}><Download /></Button></Cell>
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