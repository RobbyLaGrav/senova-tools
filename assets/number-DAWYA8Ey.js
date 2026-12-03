var e=`// SPDX-License-Identifier: MIT
// Copyright (c) 2026 Senova Systems LLC and contributors
import { FormattedNumber } from "@/components/ui/number"
import type { Meta } from "@/lib/meta"

export const meta = {
  title: "Number",
  description: "Locale-aware numbers via Intl: compact, currency, percent, units and bytes, with coloured signed deltas.",
  category: "Typography",
  tags: ["format", "intl", "currency", "percent", "compact", "delta", "trend", "kpi"],
  agent: "Use <FormattedNumber value format> anywhere you display numbers. format: decimal, compact, currency (currency='EUR'), percent (value is a fraction), unit (unit='kilometer-per-hour'), bytes. delta adds sign, arrow and colour; invert when lower is better. formatNumber() for strings.",
} satisfies Meta

const stats = [
  { label: "Revenue", value: 1284500, format: "currency" as const, delta: 0.124, opts: { maximumFractionDigits: 0 } },
  { label: "Active users", value: 48210, format: "compact" as const, delta: 0.031 },
  { label: "Churn", value: 0.0218, format: "percent" as const, delta: -0.004, invert: true, opts: { maximumFractionDigits: 2 } },
  { label: "p95 latency", value: 184, format: "unit" as const, delta: 0.06, invert: true, opts: { unit: "millisecond", unitDisplay: "short" as const } },
]

export default function Example() {
  return (
    <div className="flex w-full max-w-3xl flex-col gap-6">
      <div className="grid grid-cols-1 gap-px overflow-hidden rounded-xl border bg-border @xs:grid-cols-2 @2xl:grid-cols-4">
        {stats.map((s) => (
          <div key={s.label} className="min-w-0 bg-card p-5">
            <p className="text-sm text-muted-foreground">{s.label}</p>
            <FormattedNumber className="mt-1 block text-2xl font-semibold tracking-tight" value={s.value} format={s.format} {...s.opts} />
            <FormattedNumber className="mt-1 text-sm" value={s.delta} format="percent" delta invert={s.invert} maximumFractionDigits={1} />
          </div>
        ))}
      </div>
      <dl className="grid grid-cols-1 gap-x-8 gap-y-3 text-sm @md:grid-cols-2 @2xl:grid-cols-3">
        {[
          ["Euro, German locale", <FormattedNumber key="a" value={2499.9} format="currency" currency="EUR" locale="de-DE" />],
          ["Yen", <FormattedNumber key="b" value={128000} format="currency" currency="JPY" locale="ja-JP" />],
          ["Compact, long", <FormattedNumber key="c" value={3400000} format="compact" compactDisplay="long" />],
          ["Bytes", <FormattedNumber key="d" value={734003200} format="bytes" />],
          ["Speed", <FormattedNumber key="e" value={88.5} format="unit" unit="kilometer-per-hour" />],
          ["Flat delta", <FormattedNumber key="f" value={0} format="percent" delta />],
        ].map(([k, v]) => (
          <div key={k as string} className="flex items-baseline justify-between gap-3 border-b border-dashed pb-2">
            <dt className="text-muted-foreground">{k}</dt>
            <dd className="font-medium">{v}</dd>
          </div>
        ))}
      </dl>
    </div>
  )
}
`;export{e as default};