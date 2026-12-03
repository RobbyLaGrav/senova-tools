var e=`// SPDX-License-Identifier: MIT
// Copyright (c) 2026 Senova Systems LLC and contributors
import * as React from "react"
import { ArrowRight, Check, CircleCheck } from "@/components/ui/icons"
import { Button } from "@/components/ui/button"
import type { Meta } from "@/lib/meta"
import { Toaster, toast } from "@/components/ui/toast"
import { DialogContent, DialogDescription, DialogHeader, DialogTitle } from "@/components/ui/dialog"
import { Form } from "@/components/ui/form"
import { TextField } from "@/components/ui/text-field"

export const meta = {
  title: "Pricing: two plans",
  description: "A personal and a pro plan side by side: a quiet free card next to a bold inverted card with a gradient glow.",
  category: "Marketing",
  tags: ["pricing", "two plans", "free", "pro", "consumer"],
  agent: "Use when you sell exactly two plans (free + paid). Edit FREE and PRO; the pro card is inverted (bg-foreground) so it reads in both themes.",
  height: 840,
} satisfies Meta

const FREE = {
  name: "Personal",
  price: "$0",
  note: "Free forever, no card required",
  features: ["Unlimited notes on 2 devices", "Daily backlinks & graph view", "Web clipper", "Markdown export"],
}

const PRO = {
  name: "Fieldnote Pro",
  price: "$8",
  note: "per month, billed yearly ($10 monthly)",
  features: ["Unlimited devices with instant sync", "Offline-first, end-to-end encrypted", "AI search across every note", "Version history for 1 year", "Publish notes to the web", "Custom domains & themes"],
}

export default function PricingTwoPlans() {
  const [cta, setCta] = React.useState<Cta | null>(null)
  return (
    <section className="bg-background py-20 sm:py-28">
      <div className="mx-auto max-w-5xl px-4 sm:px-6">
        <div className="flex flex-col gap-4 md:flex-row md:items-end md:justify-between">
          <div className="max-w-xl">
            <h2 className="text-balance text-4xl font-semibold tracking-tight sm:text-5xl">
              Simple plans for a <span className="font-display font-normal italic">clearer</span> mind
            </h2>
          </div>
          <p className="max-w-sm text-muted-foreground">Start with Personal. Upgrade when your notes need to follow you everywhere.</p>
        </div>

        <div className="mt-12 grid gap-5 md:grid-cols-[1fr_1.25fr]">
          <div className="flex flex-col rounded-3xl border bg-card p-8">
            <h3 className="font-medium">{FREE.name}</h3>
            <p className="mt-6 text-5xl font-semibold tracking-tighter">{FREE.price}</p>
            <p className="mt-2 text-sm text-muted-foreground">{FREE.note}</p>
            <ul className="mt-8 flex-1 space-y-3 text-sm">
              {FREE.features.map((f) => (
                <li key={f} className="flex items-center gap-3"><Check className="size-4 text-muted-foreground" />{f}</li>
              ))}
            </ul>
            <Button variant="outline" size="lg" className="mt-10 w-full" onPress={() => { toast.promise(new Promise((done) => setTimeout(done, 900)), { loading: "Preparing your download…", success: "Download started · Fieldnote for your platform", error: "Download failed" }) }}>Download for free</Button>
          </div>

          <div className="relative isolate flex flex-col overflow-hidden rounded-3xl bg-foreground p-8 text-background shadow-xl">
            <div aria-hidden className="absolute -right-24 -top-24 -z-10 size-72 rounded-full bg-gradient-to-br from-brand-from to-brand-to opacity-60 blur-3xl" />
            <div aria-hidden className="absolute -bottom-32 left-10 -z-10 size-64 rounded-full bg-brand-to opacity-25 blur-3xl" />
            <div className="flex items-center justify-between">
              <h3 className="font-medium">{PRO.name}</h3>
              <span className="rounded-full border border-background/20 px-2.5 py-1 text-xs">Save 20%</span>
            </div>
            <p className="mt-6 flex items-baseline gap-2"><span className="text-5xl font-semibold tracking-tighter">{PRO.price}</span><span className="text-sm opacity-70">/ mo</span></p>
            <p className="mt-2 text-sm opacity-70">{PRO.note}</p>
            <ul className="mt-8 grid flex-1 gap-3 text-sm sm:grid-cols-2">
              {PRO.features.map((f) => (
                <li key={f} className="flex gap-3">
                  <span className="mt-0.5 grid size-4 shrink-0 place-items-center rounded-full bg-gradient-to-br from-brand-from to-brand-to"><Check className="size-2.5 text-white" strokeWidth={3} /></span>
                  {f}
                </li>
              ))}
            </ul>
            <Button onPress={() => setCta({ title: "Get Fieldnote Pro", text: "Sync across every device, billed yearly. We\\'ll email a secure checkout link.", submit: "Continue to checkout", done: "Checkout link sent" })} size="lg" className="mt-10 w-full bg-background text-foreground shadow-none data-[hovered]:bg-background/90">Get Pro <ArrowRight /></Button>
          </div>
        </div>
        <p className="mt-6 text-center text-sm text-muted-foreground">30-day refund, no questions. Students get Pro free with a .edu address.</p>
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