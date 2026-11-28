// SPDX-License-Identifier: AGPL-3.0-or-later
// Copyright (c) 2026 Senova Systems LLC and contributors
import { ArrowUpRight, Cpu, Zap } from "lucide-react"
import { Button } from "@/components/ui/button"
import { cn } from "@/lib/utils"
import type { Meta } from "@/lib/meta"

export const meta = {
  title: "Pricing: dark glow cards",
  description: "A dark, technical pricing section for GPU instances with glowing borders, spec sheets and monospace hourly rates.",
  category: "Marketing",
  tags: ["pricing", "dark", "gpu", "infrastructure", "developer", "glow"],
  agent: "Use for developer/infra products with per-hour or per-unit pricing. Always dark (forces the .dark token scope). Edit GPUS.",
  height: 820,
} satisfies Meta

const GPUS = [
  { name: "L4", tag: "Inference", price: "0.48", specs: [["VRAM", "24 GB"], ["vCPU", "8"], ["RAM", "32 GB"], ["Network", "25 Gbps"]], available: "Instant" },
  { name: "H100", tag: "Training", price: "2.19", specs: [["VRAM", "80 GB HBM3"], ["vCPU", "26"], ["RAM", "200 GB"], ["Network", "3.2 Tbps IB"]], available: "Instant", featured: true },
  { name: "B200", tag: "Frontier", price: "3.99", specs: [["VRAM", "192 GB HBM3e"], ["vCPU", "32"], ["RAM", "512 GB"], ["Network", "3.2 Tbps IB"]], available: "Waitlist" },
]

export default function PricingDarkCards() {
  return (
    <section className="dark relative isolate overflow-hidden bg-background py-20 text-foreground sm:py-28">
      <div aria-hidden className="absolute inset-0 -z-10 opacity-40 [background-image:linear-gradient(to_right,var(--color-border)_1px,transparent_1px),linear-gradient(to_bottom,var(--color-border)_1px,transparent_1px)] [background-size:56px_56px] [mask-image:radial-gradient(ellipse_70%_60%_at_50%_0%,black,transparent)]" />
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
                  <span className="text-4xl font-semibold tracking-tight">${g.price}</span>
                  <span className="text-sm text-muted-foreground"> /gpu/hr</span>
                </p>
                <dl className="mt-6 divide-y divide-border/70 rounded-xl border border-border bg-background/50 font-mono text-xs">
                  {g.specs.map(([k, v]) => (
                    <div key={k} className="flex justify-between px-3 py-2.5"><dt className="text-muted-foreground">{k}</dt><dd>{v}</dd></div>
                  ))}
                </dl>
                <Button variant={g.featured ? "default" : "outline"} className="mt-6 w-full">
                  {g.available === "Instant" ? <>Launch {g.name} <Zap /></> : <>Join waitlist <ArrowUpRight /></>}
                </Button>
              </div>
            </div>
          ))}
        </div>
        <p className="mt-10 text-center font-mono text-xs text-muted-foreground">8× clusters, reserved capacity and volume discounts from $1.79/hr → <a href="#" className="text-foreground underline underline-offset-4">talk to us</a></p>
      </div>
    </section>
  )
}
