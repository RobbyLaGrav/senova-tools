var e=`// SPDX-License-Identifier: MIT
// Copyright (c) 2026 Senova Systems LLC and contributors
"use client"
import * as React from "react"
import { Battery, BatteryLow, BatteryLow as BatteryWarning, Cpu, Droplets, Gauge as GaugeIcon, MapPin, Plus, RefreshCw, Thermometer, Wifi, WifiOff, Wind } from "@/components/ui/icons"
import { Sparkline } from "@/components/ui/sparkline"
import { StatusDot } from "@/components/ui/status-dot"
import { Badge } from "@/components/ui/badge"
import { Button } from "@/components/ui/button"
import { Toaster, toast } from "@/components/ui/toast"
import { SearchField } from "@/components/ui/search-field"
import { Dialog, DialogContent, DialogHeader, DialogTitle, DialogDescription, DialogFooter } from "@/components/ui/dialog"
import { TextField } from "@/components/ui/text-field"
import { Select, SelectItem } from "@/components/ui/select"
import { SegmentedControl, SegmentedControlItem } from "@/components/ui/segmented-control"
import { cn } from "@/lib/utils"
import type { Meta } from "@/lib/meta"

export const meta = {
  title: "Dashboard: IoT device fleet",
  description: "Device fleet monitor: online/warning/offline summary, a filterable grid of sensor cards with live readings, 24-hour sparklines, battery and signal, plus firmware rollout status.",
  category: "Dashboard",
  tags: ["iot", "devices", "sensors", "fleet", "monitoring", "telemetry", "hardware"],
  agent: "Use for hardware fleets, smart buildings and cold-chain monitoring. Replace DEVICES with telemetry; status filter and search are client-side. Readings use the device's unit and the sparkline its last 24 samples.",
  height: 900,
} satisfies Meta

type Status = "online" | "warning" | "offline"

interface Device {
  id: string
  name: string
  location: string
  kind: "temperature" | "humidity" | "air" | "pressure"
  reading: number
  unit: string
  status: Status
  battery: number
  signal: number
  history: number[]
  note?: string
}

const wave = (base: number, amp: number, seed: number) => Array.from({ length: 24 }, (_, i) => Math.round((base + Math.sin(i / 3 + seed) * amp + Math.cos(i / 5 + seed * 2) * amp * 0.4) * 10) / 10)

const DEVICES: Device[] = [
  { id: "TMP-0141", name: "Cold room A", location: "Warehouse · Bay 3", kind: "temperature", reading: 2.4, unit: "°C", status: "online", battery: 82, signal: 4, history: wave(2.5, 0.4, 1) },
  { id: "TMP-0142", name: "Cold room B", location: "Warehouse · Bay 4", kind: "temperature", reading: 7.9, unit: "°C", status: "warning", battery: 64, signal: 3, history: [...wave(3, 0.5, 2).slice(0, 16), 4.2, 5.1, 5.8, 6.4, 6.9, 7.3, 7.6, 7.9], note: "Above 6 °C for 22 min" },
  { id: "HUM-0310", name: "Server room", location: "HQ · Floor 2", kind: "humidity", reading: 44, unit: "%", status: "online", battery: 91, signal: 4, history: wave(45, 2, 3) },
  { id: "AIR-0077", name: "Open office", location: "HQ · Floor 3", kind: "air", reading: 612, unit: "ppm", status: "online", battery: 47, signal: 3, history: wave(580, 70, 4) },
  { id: "PRS-0021", name: "Boiler loop", location: "Plant · Utility", kind: "pressure", reading: 1.8, unit: "bar", status: "online", battery: 76, signal: 2, history: wave(1.8, 0.1, 5) },
  { id: "TMP-0150", name: "Loading dock", location: "Warehouse · Dock 1", kind: "temperature", reading: 11.2, unit: "°C", status: "offline", battery: 6, signal: 0, history: [...wave(11, 1, 6).slice(0, 14), 0, 0, 0, 0, 0, 0, 0, 0, 0, 0].filter(Boolean), note: "Last seen 3 h ago" },
  { id: "HUM-0318", name: "Greenhouse", location: "Campus · North", kind: "humidity", reading: 71, unit: "%", status: "online", battery: 58, signal: 3, history: wave(70, 4, 7) },
  { id: "AIR-0081", name: "Meeting room Kestrel", location: "HQ · Floor 3", kind: "air", reading: 1240, unit: "ppm", status: "warning", battery: 88, signal: 4, history: [...wave(700, 60, 8).slice(0, 18), 880, 960, 1050, 1120, 1190, 1240], note: "Ventilate: CO₂ high" },
]

const KIND_ICON = { temperature: <Thermometer />, humidity: <Droplets />, air: <Wind />, pressure: <GaugeIcon /> }
const STATUS_TONE = { online: "success", warning: "warning", offline: "destructive" } as const

function BatteryIcon({ level }: { level: number }) {
  if (level < 15) return <BatteryWarning className="size-3.5 text-destructive" />
  if (level < 40) return <BatteryLow className="size-3.5 text-warning" />
  return <Battery className="size-3.5" />
}

function Bars({ level }: { level: number }) {
  return (
    <span className="flex items-end gap-px" aria-label={\`Signal \${level} of 4\`}>
      {[1, 2, 3, 4].map((b) => <span key={b} className={cn("w-0.5 rounded-sm", level >= b ? "bg-foreground/70" : "bg-muted-foreground/25")} style={{ height: 3 + b * 2 }} />)}
    </span>
  )
}

export default function DashboardIotDevices() {
  const [status, setStatus] = React.useState("all")
  const [query, setQuery] = React.useState("")
  const [devices, setDevices] = React.useState(DEVICES)
  const [draft, setDraft] = React.useState({ name: "", location: "", kind: "temperature" as Device["kind"] })
  const rows = devices.filter((d) => (status === "all" || d.status === status) && (d.name + d.id + d.location).toLowerCase().includes(query.toLowerCase()))
  const count = (s: Status) => devices.filter((d) => d.status === s).length

  return (
    <div className="min-h-svh bg-muted/30">
      <div className="mx-auto flex max-w-7xl flex-col gap-5 p-4 sm:p-6 lg:p-8">
        <header className="flex flex-col gap-4 lg:flex-row lg:items-end lg:justify-between">
          <div>
            <p className="flex items-center gap-1.5 text-sm text-muted-foreground"><Cpu className="size-4" /> Kestrel Sensors · Portland site</p>
            <h1 className="mt-1 text-2xl font-semibold tracking-tight">Devices</h1>
          </div>
          <div className="flex flex-wrap items-center gap-3">
            {(["online", "warning", "offline"] as Status[]).map((s) => (
              <span key={s} className="flex items-center gap-2 rounded-full border bg-card px-3 py-1.5 text-sm shadow-xs">
                <StatusDot tone={STATUS_TONE[s]} pulse={s === "warning"} size="sm" />
                <span className="font-semibold tabular-nums">{count(s)}</span>
                <span className="capitalize text-muted-foreground">{s}</span>
              </span>
            ))}
            <Dialog>
              <Button size="sm"><Plus /> Add device</Button>
              <DialogContent size="sm">
                {({ close }) => (
                  <form
                    className="flex flex-col gap-4"
                    onSubmit={(e) => {
                      e.preventDefault()
                      const unit = { temperature: "°C", humidity: "%", air: "ppm", pressure: "bar" }[draft.kind]
                      const base = { temperature: 4, humidity: 50, air: 600, pressure: 1.5 }[draft.kind]
                      const id = \`\${draft.kind.slice(0, 3).toUpperCase()}-0\${200 + devices.length}\`
                      setDevices((d) => [...d, { id, name: draft.name.trim(), location: draft.location.trim() || "Unassigned", kind: draft.kind, reading: base, unit, status: "online", battery: 100, signal: 4, history: wave(base, base * 0.05, devices.length) }])
                      setDraft({ name: "", location: "", kind: "temperature" })
                      close()
                      toast.success(\`\${draft.name.trim()} added\`, { description: \`\${id} is online and reporting.\` })
                    }}
                  >
                    <DialogHeader>
                      <DialogTitle>Add a device</DialogTitle>
                      <DialogDescription>Register a sensor so it appears in the fleet.</DialogDescription>
                    </DialogHeader>
                    <TextField label="Name" value={draft.name} onChange={(name) => setDraft((d) => ({ ...d, name }))} placeholder="Cold room C" isRequired autoFocus />
                    <TextField label="Location" value={draft.location} onChange={(location) => setDraft((d) => ({ ...d, location }))} placeholder="Warehouse · Bay 5" />
                    <Select label="Sensor type" selectedKey={draft.kind} onSelectionChange={(k) => setDraft((d) => ({ ...d, kind: k as Device["kind"] }))}>
                      <SelectItem id="temperature">Temperature</SelectItem>
                      <SelectItem id="humidity">Humidity</SelectItem>
                      <SelectItem id="air">Air quality</SelectItem>
                      <SelectItem id="pressure">Pressure</SelectItem>
                    </Select>
                    <DialogFooter>
                      <Button variant="outline" onPress={close}>Cancel</Button>
                      <Button type="submit" isDisabled={!draft.name.trim()}>Add device</Button>
                    </DialogFooter>
                  </form>
                )}
              </DialogContent>
            </Dialog>
          </div>
        </header>

        <div className="flex flex-col gap-3 sm:flex-row sm:items-center sm:justify-between">
          <SegmentedControl aria-label="Status filter" value={status} onChange={setStatus} size="sm">
            <SegmentedControlItem value="all">All {devices.length}</SegmentedControlItem>
            <SegmentedControlItem value="online">Online</SegmentedControlItem>
            <SegmentedControlItem value="warning">Warning</SegmentedControlItem>
            <SegmentedControlItem value="offline">Offline</SegmentedControlItem>
          </SegmentedControl>
          <SearchField aria-label="Search devices" placeholder="Search name, ID or location" value={query} onChange={setQuery} size="sm" className="sm:w-72" />
        </div>

        <div className="grid gap-4 sm:grid-cols-2 xl:grid-cols-4">
          {rows.map((d) => (
            <article key={d.id} className={cn("flex flex-col rounded-2xl border bg-card p-4 shadow-xs transition-shadow hover:shadow-md", d.status === "warning" && "border-warning/50", d.status === "offline" && "opacity-75")}>
              <div className="flex items-start gap-3">
                <span className={cn("flex size-9 shrink-0 items-center justify-center rounded-xl [&_svg]:size-4", d.status === "warning" ? "bg-warning/15 text-warning" : d.status === "offline" ? "bg-muted text-muted-foreground" : "bg-primary/10 text-primary")}>{KIND_ICON[d.kind]}</span>
                <div className="min-w-0 flex-1">
                  <h2 className="truncate text-sm font-semibold">{d.name}</h2>
                  <p className="flex items-center gap-1 truncate text-xs text-muted-foreground"><MapPin className="size-3 shrink-0" />{d.location}</p>
                </div>
                <StatusDot tone={STATUS_TONE[d.status]} aria-label={d.status} />
              </div>
              <div className="mt-4 flex items-end justify-between gap-3">
                <p className="text-3xl font-semibold tabular-nums tracking-tight">
                  {d.status === "offline" ? "—" : d.reading}
                  <span className="ml-0.5 text-sm font-normal text-muted-foreground">{d.status === "offline" ? "" : d.unit}</span>
                </p>
                <Sparkline data={d.history} width={96} height={36} color={d.status === "warning" ? "var(--color-warning)" : d.status === "offline" ? "var(--color-muted-foreground)" : "var(--color-chart-2)"} type="area" label={\`\${d.name}, last 24 hours\`} />
              </div>
              {d.note ? <Badge variant={d.status === "offline" ? "destructive" : "warning"} size="sm" className="mt-3">{d.note}</Badge> : <span className="mt-3 h-5 text-xs text-muted-foreground">Normal range</span>}
              <div className="mt-4 flex items-center justify-between border-t pt-3 text-xs text-muted-foreground">
                <span className="font-mono">{d.id}</span>
                <span className="flex items-center gap-3">
                  <span className="flex items-center gap-1"><BatteryIcon level={d.battery} />{d.battery}%</span>
                  {d.signal ? <Bars level={d.signal} /> : <WifiOff className="size-3.5 text-destructive" aria-label="No signal" />}
                </span>
              </div>
            </article>
          ))}
          {!rows.length ? <p className="col-span-full rounded-2xl border border-dashed p-10 text-center text-sm text-muted-foreground">No devices match these filters.</p> : null}
        </div>

        <section className="flex flex-col gap-4 rounded-2xl border bg-card p-5 shadow-xs md:flex-row md:items-center">
          <div className="flex items-center gap-3">
            <span className="flex size-10 items-center justify-center rounded-xl bg-info/12 text-info"><RefreshCw className="size-5" /></span>
            <div>
              <h2 className="text-sm font-semibold">Firmware 3.4.1 rollout</h2>
              <p className="text-xs text-muted-foreground">Staged · 5 of 8 devices updated · next wave at 02:00</p>
            </div>
          </div>
          <div className="flex flex-1 items-center gap-3">
            <div className="h-2 flex-1 overflow-hidden rounded-full bg-muted"><div className="h-full w-[62%] rounded-full bg-info" /></div>
            <span className="text-sm font-medium tabular-nums">62%</span>
          </div>
          <span className="flex items-center gap-1.5 text-xs text-muted-foreground"><Wifi className="size-3.5" /> Gateway GW-02 online</span>
        </section>
      </div>
      <Toaster />
    </div>
  )
}
`;export{e as default};