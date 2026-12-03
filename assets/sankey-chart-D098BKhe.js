var e=`// SPDX-License-Identifier: MIT
// Copyright (c) 2026 Senova Systems LLC and contributors
import { SankeyChart, type SankeyLink, type SankeyNode } from "@/components/ui/sankey-chart"
import type { Meta } from "@/lib/meta"

export const meta = {
  title: "Sankey Chart",
  description: "Flows between stages with a computed node layout, curved links sized by value and hover highlighting of a whole path.",
  category: "Charts",
  tags: ["sankey", "flow", "funnel", "alluvial", "journey", "conversion", "attribution"],
  agent: "Use for how a quantity splits and merges across stages (traffic source → signup → plan, budget → department → project). For a single narrowing funnel use FunnelChart. Pass \`nodes\` (id, label, color) and \`links\` (source, target, value); the graph must be acyclic. \`valueFormat\` formats tooltips and labels.",
} satisfies Meta

const NODES: SankeyNode[] = [
  { id: "organic", label: "Organic search", color: "var(--color-chart-1)" },
  { id: "paid", label: "Paid ads", color: "var(--color-chart-2)" },
  { id: "referral", label: "Referrals", color: "var(--color-chart-3)" },
  { id: "social", label: "Social", color: "var(--color-chart-4)" },
  { id: "signup", label: "Signed up", color: "var(--color-primary)" },
  { id: "bounce", label: "Left", color: "var(--color-muted-foreground)" },
  { id: "free", label: "Free", color: "var(--color-chart-5)" },
  { id: "pro", label: "Pro", color: "var(--color-chart-1)" },
  { id: "team", label: "Team", color: "var(--color-chart-3)" },
  { id: "churn", label: "Inactive", color: "var(--color-muted-foreground)" },
]

const LINKS: SankeyLink[] = [
  { source: "organic", target: "signup", value: 4210 },
  { source: "organic", target: "bounce", value: 6830 },
  { source: "paid", target: "signup", value: 2390 },
  { source: "paid", target: "bounce", value: 5120 },
  { source: "referral", target: "signup", value: 1860 },
  { source: "referral", target: "bounce", value: 940 },
  { source: "social", target: "signup", value: 820 },
  { source: "social", target: "bounce", value: 2610 },
  { source: "signup", target: "free", value: 5240 },
  { source: "signup", target: "pro", value: 2310 },
  { source: "signup", target: "team", value: 760 },
  { source: "signup", target: "churn", value: 970 },
]

export default function Example() {
  const visitors = LINKS.filter((l) => ["organic", "paid", "referral", "social"].includes(l.source)).reduce((a, l) => a + l.value, 0)
  const signups = LINKS.filter((l) => l.target === "signup").reduce((a, l) => a + l.value, 0)
  const paid = LINKS.filter((l) => l.target === "pro" || l.target === "team").reduce((a, l) => a + l.value, 0)
  return (
    <div className="w-full max-w-3xl rounded-2xl border bg-card p-5 shadow-xs">
      <div className="mb-4 flex flex-wrap items-end justify-between gap-4">
        <div>
          <h3 className="text-sm font-semibold tracking-tight">Acquisition to plan, October</h3>
          <p className="text-xs text-muted-foreground">Hover a source or plan to trace its path.</p>
        </div>
        <dl className="flex gap-6 text-right">
          {[
            ["Visitors", visitors.toLocaleString("en")],
            ["Signup rate", \`\${((signups / visitors) * 100).toFixed(1)}%\`],
            ["Paid plans", paid.toLocaleString("en")],
          ].map(([k, v]) => (
            <div key={k}>
              <dt className="text-[11px] text-muted-foreground">{k}</dt>
              <dd className="text-sm font-semibold tabular-nums">{v}</dd>
            </div>
          ))}
        </dl>
      </div>
      <SankeyChart nodes={NODES} links={LINKS} height={300} valueFormat="compact" label="Visitors by source, signup and plan" />
    </div>
  )
}
`;export{e as default};