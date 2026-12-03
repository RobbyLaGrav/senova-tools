var e=`// SPDX-License-Identifier: MIT
// Copyright (c) 2026 Senova Systems LLC and contributors
"use client"
import * as React from "react"
import { Bell, AlertCircle as CircleAlert, CircleCheck, Wrench } from "@/components/ui/icons"
import { Tracker, type TrackerItem, type TrackerStatus } from "@/components/ui/tracker"
import { Button } from "@/components/ui/button"
import { SegmentedControl, SegmentedControlItem } from "@/components/ui/segmented-control"
import { cn } from "@/lib/utils"
import { Toaster, toast } from "@/components/ui/toast"
import type { Meta } from "@/lib/meta"

export const meta = {
  title: "Status page: uptime and incidents",
  description: "Public status page with an overall status banner, per-component 90-day uptime trackers with tooltips and percentages, a scheduled maintenance notice and an incident history with timestamped updates.",
  category: "Content",
  tags: ["status", "status page", "uptime", "incidents", "monitoring", "sla", "tracker"],
  agent: "Use for status.yourdomain. Replace COMPONENTS (name, current status, incident days) and INCIDENTS. Tracker data is generated from incident days; feed real daily statuses from your monitoring.",
  height: 1400,
} satisfies Meta

const DAYS = 90
const TODAY = Date.UTC(2026, 10, 28)

interface Component { name: string; desc: string; status: TrackerStatus; incidents: Record<number, TrackerStatus> }
const COMPONENTS: Component[] = [
  { name: "API", desc: "REST and GraphQL endpoints", status: "operational", incidents: { 12: "degraded", 47: "outage" } },
  { name: "Dashboard", desc: "Web app at app.relay.dev", status: "operational", incidents: { 47: "degraded" } },
  { name: "Job workers", desc: "Queue processing in all regions", status: "degraded", incidents: { 0: "degraded", 1: "degraded", 33: "degraded" } },
  { name: "Webhooks", desc: "Outbound event delivery", status: "operational", incidents: { 21: "maintenance" } },
  { name: "Authentication", desc: "SSO, SAML and API keys", status: "operational", incidents: {} },
]

const INCIDENTS = [
  {
    date: "Nov 28, 2026", title: "Delayed job processing in eu-west", status: "Monitoring", tone: "warning",
    updates: [
      { time: "14:52 UTC", label: "Monitoring", text: "A fix has been deployed and queue latency is returning to normal. We're monitoring closely." },
      { time: "14:10 UTC", label: "Identified", text: "A misconfigured autoscaling rule limited worker capacity in eu-west. We're rolling back the change." },
      { time: "13:41 UTC", label: "Investigating", text: "Some jobs in eu-west are starting up to 4 minutes late. Jobs are not being lost." },
    ],
  },
  {
    date: "Oct 12, 2026", title: "API errors for a subset of requests", status: "Resolved", tone: "success",
    updates: [
      { time: "09:37 UTC", label: "Resolved", text: "Error rates have been normal for 60 minutes. A full post-mortem will be published within 5 days." },
      { time: "08:58 UTC", label: "Identified", text: "A database failover caused 2.1% of API requests to return 503 for 17 minutes." },
    ],
  },
]

function series(c: Component): TrackerItem[] {
  return Array.from({ length: DAYS }, (_, i) => {
    const ago = DAYS - 1 - i
    const status = c.incidents[ago] ?? "operational"
    const label = new Date(TODAY - ago * 86400000).toLocaleDateString("en-US", { month: "short", day: "numeric", year: "numeric", timeZone: "UTC" })
    return { status, label, detail: status === "operational" ? "No incidents" : status === "maintenance" ? "Scheduled maintenance, 30 min" : status === "outage" ? "Outage, 17 min" : "Degraded performance" }
  })
}
const uptime = (c: Component, days: number) => {
  const s = series(c).slice(-days)
  const bad = s.reduce((n, d) => n + (d.status === "outage" ? 0.012 : d.status === "degraded" ? 0.004 : 0), 0)
  return (100 - (bad / days) * 100).toFixed(2)
}

const statusMeta: Record<TrackerStatus, { label: string; cls: string }> = {
  operational: { label: "Operational", cls: "text-success" },
  degraded: { label: "Degraded", cls: "text-warning-foreground dark:text-warning" },
  outage: { label: "Outage", cls: "text-destructive" },
  maintenance: { label: "Maintenance", cls: "text-info" },
  none: { label: "No data", cls: "text-muted-foreground" },
}

export default function ContentStatusPage() {
  const [range, setRange] = React.useState("90")
  const [subscribed, setSubscribed] = React.useState(false)
  const days = Number(range)
  const degraded = COMPONENTS.filter((c) => c.status !== "operational")

  return (
    <section className="bg-muted/30 px-4 py-12 sm:px-6 lg:py-16">
      <div className="mx-auto max-w-4xl">
        <header className="flex items-center justify-between">
          <span className="flex items-center gap-2 text-lg font-semibold tracking-tight"><span className="grid size-7 place-items-center rounded-lg bg-foreground text-xs font-bold text-background">R</span>Relay Status</span>
          <Button variant={subscribed ? "soft" : "outline"} size="sm" onPress={() => { setSubscribed(!subscribed); if (subscribed) toast("Unsubscribed from status updates"); else toast.success("Subscribed to status updates", { description: "We'll email you when an incident starts or is resolved." }) }}><Bell />{subscribed ? "Subscribed" : "Subscribe to updates"}</Button>
        </header>

        <div className={cn("mt-8 flex items-center gap-4 rounded-2xl border p-5 shadow-xs", degraded.length ? "border-warning/40 bg-warning/[0.08]" : "border-success/30 bg-success/[0.07]")}>
          {degraded.length ? <CircleAlert className="size-7 shrink-0 text-warning" /> : <CircleCheck className="size-7 shrink-0 text-success" />}
          <div>
            <p className="text-lg font-semibold tracking-tight">{degraded.length ? \`Degraded performance: \${degraded.map((d) => d.name).join(", ")}\` : "All systems operational"}</p>
            <p className="text-sm text-muted-foreground">Updated a few seconds ago · Refreshes every 60 seconds</p>
          </div>
        </div>

        <div className="mt-4 flex items-start gap-3 rounded-2xl border bg-info/[0.06] p-4 text-sm">
          <Wrench className="mt-0.5 size-4 shrink-0 text-info" />
          <p><span className="font-medium">Scheduled: database upgrade</span> <span className="text-muted-foreground">· Dec 3, 02:00–02:30 UTC. Dashboard may be read-only for up to 10 minutes.</span></p>
        </div>

        <div className="mt-8 overflow-hidden rounded-2xl border bg-card">
          <div className="flex flex-col gap-3 border-b px-5 py-4 sm:flex-row sm:items-center sm:justify-between">
            <h2 className="font-semibold">System status</h2>
            <SegmentedControl aria-label="Uptime range" value={range} onChange={setRange} size="sm">
              <SegmentedControlItem value="30">30 days</SegmentedControlItem>
              <SegmentedControlItem value="60">60 days</SegmentedControlItem>
              <SegmentedControlItem value="90">90 days</SegmentedControlItem>
            </SegmentedControl>
          </div>
          <ul className="divide-y">
            {COMPONENTS.map((c) => (
              <li key={c.name} className="px-5 py-5">
                <div className="flex items-baseline justify-between gap-4">
                  <div className="min-w-0">
                    <p className="font-medium">{c.name}</p>
                    <p className="truncate text-xs text-muted-foreground">{c.desc}</p>
                  </div>
                  <span className={cn("shrink-0 text-sm font-medium", statusMeta[c.status].cls)}>{statusMeta[c.status].label}</span>
                </div>
                <Tracker data={series(c).slice(-days)} height={30} aria-label={\`\${c.name} uptime, last \${days} days\`} className="mt-3" />
                <div className="mt-2 flex justify-between text-[11px] text-muted-foreground">
                  <span>{days} days ago</span>
                  <span className="font-medium text-foreground">{uptime(c, days)}% uptime</span>
                  <span>Today</span>
                </div>
              </li>
            ))}
          </ul>
        </div>

        <h2 className="mt-12 text-xl font-semibold tracking-tight">Incident history</h2>
        <div className="mt-4 space-y-4">
          {INCIDENTS.map((inc) => (
            <article key={inc.title} className="rounded-2xl border bg-card p-5 sm:p-6">
              <div className="flex flex-wrap items-center justify-between gap-2">
                <h3 className="font-semibold">{inc.title}</h3>
                <span className={cn("rounded-full px-2 py-0.5 text-xs font-medium", inc.tone === "warning" ? "bg-warning/15 text-warning-foreground dark:text-warning" : "bg-success/12 text-success")}>{inc.status}</span>
              </div>
              <p className="text-sm text-muted-foreground">{inc.date}</p>
              <ol className="mt-5 space-y-4 border-l pl-5">
                {inc.updates.map((u, i) => (
                  <li key={u.time} className="relative">
                    <span className={cn("absolute -left-[25px] top-1.5 size-2.5 rounded-full ring-4 ring-card", i === 0 ? (inc.tone === "warning" ? "bg-warning" : "bg-success") : "bg-muted-foreground/40")} />
                    <p className="text-sm"><span className="font-medium">{u.label}</span> <span className="text-muted-foreground">· {u.time}</span></p>
                    <p className="mt-1 text-sm text-muted-foreground">{u.text}</p>
                  </li>
                ))}
              </ol>
            </article>
          ))}
          <p className="text-center text-sm text-muted-foreground">No other incidents in the last 90 days.</p>
        </div>
      </div>
      <Toaster />
    </section>
  )
}
`;export{e as default};