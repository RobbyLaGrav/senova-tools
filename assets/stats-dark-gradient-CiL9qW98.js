var e=`// SPDX-License-Identifier: MIT
// Copyright (c) 2026 Senova Systems LLC and contributors
import * as React from "react"
import { ArrowRight, CircleCheck } from "@/components/ui/icons"
import { LinkButton, Button } from "@/components/ui/button"
import type { Meta } from "@/lib/meta"
import { DialogContent, DialogDescription, DialogHeader, DialogTitle } from "@/components/ui/dialog"
import { Form } from "@/components/ui/form"
import { TextField } from "@/components/ui/text-field"

export const meta = {
  title: "Stats: dark gradient showcase",
  description: "Dramatic always-dark stats section with a brand-gradient aurora, gradient-filled oversized numerals and a closing CTA.",
  category: "Marketing",
  tags: ["stats", "dark", "gradient", "numbers", "ai", "impact", "aurora"],
  agent: "Big-impact stats moment near the bottom of a landing page. Forced dark via the \`dark\` class. Replace STATS and the CTA.",
  height: 640,
} satisfies Meta

const STATS = [
  { v: "4.1B", l: "tokens generated a day", sub: "across 38,000 production apps" },
  { v: "212ms", l: "median time to first token", sub: "p95 under 400ms worldwide" },
  { v: "71%", l: "lower inference cost", sub: "vs. self-hosting the same model" },
]

export default function StatsDarkGradient() {
  const [cta, setCta] = React.useState<Cta | null>(null)
  return (
    <section className="dark relative isolate overflow-hidden bg-background px-4 py-24 text-foreground sm:px-6 sm:py-32">
      <div aria-hidden className="absolute -top-40 left-1/2 -z-10 h-[30rem] w-[70rem] max-w-[200vw] -translate-x-1/2 rotate-[-8deg] rounded-[100%] bg-gradient-to-r from-brand-from/50 via-chart-5/40 to-chart-2/40 opacity-70 blur-[110px] animate-pulse-soft" />
      <div aria-hidden className="absolute inset-x-0 bottom-0 -z-10 h-1/2 bg-gradient-to-t from-black/40 to-transparent" />
      <div aria-hidden className="absolute inset-0 -z-10 opacity-[0.15] [background-image:radial-gradient(oklch(1_0_0)_0.8px,transparent_0.8px)] [background-size:22px_22px] [mask-image:radial-gradient(ellipse_at_top,black,transparent_70%)]" />
      <div className="mx-auto max-w-6xl">
        <div className="mx-auto max-w-2xl text-center">
          <p className="font-mono text-xs uppercase tracking-[0.25em] text-white/60">Synapse inference cloud</p>
          <h2 className="mt-4 text-balance text-3xl font-semibold tracking-tight sm:text-5xl">Built for the apps your users can’t stop talking to</h2>
        </div>
        <dl className="mt-16 grid gap-10 sm:mt-20 md:grid-cols-3 md:gap-0 md:divide-x md:divide-white/10">
          {STATS.map((s) => (
            <div key={s.l} className="flex flex-col text-center md:px-8">
              <dt className="order-2 mt-4 font-medium">{s.l}</dt>
              <dd className="order-1 bg-gradient-to-br from-white via-white to-brand-from/80 bg-clip-text text-6xl font-semibold tabular-nums tracking-tighter text-transparent sm:text-7xl lg:text-8xl">{s.v}</dd>
              <dd className="order-3 mt-1 text-sm text-muted-foreground">{s.sub}</dd>
            </div>
          ))}
        </dl>
        <div className="mt-16 flex justify-center sm:mt-20">
          <LinkButton href="#" onPress={() => setCta({ title: "Get an API key", text: "Free tier included. We\\'ll email your key and a quickstart.", submit: "Get API key", done: "Your API key is on the way" })} size="xl" className="rounded-full bg-white text-black data-[hovered]:bg-white/90">Get an API key<ArrowRight /></LinkButton>
        </div>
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