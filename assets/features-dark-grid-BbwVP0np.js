var e=`// SPDX-License-Identifier: MIT
// Copyright (c) 2026 Senova Systems LLC and contributors
import { Activity, Boxes, Cpu, GitMerge, Network, ShieldHalf } from "@/components/ui/icons"
import type { Meta } from "@/lib/meta"

export const meta = {
  title: "Features: dark grid with glowing cells",
  description: "Always-dark feature grid on a blueprint background; each cell has a glowing top edge, a corner glow on hover and a mono stat.",
  category: "Marketing",
  tags: ["features", "dark", "grid", "glow", "developer", "infrastructure", "gpu"],
  agent: "Feature grid for technical products. Forced dark via the \`dark\` class. Replace CELLS (icon, title, body, stat, hue). Hue picks each cell's glow colour.",
  height: 760,
} satisfies Meta

const CELLS = [
  { icon: Cpu, title: "H200s on demand", body: "Spin up 8×H200 nodes in under 40 seconds. Billed per second.", stat: "38s cold start", hue: "var(--color-chart-2)" },
  { icon: Network, title: "3.2 Tb/s interconnect", body: "InfiniBand fabric across every node in a training cluster.", stat: "NDR 400", hue: "var(--color-chart-5)" },
  { icon: Boxes, title: "Bring any container", body: "Your image, your CUDA version. We cache layers globally.", stat: "OCI compatible", hue: "var(--color-chart-3)" },
  { icon: GitMerge, title: "Checkpoint and resume", body: "Preempted? Training picks up from the last step automatically.", stat: "≤ 1 step lost", hue: "var(--color-chart-4)" },
  { icon: Activity, title: "Live GPU telemetry", body: "Utilisation, memory and thermals per device, streamed to your dashboards.", stat: "1s resolution", hue: "var(--color-chart-1)" },
  { icon: ShieldHalf, title: "Private by default", body: "VPC peering, no public IPs, and your weights never leave your bucket.", stat: "SOC 2 Type II", hue: "var(--color-info)" },
]

export default function FeaturesDarkGrid() {
  return (
    <section className="dark relative isolate overflow-hidden bg-background px-4 py-20 text-foreground sm:px-6 sm:py-28">
      <div aria-hidden className="absolute inset-0 -z-10 [background-image:linear-gradient(oklch(1_0_0/0.04)_1px,transparent_1px),linear-gradient(90deg,oklch(1_0_0/0.04)_1px,transparent_1px)] [background-size:24px_24px]" />
      <div aria-hidden className="absolute left-1/2 top-0 -z-10 h-80 w-[48rem] max-w-full -translate-x-1/2 bg-chart-2/20 blur-[100px]" />
      <div className="mx-auto max-w-6xl">
        <div className="mx-auto max-w-2xl text-center">
          <p className="font-mono text-xs uppercase tracking-[0.25em] text-chart-2">Foundry Compute</p>
          <h2 className="mt-4 text-balance bg-gradient-to-b from-white to-white/60 bg-clip-text text-3xl font-semibold tracking-tight text-transparent sm:text-5xl">GPUs without the waitlist</h2>
          <p className="mt-4 text-pretty text-muted-foreground sm:text-lg">Train and serve models on dedicated clusters, provisioned by API, priced like it’s not 2023 anymore.</p>
        </div>
        <div className="mt-16 grid gap-px overflow-hidden rounded-2xl border border-white/10 bg-white/10 sm:grid-cols-2 lg:grid-cols-3">
          {CELLS.map((c) => (
            <div key={c.title} className="group relative overflow-hidden bg-background p-7 transition-colors hover:bg-white/[0.02]" style={{ ["--hue" as string]: c.hue }}>
              <div aria-hidden className="absolute inset-x-8 top-0 h-px bg-gradient-to-r from-transparent via-[var(--hue)] to-transparent opacity-60 transition-opacity group-hover:opacity-100" />
              <div aria-hidden className="absolute -left-16 -top-16 size-40 rounded-full bg-[var(--hue)] opacity-0 blur-3xl transition-opacity duration-500 group-hover:opacity-25" />
              <span className="relative grid size-10 place-items-center rounded-lg border border-white/10 bg-white/5 text-[var(--hue)] shadow-[0_0_24px_-6px_var(--hue)]"><c.icon className="size-5" /></span>
              <h3 className="relative mt-6 font-semibold tracking-tight">{c.title}</h3>
              <p className="relative mt-2 text-sm leading-relaxed text-muted-foreground">{c.body}</p>
              <p className="relative mt-6 inline-flex items-center gap-2 font-mono text-xs text-muted-foreground"><span className="size-1.5 rounded-full bg-[var(--hue)]" />{c.stat}</p>
            </div>
          ))}
        </div>
      </div>
    </section>
  )
}
`;export{e as default};