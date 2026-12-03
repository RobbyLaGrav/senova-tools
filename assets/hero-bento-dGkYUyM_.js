var e=`// SPDX-License-Identifier: MIT
// Copyright (c) 2026 Senova Systems LLC and contributors
"use client"
import * as React from "react"
import { ArrowRight, Database, GitBranch, Sparkles, Timer, CircleCheck } from "@/components/ui/icons"
import { LinkButton, Button } from "@/components/ui/button"
import { cn } from "@/lib/utils"
import type { Meta } from "@/lib/meta"
import { Toaster, toast } from "@/components/ui/toast"
import { DialogContent, DialogDescription, DialogHeader, DialogTitle } from "@/components/ui/dialog"
import { Form } from "@/components/ui/form"
import { TextField } from "@/components/ui/text-field"

export const meta = {
  title: "Hero: headline with bento grid",
  description: "Hero whose headline sits in the top-left tile of a bento grid, surrounded by feature tiles with live mini-visuals.",
  category: "Marketing",
  tags: ["hero", "bento", "grid", "features", "data platform", "tiles"],
  agent: "Hero that shows product breadth at a glance. Replace the tile copy; each tile visual is a small private component. Grid collapses to one column on phones.",
  height: 820,
} satisfies Meta

const QUERY_ROWS = [
  { region: "EMEA", rev: "$1.24M", g: 82 },
  { region: "NA", rev: "$2.08M", g: 100 },
  { region: "APAC", rev: "$0.91M", g: 60 },
  { region: "LATAM", rev: "$0.37M", g: 28 },
]
const SOURCES = ["PG", "S3", "SF", "BQ", "KF", "MG"]

function Tile({ className, children }: { className?: string; children: React.ReactNode }) {
  return <div className={cn("relative overflow-hidden rounded-2xl border bg-card p-5 sm:p-6", className)}>{children}</div>
}

export default function HeroBento() {
  const [cta, setCta] = React.useState<Cta | null>(null)
  return (
    <section className="bg-muted/40 px-4 py-16 sm:px-6 sm:py-20">
      <div className="mx-auto grid max-w-6xl auto-rows-[minmax(0,auto)] gap-3 md:grid-cols-6 lg:grid-cols-12">
        <Tile className="flex flex-col justify-between gap-10 bg-foreground text-background md:col-span-6 lg:col-span-7 lg:row-span-2 lg:p-10">
          <div aria-hidden className="absolute -right-20 -top-20 size-72 rounded-full bg-gradient-to-br from-brand-from to-brand-to opacity-60 blur-3xl" />
          <div className="relative flex items-center gap-2 text-sm font-medium opacity-80"><span className="grid size-6 place-items-center rounded-md bg-background text-foreground"><Database className="size-3.5" /></span>Atlas</div>
          <div className="relative">
            <h1 className="text-balance text-4xl font-semibold tracking-tight sm:text-5xl lg:text-6xl">All your data. One query away.</h1>
            <p className="mt-4 max-w-md text-pretty text-background/70">Atlas federates Postgres, S3, Snowflake and 140 more sources into a single SQL endpoint with sub-second answers.</p>
            <div className="mt-8 flex flex-wrap gap-3">
              <LinkButton href="#" onPress={() => setCta({ title: "Start querying", text: "Create a free workspace and connect your first database in minutes.", submit: "Create workspace", done: "Workspace ready" })} size="lg" className="bg-background text-foreground data-[hovered]:bg-background/90">Start querying<ArrowRight /></LinkButton>
              <LinkButton href="#" onPress={() => toast("Would open /pricing", { description: "Free tier, usage-based plans and enterprise." })} size="lg" variant="ghost" className="text-background data-[hovered]:bg-background/10 data-[hovered]:text-background">Pricing</LinkButton>
            </div>
          </div>
        </Tile>

        <Tile className="md:col-span-3 lg:col-span-5">
          <div className="flex items-center justify-between text-xs text-muted-foreground"><span className="flex items-center gap-1.5"><Timer className="size-3.5" />Query latency, p95</span><span className="font-mono">last 24h</span></div>
          <p className="mt-3 text-4xl font-semibold tracking-tight">184<span className="text-lg text-muted-foreground">ms</span></p>
          <div className="mt-4 flex h-14 items-end gap-[3px]">
            {Array.from({ length: 36 }).map((_, i) => {
              const h = 30 + Math.round(Math.abs(Math.sin(i * 1.7)) * 50 + (i % 5) * 4)
              return <span key={i} className={cn("flex-1 rounded-sm", i === 27 ? "bg-warning" : "bg-primary/30")} style={{ height: \`\${h}%\` }} />
            })}
          </div>
        </Tile>

        <Tile className="md:col-span-3 lg:col-span-5">
          <p className="flex items-center gap-1.5 text-xs text-muted-foreground"><Sparkles className="size-3.5" />Ask in English</p>
          <div className="mt-3 rounded-lg border bg-background px-3 py-2 text-sm">Revenue by region this quarter?</div>
          <div className="mt-2 grid gap-1.5 font-mono text-[11px]">
            {QUERY_ROWS.map((r) => (
              <div key={r.region} className="flex items-center gap-2"><span className="w-12 text-muted-foreground">{r.region}</span><span className="h-1.5 rounded-full bg-gradient-to-r from-brand-from to-brand-to" style={{ width: \`\${r.g * 0.55}%\` }} /><span className="ml-auto">{r.rev}</span></div>
            ))}
          </div>
        </Tile>

        <Tile className="md:col-span-3 lg:col-span-4">
          <p className="text-sm font-medium">140+ connectors</p>
          <p className="mt-1 text-sm text-muted-foreground">Read-only, zero-copy, always fresh.</p>
          <div className="mt-5 grid grid-cols-6 gap-2">
            {SOURCES.map((s, i) => <span key={s} className="grid aspect-square place-items-center rounded-lg border bg-background font-mono text-[11px] font-semibold" style={{ color: \`var(--color-chart-\${(i % 5) + 1})\` }}>{s}</span>)}
          </div>
        </Tile>

        <Tile className="md:col-span-3 lg:col-span-4">
          <p className="flex items-center gap-1.5 text-sm font-medium"><GitBranch className="size-4" />Branch your warehouse</p>
          <p className="mt-1 text-sm text-muted-foreground">Test schema changes on a zero-cost copy.</p>
          <svg viewBox="0 0 200 50" className="mt-4 h-12 w-full" aria-hidden>
            <path d="M5 40H195" stroke="var(--color-muted-foreground)" strokeOpacity=".4" strokeWidth="2" />
            <path d="M50 40C70 40 70 12 95 12H150C170 12 170 40 185 40" stroke="var(--color-primary)" strokeWidth="2" fill="none" />
            {[[20, 40], [50, 40], [120, 12], [150, 12], [185, 40]].map(([x, y], i) => <circle key={i} cx={x} cy={y} r="4.5" fill="var(--color-card)" stroke={y === 12 ? "var(--color-primary)" : "var(--color-muted-foreground)"} strokeWidth="2" />)}
          </svg>
        </Tile>

        <Tile className="bg-gradient-to-br from-primary/10 to-transparent md:col-span-6 lg:col-span-4">
          <p className="text-sm text-muted-foreground">Teams that switched from a warehouse-only stack</p>
          <p className="mt-2 text-4xl font-semibold tracking-tight">-63%</p>
          <p className="text-sm text-muted-foreground">median data infrastructure spend</p>
        </Tile>
      </div>
      <CtaDialog cta={cta} onClose={() => setCta(null)} />
      <Toaster />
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
`;export{e as default};