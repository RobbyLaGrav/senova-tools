var e=`// SPDX-License-Identifier: MIT
// Copyright (c) 2026 Senova Systems LLC and contributors
import * as React from "react"
import { ArrowUpRight, Cpu, Zap, CircleCheck } from "@/components/ui/icons"
import { Button } from "@/components/ui/button"
import { cn } from "@/lib/utils"
import type { Meta } from "@/lib/meta"
import { Toaster, toast } from "@/components/ui/toast"
import { DialogContent, DialogDescription, DialogHeader, DialogTitle } from "@/components/ui/dialog"
import { Form } from "@/components/ui/form"
import { TextField } from "@/components/ui/text-field"

export const meta = {
  title: "Pricing: dark glow cards",
  description: "A dark, technical pricing section for GPU instances with glowing borders, spec sheets and monospace hourly rates.",
  category: "Marketing",
  tags: ["pricing", "dark", "gpu", "infrastructure", "developer", "glow"],
  agent: "Use for developer/infra products with per-hour or per-unit pricing. Always dark (forces the .dark token scope). Edit GPUS.",
  height: 940,
} satisfies Meta

const GPUS = [
  { name: "L4", tag: "Inference", price: "0.48", specs: [["VRAM", "24 GB"], ["vCPU", "8"], ["RAM", "32 GB"], ["Network", "25 Gbps"]], available: "Instant" },
  { name: "H100", tag: "Training", price: "2.19", specs: [["VRAM", "80 GB HBM3"], ["vCPU", "26"], ["RAM", "200 GB"], ["Network", "3.2 Tbps IB"]], available: "Instant", featured: true },
  { name: "B200", tag: "Frontier", price: "3.99", specs: [["VRAM", "192 GB HBM3e"], ["vCPU", "32"], ["RAM", "512 GB"], ["Network", "3.2 Tbps IB"]], available: "Waitlist" },
]

export default function PricingDarkCards() {
  const [cta, setCta] = React.useState<Cta | null>(null)
  return (
    <section className="dark relative isolate overflow-hidden bg-background py-20 text-foreground sm:py-28">
      <div aria-hidden className="absolute inset-0 -z-10 opacity-40 [background-image:linear-gradient(to_right,var(--border)_1px,transparent_1px),linear-gradient(to_bottom,var(--border)_1px,transparent_1px)] [background-size:56px_56px] [mask-image:radial-gradient(ellipse_70%_60%_at_50%_0%,black,transparent)]" />
      <div aria-hidden className="absolute left-1/2 top-0 -z-10 h-80 w-[44rem] max-w-full -translate-x-1/2 rounded-full bg-primary/25 blur-[120px]" />
      <div className="mx-auto max-w-6xl px-4 sm:px-6">
        <div className="mx-auto max-w-2xl text-center">
          <p className="font-mono text-xs uppercase tracking-[0.2em] text-primary">Cortex Cloud</p>
          <h2 className="mt-4 text-balance text-4xl font-semibold tracking-tight sm:text-5xl">GPUs by the second.<br className="hidden sm:block" /> No reservations.</h2>
          <p className="mt-4 text-lg text-muted-foreground">Spin up a cluster in 9 seconds. Billed per second, stopped the moment your job ends.</p>
        </div>

        <div className="mt-14 grid gap-5 md:grid-cols-3">
          {GPUS.map((g) => (
            <div
              key={g.name}
              className={cn(
                "group relative rounded-2xl p-px",
                g.featured ? "bg-gradient-to-b from-primary via-primary/30 to-border" : "bg-gradient-to-b from-border to-border/30",
              )}
            >
              {g.featured ? <div aria-hidden className="absolute -inset-2 -z-10 rounded-3xl bg-primary/20 blur-2xl" /> : null}
              <div className="flex h-full flex-col rounded-[15px] bg-card/95 p-6 backdrop-blur">
                <div className="flex items-center justify-between">
                  <div className="flex items-center gap-3">
                    <span className="grid size-9 place-items-center rounded-lg border border-border bg-background"><Cpu className="size-4 text-primary" /></span>
                    <div>
                      <h3 className="font-mono text-lg font-semibold">{g.name}</h3>
                      <p className="text-xs text-muted-foreground">{g.tag}</p>
                    </div>
                  </div>
                  <span className={cn("flex items-center gap-1.5 rounded-full border border-border px-2 py-0.5 text-[11px]", g.available === "Instant" ? "text-success" : "text-warning")}>
                    <span className="size-1.5 rounded-full bg-current" />{g.available}
                  </span>
                </div>
                <p className="mt-8 font-mono">
                  <span className="text-4xl font-semibold tracking-tight">\${g.price}</span>
                  <span className="text-sm text-muted-foreground"> /gpu/hr</span>
                </p>
                <dl className="mt-6 divide-y divide-border/70 rounded-xl border border-border bg-background/50 font-mono text-xs">
                  {g.specs.map(([k, v]) => (
                    <div key={k} className="flex justify-between px-3 py-2.5"><dt className="text-muted-foreground">{k}</dt><dd>{v}</dd></div>
                  ))}
                </dl>
                <Button variant={g.featured ? "default" : "outline"} className="mt-6 w-full" onPress={() => { if (g.available === "Instant") toast.promise(new Promise((done) => setTimeout(done, 1200)), { loading: \`Provisioning \${g.name}…\`, success: \`\${g.name} is running · $\${g.price}/hr\`, error: "No capacity, try another region" }); else setCta({ title: \`Join the \${g.name} waitlist\`, text: "We'll email you as soon as capacity opens in your region.", submit: "Join waitlist", done: "You're on the list" }) }}>
                  {g.available === "Instant" ? <>Launch {g.name} <Zap /></> : <>Join waitlist <ArrowUpRight /></>}
                </Button>
              </div>
            </div>
          ))}
        </div>
        <p className="mt-10 text-center font-mono text-xs text-muted-foreground">8× clusters, reserved capacity and volume discounts from $1.79/hr → <a href="#" onClick={(e) => { e.preventDefault(); setCta({ title: "Talk to us", text: "Reserved capacity and volume pricing for 8× clusters. We reply within one business day.", submit: "Contact sales", done: "Thanks, we'll be in touch" }) }} className="text-foreground underline underline-offset-4">talk to us</a></p>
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