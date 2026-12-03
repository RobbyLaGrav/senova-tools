var e=`// SPDX-License-Identifier: MIT
// Copyright (c) 2026 Senova Systems LLC and contributors
import { Sparkline } from "@/components/ui/sparkline"
import type { Meta } from "@/lib/meta"

export const meta = {
  title: "Sparkline",
  description: "Tiny inline line, area or bar trend for tables and KPI cards; resolution-independent with crisp strokes at any width.",
  category: "Charts",
  tags: ["sparkline", "micro chart", "trend", "kpi", "inline", "dataviz"],
  agent: "Use inside table cells and stat tiles to show shape, not values. Props: data (number[]), type ('line'|'area'|'bar'), color (token var or 'trend'), width/height. Use LineChart when readers need axes or exact values.",
} satisfies Meta

const KPIS = [
  { label: "Revenue", value: "$84.2K", delta: "+12.4%", type: "area" as const, data: [42, 45, 44, 49, 52, 50, 56, 59, 58, 63, 67, 71] },
  { label: "Active users", value: "18,430", delta: "+4.1%", type: "line" as const, data: [160, 158, 166, 171, 169, 174, 172, 178, 181, 179, 183, 184] },
  { label: "Orders / day", value: "1,206", delta: "−2.3%", type: "bar" as const, data: [118, 132, 125, 141, 128, 122, 136, 119, 127, 124, 116, 120] },
]

const STOCKS = [
  { symbol: "NWND", name: "Northwind Labs", price: "$214.30", change: 2.84, data: [198, 201, 199, 204, 207, 205, 209, 212, 210, 214] },
  { symbol: "LUMN", name: "Lumen Robotics", price: "$88.12", change: -1.92, data: [94, 93, 95, 92, 91, 92, 90, 89, 90, 88] },
  { symbol: "HLCN", name: "Halcyon Energy", price: "$42.75", change: 0.61, data: [41, 42, 41.5, 42.2, 41.8, 42.6, 42.1, 42.4, 42.9, 42.75] },
  { symbol: "ORBT", name: "Orbit Freight", price: "$131.04", change: -0.48, data: [133, 134, 132, 131, 133, 132, 130, 131.5, 131.8, 131.04] },
]

export default function Example() {
  return (
    <div className="grid w-full max-w-3xl gap-6">
      <div className="grid gap-3 @xl:grid-cols-3">
        {KPIS.map((k) => (
          <div key={k.label} className="rounded-xl border bg-card p-4 shadow-xs">
            <p className="text-xs text-muted-foreground">{k.label}</p>
            <div className="mt-1 flex items-end justify-between gap-3">
              <div>
                <p className="text-xl font-semibold tracking-tight tabular-nums">{k.value}</p>
                <p className={"text-xs font-medium tabular-nums " + (k.delta.startsWith("+") ? "text-success" : "text-destructive")}>{k.delta}</p>
              </div>
              <Sparkline data={k.data} type={k.type} width={96} height={40} label={\`\${k.label}, last 12 weeks\`} color={k.type === "bar" ? "var(--color-chart-2)" : undefined} />
            </div>
          </div>
        ))}
      </div>
      <div className="overflow-x-auto rounded-xl border bg-card shadow-xs">
        <table className="w-full text-sm">
          <thead className="bg-muted/50 text-xs text-muted-foreground">
            <tr>
              <th className="px-4 py-2 text-left font-medium">Ticker</th>
              <th className="px-4 py-2 text-right font-medium">Price</th>
              <th className="px-4 py-2 text-right font-medium">Change</th>
              <th className="px-4 py-2 text-right font-medium">10 days</th>
            </tr>
          </thead>
          <tbody>
            {STOCKS.map((s) => (
              <tr key={s.symbol} className="border-t">
                <td className="px-4 py-2.5">
                  <span className="font-medium">{s.symbol}</span> <span className="hidden text-muted-foreground @xl:inline">{s.name}</span>
                </td>
                <td className="px-4 py-2.5 text-right tabular-nums">{s.price}</td>
                <td className={"px-4 py-2.5 text-right tabular-nums " + (s.change >= 0 ? "text-success" : "text-destructive")}>
                  {s.change >= 0 ? "+" : "−"}
                  {Math.abs(s.change).toFixed(2)}%
                </td>
                <td className="px-4 py-2.5 text-right">
                  <Sparkline data={s.data} color="trend" width={88} height={24} label={\`\${s.symbol}, 10 days\`} />
                </td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>
    </div>
  )
}
`;export{e as default};