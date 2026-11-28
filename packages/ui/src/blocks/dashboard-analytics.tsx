// SPDX-License-Identifier: MIT
// Copyright (c) 2026 Senova Systems LLC and contributors
"use client"
import * as React from "react"
import { Button as AriaButton } from "react-aria-components"
import { parseDate, type CalendarDate } from "@internationalized/date"
import { Globe, Laptop, Smartphone, Tablet } from "lucide-react"
import { DateRangePicker } from "@/components/ui/date-range-picker"
import { AreaChart } from "@/components/ui/area-chart"
import { BarList } from "@/components/ui/bar-list"
import { DonutChart } from "@/components/ui/donut-chart"
import { DeltaBadge } from "@/components/ui/chart-card"
import { Tabs, TabList, Tab } from "@/components/ui/tabs"
import { StatusDot } from "@/components/ui/status-dot"
import { cn } from "@/lib/utils"
import type { Meta } from "@/lib/meta"

export const meta = {
  title: "Dashboard: web traffic analytics",
  description: "Privacy-friendly web analytics: selectable metric tiles driving an area chart, a date range picker, top pages and referrers, a devices donut and visitors by country.",
  category: "Dashboard",
  tags: ["analytics", "traffic", "visitors", "pageviews", "date range", "web analytics"],
  agent: "Use for product or site analytics. Replace the series generator with your API (keyed by the selected range) and the PAGES/REFERRERS/COUNTRIES lists. Clicking a metric tile switches the chart.",
  height: 920,
} satisfies Meta

type MetricId = "visitors" | "pageviews" | "bounce" | "duration"

const METRICS: { id: MetricId; label: string; value: string; delta: number; invert?: boolean; format: "compact" | "percent" | ((n: number) => string) }[] = [
  { id: "visitors", label: "Unique visitors", value: "48.2k", delta: 14.2, format: "compact" },
  { id: "pageviews", label: "Pageviews", value: "162.9k", delta: 9.6, format: "compact" },
  { id: "bounce", label: "Bounce rate", value: "38.4%", delta: -2.1, invert: true, format: "percent" },
  { id: "duration", label: "Visit duration", value: "2m 41s", delta: 6.3, format: (n) => `${Math.floor(n / 60)}m ${Math.round(n % 60)}s` },
]

function series(days: number, metric: MetricId) {
  const base = { visitors: 1500, pageviews: 5200, bounce: 40, duration: 150 }[metric]
  const amp = { visitors: 420, pageviews: 1300, bounce: 5, duration: 25 }[metric]
  return Array.from({ length: days }, (_, i) => {
    const weekend = i % 7 === 5 || i % 7 === 6
    const v = base + Math.sin(i / 2.2) * amp * 0.6 + (i / days) * amp + (weekend ? -amp * 0.5 : 0)
    const p = v * 0.86 + Math.cos(i / 3) * amp * 0.3
    return { day: `D${i + 1}`, current: Math.round(v * 10) / 10, previous: Math.round(p * 10) / 10 }
  })
}

const PAGES = [
  { name: "/", value: 21840 },
  { name: "/pricing", value: 9420 },
  { name: "/blog/postgres-row-level-security", value: 7710 },
  { name: "/docs/quickstart", value: 6290 },
  { name: "/changelog", value: 3980 },
  { name: "/careers", value: 1840 },
]
const REFERRERS = [
  { name: "Google", value: 18200 },
  { name: "news.ycombinator.com", value: 8840 },
  { name: "github.com", value: 5120 },
  { name: "x.com", value: 3310 },
  { name: "Direct / none", value: 9760 },
  { name: "linkedin.com", value: 1420 },
]
const COUNTRIES = [
  { name: "🇺🇸  United States", value: 16420 },
  { name: "🇩🇪  Germany", value: 5210 },
  { name: "🇬🇧  United Kingdom", value: 4630 },
  { name: "🇮🇳  India", value: 3980 },
  { name: "🇨🇦  Canada", value: 2710 },
  { name: "🇧🇷  Brazil", value: 1890 },
]
const DEVICES = [
  { name: "Desktop", value: 27940, icon: <Laptop className="size-3.5" /> },
  { name: "Mobile", value: 17330, icon: <Smartphone className="size-3.5" /> },
  { name: "Tablet", value: 2930, icon: <Tablet className="size-3.5" /> },
]

