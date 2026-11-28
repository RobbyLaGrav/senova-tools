// SPDX-License-Identifier: MIT
// Copyright (c) 2026 Senova Systems LLC and contributors
import { ArrowRight, Check, FileUp, Landmark, Upload } from "@/components/ui/icons"
import { LinkButton } from "@/components/ui/button"
import type { Meta } from "@/lib/meta"

export const meta = {
  title: "Features: how it works in 3 steps",
  description: "Three numbered steps joined by a dashed connector, each with a giant outlined numeral and a tiny product vignette, ending in a CTA.",
  category: "Marketing",
  tags: ["features", "how it works", "steps", "process", "numbered", "onboarding"],
  agent: "How-it-works section. Replace STEPS (title, body, vignette). Connector line shows on lg only; steps stack on phones.",
  height: 680,
} satisfies Meta

const STEPS = [
  {
    title: "Upload last year’s return",
    body: "Drop in a PDF or connect your old provider. We pull every number in about 20 seconds.",
    vignette: (
      <div className="flex items-center gap-3 rounded-xl border border-dashed bg-background p-3 text-xs">
        <span className="grid size-8 place-items-center rounded-lg bg-primary/10 text-primary"><FileUp className="size-4" /></span>
        <div className="min-w-0 flex-1"><p className="truncate font-medium">2025_return_final.pdf</p><div className="mt-1.5 h-1 rounded-full bg-muted"><div className="h-full w-4/5 rounded-full bg-primary" /></div></div>
      </div>
    ),
  },
  {
    title: "Link your accounts",
    body: "Brokerages, payroll and crypto exchanges sync forms automatically as they’re issued.",
    vignette: (
      <div className="flex items-center gap-2 rounded-xl border bg-background p-3 text-xs">
        {["Schwab", "Gusto", "Coinbase"].map((n, i) => <span key={n} className="flex items-center gap-1 rounded-full bg-muted px-2 py-1"><span className="size-1.5 rounded-full" style={{ background: `var(--color-chart-${i + 2})` }} />{n}</span>)}
        <Landmark className="ml-auto size-4 text-muted-foreground" />
      </div>
    ),
  },
  {
    title: "Review and file",
    body: "A CPA double-checks everything before we e-file. Average refund this year: $3,140.",
    vignette: (
      <div className="flex items-center justify-between rounded-xl border bg-background p-3 text-xs">
        <span className="flex items-center gap-2"><span className="grid size-6 place-items-center rounded-full bg-success text-success-foreground"><Check className="size-3.5" /></span>Accepted by IRS</span>
        <span className="font-semibold text-success">+$3,140</span>
      </div>
    ),
  },
]

export default function FeaturesNumberedSteps() {
  return (
    <section className="bg-muted/40 px-4 py-20 sm:px-6 sm:py-24">
      <div className="mx-auto max-w-6xl">
        <div className="flex flex-col gap-4 sm:flex-row sm:items-end sm:justify-between">
          <div>
            <p className="text-sm font-semibold text-primary">How Fernway works</p>
            <h2 className="mt-3 max-w-xl text-balance text-3xl font-semibold tracking-tight sm:text-5xl">Taxes done in three steps, not three weekends</h2>
          </div>
          <p className="flex items-center gap-2 text-sm text-muted-foreground"><Upload className="size-4" />Average time to file: 23 minutes</p>
        </div>
        <ol className="relative mt-16 grid gap-12 lg:grid-cols-3 lg:gap-8">
          {STEPS.map((s, i) => (
            <li key={s.title} className="relative">
              {i < STEPS.length - 1 ? <div aria-hidden className="absolute left-32 right-0 top-[100px] hidden border-t-2 border-dashed border-muted-foreground/25 lg:block" /> : null}
              <div className="flex items-end gap-4 lg:flex-col lg:items-start">
                <span className="relative pr-4 text-[7rem] font-semibold leading-none tracking-tighter text-transparent [-webkit-text-stroke:1.5px_var(--color-foreground)] lg:bg-transparent">
                  {i + 1}
                  <span aria-hidden className="absolute bottom-3 right-2 size-3 rounded-full bg-primary ring-4 ring-background" />
                </span>
              </div>
              <h3 className="mt-6 text-xl font-semibold tracking-tight">{s.title}</h3>
              <p className="mt-2 max-w-sm text-sm leading-relaxed text-muted-foreground">{s.body}</p>
              <div className="mt-6 max-w-sm">{s.vignette}</div>
            </li>
          ))}
        </ol>
        <div className="mt-16 flex flex-col items-start gap-4 rounded-2xl border bg-background p-6 sm:flex-row sm:items-center sm:justify-between">
          <p className="font-medium">Free federal filing for simple returns. <span className="text-muted-foreground">State returns from $19.</span></p>
          <LinkButton href="#" size="lg">Start my return<ArrowRight /></LinkButton>
        </div>
      </div>
    </section>
  )
}
