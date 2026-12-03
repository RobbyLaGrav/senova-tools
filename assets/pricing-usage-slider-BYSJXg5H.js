var e=`// SPDX-License-Identifier: MIT
// Copyright (c) 2026 Senova Systems LLC and contributors
"use client"
import * as React from "react"
import { Label, Slider, SliderOutput, SliderThumb, SliderTrack } from "react-aria-components"
import { ArrowRight, Check, Mail, CircleCheck } from "@/components/ui/icons"
import { Badge } from "@/components/ui/badge"
import { Button } from "@/components/ui/button"
import { cn, formatCompact } from "@/lib/utils"
import type { Meta } from "@/lib/meta"
import { DialogContent, DialogDescription, DialogHeader, DialogTitle } from "@/components/ui/dialog"
import { Form } from "@/components/ui/form"
import { TextField } from "@/components/ui/text-field"

export const meta = {
  title: "Pricing: usage slider",
  description: "Drag a slider to set monthly volume and watch the price, per-unit rate and active tier update live.",
  category: "Marketing",
  tags: ["pricing", "usage based", "slider", "calculator", "metered", "api"],
  agent: "Use for metered/usage-based products. Edit STEPS (volumes the slider snaps to) and TIERS (graduated per-1k rates); priceFor() does the maths.",
  height: 690,
} satisfies Meta

const STEPS = [10_000, 50_000, 100_000, 250_000, 500_000, 1_000_000, 2_500_000, 5_000_000, 10_000_000]

/** Graduated tiers: rate per 1,000 emails for volume up to \`upTo\`. */
const TIERS = [
  { upTo: 10_000, rate: 0, label: "First 10k" },
  { upTo: 100_000, rate: 0.8, label: "10k-100k" },
  { upTo: 1_000_000, rate: 0.5, label: "100k-1M" },
  { upTo: Infinity, rate: 0.3, label: "1M+" },
]

function priceFor(volume: number) {
  let total = 0
  let prev = 0
  for (const t of TIERS) {
    const inTier = Math.max(0, Math.min(volume, t.upTo) - prev)
    total += (inTier / 1000) * t.rate
    prev = t.upTo
    if (volume <= t.upTo) break
  }
  return total
}

const INCLUDED = ["Dedicated IPs from 500k / mo", "Inbound parsing & webhooks", "Deliverability insights", "99.99% API uptime SLA"]

export default function PricingUsageSlider() {
  const [cta, setCta] = React.useState<Cta | null>(null)
  const [idx, setIdx] = React.useState(4)
  const volume = STEPS[idx]!
  const price = priceFor(volume)
  const activeTier = TIERS.findIndex((t) => volume <= t.upTo)

  return (
    <section className="bg-background py-20 sm:py-28">
      <div className="mx-auto grid max-w-6xl gap-12 px-4 sm:px-6 lg:grid-cols-[1fr_1.2fr] lg:items-center lg:gap-16">
        <div>
          <Badge variant="outline" className="gap-1.5"><Mail /> Relay Email API</Badge>
          <h2 className="mt-5 text-balance text-4xl font-semibold tracking-tight sm:text-5xl">Pay for what you send. Nothing else.</h2>
          <p className="mt-4 text-lg text-muted-foreground">The first 10,000 emails every month are on us. After that, rates drop automatically as you grow.</p>
          <ul className="mt-8 grid gap-3 text-sm sm:grid-cols-2 lg:grid-cols-1">
            {INCLUDED.map((f) => (
              <li key={f} className="flex items-center gap-3"><Check className="size-4 text-primary" />{f}</li>
            ))}
          </ul>
        </div>

        <div className="rounded-3xl border bg-card p-6 shadow-lg sm:p-10">
          <Slider minValue={0} maxValue={STEPS.length - 1} step={1} value={idx} onChange={(v) => setIdx(v as number)} className="grid gap-5">
            <div className="flex items-end justify-between gap-4">
              <Label className="text-sm font-medium text-muted-foreground">Emails per month</Label>
              <SliderOutput className="text-2xl font-semibold tabular-nums tracking-tight">{() => volume.toLocaleString("en-US")}</SliderOutput>
            </div>
            <SliderTrack className="relative h-7 w-full">
              {({ state }) => (
                <>
                  <div className="absolute inset-x-0 top-1/2 h-2 -translate-y-1/2 rounded-full bg-muted" />
                  <div className="absolute left-0 top-1/2 h-2 -translate-y-1/2 rounded-full bg-gradient-to-r from-brand-from to-brand-to" style={{ width: \`\${state.getThumbPercent(0) * 100}%\` }} />
                  <SliderThumb
                    aria-label="Emails per month"
                    className="top-1/2 size-7 cursor-grab rounded-full border-4 border-background bg-primary shadow-md outline-none transition-transform data-[dragging]:scale-110 data-[dragging]:cursor-grabbing data-[focus-visible]:ring-[3px] data-[focus-visible]:ring-ring"
                  />
                </>
              )}
            </SliderTrack>
            <div className="flex justify-between text-xs text-muted-foreground tabular-nums">
              <span>10k</span><span>250k</span><span>1M</span><span>10M</span>
            </div>
          </Slider>

          <div className="mt-10 flex flex-col gap-6 rounded-2xl bg-muted/60 p-6 sm:flex-row sm:items-end sm:justify-between">
            <div>
              <p className="text-sm text-muted-foreground">Estimated monthly cost</p>
              <p className="mt-1 text-5xl font-semibold tracking-tighter tabular-nums" aria-live="polite">\${Math.round(price).toLocaleString("en-US")}</p>
              <p className="mt-2 text-xs text-muted-foreground tabular-nums">
                {price === 0 ? "Free tier" : \`≈ $\${((price / volume) * 1000).toFixed(2)} per 1,000 emails · \${formatCompact(volume)} sent\`}
              </p>
            </div>
            <Button size="lg" className="w-full sm:w-auto" onPress={() => setCta({ title: "Start sending", text: price === 0 ? "Free up to your current volume. Verify a domain and send in minutes." : \`About $\${Math.round(price).toLocaleString("en-US")} a month at \${formatCompact(volume)} emails. Verify a domain and send in minutes.\`, submit: "Create account", done: "Check your inbox" })}>Start sending <ArrowRight /></Button>
          </div>

          <div className="mt-6 grid grid-cols-2 gap-2 sm:grid-cols-4">
            {TIERS.map((t, i) => (
              <div key={t.label} className={cn("rounded-xl border px-3 py-2.5 transition-colors", i <= activeTier ? "border-primary/30 bg-primary/[0.06]" : "opacity-60")}>
                <p className="text-[11px] text-muted-foreground">{t.label}</p>
                <p className="text-sm font-semibold tabular-nums">{t.rate === 0 ? "Free" : \`$\${t.rate.toFixed(2)}\`}<span className="font-normal text-muted-foreground">{t.rate ? " /1k" : ""}</span></p>
              </div>
            ))}
          </div>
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