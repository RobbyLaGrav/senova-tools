var e=`// SPDX-License-Identifier: MIT
// Copyright (c) 2026 Senova Systems LLC and contributors
import type { Meta } from "@/lib/meta"

export const meta = {
  title: "Stats: simple four-up",
  description: "Clean four-column stats band with a short intro, large tabular numerals, accent units and hairline column dividers.",
  category: "Marketing",
  tags: ["stats", "numbers", "metrics", "kpi", "band"],
  agent: "Lightweight stats strip for any marketing page. Replace STATS (value, unit, label). 2×2 on phones.",
  height: 380,
} satisfies Meta

const STATS = [
  { value: "99.99", unit: "%", label: "uptime over the last 24 months" },
  { value: "1.2", unit: "B", label: "API requests served every day" },
  { value: "140", unit: "+", label: "countries with active customers" },
  { value: "<90", unit: "s", label: "median first response from support" },
]

export default function StatsSimple() {
  return (
    <section className="bg-background px-4 py-20 sm:px-6">
      <div className="mx-auto max-w-6xl">
        <div className="flex flex-col justify-between gap-3 md:flex-row md:items-end">
          <h2 className="text-balance text-2xl font-semibold tracking-tight sm:text-3xl">Infrastructure you can stop thinking about</h2>
          <p className="text-sm text-muted-foreground">Relay Cloud, by the numbers · updated monthly</p>
        </div>
        <dl className="mt-12 grid grid-cols-2 gap-y-10 border-t pt-10 lg:grid-cols-4">
          {STATS.map((s, i) => (
            <div key={s.label} className={"flex flex-col-reverse justify-end gap-2 pr-4 " + (i % 2 === 1 ? "border-l pl-6 " : "") + (i === 2 ? "lg:border-l lg:pl-6 " : "") + (i > 0 ? "lg:border-l lg:pl-8" : "")}>
              <dt className="max-w-[14rem] text-sm text-muted-foreground">{s.label}</dt>
              <dd className="text-4xl font-semibold tabular-nums tracking-tight sm:text-5xl">{s.value}<span className="text-primary">{s.unit}</span></dd>
            </div>
          ))}
        </dl>
      </div>
    </section>
  )
}
`;export{e as default};