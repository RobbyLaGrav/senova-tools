var e=`// SPDX-License-Identifier: MIT
// Copyright (c) 2026 Senova Systems LLC and contributors
"use client"
import * as React from "react"
import { ArrowUpRight, ChevronRight, CircleCheck } from "@/components/ui/icons"
import { LinkButton, Button } from "@/components/ui/button"
import type { Meta } from "@/lib/meta"
import { Toaster, toast } from "@/components/ui/toast"
import { DialogContent, DialogDescription, DialogHeader, DialogTitle } from "@/components/ui/dialog"
import { Form } from "@/components/ui/form"
import { TextField } from "@/components/ui/text-field"

export const meta = {
  title: "Hero: dark with glowing beam",
  description: "Always-dark hero with a perspective grid floor, a vertical light beam, a horizon glow and a region status strip.",
  category: "Marketing",
  tags: ["hero", "dark", "glow", "beam", "grid", "infrastructure", "developer"],
  agent: "Hero for infra or developer products. The section forces dark tokens with the \`dark\` class, so it stays dark in light mode. Replace copy and REGIONS.",
  height: 760,
} satisfies Meta

const REGIONS = [
  { code: "iad1", city: "Washington", ms: 12 },
  { code: "fra1", city: "Frankfurt", ms: 9 },
  { code: "sin1", city: "Singapore", ms: 14 },
  { code: "gru1", city: "São Paulo", ms: 18 },
  { code: "syd1", city: "Sydney", ms: 16 },
]

export default function HeroDarkGlow() {
  const [cta, setCta] = React.useState<Cta | null>(null)
  return (
    <section className="dark relative isolate overflow-hidden bg-background px-4 pb-20 pt-24 text-foreground sm:px-6 sm:pt-32">
      {/* perspective grid floor */}
      <div aria-hidden className="absolute inset-x-0 bottom-0 -z-10 h-[60%] [perspective:600px]">
        <div className="absolute inset-0 origin-bottom [transform:rotateX(62deg)] [background-image:linear-gradient(to_right,oklch(1_0_0/0.09)_1px,transparent_1px),linear-gradient(to_bottom,oklch(1_0_0/0.09)_1px,transparent_1px)] [background-size:64px_64px] [mask-image:linear-gradient(to_top,black_10%,transparent_85%)]" />
      </div>
      {/* horizon glow */}
      <div aria-hidden className="absolute left-1/2 top-[60%] -z-10 h-40 w-[70rem] max-w-[200vw] -translate-x-1/2 rounded-[100%] bg-brand-from/40 blur-[90px]" />
      <div aria-hidden className="absolute left-1/2 top-[64%] -z-10 h-px w-[46rem] max-w-full -translate-x-1/2 bg-gradient-to-r from-transparent via-brand-from to-transparent" />
      {/* vertical beam */}
      <div aria-hidden className="absolute left-1/2 top-0 -z-10 h-[64%] w-px -translate-x-1/2 bg-gradient-to-b from-transparent via-brand-from/70 to-brand-from" />
      <div aria-hidden className="absolute left-1/2 top-0 -z-10 h-[64%] w-24 -translate-x-1/2 bg-gradient-to-b from-transparent to-brand-from/25 blur-2xl" />
      {/* stars */}
      <div aria-hidden className="absolute inset-0 -z-10 opacity-40 [background-image:radial-gradient(oklch(1_0_0/0.5)_1px,transparent_1px)] [background-size:44px_44px] [mask-image:radial-gradient(ellipse_at_top,black,transparent_60%)]" />

      <div className="mx-auto flex max-w-4xl flex-col items-center text-center">
        <a href="#" onClick={(e) => { e.preventDefault(); toast("Would open the status page", { description: "All 34 regions operational." }) }} className="inline-flex items-center gap-1.5 rounded-full border border-white/10 bg-white/5 px-3 py-1 text-xs text-muted-foreground backdrop-blur transition-colors hover:text-foreground">
          <span className="size-1.5 rounded-full bg-success shadow-[0_0_8px] shadow-success" />All 34 regions operational<ChevronRight className="size-3" />
        </a>
        <h1 className="mt-8 text-balance bg-gradient-to-b from-white to-white/55 bg-clip-text text-5xl font-semibold tracking-tighter text-transparent sm:text-7xl">Your backend, at the speed of light</h1>
        <p className="mt-6 max-w-xl text-pretty text-base text-muted-foreground sm:text-lg">Vector runs your functions, queues and Postgres in 34 regions with one deploy. Cold starts measured in microseconds, bills measured in cents.</p>
        <div className="mt-10 flex w-full flex-col gap-3 sm:w-auto sm:flex-row">
          <LinkButton href="#" onPress={() => setCta({ title: "Deploy in 30 seconds", text: "Create a free account and run one command to ship your first function.", submit: "Create account", done: "Account created" })} size="xl" className="bg-white text-black shadow-[0_0_40px_-8px] shadow-brand-from data-[hovered]:bg-white/90">Deploy in 30 seconds</LinkButton>
          <LinkButton href="#" onPress={() => toast("Would open /docs", { description: "Quickstart, CLI reference and guides." })} size="xl" variant="glass" className="text-white">Read the docs<ArrowUpRight /></LinkButton>
        </div>
      </div>

      <div className="mx-auto mt-24 grid max-w-4xl grid-cols-2 gap-px overflow-hidden rounded-2xl border border-white/10 bg-white/10 backdrop-blur-md sm:mt-32 sm:grid-cols-5">
        {REGIONS.map((r, i) => (
          <div key={r.code} className={"bg-background/70 px-4 py-4 text-left" + (i === 4 ? " col-span-2 sm:col-span-1" : "")}>
            <div className="flex items-center justify-between font-mono text-[11px] text-muted-foreground"><span>{r.code}</span><span className="size-1.5 rounded-full bg-success" /></div>
            <p className="mt-2 text-sm font-medium">{r.city}</p>
            <p className="font-mono text-xs text-brand-from">{r.ms}ms p50</p>
          </div>
        ))}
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