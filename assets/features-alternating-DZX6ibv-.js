var e=`// SPDX-License-Identifier: MIT
// Copyright (c) 2026 Senova Systems LLC and contributors
import { ArrowRight, Check, MapPin, Package, Route, Truck } from "@/components/ui/icons"
import { LinkButton } from "@/components/ui/button"
import { cn } from "@/lib/utils"
import type { Meta } from "@/lib/meta"
import { Toaster, toast } from "@/components/ui/toast"

export const meta = {
  title: "Features: alternating media rows",
  description: "Three feature rows that alternate visual and copy sides, each with a bespoke CSS illustration, bullet proof points and a link.",
  category: "Marketing",
  tags: ["features", "alternating", "zigzag", "rows", "logistics", "media"],
  agent: "Deep-dive features section. Replace ROWS (eyebrow, title, body, points); each visual is a private component keyed by \`visual\`. Rows stack on phones with media first.",
  height: 1500,
} satisfies Meta

const ROWS = [
  { eyebrow: "Routing", title: "Routes that rewrite themselves at 6 a.m.", body: "Wayline re-plans every route overnight against traffic, weather and driver hours, then again whenever a stop changes.", points: ["17% fewer miles on average", "Driver-hour rules for 31 countries"], visual: "route" as const },
  { eyebrow: "Visibility", title: "Every parcel, one honest ETA", body: "Customers get a live map and a delivery window that is right 96% of the time. Your support inbox gets quieter.", points: ["Branded tracking pages", "SMS and WhatsApp updates"], visual: "track" as const },
  { eyebrow: "Proof", title: "Proof of delivery that ends disputes", body: "Photo, signature and geofence are stamped on every drop and attached to the invoice automatically.", points: ["Searchable photo archive", "Exports to NetSuite and Xero"], visual: "proof" as const },
]

function RouteVisual() {
  return (
    <div className="relative aspect-[4/3] overflow-hidden rounded-3xl border bg-[linear-gradient(var(--color-border)_1px,transparent_1px),linear-gradient(90deg,var(--color-border)_1px,transparent_1px)] bg-muted/30 [background-size:32px_32px]">
      <svg viewBox="0 0 400 300" className="absolute inset-0 size-full" aria-hidden>
        <path d="M40 250 C 90 240, 80 170, 140 160 S 220 90, 260 120 S 330 60, 360 50" fill="none" stroke="var(--color-muted-foreground)" strokeOpacity=".35" strokeWidth="3" strokeDasharray="6 8" />
        <path d="M40 250 C 120 250, 150 200, 200 190 S 300 160, 360 50" fill="none" stroke="var(--color-primary)" strokeWidth="4" strokeLinecap="round" />
        {[[40, 250], [200, 190], [290, 150], [360, 50]].map(([x, y], i) => <g key={i}><circle cx={x} cy={y} r="11" fill="var(--color-background)" stroke="var(--color-primary)" strokeWidth="3" /><text x={x} y={y + 4} textAnchor="middle" fontSize="11" fontWeight="600" fill="var(--color-foreground)">{i + 1}</text></g>)}
      </svg>
      <div className="absolute right-4 top-4 rounded-xl border bg-background/90 p-3 text-xs shadow-md backdrop-blur"><p className="flex items-center gap-1.5 font-medium"><Route className="size-3.5 text-primary" />Re-optimised 05:58</p><p className="mt-1 text-muted-foreground">−23 mi · −41 min</p></div>
    </div>
  )
}

function TrackVisual() {
  const steps = [{ l: "Picked up", t: "08:12", done: true }, { l: "At hub · Leeds", t: "10:40", done: true }, { l: "Out for delivery", t: "13:05", done: true }, { l: "Delivered", t: "~ 15:20", done: false }]
  return (
    <div className="relative aspect-[4/3] overflow-hidden rounded-3xl border bg-gradient-to-br from-info/15 via-background to-chart-3/10 p-6 sm:p-10">
      <div className="mx-auto max-w-xs rounded-2xl border bg-card p-5 shadow-lg">
        <div className="flex items-center justify-between"><span className="flex items-center gap-2 text-sm font-semibold"><Package className="size-4" />WL-48213-UK</span><span className="rounded-full bg-info/12 px-2 py-0.5 text-[10px] font-medium text-info">On time</span></div>
        <p className="mt-4 text-2xl font-semibold tracking-tight">Today, 15:00–15:40</p>
        <ol className="mt-4 grid gap-3">
          {steps.map((s, i) => (
            <li key={s.l} className="relative flex items-center gap-3 text-xs">
              {i < steps.length - 1 ? <span aria-hidden className={cn("absolute left-[7px] top-4 h-[calc(100%+4px)] w-0.5", s.done ? "bg-info" : "bg-border")} /> : null}
              <span className={cn("relative grid size-4 place-items-center rounded-full", s.done ? "bg-info text-info-foreground" : "border-2 border-info bg-background")}>{s.done ? <Check className="size-2.5" /> : null}</span>
              <span className={cn("flex-1", !s.done && "font-medium")}>{s.l}</span><span className="font-mono text-muted-foreground">{s.t}</span>
            </li>
          ))}
        </ol>
      </div>
      <div className="absolute bottom-5 left-5 hidden items-center gap-2 rounded-full bg-foreground px-3 py-1.5 text-xs text-background shadow-lg sm:flex"><Truck className="size-3.5" />Dev is 4 stops away</div>
    </div>
  )
}

function ProofVisual() {
  return (
    <div className="relative grid aspect-[4/5] place-items-center overflow-hidden rounded-3xl border bg-muted/40 sm:aspect-[4/3]">
      <div className="absolute left-[12%] top-[14%] w-40 -rotate-6 rounded-xl border bg-card p-2 shadow-md sm:w-48">
        <div className="aspect-square rounded-lg bg-gradient-to-br from-chart-4/50 to-chart-1/40" />
        <p className="mt-2 flex items-center gap-1 text-[10px] text-muted-foreground"><MapPin className="size-3" />51.5072, −0.1276 · 14:58</p>
      </div>
      <div className="absolute bottom-[12%] right-[10%] w-48 rotate-3 rounded-xl border bg-card p-4 shadow-lg sm:w-56">
        <p className="text-[10px] uppercase tracking-wider text-muted-foreground">Signed by</p>
        <svg viewBox="0 0 160 50" className="mt-1 h-12 w-full" aria-hidden><path d="M5 35 C 20 5, 30 45, 45 25 S 70 10, 80 30 S 110 40, 120 15 S 145 30, 155 22" fill="none" stroke="var(--color-foreground)" strokeWidth="2" strokeLinecap="round" /></svg>
        <p className="border-t pt-2 text-xs font-medium">Priya Shah · Unit 4, Canal Wharf</p>
      </div>
      <span className="absolute right-[12%] top-[16%] grid size-14 rotate-12 place-items-center rounded-full border-2 border-success font-mono text-[9px] font-bold uppercase leading-tight text-success">POD<br />OK</span>
    </div>
  )
}

const VISUALS = { route: RouteVisual, track: TrackVisual, proof: ProofVisual }

export default function FeaturesAlternating() {
  return (
    <section className="bg-background px-4 py-20 sm:px-6 sm:py-28">
      <div className="mx-auto max-w-6xl">
        <div className="mx-auto max-w-2xl text-center">
          <p className="text-sm font-semibold text-primary">Wayline for last-mile fleets</p>
          <h2 className="mt-3 text-balance text-3xl font-semibold tracking-tight sm:text-5xl">From depot to doorstep, without the guesswork</h2>
        </div>
        <div className="mt-20 grid gap-20 lg:gap-28">
          {ROWS.map((r, i) => {
            const Visual = VISUALS[r.visual]
            return (
              <div key={r.title} className="grid items-center gap-10 lg:grid-cols-2 lg:gap-16">
                <div className={cn(i % 2 === 1 && "lg:order-2")}><Visual /></div>
                <div className={cn("max-w-lg", i % 2 === 1 && "lg:order-1 lg:justify-self-end")}>
                  <p className="font-mono text-xs uppercase tracking-[0.2em] text-muted-foreground"><span className="text-primary">0{i + 1}</span> · {r.eyebrow}</p>
                  <h3 className="mt-4 text-balance text-2xl font-semibold tracking-tight sm:text-4xl">{r.title}</h3>
                  <p className="mt-4 text-pretty text-muted-foreground sm:text-lg">{r.body}</p>
                  <ul className="mt-6 grid gap-2.5">
                    {r.points.map((p) => <li key={p} className="flex items-center gap-2.5 text-sm"><Check className="size-4 text-primary" />{p}</li>)}
                  </ul>
                  <LinkButton href="#" onPress={() => toast(\`Would open /features/\${r.eyebrow.toLowerCase()}\`)} variant="link" className="mt-6 text-foreground">Learn about {r.eyebrow.toLowerCase()}<ArrowRight /></LinkButton>
                </div>
              </div>
            )
          })}
        </div>
      </div>
      <Toaster />
    </section>
  )
}
`;export{e as default};