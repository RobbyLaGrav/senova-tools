var e=`// SPDX-License-Identifier: MIT
// Copyright (c) 2026 Senova Systems LLC and contributors
"use client"
import * as React from "react"
import { ArrowRight, ShieldCheck, CircleCheck } from "@/components/ui/icons"
import { LinkButton, Button } from "@/components/ui/button"
import type { Meta } from "@/lib/meta"
import { DialogContent, DialogDescription, DialogHeader, DialogTitle } from "@/components/ui/dialog"
import { Form } from "@/components/ui/form"
import { TextField } from "@/components/ui/text-field"

export const meta = {
  title: "Hero: headline with big stats",
  description: "Left-aligned fintech hero with a heavy headline, short pitch and three oversized proof stats on a ruled baseline.",
  category: "Marketing",
  tags: ["hero", "stats", "numbers", "fintech", "proof", "metrics"],
  agent: "Hero where hard numbers are the pitch (fintech, infra, B2B). Replace STATS (value, unit, label) and copy.",
  height: 720,
} satisfies Meta

const STATS = [
  { value: "$41", unit: "B", label: "moved through Ledgerline treasury accounts in 2026" },
  { value: "4.6", unit: "%", label: "APY on idle cash, swept daily into T-bills" },
  { value: "11", unit: "min", label: "average month-end close for our finance teams" },
]

export default function HeroStats() {
  const [cta, setCta] = React.useState<Cta | null>(null)
  return (
    <section className="relative isolate overflow-hidden bg-background px-4 py-20 sm:px-6 sm:py-28">
      <div aria-hidden className="absolute right-0 top-0 -z-10 h-full w-1/2 bg-[repeating-linear-gradient(135deg,var(--color-border)_0_1px,transparent_1px_14px)] opacity-60 [mask-image:linear-gradient(to_left,black,transparent)]" />
      <div className="mx-auto max-w-6xl">
        <div className="flex items-center gap-2 text-sm font-medium"><span className="grid size-6 place-items-center rounded-md bg-success text-success-foreground"><svg viewBox="0 0 16 16" className="size-3.5" aria-hidden><path d="M3 12V4h2v6h6v2z" fill="currentColor" /></svg></span>Ledgerline</div>
        <div className="mt-10 grid gap-8 lg:grid-cols-[1.5fr_1fr] lg:items-end">
          <h1 className="text-balance text-5xl font-bold tracking-[-0.045em] sm:text-7xl lg:text-[5.5rem] lg:leading-[0.95]">Treasury that earns while you sleep.</h1>
          <div className="lg:pb-3">
            <p className="text-pretty text-lg text-muted-foreground">Business banking, yield and spend controls on one ledger. Built for finance teams who would rather close the books than chase them.</p>
            <div className="mt-6 flex flex-wrap items-center gap-4">
              <LinkButton href="#" onPress={() => setCta({ title: "Open an account", text: "Takes about 5 minutes. We\\'ll email a secure link to verify your business.", submit: "Continue", done: "Check your inbox" })} size="lg" className="rounded-full">Open an account<ArrowRight /></LinkButton>
              <span className="flex items-center gap-1.5 text-xs text-muted-foreground"><ShieldCheck className="size-4 text-success" />FDIC insured up to $5M</span>
            </div>
          </div>
        </div>

        <dl className="mt-20 grid border-t sm:grid-cols-3">
          {STATS.map((s, i) => (
            <div key={s.label} className={"border-b py-8 sm:border-b-0 sm:py-10 " + (i > 0 ? "sm:border-l sm:pl-8" : "sm:pr-8")}>
              <dt className="sr-only">{s.label}</dt>
              <dd>
                <span className="flex items-baseline font-semibold tracking-tighter"><span className="text-6xl sm:text-7xl lg:text-8xl">{s.value}</span><span className="ml-1 text-3xl text-muted-foreground sm:text-4xl">{s.unit}</span></span>
                <p className="mt-3 max-w-[16rem] text-sm text-muted-foreground">{s.label}</p>
              </dd>
            </div>
          ))}
        </dl>
      </div>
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
`;export{e as default};