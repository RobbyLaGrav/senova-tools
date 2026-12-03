var e=`// SPDX-License-Identifier: MIT
// Copyright (c) 2026 Senova Systems LLC and contributors
"use client"
import * as React from "react"
import { CreditCard, LogIn, Pause, Play, ShoppingCart, AlertTriangle as TriangleAlert, UserPlus, Zap } from "@/components/ui/icons"
import { StatusDot } from "@/components/ui/status-dot"
import { Sparkline } from "@/components/ui/sparkline"
import { Button } from "@/components/ui/button"
import { Badge } from "@/components/ui/badge"
import { cn } from "@/lib/utils"
import type { Meta } from "@/lib/meta"

export const meta = {
  title: "Dashboard: real-time activity",
  description: "Live operations view: ticking counters, a rolling requests-per-second chart, regional status dots and a streaming event log that prepends new events every second, with pause and resume.",
  category: "Dashboard",
  tags: ["realtime", "live", "streaming", "events", "monitoring", "websocket", "status"],
  agent: "Use for live ops, launches and incident rooms. The setInterval simulator stands in for a WebSocket or SSE stream: replace \`tick\` with your subscription and push events into state. Pause stops updates.",
  height: 860,
} satisfies Meta

type Kind = "signup" | "purchase" | "login" | "error" | "upgrade"

interface LiveEvent {
  id: number
  kind: Kind
  text: string
  meta: string
  at: string
}

const KIND: Record<Kind, { icon: React.ReactNode; tone: string; label: string }> = {
  signup: { icon: <UserPlus />, tone: "bg-info/12 text-info", label: "Signup" },
  purchase: { icon: <ShoppingCart />, tone: "bg-success/12 text-success", label: "Purchase" },
  login: { icon: <LogIn />, tone: "bg-muted text-muted-foreground", label: "Login" },
  error: { icon: <TriangleAlert />, tone: "bg-destructive/10 text-destructive", label: "Error" },
  upgrade: { icon: <CreditCard />, tone: "bg-primary/10 text-primary", label: "Upgrade" },
}

const SAMPLES: { kind: Kind; text: string; meta: string }[] = [
  { kind: "purchase", text: "Order #48211 · $129.00", meta: "Portland, US" },
  { kind: "signup", text: "hana@tidepool.dev created an account", meta: "Tokyo, JP" },
  { kind: "login", text: "felix@grant.studio signed in", meta: "Austin, US" },
  { kind: "upgrade", text: "Mosaic Health upgraded to Business", meta: "+$1,200 MRR" },
  { kind: "purchase", text: "Order #48212 · $64.50", meta: "Berlin, DE" },
  { kind: "error", text: "POST /v1/checkout returned 502", meta: "eu-west-1" },
  { kind: "signup", text: "ida@fjord.no created an account", meta: "Oslo, NO" },
  { kind: "purchase", text: "Order #48213 · $312.00", meta: "London, UK" },
  { kind: "login", text: "omar@brightwave.com signed in", meta: "Chicago, US" },
]

const REGIONS = [
  { name: "us-east-1", latency: 42, status: "success" as const },
  { name: "us-west-2", latency: 58, status: "success" as const },
  { name: "eu-west-1", latency: 131, status: "warning" as const },
  { name: "ap-northeast-1", latency: 77, status: "success" as const },
  { name: "sa-east-1", latency: 96, status: "success" as const },
]

const INITIAL_RPS = [812, 840, 795, 860, 902, 880, 915, 948, 930, 961, 990, 1012, 984, 1030, 1066, 1041, 1088, 1102, 1075, 1120, 1134, 1098, 1150, 1172, 1160, 1190, 1214, 1198, 1236, 1250]

const clock = (d: Date) => d.toLocaleTimeString("en-US", { hour12: false })

export default function DashboardRealtime() {
  const [running, setRunning] = React.useState(true)
  const [online, setOnline] = React.useState(1284)
  const [revenue, setRevenue] = React.useState(48210)
  const [orders, setOrders] = React.useState(392)
  const [rps, setRps] = React.useState(INITIAL_RPS)
  const [events, setEvents] = React.useState<LiveEvent[]>(() =>
    SAMPLES.slice(0, 6).map((s, i) => ({ ...s, id: i, at: \`15:0\${9 - i}:\${String(12 + i * 7).padStart(2, "0")}\` })),
  )
  const seq = React.useRef(100)

  React.useEffect(() => {
    if (!running) return
    const tick = () => {
      const n = seq.current++
      const s = SAMPLES[n % SAMPLES.length]
      const wobble = Math.round(Math.sin(n * 1.7) * 18 + Math.cos(n * 0.6) * 9)
      setOnline((v) => Math.max(900, v + wobble))
      setRps((r) => [...r.slice(1), Math.max(600, r[r.length - 1] + wobble * 3)])
      if (s.kind === "purchase") {
        setOrders((o) => o + 1)
        setRevenue((v) => v + 40 + (n % 7) * 23)
      }
      setEvents((e) => [{ ...s, id: n, at: clock(new Date()) }, ...e].slice(0, 14))
    }
    const t = setInterval(tick, 1200)
    return () => clearInterval(t)
  }, [running])

  const current = rps[rps.length - 1]

  return (
    <div className="min-h-svh bg-background">
      <div className="mx-auto flex max-w-7xl flex-col gap-5 p-4 sm:p-6 lg:p-8">
        <header className="flex flex-col gap-3 sm:flex-row sm:items-center sm:justify-between">
          <div className="flex items-center gap-3">
            <span className="relative flex size-10 items-center justify-center rounded-xl bg-primary/10 text-primary"><Zap className="size-5" /></span>
            <div>
              <h1 className="text-xl font-semibold tracking-tight">Live</h1>
              <p className="flex items-center gap-2 text-sm text-muted-foreground">
                <StatusDot tone={running ? "success" : "neutral"} pulse={running} size="sm" />
                {running ? "Streaming from 5 regions" : "Paused"}
              </p>
            </div>
          </div>
          <Button variant="outline" size="sm" onPress={() => setRunning((r) => !r)}>
            {running ? <><Pause /> Pause stream</> : <><Play /> Resume</>}
          </Button>
        </header>

        <div className="grid grid-cols-2 gap-3 lg:grid-cols-4">
          {[
            { label: "Users online", value: online.toLocaleString(), note: "right now" },
            { label: "Requests / sec", value: current.toLocaleString(), note: "p95 84 ms" },
            { label: "Orders today", value: orders.toLocaleString(), note: "since 00:00 UTC" },
            { label: "Revenue today", value: \`$\${revenue.toLocaleString()}\`, note: "gross" },
          ].map((k) => (
            <div key={k.label} className="rounded-xl border bg-card p-4 shadow-xs">
              <p className="flex items-center gap-1.5 text-xs font-medium text-muted-foreground">
                {running ? <span className="size-1.5 animate-pulse rounded-full bg-success" /> : null}
                {k.label}
              </p>
              <p key={k.value} className="mt-2 animate-fade-in text-2xl font-semibold tabular-nums tracking-tight sm:text-3xl">{k.value}</p>
              <p className="mt-1 text-xs text-muted-foreground">{k.note}</p>
            </div>
          ))}
        </div>

        <div className="grid gap-5 lg:grid-cols-[minmax(0,1.5fr)_minmax(0,1fr)]">
          <div className="flex min-w-0 flex-col gap-5">
            <section className="rounded-xl border bg-card p-5 shadow-xs">
              <div className="flex items-center justify-between">
                <h2 className="text-sm font-semibold">Throughput</h2>
                <span className="text-xs text-muted-foreground">Last 30 ticks</span>
              </div>
              <Sparkline className="mt-5 block" data={rps} type="bar" width="100%" height={150} includeZero label="Requests per second" />
            </section>
            <section className="rounded-xl border bg-card p-5 shadow-xs">
              <h2 className="text-sm font-semibold">Regions</h2>
              <ul className="mt-3 grid gap-2 sm:grid-cols-2">
                {REGIONS.map((r) => (
                  <li key={r.name} className="flex items-center gap-3 rounded-lg border px-3 py-2.5">
                    <StatusDot tone={r.status} pulse={r.status === "warning"} aria-label={r.status === "success" ? "Healthy" : "Degraded"} />
                    <span className="flex-1 font-mono text-xs">{r.name}</span>
                    <span className={cn("text-xs tabular-nums", r.status === "warning" ? "text-warning" : "text-muted-foreground")}>{r.latency} ms</span>
                  </li>
                ))}
              </ul>
            </section>
          </div>

          <section className="flex min-w-0 flex-col rounded-xl border bg-card shadow-xs">
            <div className="flex items-center justify-between border-b px-5 py-4">
              <h2 className="text-sm font-semibold">Event stream</h2>
              <Badge variant={running ? "success" : "secondary"} dot size="sm">{running ? "Live" : "Paused"}</Badge>
            </div>
            <ol aria-live="polite" aria-relevant="additions" className="max-h-[520px] flex-1 divide-y overflow-hidden">
              {events.map((e, i) => (
                <li key={e.id} className={cn("flex items-center gap-3 px-5 py-2.5", i === 0 && running && "animate-slide-in-top bg-primary/[0.03]")}>
                  <span className={cn("flex size-7 shrink-0 items-center justify-center rounded-lg [&_svg]:size-3.5", KIND[e.kind].tone)}>{KIND[e.kind].icon}</span>
                  <div className="min-w-0 flex-1">
                    <p className="truncate text-sm">{e.text}</p>
                    <p className="text-xs text-muted-foreground">{KIND[e.kind].label} · {e.meta}</p>
                  </div>
                  <time className="shrink-0 font-mono text-[11px] text-muted-foreground">{e.at}</time>
                </li>
              ))}
            </ol>
          </section>
        </div>
      </div>
    </div>
  )
}
`;export{e as default};