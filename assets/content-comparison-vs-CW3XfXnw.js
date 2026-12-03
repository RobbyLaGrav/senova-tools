var e=`// SPDX-License-Identifier: MIT
// Copyright (c) 2026 Senova Systems LLC and contributors
"use client"
import * as React from "react"
import { ArrowRight, Check, Minus, ThumbsUp, X } from "@/components/ui/icons"
import { LinkButton } from "@/components/ui/button"
import { Switch } from "@/components/ui/switch"
import { cn } from "@/lib/utils"
import { Toaster, toast } from "@/components/ui/toast"
import type { Meta } from "@/lib/meta"

export const meta = {
  title: "Comparison: us vs competitor",
  description: "Honest product-versus-competitor page: a head-to-head table grouped by area with yes/partial/no marks and notes, a 'show only differences' switch, and candid 'choose them if' and 'choose us if' cards.",
  category: "Content",
  tags: ["comparison", "vs", "alternative", "competitor", "table", "migration", "honest"],
  agent: "Use for /vs/<competitor> or /alternatives pages. Replace US, THEM, ROWS (group, feature, us, them, note) and the two verdict lists. Keep the tone fair; the differences switch filters rows where values match.",
  height: 1360,
} satisfies Meta

const US = { name: "Fieldnote", tag: "Notes for field teams" }
const THEM = { name: "Paperstack", tag: "Wiki for office teams" }

type V = true | false | "partial" | string
interface Row { group: string; feature: string; us: V; them: V; note?: string }

const ROWS: Row[] = [
  { group: "Writing", feature: "Rich text editor with slash commands", us: true, them: true },
  { group: "Writing", feature: "Offline editing on mobile", us: true, them: "partial", note: "Paperstack supports read-only offline." },
  { group: "Writing", feature: "Handwriting and sketch input", us: true, them: false },
  { group: "Writing", feature: "Database views (table, board, calendar)", us: "partial", them: true, note: "We support table and board. Calendar ships in Q1." },
  { group: "Collaboration", feature: "Real-time co-editing", us: true, them: true },
  { group: "Collaboration", feature: "Guest access", us: "Free, unlimited", them: "Paid add-on" },
  { group: "Collaboration", feature: "Public sharing with custom domain", us: false, them: true },
  { group: "Platform", feature: "Native iOS and Android apps", us: true, them: true },
  { group: "Platform", feature: "Third-party integrations", us: "40+", them: "200+" },
  { group: "Platform", feature: "Data residency (EU, US)", us: true, them: "partial", note: "Enterprise plan only." },
  { group: "Pricing", feature: "Price per user / month", us: "$8", them: "$10" },
  { group: "Pricing", feature: "Free plan", us: "Up to 5 users", them: "Personal use only" },
]

function Mark({ v }: { v: V }) {
  if (v === true) return <span className="inline-grid size-6 place-items-center rounded-full bg-success/12 text-success"><Check className="size-3.5" aria-label="Yes" /></span>
  if (v === false) return <span className="inline-grid size-6 place-items-center rounded-full bg-muted text-muted-foreground"><X className="size-3.5" aria-label="No" /></span>
  if (v === "partial") return <span className="inline-grid size-6 place-items-center rounded-full bg-warning/15 text-warning-foreground dark:text-warning"><Minus className="size-3.5" aria-label="Partial" /></span>
  return <span className="text-sm font-medium">{v}</span>
}

export default function ContentComparisonVs() {
  const [diffOnly, setDiffOnly] = React.useState(false)
  const rows = ROWS.filter((r) => !diffOnly || r.us !== r.them)
  const groups = [...new Set(rows.map((r) => r.group))]

  return (
    <section className="bg-background px-4 py-20 sm:px-6 lg:py-24">
      <div className="mx-auto max-w-5xl">
        <div className="text-center">
          <p className="text-sm font-medium text-muted-foreground">Comparison</p>
          <h2 className="mt-3 text-balance text-4xl font-semibold tracking-tight sm:text-5xl">{US.name} vs {THEM.name}</h2>
          <p className="mx-auto mt-4 max-w-2xl text-pretty text-lg text-muted-foreground">Both are good tools built for different jobs. Here's an honest look at where each one shines, updated November 2026.</p>
        </div>

        <div className="mt-12 flex justify-end">
          <Switch isSelected={diffOnly} onChange={setDiffOnly} size="sm">Show only differences</Switch>
        </div>

        <div className="mt-4 overflow-hidden rounded-2xl border [&>div:last-child>div:last-child]:border-b-0">
          <div className="grid grid-cols-[minmax(0,1fr)_5.5rem_5.5rem] items-end border-b bg-muted/40 sm:grid-cols-[minmax(0,1fr)_10rem_10rem]">
            <div className="p-4 text-sm font-medium text-muted-foreground">Feature</div>
            <div className="relative border-x border-primary/20 bg-primary/[0.05] p-4 text-center">
              <span className="absolute inset-x-0 top-0 h-0.5 bg-primary" />
              <p className="text-xs font-semibold sm:text-sm">{US.name}</p>
              <p className="hidden text-xs text-muted-foreground sm:block">{US.tag}</p>
            </div>
            <div className="p-4 text-center">
              <p className="text-xs font-semibold sm:text-sm">{THEM.name}</p>
              <p className="hidden text-xs text-muted-foreground sm:block">{THEM.tag}</p>
            </div>
          </div>
          {groups.map((g) => (
            <div key={g}>
              <div className="grid grid-cols-[minmax(0,1fr)_5.5rem_5.5rem] border-b bg-muted/20 sm:grid-cols-[minmax(0,1fr)_10rem_10rem]">
                <p className="px-4 py-2 text-xs font-semibold uppercase tracking-wider text-muted-foreground">{g}</p>
                <span className="border-x border-primary/20 bg-primary/[0.05]" />
                <span />
              </div>
              {rows.filter((r) => r.group === g).map((r) => (
                <div key={r.feature} className="grid animate-fade-in grid-cols-[minmax(0,1fr)_5.5rem_5.5rem] border-b sm:grid-cols-[minmax(0,1fr)_10rem_10rem]">
                  <div className="px-4 py-3.5">
                    <p className="text-sm">{r.feature}</p>
                    {r.note ? <p className="mt-0.5 text-xs text-muted-foreground">{r.note}</p> : null}
                  </div>
                  <div className="grid place-items-center border-x border-primary/20 bg-primary/[0.05] px-2 text-center"><Mark v={r.us} /></div>
                  <div className="grid place-items-center px-2 text-center"><Mark v={r.them} /></div>
                </div>
              ))}
            </div>
          ))}
        </div>

        <div className="mt-12 grid gap-4 md:grid-cols-2">
          <div className="rounded-2xl border p-6">
            <p className="text-sm font-medium text-muted-foreground">Choose {THEM.name} if…</p>
            <ul className="mt-4 space-y-3 text-sm">
              {["You need a public help center or docs site on your own domain", "You rely on a niche integration in their 200+ catalogue", "Your team works at desks and rarely offline"].map((t) => (
                <li key={t} className="flex gap-2.5"><ThumbsUp className="mt-0.5 size-4 shrink-0 text-muted-foreground" />{t}</li>
              ))}
            </ul>
          </div>
          <div className="rounded-2xl border border-primary/30 bg-primary/[0.04] p-6">
            <p className="text-sm font-medium text-primary">Choose {US.name} if…</p>
            <ul className="mt-4 space-y-3 text-sm">
              {["Your team works on site, in vehicles or anywhere with patchy signal", "You capture sketches, photos and handwriting, not just text", "You want free guests and a lower per-seat price"].map((t) => (
                <li key={t} className="flex gap-2.5"><Check className="mt-0.5 size-4 shrink-0 text-primary" />{t}</li>
              ))}
            </ul>
          </div>
        </div>

        <div className={cn("mt-12 flex flex-col items-center gap-4 text-center")}>
          <p className="text-muted-foreground">Switching? Import your {THEM.name} workspace in about two minutes, pages and permissions included.</p>
          <LinkButton href="#" size="lg" onPress={() => toast.success(\`Your \${US.name} trial has started\`, { description: "14 days of every feature, no card needed." })}>Try {US.name} free<ArrowRight /></LinkButton>
        </div>
      </div>
      <Toaster />
    </section>
  )
}
`;export{e as default};