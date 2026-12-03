var e=`// SPDX-License-Identifier: MIT
// Copyright (c) 2026 Senova Systems LLC and contributors
"use client"
import * as React from "react"
import { Link as AriaLink } from "react-aria-components"
import { ArrowUpRight, Check, LoaderCircle as Loader2, Wrench } from "@/components/ui/icons"
import { Switch } from "@/components/ui/switch"
import { cn } from "@/lib/utils"
import { Toaster, toast } from "@/components/ui/toast"
import type { Meta } from "@/lib/meta"

export const meta = {
  title: "Maintenance: scheduled window with live steps",
  description: "Scheduled-maintenance page with a progress ring, the maintenance window in the visitor's time zone, a live checklist of migration steps, and an opt-in to be notified when service resumes.",
  category: "Content",
  tags: ["maintenance", "downtime", "status", "upgrade", "migration", "scheduled", "page"],
  agent: "Use while your app is in planned maintenance. Replace WINDOW (start/end ISO) and STEPS; the demo advances steps on a timer, replace with real progress from your status API.",
  height: 760,
} satisfies Meta

const WINDOW = { start: "2026-11-29T02:00:00Z", end: "2026-11-29T03:30:00Z" }
const STEPS = ["Pause background jobs", "Snapshot all databases", "Migrate to Postgres 17", "Rebuild search indexes", "Verify data integrity", "Resume traffic"]

function fmt(iso: string) {
  return new Intl.DateTimeFormat("en-US", { hour: "numeric", minute: "2-digit", timeZoneName: "short" }).format(new Date(iso))
}

export default function ContentMaintenance() {
  const [done, setDone] = React.useState(2)
  const [notify, setNotify] = React.useState(false)
  const [times, setTimes] = React.useState({ start: "2:00 AM UTC", end: "3:30 AM UTC" })

  React.useEffect(() => {
    setTimes({ start: fmt(WINDOW.start), end: fmt(WINDOW.end) })
    const t = setInterval(() => setDone((d) => (d >= STEPS.length ? 2 : d + 1)), 2600)
    return () => clearInterval(t)
  }, [])

  const pct = Math.round((done / STEPS.length) * 100)
  const R = 52
  const C = 2 * Math.PI * R

  return (
    <section className="flex min-h-[760px] items-center bg-muted/40 px-4 py-16 sm:px-6">
      <div className="mx-auto w-full max-w-4xl overflow-hidden rounded-3xl border bg-card shadow-sm">
        <div className="grid md:grid-cols-[1fr_1.1fr]">
          <div className="flex flex-col justify-between gap-10 border-b p-8 sm:p-10 md:border-b-0 md:border-r">
            <div>
              <span className="grid size-11 place-items-center rounded-xl bg-warning/15 text-warning-foreground dark:text-warning"><Wrench className="size-5" /></span>
              <h1 className="mt-6 text-balance text-3xl font-semibold tracking-tight sm:text-4xl">We're upgrading Lumen.</h1>
              <p className="mt-3 text-pretty text-muted-foreground">Planned maintenance to move your data to faster infrastructure. Nothing will be lost, and you won't need to do anything.</p>
            </div>
            <dl className="grid grid-cols-2 gap-4 rounded-2xl bg-muted/60 p-4 text-sm">
              <div><dt className="text-muted-foreground">Started</dt><dd className="mt-0.5 font-medium tabular-nums">{times.start}</dd></div>
              <div><dt className="text-muted-foreground">Expected back</dt><dd className="mt-0.5 font-medium tabular-nums">{times.end}</dd></div>
            </dl>
            <div className="space-y-4">
              <Switch isSelected={notify} onChange={setNotify} description="We'll send one email, nothing else." labelPosition="start">Email me when Lumen is back</Switch>
              <AriaLink href="#" onPress={() => toast("Opening status.lumen.app", { description: "Live progress for this maintenance window." })} className="inline-flex items-center gap-1 text-sm font-medium text-primary outline-none data-[hovered]:underline data-[focus-visible]:ring-2 data-[focus-visible]:ring-ring">Follow on status.lumen.app<ArrowUpRight className="size-3.5" /></AriaLink>
            </div>
          </div>

          <div className="p-8 sm:p-10">
            <div className="flex items-center gap-6">
              <div className="relative size-32 shrink-0" role="progressbar" aria-valuenow={pct} aria-valuemin={0} aria-valuemax={100} aria-label="Maintenance progress">
                <svg viewBox="0 0 120 120" className="size-full -rotate-90">
                  <circle cx="60" cy="60" r={R} fill="none" stroke="var(--color-muted)" strokeWidth="10" />
                  <circle cx="60" cy="60" r={R} fill="none" stroke="var(--color-primary)" strokeWidth="10" strokeLinecap="round" strokeDasharray={C} strokeDashoffset={C * (1 - pct / 100)} className="transition-[stroke-dashoffset] duration-700 ease-out-expo" />
                </svg>
                <span className="absolute inset-0 grid place-items-center text-2xl font-semibold tabular-nums tracking-tight">{pct}%</span>
              </div>
              <div>
                <p className="font-semibold">{done >= STEPS.length ? "Finishing up" : STEPS[done]}</p>
                <p className="mt-1 text-sm text-muted-foreground">Step {Math.min(done + 1, STEPS.length)} of {STEPS.length}</p>
              </div>
            </div>
            <ol className="mt-8 space-y-1" aria-live="polite">
              {STEPS.map((s, i) => {
                const st = i < done ? "done" : i === done ? "active" : "todo"
                return (
                  <li key={s} className={cn("flex items-center gap-3 rounded-lg px-3 py-2.5 text-sm transition-colors", st === "active" && "bg-primary/[0.06]")}>
                    <span className={cn("grid size-5 place-items-center rounded-full border", st === "done" && "border-success bg-success text-success-foreground", st === "active" && "border-primary text-primary", st === "todo" && "border-dashed")}>
                      {st === "done" ? <Check className="size-3" /> : st === "active" ? <Loader2 className="size-3 animate-spin" /> : null}
                    </span>
                    <span className={cn(st === "todo" && "text-muted-foreground", st === "done" && "text-muted-foreground line-through decoration-border")}>{s}</span>
                  </li>
                )
              })}
            </ol>
          </div>
        </div>
      </div>
      <Toaster />
    </section>
  )
}
`;export{e as default};