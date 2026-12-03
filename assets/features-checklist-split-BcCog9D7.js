var e=`// SPDX-License-Identifier: MIT
// Copyright (c) 2026 Senova Systems LLC and contributors
"use client"
import * as React from "react"
import { Checkbox } from "react-aria-components"
import { ArrowRight, Check, Sparkles, CircleCheck } from "@/components/ui/icons"
import { LinkButton, Button } from "@/components/ui/button"
import { cn } from "@/lib/utils"
import type { Meta } from "@/lib/meta"
import { DialogContent, DialogDescription, DialogHeader, DialogTitle } from "@/components/ui/dialog"
import { Form } from "@/components/ui/form"
import { TextField } from "@/components/ui/text-field"

export const meta = {
  title: "Features: checklist split",
  description: "Split section with an interactive launch checklist card on one side and a compact benefit list with CTA on the other.",
  category: "Marketing",
  tags: ["features", "checklist", "split", "onboarding", "benefits", "interactive"],
  agent: "Feature section for workflow or onboarding products. TASKS drive the interactive checklist (React Aria Checkbox); BENEFITS drive the right column.",
  height: 720,
} satisfies Meta

const TASKS = [
  { id: "domain", label: "Connect your domain", meta: "brightline.store · verified", done: true },
  { id: "payments", label: "Turn on payments", meta: "Cards, Apple Pay, Klarna", done: true },
  { id: "tax", label: "Set up tax collection", meta: "Auto-filed in 48 states", done: false },
  { id: "shipping", label: "Add shipping rates", meta: "Live rates from 4 carriers", done: false },
  { id: "launch", label: "Publish your store", meta: "We’ll run a final pre-flight check", done: false },
]

const BENEFITS = [
  { title: "Launch in an afternoon", body: "Guided setup covers the boring parts, from tax nexus to return labels." },
  { title: "Nothing to maintain", body: "Hosting, security patches and PCI compliance are handled for you." },
  { title: "Grows with your catalog", body: "From 12 products to 12,000, the same admin, the same speed." },
]

export default function FeaturesChecklistSplit() {
  const [cta, setCta] = React.useState<Cta | null>(null)
  const [done, setDone] = React.useState<Record<string, boolean>>(Object.fromEntries(TASKS.map((t) => [t.id, t.done])))
  const count = Object.values(done).filter(Boolean).length
  const pct = Math.round((count / TASKS.length) * 100)
  return (
    <section className="bg-background px-4 py-20 sm:px-6 sm:py-24">
      <div className="mx-auto grid max-w-6xl items-center gap-14 lg:grid-cols-2 lg:gap-20">
        <div className="relative isolate order-2 lg:order-1">
          <div aria-hidden className="absolute -inset-4 -z-10 rounded-[2rem] bg-[repeating-linear-gradient(45deg,var(--color-muted)_0_10px,transparent_10px_20px)]" />
          <div className="rounded-2xl border bg-card p-5 shadow-lg sm:p-6">
            <div className="flex items-center justify-between">
              <div><p className="text-sm font-semibold">Launch checklist</p><p className="text-xs text-muted-foreground">{count} of {TASKS.length} complete</p></div>
              <div className="relative grid size-12 place-items-center">
                <svg viewBox="0 0 36 36" className="absolute inset-0 -rotate-90" aria-hidden><circle cx="18" cy="18" r="15" fill="none" stroke="var(--color-muted)" strokeWidth="4" /><circle cx="18" cy="18" r="15" fill="none" stroke="var(--color-success)" strokeWidth="4" strokeLinecap="round" strokeDasharray={\`\${(pct / 100) * 94.2} 94.2\`} className="transition-[stroke-dasharray] duration-500" /></svg>
                <span className="text-[11px] font-semibold">{pct}%</span>
              </div>
            </div>
            <div className="mt-5 grid gap-1.5">
              {TASKS.map((t) => (
                <Checkbox key={t.id} isSelected={done[t.id]} onChange={(v) => setDone((d) => ({ ...d, [t.id]: v }))} className="group flex cursor-default items-center gap-3 rounded-xl border border-transparent p-3 outline-none transition-colors data-[hovered]:bg-muted/60 data-[selected]:bg-muted/40 data-[focus-visible]:ring-[3px] data-[focus-visible]:ring-ring">
                  <span className="grid size-5 shrink-0 place-items-center rounded-full border-2 border-muted-foreground/30 transition-all group-data-[selected]:border-success group-data-[selected]:bg-success group-data-[selected]:text-success-foreground">
                    <Check className="size-3 scale-0 transition-transform group-data-[selected]:scale-100" strokeWidth={3} />
                  </span>
                  <span className="min-w-0 flex-1">
                    <span className="block text-sm font-medium transition-colors group-data-[selected]:text-muted-foreground group-data-[selected]:line-through">{t.label}</span>
                    <span className="block truncate text-xs text-muted-foreground">{t.meta}</span>
                  </span>
                </Checkbox>
              ))}
            </div>
            <div className={cn("mt-4 flex items-center gap-2 rounded-xl px-3 py-2.5 text-xs transition-colors", pct === 100 ? "bg-success/12 text-success" : "bg-muted text-muted-foreground")}>
              <Sparkles className="size-3.5" />{pct === 100 ? "You’re live. First order incoming." : \`Most stores finish in \${(TASKS.length - count) * 6} more minutes.\`}
            </div>
          </div>
        </div>

        <div className="order-1 lg:order-2">
          <p className="text-sm font-semibold text-primary">Brightline Commerce</p>
          <h2 className="mt-3 text-balance text-3xl font-semibold tracking-tight sm:text-5xl">A store that sets itself up</h2>
          <p className="mt-4 max-w-md text-pretty text-muted-foreground sm:text-lg">Tick the boxes, we do the plumbing. Try it: the checklist on this page works.</p>
          <dl className="mt-10 grid gap-6">
            {BENEFITS.map((b, i) => (
              <div key={b.title} className="flex gap-4">
                <span className="font-mono text-sm text-muted-foreground">0{i + 1}</span>
                <div><dt className="font-medium">{b.title}</dt><dd className="mt-1 text-sm text-muted-foreground">{b.body}</dd></div>
              </div>
            ))}
          </dl>
          <LinkButton href="#" onPress={() => setCta({ title: "Start selling", text: "Open your store in minutes. We'll send a link to finish setup.", submit: "Create store", done: "Your store is ready" })} size="lg" className="mt-10">Start selling<ArrowRight /></LinkButton>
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