var e=`// SPDX-License-Identifier: MIT
// Copyright (c) 2026 Senova Systems LLC and contributors
import { Activity, CreditCard, DollarSign, Smile, Target, Users, UserPlus, Timer } from "@/components/ui/icons"
import { AutoGrid } from "@/components/ui/auto-grid"
import type { Meta } from "@/lib/meta"

export const meta = {
  title: "Auto Grid",
  description: "A breakpoint-free responsive grid: as many columns as fit at a minimum item width, never overflowing on phones.",
  category: "Layout",
  tags: ["grid", "auto fill", "responsive grid", "cards", "tiles", "layout"],
  agent: "Use for collections of equal cards (stats, integrations, team members) where the column count should follow available width. Props: minItemWidth (px, default 240), gap, mode ('fill' keeps widths even, 'fit' stretches), maxColumns. Use BentoGrid for mixed tile sizes, Masonry for varying heights.",
} satisfies Meta

const STATS = [
  { label: "Revenue", value: "$84,210", delta: "+12.4%", icon: DollarSign },
  { label: "Subscribers", value: "2,914", delta: "+3.1%", icon: Users },
  { label: "New trials", value: "318", delta: "+22%", icon: UserPlus },
  { label: "Churn", value: "1.8%", delta: "−0.4 pts", icon: Activity },
  { label: "ARPU", value: "$28.90", delta: "+$1.10", icon: CreditCard },
  { label: "Time to value", value: "3.2 days", delta: "−0.6 days", icon: Timer },
  { label: "NPS", value: "62", delta: "+4", icon: Smile },
  { label: "Quota hit", value: "87%", delta: "+9 pts", icon: Target },
]

export default function Example() {
  return (
    <div className="w-full max-w-4xl resize-x overflow-auto rounded-xl border border-dashed p-4" style={{ minWidth: 280 }}>
      <AutoGrid minItemWidth={140} gap={12}>
        {STATS.map(({ label, value, delta, icon: Icon }) => (
          <div key={label} className="rounded-xl border bg-card p-4 shadow-xs">
            <div className="flex items-center justify-between gap-2 text-xs text-muted-foreground">
              <span className="truncate">{label}</span>
              <Icon className="size-4 shrink-0" />
            </div>
            <div className="mt-2 text-2xl font-semibold tracking-tight tabular-nums">{value}</div>
            <div className="mt-1 text-xs text-success">{delta}</div>
          </div>
        ))}
      </AutoGrid>
      <p className="mt-3 text-center text-xs text-muted-foreground">Drag the bottom-right corner to resize: columns reflow with no breakpoints.</p>
    </div>
  )
}
`;export{e as default};