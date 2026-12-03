var e=`// SPDX-License-Identifier: MIT
// Copyright (c) 2026 Senova Systems LLC and contributors
"use client"
import * as React from "react"
import { AlarmClock, CircleCheck, CircleDot, Hourglass, Inbox, Mail, MessageCircle, Phone, Smile } from "@/components/ui/icons"
import { Gauge } from "@/components/ui/gauge"
import { LineChart } from "@/components/ui/line-chart"
import { Tracker } from "@/components/ui/tracker"
import { Avatar } from "@/components/ui/avatar"
import { Badge } from "@/components/ui/badge"
import { StatusDot } from "@/components/ui/status-dot"
import { SegmentedControl, SegmentedControlItem } from "@/components/ui/segmented-control"
import { cn } from "@/lib/utils"
import type { Meta } from "@/lib/meta"

export const meta = {
  title: "Dashboard: customer support",
  description: "Support operations board: tickets by status, first-response and resolution time trends, a CSAT gauge, 30-day SLA tracker, agent leaderboard and an urgent queue.",
  category: "Dashboard",
  tags: ["support", "helpdesk", "tickets", "csat", "sla", "response time", "zendesk"],
  agent: "Use for helpdesk and CX teams. Replace STATUSES, RESPONSE, AGENTS, QUEUE and SLA. The channel filter recomputes the queue; replace with your helpdesk API.",
  height: 920,
} satisfies Meta

const STATUSES = [
  { label: "New", count: 42, icon: <Inbox />, tone: "bg-info/12 text-info" },
  { label: "Open", count: 128, icon: <CircleDot />, tone: "bg-warning/18 text-warning" },
  { label: "Pending customer", count: 63, icon: <Hourglass />, tone: "bg-muted text-muted-foreground" },
  { label: "Solved today", count: 214, icon: <CircleCheck />, tone: "bg-success/12 text-success" },
]

const RESPONSE = ["Mon", "Tue", "Wed", "Thu", "Fri", "Sat", "Sun"].flatMap((d, w) =>
  [0, 1].map((h) => ({ t: h === 0 ? d : \`\${d} pm\`, first: Math.round((14 + Math.sin(w + h) * 4 - w * 0.6) * 10) / 10, resolution: Math.round((5.2 + Math.cos(w * 0.8 + h) * 1.1 - w * 0.15) * 10) / 10 })),
)

const SLA = Array.from({ length: 30 }, (_, i) => ({
  status: (i === 6 || i === 19 ? "degraded" : i === 12 ? "outage" : "operational") as "operational" | "degraded" | "outage",
  label: \`Nov \${i - 1 > 0 ? i - 1 : 30 + i - 1}\`,
  detail: i === 12 ? "71% within SLA" : i === 6 || i === 19 ? "89% within SLA" : "98% within SLA",
}))

const AGENTS = [
  { name: "Grace Moyo", solved: 48, csat: 98, frt: "6m", status: "online" as const },
  { name: "Kenji Watanabe", solved: 41, csat: 96, frt: "9m", status: "online" as const },
  { name: "Lucia Ortiz", solved: 37, csat: 97, frt: "7m", status: "away" as const },
  { name: "Ben Adler", solved: 33, csat: 91, frt: "14m", status: "busy" as const },
]

type Channel = "email" | "chat" | "phone"
const QUEUE: { id: string; subject: string; customer: string; channel: Channel; waiting: string; priority: "Urgent" | "High" }[] = [
  { id: "#18342", subject: "Charged twice for annual plan", customer: "Copperline", channel: "email", waiting: "42m", priority: "Urgent" },
  { id: "#18339", subject: "SSO login loop after IdP change", customer: "Mosaic Health", channel: "chat", waiting: "28m", priority: "Urgent" },
  { id: "#18335", subject: "Export stuck at 99%", customer: "Tidepool", channel: "email", waiting: "1h 12m", priority: "High" },
  { id: "#18331", subject: "Need invoice with VAT number", customer: "Fjord AS", channel: "phone", waiting: "1h 40m", priority: "High" },
  { id: "#18330", subject: "Webhook signatures failing", customer: "Brightwave", channel: "chat", waiting: "2h 05m", priority: "High" },
]
const CHANNEL_ICON: Record<Channel, React.ReactNode> = { email: <Mail className="size-3.5" />, chat: <MessageCircle className="size-3.5" />, phone: <Phone className="size-3.5" /> }

export default function DashboardSupport() {
  const [channel, setChannel] = React.useState("all")
  const queue = QUEUE.filter((q) => channel === "all" || q.channel === channel)

  return (
    <div className="min-h-svh bg-background">
      <div className="mx-auto flex max-w-7xl flex-col gap-5 p-4 sm:p-6 lg:p-8">
        <header className="flex flex-col gap-3 sm:flex-row sm:items-end sm:justify-between">
          <div>
            <p className="flex items-center gap-2 text-sm text-muted-foreground"><StatusDot tone="success" pulse size="sm" /> 14 agents online · 3 in queue</p>
            <h1 className="mt-1 text-2xl font-semibold tracking-tight">Support overview</h1>
          </div>
          <SegmentedControl aria-label="Channel" value={channel} onChange={setChannel} size="sm">
            <SegmentedControlItem value="all">All channels</SegmentedControlItem>
            <SegmentedControlItem value="email">Email</SegmentedControlItem>
            <SegmentedControlItem value="chat">Chat</SegmentedControlItem>
            <SegmentedControlItem value="phone">Phone</SegmentedControlItem>
          </SegmentedControl>
        </header>

        <div className="grid grid-cols-2 gap-3 lg:grid-cols-4">
          {STATUSES.map((s) => (
            <div key={s.label} className="flex items-center gap-3 rounded-xl border bg-card p-4 shadow-xs">
              <span className={cn("flex size-10 shrink-0 items-center justify-center rounded-xl [&_svg]:size-5", s.tone)}>{s.icon}</span>
              <div className="min-w-0">
                <p className="truncate text-xs text-muted-foreground">{s.label}</p>
                <p className="text-2xl font-semibold tabular-nums tracking-tight">{s.count}</p>
              </div>
            </div>
          ))}
        </div>

        <div className="grid gap-5 lg:grid-cols-[minmax(0,1.7fr)_minmax(0,1fr)]">
          <section className="rounded-xl border bg-card p-5 shadow-xs">
            <div className="flex flex-wrap gap-x-8 gap-y-2">
              <div>
                <h2 className="text-sm font-medium text-muted-foreground">First response</h2>
                <p className="text-xl font-semibold tabular-nums tracking-tight">11.4 min <span className="text-xs font-medium text-success">−18%</span></p>
              </div>
              <div>
                <h2 className="text-sm font-medium text-muted-foreground">Time to resolution</h2>
                <p className="text-xl font-semibold tabular-nums tracking-tight">4.6 h <span className="text-xs font-medium text-success">−7%</span></p>
              </div>
            </div>
            <LineChart
              className="mt-4"
              data={RESPONSE}
              index="t"
              series={[{ key: "first", label: "First response (min)" }, { key: "resolution", label: "Resolution (h)", color: "var(--color-chart-2)" }]}
              height={240}
              legendPosition="top"
              xFormat={(v) => (v.includes("pm") ? "" : v)}
            />
          </section>
          <section className="flex flex-col items-center rounded-xl border bg-card p-5 shadow-xs">
            <h2 className="flex items-center gap-1.5 self-start text-sm font-medium text-muted-foreground"><Smile className="size-4" /> Customer satisfaction</h2>
            <Gauge
              className="mt-3"
              value={94}
              min={0}
              max={100}
              variant="needle"
              valueFormat={(n) => \`\${Math.round(n)}%\`}
              label="1,284 ratings this week"
              thresholds={[
                { value: 0, color: "var(--color-destructive)", label: "Poor" },
                { value: 70, color: "var(--color-warning)", label: "Okay" },
                { value: 85, color: "var(--color-success)", label: "Great" },
              ]}
              size={220}
            />
            <div className="mt-auto w-full pt-4">
              <div className="mb-2 flex items-center justify-between text-xs">
                <span className="font-medium">SLA, last 30 days</span>
                <span className="text-muted-foreground">96.8% met</span>
              </div>
              <Tracker data={SLA} height={28} statusLabels={{ operational: "Met", degraded: "Partly met", outage: "Breached" }} aria-label="SLA compliance by day" />
            </div>
          </section>
        </div>

        <div className="grid gap-5 lg:grid-cols-[minmax(0,1fr)_minmax(0,1.4fr)]">
          <section className="rounded-xl border bg-card shadow-xs">
            <h2 className="px-5 pt-5 text-base font-semibold tracking-tight">Agents</h2>
            <ul className="mt-2 divide-y">
              {AGENTS.map((a) => (
                <li key={a.name} className="flex items-center gap-3 px-5 py-3 text-sm">
                  <Avatar name={a.name} size="sm" status={a.status} />
                  <span className="min-w-0 flex-1 truncate font-medium">{a.name}</span>
                  <span className="w-14 text-right tabular-nums text-muted-foreground" title="Solved">{a.solved}<span className="text-xs"> sol.</span></span>
                  <span className="w-12 text-right tabular-nums">{a.csat}%</span>
                  <span className="hidden w-10 text-right text-xs tabular-nums text-muted-foreground sm:block">{a.frt}</span>
                </li>
              ))}
            </ul>
          </section>
          <section className="rounded-xl border bg-card shadow-xs">
            <div className="flex items-center justify-between px-5 pt-5">
              <h2 className="flex items-center gap-2 text-base font-semibold tracking-tight"><AlarmClock className="size-4 text-destructive" /> Needs attention</h2>
              <Badge variant="destructive" size="sm">{queue.length} breaching soon</Badge>
            </div>
            <ul className="mt-2 divide-y">
              {queue.map((q) => (
                <li key={q.id} className="flex items-center gap-3 px-5 py-3">
                  <span className="flex size-7 shrink-0 items-center justify-center rounded-md bg-muted text-muted-foreground">{CHANNEL_ICON[q.channel]}</span>
                  <div className="min-w-0 flex-1">
                    <p className="truncate text-sm font-medium">{q.subject}</p>
                    <p className="text-xs text-muted-foreground"><span className="font-mono">{q.id}</span> · {q.customer}</p>
                  </div>
                  <Badge variant={q.priority === "Urgent" ? "destructive" : "warning"} size="sm" className="hidden sm:inline-flex">{q.priority}</Badge>
                  <span className="w-14 text-right text-xs tabular-nums text-muted-foreground">{q.waiting}</span>
                </li>
              ))}
              {!queue.length ? <li className="px-5 py-10 text-center text-sm text-muted-foreground">Nothing urgent on this channel.</li> : null}
            </ul>
          </section>
        </div>
      </div>
    </div>
  )
}
`;export{e as default};