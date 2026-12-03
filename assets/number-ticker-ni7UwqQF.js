var e=`// SPDX-License-Identifier: MIT
// Copyright (c) 2026 Senova Systems LLC and contributors
import * as React from "react"
import { RefreshCw } from "@/components/ui/icons"
import { NumberTicker } from "@/components/ui/number-ticker"
import { Button } from "@/components/ui/button"
import type { Meta } from "@/lib/meta"

export const meta = {
  title: "Number Ticker",
  description: "Numbers that count up (or down) to their value with an ease-out curve when they scroll into view.",
  category: "Motion",
  tags: ["counter", "count up", "stats", "kpi", "animated number"],
  agent: "Use <NumberTicker value={...} /> for headline stats on landing pages and dashboards. format takes Intl.NumberFormat options (currency, percent, compact, fraction digits). Changing value animates from the current number. Screen readers get only the final value.",
} satisfies Meta

export default function Example() {
  const [arr, setArr] = React.useState(2_480_000)
  return (
    <div className="flex w-full max-w-3xl flex-col items-center gap-8">
      <div className="grid w-full grid-cols-2 gap-px overflow-hidden rounded-2xl border bg-border @xl:grid-cols-4">
        {[
          { label: "Developers", node: <NumberTicker value={128400} format={{ notation: "compact", maximumFractionDigits: 1 }} /> },
          { label: "Uptime", node: <NumberTicker value={99.99} from={90} format={{ minimumFractionDigits: 2, maximumFractionDigits: 2 }} />, suffix: "%" },
          { label: "Deploys / day", node: <NumberTicker value={3120} delay={200} /> },
          { label: "Cold start", node: <NumberTicker value={42} from={400} />, suffix: "ms" },
        ].map((s) => (
          <div key={s.label} className="bg-card px-6 py-6 text-center">
            <div className="whitespace-nowrap text-4xl font-semibold tracking-tight">{s.node}<span className="text-2xl text-muted-foreground">{s.suffix}</span></div>
            <p className="mt-1 text-sm text-muted-foreground">{s.label}</p>
          </div>
        ))}
      </div>
      <div className="flex items-center gap-4 rounded-xl border bg-card px-5 py-4 shadow-xs">
        <div>
          <p className="text-xs text-muted-foreground">Annual recurring revenue</p>
          <NumberTicker className="text-2xl font-semibold" value={arr} duration={1200} format={{ style: "currency", currency: "USD", maximumFractionDigits: 0 }} />
        </div>
        <Button variant="outline" size="sm" onPress={() => setArr(1_500_000 + Math.round(Math.random() * 3_000_000))}>
          <RefreshCw /> New value
        </Button>
      </div>
    </div>
  )
}
`;export{e as default};