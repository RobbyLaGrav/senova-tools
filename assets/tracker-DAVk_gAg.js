var e=`// SPDX-License-Identifier: MIT
// Copyright (c) 2026 Senova Systems LLC and contributors
import { Tracker, type TrackerItem } from "@/components/ui/tracker"
import type { Meta } from "@/lib/meta"

export const meta = {
  title: "Tracker",
  description: "Status-page uptime strip: 90 small bars coloured by daily status, with tooltips, incident detail and keyboard inspection.",
  category: "Charts",
  tags: ["tracker", "uptime", "status page", "incidents", "monitoring", "sla"],
  agent: "Use for daily status history of a service. Props: data ({status:'operational'|'degraded'|'outage'|'maintenance'|'none', label, detail}[]), height, statusLabels. Pair with a name and uptime %.",
} satisfies Meta

const END = Date.UTC(2026, 10, 28)
const fmt = (i: number) => new Date(END - (89 - i) * 86400000).toLocaleDateString("en-US", { month: "short", day: "numeric", year: "numeric", timeZone: "UTC" })

function history(incidents: Record<number, Omit<TrackerItem, "label">>, emptyBefore = 0): TrackerItem[] {
  return Array.from({ length: 90 }, (_, i) =>
    i < emptyBefore ? { status: "none", label: fmt(i), detail: "Not monitored yet" } : { ...{ status: "operational" as const, detail: "No incidents" }, ...incidents[i], label: fmt(i) },
  )
}

const SERVICES = [
  { name: "API", uptime: "99.94%", data: history({ 23: { status: "degraded", detail: "Elevated latency in us-east-1 for 18 min" }, 61: { status: "outage", detail: "Partial outage: 502s on /v2/events for 41 min" }, 62: { status: "degraded", detail: "Recovery backlog drained over 2 h" } }) },
  { name: "Dashboard", uptime: "100%", data: history({ 44: { status: "maintenance", detail: "Scheduled database upgrade, 20 min" } }) },
  { name: "Webhooks", uptime: "99.71%", data: history({ 8: { status: "degraded", detail: "Delivery delays up to 6 min" }, 77: { status: "outage", detail: "Deliveries paused for 1 h 12 min" }, 78: { status: "degraded", detail: "Retry queue catch-up" } }, 0) },
  { name: "Edge functions", uptime: "99.98%", data: history({ 70: { status: "degraded", detail: "Cold starts above 800 ms in ap-south-1" } }, 31) },
]

export default function Example() {
  return (
    <div className="w-full max-w-3xl rounded-xl border bg-card p-5 shadow-xs">
      <div className="mb-5 flex items-center justify-between">
        <div className="flex items-center gap-2">
          <span className="relative flex size-2.5">
            <span className="absolute inline-flex size-full animate-ping-slow rounded-full bg-success opacity-60" />
            <span className="relative inline-flex size-2.5 rounded-full bg-success" />
          </span>
          <h3 className="text-sm font-medium">All systems operational</h3>
        </div>
        <span className="text-xs text-muted-foreground">Last 90 days</span>
      </div>
      <div className="grid gap-6">
        {SERVICES.map((s) => (
          <div key={s.name}>
            <div className="mb-2 flex items-center justify-between text-sm">
              <span className="font-medium">{s.name}</span>
              <span className="tabular-nums text-muted-foreground">{s.uptime} uptime</span>
            </div>
            <Tracker data={s.data} height={28} aria-label={\`\${s.name} status, last 90 days\`} />
          </div>
        ))}
      </div>
      <div className="mt-3 flex justify-between text-[11px] text-muted-foreground">
        <span>90 days ago</span>
        <span>Today</span>
      </div>
    </div>
  )
}
`;export{e as default};