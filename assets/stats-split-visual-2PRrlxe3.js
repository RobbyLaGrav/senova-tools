var e=`// SPDX-License-Identifier: MIT
// Copyright (c) 2026 Senova Systems LLC and contributors
import { Plane, Ship, Truck } from "@/components/ui/icons"
import type { Meta } from "@/lib/meta"

export const meta = {
  title: "Stats: split with globe visual",
  description: "Split stats section: copy and a 2×2 stat grid on one side, a dotted globe with animated shipping arcs and live lane chips on the other.",
  category: "Marketing",
  tags: ["stats", "globe", "map", "logistics", "split", "visual", "global"],
  agent: "Global-scale stats for logistics, payments or networks. Replace STATS and LANES. The globe is generated SVG dots plus arcs; no images.",
  height: 680,
} satisfies Meta

const STATS = [
  { v: "9,214", l: "carriers in the network" },
  { v: "186", l: "countries served" },
  { v: "2.4M", l: "shipments tracked monthly" },
  { v: "98.6%", l: "on-time delivery rate" },
]
const LANES = [
  { icon: Ship, from: "Shenzhen", to: "Rotterdam", eta: "on schedule", x: "8%", y: "18%" },
  { icon: Plane, from: "Chicago", to: "Frankfurt", eta: "landed 2h early", x: "56%", y: "8%" },
  { icon: Truck, from: "Monterrey", to: "Dallas", eta: "at border · 14m wait", x: "48%", y: "82%" },
]

function Globe() {
  const dots: { x: number; y: number; o: number }[] = []
  for (let lat = -84; lat <= 84; lat += 6) {
    const r = Math.cos((lat * Math.PI) / 180)
    const n = Math.max(6, Math.round(64 * r))
    for (let i = 0; i < n; i++) {
      const lon = ((i + (Math.round(lat / 6) % 2) * 0.5) / n) * 360 + lat * 0.7
      const z = Math.cos((lon * Math.PI) / 180)
      if (z < 0) continue
      const px = 200 + 170 * r * Math.sin((lon * Math.PI) / 180)
      const py = 200 - 170 * Math.sin((lat * Math.PI) / 180)
      const land = Math.sin(lon * 0.09 + lat * 0.05) + Math.cos(lat * 0.11 - lon * 0.04) > 0.3
      dots.push({ x: px, y: py, o: (land ? 0.8 : 0.14) * (0.3 + 0.7 * z) })
    }
  }
  const arcs = [["M110 150 Q 200 40 300 130", 0], ["M140 260 Q 230 180 320 230", 1.2], ["M90 210 Q 170 300 250 290", 2.1]] as const
  return (
    <svg viewBox="0 0 400 400" className="size-full" aria-hidden>
      <defs>
        <radialGradient id="ssv-glow" cx="0.4" cy="0.35" r="0.7"><stop offset="0" stopColor="var(--color-info)" stopOpacity=".18" /><stop offset="1" stopColor="var(--color-info)" stopOpacity="0" /></radialGradient>
      </defs>
      <circle cx="200" cy="200" r="178" fill="url(#ssv-glow)" stroke="var(--color-border)" />
      {dots.map((d, i) => <circle key={i} cx={d.x} cy={d.y} r={1.6} fill="var(--color-foreground)" opacity={d.o} />)}
      {arcs.map(([path, delay], i) => (
        <g key={i}>
          <path d={path} fill="none" stroke="var(--color-info)" strokeWidth="1.5" strokeOpacity=".35" />
          <path d={path} fill="none" stroke="var(--color-info)" strokeWidth="2.5" strokeLinecap="round" strokeDasharray="18 400">
            <animate attributeName="stroke-dashoffset" from="418" to="0" dur="3.2s" begin={\`\${delay}s\`} repeatCount="indefinite" />
          </path>
        </g>
      ))}
      {[[110, 150], [300, 130], [140, 260], [320, 230], [90, 210], [250, 290]].map(([cx, cy], i) => <circle key={i} cx={cx} cy={cy} r="4" fill="var(--color-background)" stroke="var(--color-info)" strokeWidth="2" />)}
    </svg>
  )
}

export default function StatsSplitVisual() {
  return (
    <section className="overflow-hidden bg-background px-4 py-20 sm:px-6 sm:py-24">
      <div className="mx-auto grid max-w-6xl items-center gap-14 lg:grid-cols-2">
        <div>
          <p className="text-sm font-semibold text-info">Northwind Freight Network</p>
          <h2 className="mt-3 text-balance text-3xl font-semibold tracking-tight sm:text-5xl">A planet’s worth of capacity, one API call away</h2>
          <p className="mt-4 max-w-md text-pretty text-muted-foreground sm:text-lg">Ocean, air and road carriers, priced in real time and booked in seconds. Here’s what moved through Northwind this year.</p>
          <dl className="mt-10 grid grid-cols-2 gap-px overflow-hidden rounded-2xl border bg-border">
            {STATS.map((s) => (
              <div key={s.l} className="bg-background p-5 sm:p-6">
                <dt className="text-xs text-muted-foreground sm:text-sm">{s.l}</dt>
                <dd className="mt-2 text-3xl font-semibold tabular-nums tracking-tight sm:text-4xl">{s.v}</dd>
              </div>
            ))}
          </dl>
        </div>
        <div className="relative mx-auto aspect-square w-full max-w-[480px]">
          <div className="absolute inset-[6%]"><Globe /></div>
          {LANES.map((l) => (
            <div key={l.from} className="absolute flex max-w-[60%] items-center gap-2.5 rounded-xl border bg-card/95 px-3 py-2 text-xs shadow-md backdrop-blur" style={{ left: l.x, top: l.y }}>
              <span className="grid size-7 shrink-0 place-items-center rounded-lg bg-info/10 text-info"><l.icon className="size-3.5" /></span>
              <span className="min-w-0"><span className="block truncate font-medium">{l.from} → {l.to}</span><span className="block truncate text-muted-foreground">{l.eta}</span></span>
            </div>
          ))}
        </div>
      </div>
    </section>
  )
}
`;export{e as default};