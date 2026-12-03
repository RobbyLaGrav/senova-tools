var e=`// SPDX-License-Identifier: MIT
// Copyright (c) 2026 Senova Systems LLC and contributors
"use client"
import * as React from "react"
import { ArrowRight, BarChart3, Bell, Compass, Home, LineChart, Search, Users, CircleCheck, Play } from "@/components/ui/icons"
import { LinkButton, Button } from "@/components/ui/button"
import { Badge } from "@/components/ui/badge"
import { cn } from "@/lib/utils"
import type { Meta } from "@/lib/meta"
import { DialogContent, DialogDescription, DialogHeader, DialogTitle } from "@/components/ui/dialog"
import { Form } from "@/components/ui/form"
import { TextField } from "@/components/ui/text-field"

export const meta = {
  title: "Hero: tilted dashboard mockup",
  description: "Centered headline above a large product dashboard mockup tilted in 3D perspective that fades into the page.",
  category: "Marketing",
  tags: ["hero", "dashboard", "mockup", "perspective", "3d", "analytics", "product"],
  agent: "Hero for analytics or dashboard products. Replace copy, KPIS and BARS. The mockup is static CSS; tilt flattens on small screens.",
  height: 900,
} satisfies Meta

const KPIS = [
  { label: "Weekly active", value: "48,210", delta: "+12.4%" },
  { label: "Activation", value: "61.8%", delta: "+3.1%" },
  { label: "Net revenue", value: "$284k", delta: "+8.9%" },
  { label: "Churn", value: "1.9%", delta: "-0.4%" },
]
const BARS = [38, 52, 44, 61, 58, 72, 66, 80, 74, 88, 83, 95]
const LINE = [30, 34, 31, 42, 40, 51, 48, 57, 62, 60, 70, 76]
const FUNNEL = [{ s: "Visited", v: 100 }, { s: "Signed up", v: 64 }, { s: "Created project", v: 41 }, { s: "Invited team", v: 27 }]

function Dashboard() {
  const pts = LINE.map((v, i) => \`\${(i / (LINE.length - 1)) * 300},\${100 - v}\`).join(" ")
  return (
    <div className="flex overflow-hidden rounded-xl border bg-card text-left shadow-xl">
      <aside className="hidden w-48 shrink-0 flex-col gap-1 border-r bg-sidebar p-3 text-xs md:flex">
        <div className="mb-3 flex items-center gap-2 px-1 font-semibold"><span className="grid size-6 place-items-center rounded-md bg-foreground text-background"><Compass className="size-3.5" /></span>Orbit</div>
        {[[Home, "Overview"], [LineChart, "Retention"], [BarChart3, "Funnels"], [Users, "People"], [Bell, "Alerts"]].map(([I, l], i) => {
          const Icon = I as typeof Home
          return <div key={l as string} className={cn("flex items-center gap-2 rounded-md px-2 py-1.5", i === 0 ? "bg-sidebar-accent font-medium" : "text-muted-foreground")}><Icon className="size-3.5" />{l as string}</div>
        })}
      </aside>
      <div className="min-w-0 flex-1 p-4 sm:p-5">
        <div className="flex items-center justify-between gap-3">
          <div><p className="text-sm font-semibold">Overview</p><p className="text-[11px] text-muted-foreground">Last 12 weeks · All platforms</p></div>
          <div className="hidden h-7 w-48 items-center gap-1.5 rounded-md border bg-background px-2 text-[11px] text-muted-foreground sm:flex"><Search className="size-3" />Jump to…<kbd className="ml-auto font-mono">⌘K</kbd></div>
        </div>
        <div className="mt-4 grid grid-cols-2 gap-3 lg:grid-cols-4">
          {KPIS.map((k) => (
            <div key={k.label} className="rounded-lg border bg-background p-3">
              <p className="text-[11px] text-muted-foreground">{k.label}</p>
              <p className="mt-1 text-lg font-semibold tracking-tight">{k.value}</p>
              <p className={cn("text-[11px] font-medium", k.delta.startsWith("-") && k.label !== "Churn" ? "text-destructive" : "text-success")}>{k.delta}</p>
            </div>
          ))}
        </div>
        <div className="mt-3 grid gap-3 lg:grid-cols-5">
          <div className="rounded-lg border bg-background p-3 lg:col-span-3">
            <div className="flex items-center justify-between text-[11px]"><span className="font-medium">Active users</span><span className="text-muted-foreground">Weekly</span></div>
            <svg viewBox="0 0 300 100" className="mt-2 h-32 w-full" preserveAspectRatio="none" aria-hidden>
              <defs><linearGradient id="ham-fill" x1="0" x2="0" y1="0" y2="1"><stop offset="0" stopColor="var(--color-primary)" stopOpacity="0.3" /><stop offset="1" stopColor="var(--color-primary)" stopOpacity="0" /></linearGradient></defs>
              {[25, 50, 75].map((y) => <line key={y} x1="0" x2="300" y1={y} y2={y} stroke="var(--color-border)" strokeDasharray="3 3" />)}
              <polygon points={\`0,100 \${pts} 300,100\`} fill="url(#ham-fill)" />
              <polyline points={pts} fill="none" stroke="var(--color-primary)" strokeWidth="2" vectorEffect="non-scaling-stroke" />
            </svg>
          </div>
          <div className="rounded-lg border bg-background p-3 lg:col-span-2">
            <p className="text-[11px] font-medium">Signups by week</p>
            <div className="mt-3 flex h-32 items-end gap-1.5">
              {BARS.map((b, i) => <div key={i} className={cn("flex-1 rounded-t-sm", i === BARS.length - 1 ? "bg-primary" : "bg-primary/25")} style={{ height: \`\${b}%\` }} />)}
            </div>
          </div>
        </div>
        <div className="mt-3 rounded-lg border bg-background p-3">
          <p className="text-[11px] font-medium">Activation funnel</p>
          <div className="mt-2 grid gap-1.5">
            {FUNNEL.map((f) => (
              <div key={f.s} className="flex items-center gap-3 text-[11px]"><span className="w-28 shrink-0 text-muted-foreground">{f.s}</span><div className="h-2 flex-1 rounded-full bg-muted"><div className="h-full rounded-full bg-gradient-to-r from-brand-from to-brand-to" style={{ width: \`\${f.v}%\` }} /></div><span className="w-8 text-right font-mono">{f.v}%</span></div>
            ))}
          </div>
        </div>
      </div>
    </div>
  )
}

export default function HeroAppMockup() {
  const [cta, setCta] = React.useState<Cta | null>(null)
  const [video, setVideo] = React.useState(false)
  return (
    <section className="relative isolate overflow-hidden bg-background px-4 pt-20 sm:px-6 sm:pt-28">
      <div aria-hidden className="absolute inset-x-0 top-0 -z-10 h-[36rem] bg-gradient-to-b from-primary/[0.07] to-transparent" />
      <div className="mx-auto max-w-3xl text-center">
        <Badge variant="outline" className="bg-background">Product analytics · now with session replay</Badge>
        <h1 className="mt-6 text-balance text-4xl font-semibold tracking-tight sm:text-6xl">Know exactly why users stay</h1>
        <p className="mx-auto mt-5 max-w-xl text-pretty text-lg text-muted-foreground">Orbit connects every click to revenue, so your next roadmap is a spreadsheet of facts instead of a meeting of opinions.</p>
        <div className="mt-8 flex flex-col justify-center gap-3 sm:flex-row">
          <LinkButton href="#" onPress={() => setCta({ title: "Try Orbit free", text: "Full access for 14 days. No credit card needed.", submit: "Try Orbit free", done: "Your trial has started" })} size="lg">Try Orbit free<ArrowRight /></LinkButton>
          <LinkButton href="#" onPress={() => setVideo(true)} size="lg" variant="outline">See a live demo</LinkButton>
        </div>
      </div>
      <div className="relative isolate mx-auto mt-16 max-w-6xl [perspective:2000px]">
        <div aria-hidden className="absolute inset-x-10 top-10 -z-10 h-2/3 rounded-full bg-gradient-to-r from-brand-from/30 to-brand-to/30 blur-3xl" />
        <div className="origin-top lg:[transform:rotateX(18deg)_scale(0.98)]">
          <Dashboard />
        </div>
        <div aria-hidden className="pointer-events-none absolute -inset-x-16 -bottom-px h-56 bg-gradient-to-t from-background to-transparent" />
      </div>
      <VideoDialog title="Orbit live demo" isOpen={video} onOpenChange={setVideo} />
      <CtaDialog cta={cta} onClose={() => setCta(null)} />
    </section>
  )
}

type Cta = { title: string; text: string; submit: string; done: string }

/** Demo: a call to action opens a short email form that ends in a success state. Point onSubmit at your sign-up or sales endpoint. */
function CtaDialog({ cta, onClose }: { cta: Cta | null; onClose: () => void }) {
  const [sent, setSent] = React.useState(false)
  const last = React.useRef(cta)
  if (cta) last.current = cta
  const c = last.current
  return (
    <DialogContent size="sm" isOpen={!!cta} onOpenChange={(open) => { if (!open) { onClose(); setSent(false) } }}>
      {!c ? null : sent ? (
        <div className="flex flex-col items-center gap-2 py-4 text-center">
          <CircleCheck className="mb-1 size-10 text-success" />
          <DialogTitle>{c.done}</DialogTitle>
          <DialogDescription>We sent the next step to your inbox.</DialogDescription>
        </div>
      ) : (
        <Form className="grid gap-4" onSubmit={(e) => { e.preventDefault(); setSent(true) }}>
          <DialogHeader>
            <DialogTitle>{c.title}</DialogTitle>
            <DialogDescription>{c.text}</DialogDescription>
          </DialogHeader>
          <TextField name="email" type="email" label="Work email" placeholder="you@company.com" isRequired autoFocus />
          <Button type="submit" className="w-full">{c.submit}</Button>
        </Form>
      )}
    </DialogContent>
  )
}

/** Demo: the tour opens in a dialog. Swap the placeholder for <VideoPlayer src="..."> with your recording. */
function VideoDialog({ title, isOpen, onOpenChange }: { title: string; isOpen: boolean; onOpenChange: (open: boolean) => void }) {
  return (
    <DialogContent size="lg" isOpen={isOpen} onOpenChange={onOpenChange}>
      <DialogHeader>
        <DialogTitle>{title}</DialogTitle>
      </DialogHeader>
      <div className="relative grid aspect-video place-items-center overflow-hidden rounded-xl bg-gradient-to-br from-brand-from to-brand-to text-white">
        <span className="grid size-16 place-items-center rounded-full bg-white/20 backdrop-blur"><Play className="size-7" /></span>
        <span className="absolute bottom-3 left-3 rounded-md bg-black/40 px-2 py-0.5 font-mono text-xs">Video placeholder</span>
      </div>
    </DialogContent>
  )
}
`;export{e as default};