export default function DashboardAnalytics() {
  const [range, setRange] = React.useState<{ start: CalendarDate; end: CalendarDate }>({ start: parseDate("2026-10-30"), end: parseDate("2026-11-28") })
  const [metric, setMetric] = React.useState<MetricId>("visitors")
  const [sourceTab, setSourceTab] = React.useState("pages")
  const days = Math.max(2, range.end.compare(range.start) + 1)
  const data = React.useMemo(() => {
    const raw = series(days, metric)
    return raw.map((d, i) => ({ ...d, day: range.start.add({ days: i }).toDate("UTC").toLocaleDateString("en", { month: "short", day: "numeric", timeZone: "UTC" }) }))
  }, [days, metric, range.start])
  const m = METRICS.find((x) => x.id === metric)!

  return (
    <div className="min-h-svh bg-muted/30">
      <div className="mx-auto flex max-w-7xl flex-col gap-5 p-4 sm:p-6 lg:p-8">
        <div className="flex flex-col gap-4 md:flex-row md:items-end md:justify-between">
          <div>
            <div className="flex items-center gap-2 text-sm text-muted-foreground">
              <Globe className="size-4" /> tidepool.dev
              <StatusDot tone="success" pulse size="sm" label={<span className="text-xs">128 online now</span>} />
            </div>
            <h1 className="mt-1 text-2xl font-semibold tracking-tight">Traffic</h1>
          </div>
          <DateRangePicker aria-label="Date range" value={range} onChange={(v) => v && setRange({ start: v.start, end: v.end })} className="w-full sm:w-auto" />
        </div>

        <section className="overflow-hidden rounded-xl border bg-card shadow-xs">
          <div role="group" aria-label="Metric" className="grid grid-cols-2 border-b lg:grid-cols-4">
            {METRICS.map((x, i) => (
              <AriaButton
                key={x.id}
                aria-pressed={metric === x.id}
                onPress={() => setMetric(x.id)}
                className={cn(
                  "relative flex flex-col items-start gap-1 border-border px-5 py-4 text-left outline-none transition-colors data-[hovered]:bg-muted/40 data-[focus-visible]:bg-muted/60",
                  i % 2 === 1 && "border-l",
                  i >= 2 && "border-t lg:border-t-0",
                  i === 2 && "lg:border-l",
                )}
              >
                {metric === x.id ? <span className="absolute inset-x-0 bottom-0 h-0.5 bg-primary" /> : null}
                <span className={cn("text-xs font-medium", metric === x.id ? "text-foreground" : "text-muted-foreground")}>{x.label}</span>
                <span className="flex flex-wrap items-center gap-2">
                  <span className="text-2xl font-semibold tabular-nums tracking-tight">{x.value}</span>
                  <DeltaBadge delta={x.delta} invert={x.invert} />
                </span>
              </AriaButton>
            ))}
          </div>
          <div className="p-4 sm:p-5">
            <AreaChart
              key={metric}
              data={data}
              index="day"
              series={[{ key: "current", label: m.label }, { key: "previous", label: "Previous period", color: "var(--color-muted-foreground)" }]}
              valueFormat={m.format}
              fill="gradient"
              height={280}
              legendPosition="top"
            />
          </div>
        </section>

        <div className="grid gap-5 lg:grid-cols-2">
          <section className="rounded-xl border bg-card p-5 shadow-xs">
            <Tabs selectedKey={sourceTab} onSelectionChange={(k) => setSourceTab(String(k))} variant="segment" className="gap-5">
              <div className="flex items-center justify-between gap-3">
                <h2 className="text-sm font-semibold">Top sources</h2>
                <TabList aria-label="Source type">
                  <Tab id="pages">Pages</Tab>
                  <Tab id="referrers">Referrers</Tab>
                </TabList>
              </div>
            </Tabs>
            <BarList
              key={sourceTab}
              className="mt-5"
              data={sourceTab === "pages" ? PAGES : REFERRERS}
              nameLabel={sourceTab === "pages" ? "Page" : "Source"}
              valueLabel="Visitors"
              valueFormat="compact"
              aria-label="Top sources"
            />
          </section>
          <div className="grid gap-5 sm:grid-cols-2 lg:grid-cols-1 xl:grid-cols-2">
            <section className="rounded-xl border bg-card p-5 shadow-xs">
              <h2 className="text-sm font-semibold">Devices</h2>
              <DonutChart className="mt-4" data={DEVICES} height={170} legendPosition="bottom" valueFormat="compact" centerLabel="Visitors" label="Visitors by device" />
            </section>
            <section className="rounded-xl border bg-card p-5 shadow-xs">
              <h2 className="text-sm font-semibold">Countries</h2>
              <BarList className="mt-4" data={COUNTRIES} valueFormat="compact" color="var(--color-chart-2)" aria-label="Visitors by country" />
            </section>
          </div>
        </div>
      </div>
    </div>
  )
}
