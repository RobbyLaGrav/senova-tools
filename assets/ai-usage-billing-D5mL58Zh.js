var e=`// SPDX-License-Identifier: MIT
// Copyright (c) 2026 Senova Systems LLC and contributors
"use client"
import * as React from "react"
import { CreditCard, Download, Zap } from "@/components/ui/icons"
import { Button } from "@/components/ui/button"
import { BarChart } from "@/components/ui/bar-chart"
import { DonutChart } from "@/components/ui/donut-chart"
import { Progress } from "@/components/ui/progress"
import { Badge } from "@/components/ui/badge"
import { SegmentedControl, SegmentedControlItem } from "@/components/ui/segmented-control"
import { cn, formatCompact, formatCurrency } from "@/lib/utils"
import { Toaster, toast } from "@/components/ui/toast"
import type { Meta } from "@/lib/meta"

export const meta = {
  title: "AI usage: tokens by model and costs",
  description: "Usage and billing page for an AI API: spend, tokens and requests stats, a stacked daily token chart by model, cost split donut, per-model pricing table, spend limit and invoices.",
  category: "AI",
  tags: ["ai", "usage", "billing", "tokens", "cost", "api", "dashboard", "metering"],
  agent: "Use as /settings/usage in an AI platform. Replace DAILY (tokens per model per day) and MODELS (pricing per 1M tokens) from your metering API.",
  height: 900,
} satisfies Meta

const MODELS = [
  { key: "large", name: "meridian-large", input: 3.0, output: 15.0, inTok: 182_000_000, outTok: 31_400_000, color: "var(--color-chart-1)" },
  { key: "fast", name: "meridian-fast", input: 0.25, output: 1.25, inTok: 940_000_000, outTok: 120_500_000, color: "var(--color-chart-2)" },
  { key: "embed", name: "meridian-embed", input: 0.02, output: 0, inTok: 2_310_000_000, outTok: 0, color: "var(--color-chart-3)" },
]
const DAILY = Array.from({ length: 28 }, (_, i) => {
  const wk = i % 7 === 5 || i % 7 === 6 ? 0.55 : 1
  const g = 1 + i * 0.018
  return {
    day: \`Nov \${i + 1}\`,
    large: Math.round((6.1 + Math.sin(i * 0.9) * 1.6) * wk * g * 1e6),
    fast: Math.round((33 + Math.cos(i * 0.7) * 6) * wk * g * 1e6),
    embed: Math.round((70 + Math.sin(i * 1.3) * 25) * (i % 9 === 3 ? 2.2 : 1) * g * 1e6),
  }
})
const INVOICES = [{ m: "October 2026", v: 1842.17 }, { m: "September 2026", v: 1610.4 }, { m: "August 2026", v: 1288.92 }]
const LIMIT = 3000

export default function AiUsageBilling() {
  const [range, setRange] = React.useState("28")
  const [limit, setLimit] = React.useState(LIMIT)
  const cost = (m: (typeof MODELS)[number]) => (m.inTok / 1e6) * m.input + (m.outTok / 1e6) * m.output
  const total = MODELS.reduce((n, m) => n + cost(m), 0)
  const tokens = MODELS.reduce((n, m) => n + m.inTok + m.outTok, 0)
  const data = range === "7" ? DAILY.slice(-7) : DAILY

  return (
    <div className="min-h-[900px] bg-muted/30 px-4 py-6 sm:px-8 sm:py-8">
      <div className="mx-auto max-w-6xl">
        <div className="flex flex-wrap items-end justify-between gap-4">
          <div><p className="text-sm text-muted-foreground">Meridian AI · Acme Robotics</p><h1 className="mt-1 text-2xl font-semibold tracking-tight">Usage & billing</h1></div>
          <div className="flex items-center gap-2">
            <SegmentedControl aria-label="Range" size="sm" value={range} onChange={setRange}>
              <SegmentedControlItem value="7">7 days</SegmentedControlItem>
              <SegmentedControlItem value="28">This month</SegmentedControlItem>
            </SegmentedControl>
            <Button variant="outline" size="sm"><Download /> <span className="hidden sm:inline">Export CSV</span></Button>
          </div>
        </div>

        <div className="mt-6 grid grid-cols-2 gap-3 lg:grid-cols-4">
          {[{ k: "Spend this month", v: formatCurrency(total), d: "+14% vs Oct" }, { k: "Tokens", v: formatCompact(tokens), d: "3.58B in · 152M out" }, { k: "Requests", v: "4.21M", d: "99.97% success" }, { k: "Avg cost / 1K req", v: "$0.53", d: "−8% vs Oct" }].map((s) => (
            <div key={s.k} className="rounded-xl border bg-card p-4 shadow-xs"><p className="text-xs text-muted-foreground">{s.k}</p><p className="mt-1.5 text-2xl font-semibold tabular-nums tracking-tight">{s.v}</p><p className="mt-1 text-xs text-muted-foreground">{s.d}</p></div>
          ))}
        </div>

        <div className="mt-4 grid grid-cols-1 gap-4 lg:grid-cols-[minmax(0,2fr)_minmax(0,1fr)]">
          <div className="relative overflow-hidden rounded-xl border bg-card p-5 shadow-xs">
            <div className="mb-4 flex items-center justify-between"><h2 className="font-semibold tracking-tight">Daily tokens by model</h2><Badge variant="outline" size="sm">UTC</Badge></div>
            <BarChart data={data} index="day" type="stacked" series={MODELS.map((m) => ({ key: m.key, label: m.name, color: m.color }))} valueFormat="compact" height={260} xFormat={(v) => v.replace("Nov ", "")} barSize={18} label="Daily tokens by model" />
          </div>
          <div className="relative overflow-hidden rounded-xl border bg-card p-5 shadow-xs">
            <h2 className="mb-4 font-semibold tracking-tight">Cost by model</h2>
            <DonutChart data={MODELS.map((m) => ({ name: m.name, value: Math.round(cost(m)), color: m.color }))} valueFormat="currency" height={180} legendPosition="bottom" centerLabel="This month" />
          </div>
        </div>

        <div className="mt-4 grid grid-cols-1 items-start gap-4 lg:grid-cols-[minmax(0,2fr)_minmax(0,1fr)]">
          <div className="overflow-x-auto rounded-xl border bg-card shadow-xs">
            <table className="w-full min-w-[560px] text-sm">
              <thead className="border-b bg-muted/40 text-xs text-muted-foreground"><tr>{["Model", "Input tokens", "Output tokens", "Price / 1M (in · out)", "Cost"].map((h, i) => <th key={h} className={cn("px-4 py-2.5 font-medium", i === 0 ? "text-left" : "text-right")}>{h}</th>)}</tr></thead>
              <tbody className="divide-y">
                {MODELS.map((m) => (
                  <tr key={m.key}>
                    <td className="px-4 py-3"><span className="flex items-center gap-2 font-mono text-xs font-medium"><span className="size-2 rounded-full" style={{ background: m.color }} />{m.name}</span></td>
                    <td className="px-4 py-3 text-right tabular-nums">{formatCompact(m.inTok)}</td>
                    <td className="px-4 py-3 text-right tabular-nums">{m.outTok ? formatCompact(m.outTok) : "—"}</td>
                    <td className="px-4 py-3 text-right tabular-nums text-muted-foreground">\${m.input.toFixed(2)} · {m.output ? \`$\${m.output.toFixed(2)}\` : "—"}</td>
                    <td className="px-4 py-3 text-right font-medium tabular-nums">{formatCurrency(Math.round(cost(m) * 100) / 100)}</td>
                  </tr>
                ))}
              </tbody>
              <tfoot className="border-t"><tr><td className="px-4 py-3 font-medium" colSpan={4}>Total</td><td className="px-4 py-3 text-right font-semibold tabular-nums">{formatCurrency(Math.round(total * 100) / 100)}</td></tr></tfoot>
            </table>
          </div>
          <div className="grid gap-4">
            <div className="rounded-xl border bg-card p-5 shadow-xs">
              <div className="flex items-center justify-between"><h2 className="font-semibold tracking-tight">Monthly spend limit</h2><Zap className="size-4 text-warning" /></div>
              <Progress aria-label="Spend vs limit" value={(total / limit) * 100} tone={total / limit > 0.8 ? "warning" : "primary"} className="mt-4" />
              <p className="mt-2 text-xs text-muted-foreground"><span className="font-medium text-foreground tabular-nums">{formatCurrency(Math.round(total))}</span> of {formatCurrency(limit)} · alerts at 80%</p>
              <Button variant="outline" size="sm" className="mt-4 w-full" onPress={() => { const next = limit >= 6000 ? 3000 : limit + 1000; setLimit(next); toast.success(\`Monthly limit set to \${formatCurrency(next)}\`, { description: "We'll email you at 80% and pause usage at the limit." }) }}>Adjust limit</Button>
            </div>
            <div className="rounded-xl border bg-card p-5 shadow-xs">
              <div className="flex items-center gap-2 text-sm"><CreditCard className="size-4 text-muted-foreground" />Visa ending 4242</div>
              <ul className="mt-3 divide-y text-sm">
                {INVOICES.map((i) => <li key={i.m} className="flex items-center justify-between py-2"><span>{i.m}</span><span className="flex items-center gap-2 tabular-nums">{formatCurrency(i.v)}<Badge size="sm" variant="success">Paid</Badge></span></li>)}
              </ul>
            </div>
          </div>
        </div>
      </div>
      <Toaster />
    </div>
  )
}
`;export{e as default};