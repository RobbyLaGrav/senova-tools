var e=`// SPDX-License-Identifier: MIT
// Copyright (c) 2026 Senova Systems LLC and contributors
"use client"
import * as React from "react"
import { Clock, Fuel, Navigation, Phone, Route, Send, Timer, Truck } from "@/components/ui/icons"
import { Button as AriaButton } from "react-aria-components"
import { AvatarGroup } from "@/components/ui/avatar"
import { Badge } from "@/components/ui/badge"
import { Button } from "@/components/ui/button"
import { Tabs, TabList, Tab } from "@/components/ui/tabs"
import { Toaster, toast } from "@/components/ui/toast"
import { ConfirmPopover } from "@/components/ui/confirm-popover"
import { cn } from "@/lib/utils"
import type { Meta } from "@/lib/meta"

export const meta = {
  title: "Route planner: stops, ETAs and stylised map",
  description: "A day route planner for field crews: crew tabs, an ordered stop list with arrival windows and status, and a stylised SVG map with the route and numbered pins.",
  category: "CRM",
  tags: ["crm", "routes", "map", "dispatch", "field service", "eta", "stops", "logistics"],
  agent: "Use for /routes. Replace ROUTES (stops with x/y in a 0–100 map space). The map is pure SVG, no tiles; swap in a real map SDK if you need streets. Selecting a stop highlights its pin.",
  height: 760,
} satisfies Meta

type StopStatus = "done" | "enroute" | "next" | "later"

interface Stop { id: string; client: string; address: string; window: string; eta: string; duration: string; x: number; y: number; status: StopStatus; note?: string }
interface RouteDef { id: string; crew: string; members: string[]; van: string; color: string; miles: number; drive: string; stops: Stop[] }

const ROUTES: RouteDef[] = [
  {
    id: "a", crew: "Crew A", members: ["Lucía Ortega", "Ken Adeyemi"], van: "Van 2", color: "var(--color-chart-1)", miles: 38.4, drive: "1h 52m",
    stops: [
      { id: "a1", client: "Sofia Marchetti", address: "4512 Avenue F", window: "8:00–9:00", eta: "8:12", duration: "2h 30m", x: 76, y: 50, status: "done" },
      { id: "a2", client: "Noah Fischer", address: "1802 Kenwood Ave", window: "11:00–12:00", eta: "11:04", duration: "3h", x: 62, y: 28, status: "enroute", note: "Gate code 2210" },
      { id: "a3", client: "Rachel Kim", address: "1408 Rockcliff Rd", window: "14:30–15:30", eta: "14:41", duration: "2h 30m", x: 36, y: 22, status: "next", note: "First visit · 2 dogs" },
      { id: "a4", client: "Fieldnote Yoga", address: "1100 E 6th St", window: "18:00–18:30", eta: "17:58", duration: "1h 30m", x: 18, y: 46, status: "later" },
    ],
  },
  {
    id: "b", crew: "Crew B", members: ["Marisol Vega", "Jamal Carter", "Ivy Tran"], van: "Van 1", color: "var(--color-chart-2)", miles: 24.1, drive: "1h 08m",
    stops: [
      { id: "b1", client: "Oakridge Apts · 2C", address: "2200 Oakridge Dr", window: "8:00–8:30", eta: "8:05", duration: "4h", x: 36, y: 64, status: "done" },
      { id: "b2", client: "Oakridge Apts · 4B", address: "2200 Oakridge Dr", window: "12:30–13:00", eta: "12:20", duration: "3h", x: 37, y: 66, status: "enroute" },
      { id: "b3", client: "Grant & Hale Realty", address: "3801 N Lamar Blvd", window: "16:00–17:00", eta: "16:15", duration: "1h 30m", x: 42, y: 34, status: "next" },
    ],
  },
  {
    id: "c", crew: "Crew C", members: ["Oscar Ruiz", "Hana Sato"], van: "Van 3", color: "var(--color-chart-4)", miles: 61.7, drive: "2h 31m",
    stops: [
      { id: "c1", client: "Cedar & Stone · Lot 12", address: "Founders Ridge, Dripping Springs", window: "7:30–8:00", eta: "7:42", duration: "6h", x: 6, y: 82, status: "enroute", note: "Bring shop vac + ladders" },
      { id: "c2", client: "Lucas Moreau", address: "1900 Simond Ave", window: "15:00–16:00", eta: "15:20", duration: "2h 30m", x: 74, y: 18, status: "later" },
    ],
  },
]

const STATUS: Record<StopStatus, { label: string; variant: "success" | "info" | "soft" | "outline" }> = {
  done: { label: "Completed", variant: "success" },
  enroute: { label: "On site", variant: "info" },
  next: { label: "Next", variant: "soft" },
  later: { label: "Scheduled", variant: "outline" },
}

const HQ = { x: 58, y: 70 }

const legLength = (pts: { x: number; y: number }[]) => pts.slice(1).reduce((t, p, i) => t + Math.hypot(p.x - pts[i]!.x, p.y - pts[i]!.y), 0)

/** Keeps finished and on-site stops in place and re-orders the rest nearest-first; ETAs and statuses stay with their slot. */
function optimise(route: RouteDef): RouteDef {
  const fixed = route.stops.filter((s) => s.status === "done" || s.status === "enroute")
  const rest = route.stops.filter((s) => !fixed.includes(s))
  const ordered: Stop[] = []
  let at: { x: number; y: number } = fixed[fixed.length - 1] ?? HQ
  const pool = [...rest]
  while (pool.length) {
    pool.sort((a, b) => Math.hypot(a.x - at.x, a.y - at.y) - Math.hypot(b.x - at.x, b.y - at.y))
    at = pool.shift()!
    ordered.push(at as Stop)
  }
  const slots = rest.map((s) => ({ eta: s.eta, status: s.status }))
  const stops = [...fixed, ...ordered.map((s, i) => ({ ...s, ...slots[i]! }))]
  const before = legLength([HQ, ...route.stops])
  const after = legLength([HQ, ...stops])
  return { ...route, stops, miles: Math.round(route.miles * (after / before) * 10) / 10 }
}

function MapView({ route, selected, onSelect }: { route: RouteDef; selected: string | null; onSelect: (id: string) => void }) {
  const pts = [HQ, ...route.stops]
  const path = pts.map((p, i) => {
    if (i === 0) return \`M\${p.x},\${p.y}\`
    const prev = pts[i - 1]!
    const cx = (prev.x + p.x) / 2 + (i % 2 ? 6 : -6)
    const cy = (prev.y + p.y) / 2 + (i % 2 ? -5 : 5)
    return \`Q\${cx},\${cy} \${p.x},\${p.y}\`
  }).join(" ")
  const doneIdx = route.stops.findIndex((s) => s.status !== "done")
  return (
    <div className="relative h-full min-h-[340px] w-full overflow-hidden rounded-xl border bg-muted/40">
      <svg viewBox="0 0 100 100" preserveAspectRatio="none" className="absolute inset-0 size-full" aria-hidden>
        <defs>
          <pattern id="mr-blocks" width="8" height="8" patternUnits="userSpaceOnUse">
            <rect width="8" height="8" className="fill-background" />
            <rect x="0.6" y="0.6" width="6.8" height="6.8" rx="0.6" className="fill-muted" />
          </pattern>
        </defs>
        <rect width="100" height="100" fill="url(#mr-blocks)" />
        {/* river */}
        <path d="M-5,52 C15,48 25,60 40,56 S65,44 80,52 S100,58 110,54" className="fill-none stroke-info/30" strokeWidth="4" />
        {/* parks */}
        <ellipse cx="24" cy="30" rx="9" ry="6" className="fill-success/15" />
        <ellipse cx="84" cy="78" rx="10" ry="7" className="fill-success/15" />
        {/* highways */}
        <path d="M70,-5 L62,40 L60,105" className="fill-none stroke-warning/50" strokeWidth="1.6" />
        <path d="M-5,74 C30,70 60,78 105,72" className="fill-none stroke-warning/40" strokeWidth="1.2" />
        <path d="M30,-5 L36,105" className="fill-none stroke-foreground/10" strokeWidth="1" />
        {/* route */}
        <path d={path} fill="none" stroke={route.color} strokeOpacity="0.25" strokeWidth="2.6" strokeLinecap="round" vectorEffect="non-scaling-stroke" style={{ strokeWidth: 9 }} />
        <path d={path} fill="none" stroke={route.color} strokeWidth="1" strokeDasharray="0" vectorEffect="non-scaling-stroke" style={{ strokeWidth: 3.5 }} />
      </svg>
      {/* HQ pin */}
      <div className="absolute -translate-x-1/2 -translate-y-1/2" style={{ left: \`\${HQ.x}%\`, top: \`\${HQ.y}%\` }}>
        <span className="flex items-center gap-1 rounded-full bg-foreground px-2 py-1 text-[10px] font-semibold text-background shadow-md"><Truck className="size-3" />HQ</span>
      </div>
      {route.stops.map((s, i) => {
        const active = selected === s.id
        return (
          <AriaButton
            key={s.id}
            onPress={() => onSelect(s.id)}
            aria-label={\`Stop \${i + 1}: \${s.client}\`}
            className={cn("absolute z-[1] -translate-x-1/2 -translate-y-full outline-none transition-transform data-[hovered]:scale-110 data-[focus-visible]:scale-110", active && "z-[2] scale-125")}
            style={{ left: \`\${s.x}%\`, top: \`\${s.y}%\` }}
          >
            <span
              className={cn("flex size-7 items-center justify-center rounded-full rounded-br-none rotate-45 text-xs font-bold text-white shadow-lg ring-2 ring-background", s.status === "done" && "opacity-60")}
              style={{ background: route.color }}
            >
              <span className="-rotate-45">{i + 1}</span>
            </span>
          </AriaButton>
        )
      })}
      {doneIdx >= 0 ? (
        <div className="absolute bottom-3 left-3 right-3 flex items-center gap-3 rounded-xl border bg-background/90 p-3 shadow-lg backdrop-blur sm:right-auto">
          <span className="relative flex size-9 items-center justify-center rounded-full bg-info/12 text-info"><Navigation className="size-4" /><span className="absolute inset-0 animate-ping-slow rounded-full bg-info/20" /></span>
          <div className="min-w-0 text-sm">
            <div className="font-medium">{route.van} · at stop {doneIdx + 1}</div>
            <div className="truncate text-xs text-muted-foreground">Running 4 min ahead of schedule</div>
          </div>
        </div>
      ) : null}
    </div>
  )
}

export default function CrmMapRoutes() {
  const [routes, setRoutes] = React.useState(ROUTES)
  const [routeId, setRouteId] = React.useState("a")
  const route = routes.find((r) => r.id === routeId)!
  const [selected, setSelected] = React.useState<string | null>("a3")
  const [optimisedAt, setOptimisedAt] = React.useState("6:40 AM")
  const [optimising, setOptimising] = React.useState(false)
  const [sentAt, setSentAt] = React.useState<string | null>(null)
  const reoptimise = () => {
    setOptimising(true)
    window.setTimeout(() => {
      const next = routes.map(optimise)
      const saved = routes.reduce((t, r) => t + r.miles, 0) - next.reduce((t, r) => t + r.miles, 0)
      setRoutes(next)
      setOptimising(false)
      setOptimisedAt("just now")
      setSentAt(null)
      toast.success(saved > 0.05 ? \`Routes re-optimised · \${saved.toFixed(1)} mi saved\` : "Routes re-optimised", { description: saved > 0.05 ? "Remaining stops re-ordered nearest-first." : "Every route is already in the shortest order." })
    }, 800)
  }

  return (
    <div className="flex min-h-[760px] flex-col bg-background text-foreground">
      <header className="flex flex-wrap items-center gap-3 border-b px-4 py-3 sm:px-6">
        <div className="mr-auto">
          <h1 className="flex items-center gap-2 text-lg font-semibold tracking-tight"><Route className="size-5 text-primary" />Routes · Wednesday, Dec 2</h1>
          <p className="text-xs text-muted-foreground">{routes.reduce((s, r) => s + r.stops.length, 0)} stops across {routes.length} crews · optimised {optimisedAt}{sentAt ? \` · sent to crews \${sentAt}\` : ""}</p>
        </div>
        <Button variant="outline" size="sm" isPending={optimising} onPress={reoptimise}>Re-optimise</Button>
        <ConfirmPopover title="Send today’s routes?" description={\`Texts each crew lead their stops, ETAs and notes (\${routes.length} crews).\`} confirmLabel="Send" variant="default" placement="bottom end" onConfirm={() => { setSentAt("just now"); toast.success("Routes sent to 3 crews", { description: "Crew leads get an SMS with a link to their route." }) }}>
          <Button size="sm"><Send /> Send to crews</Button>
        </ConfirmPopover>
      </header>

      <div className="grid flex-1 gap-4 p-4 sm:p-6 lg:grid-cols-[380px_minmax(0,1fr)]">
        <div className="flex min-w-0 flex-col gap-4">
          <Tabs selectedKey={routeId} onSelectionChange={(k) => { setRouteId(String(k)); setSelected(null) }}>
            <TabList aria-label="Crew route">
              {routes.map((r) => (
                <Tab key={r.id} id={r.id} count={r.stops.length}>
                  <span className="size-2 rounded-full" style={{ background: r.color }} />
                  {r.crew}
                </Tab>
              ))}
            </TabList>
          </Tabs>

          <div className="flex items-center gap-3 rounded-xl border bg-card p-3">
            <AvatarGroup people={route.members.map((m) => ({ name: m }))} size="sm" />
            <div className="min-w-0 flex-1 text-sm">
              <div className="truncate font-medium">{route.members.join(", ")}</div>
              <div className="text-xs text-muted-foreground">{route.van}</div>
            </div>
            <Button variant="ghost" size="icon-sm" aria-label="Call crew" onPress={() => toast(\`Calling \${route.members[0]}…\`, { description: \`\${route.crew} lead · \${route.van}\` })}><Phone /></Button>
          </div>

          <div className="grid grid-cols-3 gap-2 text-center">
            {[{ i: <Navigation />, l: "Distance", v: \`\${route.miles} mi\` }, { i: <Timer />, l: "Driving", v: route.drive }, { i: <Fuel />, l: "Fuel est.", v: \`$\${(route.miles * 0.21).toFixed(2)}\` }].map((s) => (
              <div key={s.l} className="rounded-lg bg-muted/50 px-2 py-2">
                <div className="flex items-center justify-center gap-1 text-[11px] text-muted-foreground [&_svg]:size-3">{s.i}{s.l}</div>
                <div className="text-sm font-semibold tabular-nums">{s.v}</div>
              </div>
            ))}
          </div>

          <ol className="relative flex flex-col">
            {route.stops.map((s, i) => {
              const active = selected === s.id
              return (
                <li key={s.id} className="relative pb-3 pl-10 last:pb-0">
                  {i < route.stops.length - 1 ? <span aria-hidden className="absolute bottom-0 left-[13px] top-8 w-0.5 rounded-full" style={{ background: route.color, opacity: s.status === "done" ? 0.8 : 0.25 }} /> : null}
                  <span className="absolute left-0 top-2.5 flex size-7 items-center justify-center rounded-full text-xs font-bold text-white" style={{ background: route.color, opacity: s.status === "done" ? 0.6 : 1 }}>{i + 1}</span>
                  <AriaButton
                    onPress={() => setSelected(s.id)}
                    className={cn("w-full rounded-xl border bg-card p-3 text-left outline-none transition-[border-color,box-shadow] data-[hovered]:border-foreground/20 data-[focus-visible]:ring-2 data-[focus-visible]:ring-ring", active && "border-primary shadow-[0_0_0_1px_var(--color-primary)]")}
                  >
                    <div className="flex items-start gap-2">
                      <div className="min-w-0 flex-1">
                        <div className={cn("truncate text-sm font-medium", s.status === "done" && "text-muted-foreground")}>{s.client}</div>
                        <div className="truncate text-xs text-muted-foreground">{s.address}</div>
                      </div>
                      <Badge size="sm" variant={STATUS[s.status].variant}>{STATUS[s.status].label}</Badge>
                    </div>
                    <div className="mt-2 flex flex-wrap items-center gap-x-3 gap-y-1 text-xs text-muted-foreground">
                      <span className="inline-flex items-center gap-1"><Clock className="size-3" />Window {s.window}</span>
                      <span className="font-medium tabular-nums text-foreground">ETA {s.eta}</span>
                      <span>{s.duration} on site</span>
                    </div>
                    {s.note && active ? <div className="mt-2 rounded-md bg-warning/12 px-2 py-1 text-xs text-warning-foreground dark:text-warning">{s.note}</div> : null}
                  </AriaButton>
                </li>
              )
            })}
          </ol>
        </div>

        <div className="min-h-[360px] lg:min-h-0">
          <MapView route={route} selected={selected} onSelect={setSelected} />
        </div>
      </div>
      <Toaster />
    </div>
  )
}
`;export{e as default};