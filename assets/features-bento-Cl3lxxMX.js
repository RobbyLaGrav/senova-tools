var e=`// SPDX-License-Identifier: MIT
// Copyright (c) 2026 Senova Systems LLC and contributors
import { CreditCard, Globe, Receipt, ShieldCheck } from "@/components/ui/icons"
import { Avatar } from "@/components/ui/avatar"
import { cn } from "@/lib/utils"
import type { Meta } from "@/lib/meta"

export const meta = {
  title: "Features: bento grid with mini visuals",
  description: "Asymmetric bento of fintech features, each tile illustrated with a small live-looking visual: a card, a world map of payouts, approvals and a fraud meter.",
  category: "Marketing",
  tags: ["features", "bento", "grid", "fintech", "cards", "visual"],
  agent: "Feature overview for product pages. Each tile is a private component; replace copy and data. 1 column on phones, 6-column grid on lg.",
  height: 860,
} satisfies Meta

const DOTS = [[18, 34], [22, 38], [27, 30], [47, 28], [50, 33], [52, 25], [55, 40], [72, 34], [78, 42], [84, 58], [30, 62], [33, 70], [53, 60], [60, 52]]
const APPROVALS = [
  { name: "Grace Kim", what: "Figma annual seat", amt: "$540.00", ok: true },
  { name: "Omar Farouk", what: "Team offsite — Lisbon", amt: "$3,210.00", ok: false },
  { name: "Ines Duarte", what: "AWS reserved instances", amt: "$12,400.00", ok: true },
]

function Tile({ className, title, body, children }: { className?: string; title: string; body: string; children: React.ReactNode }) {
  return (
    <div className={cn("group relative flex flex-col overflow-hidden rounded-3xl border bg-card", className)}>
      <div className="relative flex-1 overflow-hidden">{children}</div>
      <div className="p-6 pt-4">
        <h3 className="font-semibold tracking-tight">{title}</h3>
        <p className="mt-1 text-sm text-muted-foreground">{body}</p>
      </div>
    </div>
  )
}

export default function FeaturesBento() {
  return (
    <section className="bg-background px-4 py-20 sm:px-6 sm:py-24">
      <div className="mx-auto max-w-6xl">
        <div className="max-w-2xl">
          <h2 className="text-balance text-3xl font-semibold tracking-tight sm:text-5xl">Spend management that finance teams <span className="text-muted-foreground">actually enjoy.</span></h2>
        </div>
        <div className="mt-12 grid gap-4 lg:grid-cols-6">
          <Tile className="lg:col-span-4" title="Cards with built-in policy" body="Issue virtual and physical cards in seconds, each with its own limits, merchants and receipt rules.">
            <div className="relative h-64 bg-gradient-to-br from-muted/60 to-transparent">
              <div aria-hidden className="absolute left-1/2 top-10 w-72 -translate-x-[70%] rotate-[-8deg] rounded-2xl bg-gradient-to-br from-foreground to-foreground/80 p-5 text-background shadow-xl transition-transform duration-500 group-hover:rotate-[-12deg]">
                <div className="flex justify-between text-xs opacity-80"><span>Halcyon</span><CreditCard className="size-4" /></div>
                <p className="mt-10 font-mono text-sm tracking-widest">•••• •••• •••• 4821</p>
                <div className="mt-3 flex justify-between text-[10px] uppercase opacity-70"><span>Design team</span><span>$2,000 / mo</span></div>
              </div>
              <div className="absolute left-1/2 top-16 w-72 -translate-x-[15%] rotate-[6deg] rounded-2xl bg-gradient-to-br from-brand-from to-brand-to p-5 text-white shadow-xl transition-transform duration-500 group-hover:rotate-[10deg]">
                <div className="flex justify-between text-xs opacity-90"><span>Halcyon</span><span className="rounded bg-white/20 px-1.5 text-[10px]">Virtual</span></div>
                <p className="mt-10 font-mono text-sm tracking-widest">•••• •••• •••• 0397</p>
                <div className="mt-3 flex justify-between text-[10px] uppercase opacity-80"><span>Ads · Meta only</span><span>$15,000 / mo</span></div>
              </div>
            </div>
          </Tile>

          <Tile className="lg:col-span-2" title="Fraud caught in flight" body="Models trained on $90B of spend block bad charges before they settle.">
            <div className="grid h-64 place-items-center">
              <div className="relative grid size-40 place-items-center">
                <svg viewBox="0 0 100 100" className="absolute inset-0 -rotate-90" aria-hidden>
                  <circle cx="50" cy="50" r="42" fill="none" stroke="var(--color-muted)" strokeWidth="8" />
                  <circle cx="50" cy="50" r="42" fill="none" stroke="var(--color-success)" strokeWidth="8" strokeLinecap="round" strokeDasharray="250 264" />
                </svg>
                <div className="text-center"><ShieldCheck className="mx-auto size-5 text-success" /><p className="mt-1 text-2xl font-semibold tracking-tight">99.7%</p><p className="text-[11px] text-muted-foreground">blocked pre-settle</p></div>
              </div>
            </div>
          </Tile>

          <Tile className="lg:col-span-2" title="Approvals in Slack" body="Route by amount, team or vendor. Approve with one tap.">
            <div className="grid h-64 content-center gap-2 px-5">
              {APPROVALS.map((a, i) => (
                <div key={a.name} className={cn("flex items-center gap-3 rounded-xl border bg-background p-2.5 shadow-xs transition-transform", i === 1 && "translate-x-3 group-hover:translate-x-0")}>
                  <Avatar name={a.name} size="sm" />
                  <div className="min-w-0 flex-1"><p className="truncate text-xs font-medium">{a.what}</p><p className="text-[11px] text-muted-foreground">{a.name} · {a.amt}</p></div>
                  <span className={cn("rounded-full px-2 py-0.5 text-[10px] font-medium", a.ok ? "bg-success/12 text-success" : "bg-warning/18 text-warning-foreground dark:text-warning")}>{a.ok ? "Approved" : "Pending"}</span>
                </div>
              ))}
            </div>
          </Tile>

          <Tile className="lg:col-span-2" title="Receipts that file themselves" body="Forward, snap or let us match it from your inbox.">
            <div className="relative grid h-64 place-items-center">
              <div className="w-44 rotate-2 rounded-lg border bg-background p-4 font-mono text-[10px] shadow-md transition-transform group-hover:rotate-0">
                <div className="flex items-center justify-between"><Receipt className="size-4" /><span className="rounded bg-success/12 px-1.5 py-0.5 text-success">Matched</span></div>
                <p className="mt-3 font-sans text-xs font-semibold">Blue Bottle Coffee</p>
                {[["Oat latte ×4", "22.00"], ["Pastries ×6", "27.50"], ["Tax", "4.33"]].map(([k, v]) => <p key={k} className="mt-1 flex justify-between text-muted-foreground"><span>{k}</span><span>{v}</span></p>)}
                <p className="mt-2 flex justify-between border-t border-dashed pt-2 font-semibold"><span>Total</span><span>$53.83</span></p>
              </div>
            </div>
          </Tile>

          <Tile className="lg:col-span-2" title="Pay anyone, anywhere" body="Local payouts in 64 countries, at the mid-market rate.">
            <div className="relative h-64">
              <div aria-hidden className="absolute inset-6 opacity-60 [background-image:radial-gradient(var(--color-muted-foreground)_1px,transparent_1.2px)] [background-size:9px_9px] [mask-image:radial-gradient(ellipse,black_40%,transparent_72%)]" />
              {DOTS.map(([x, y], i) => (
                <span key={i} className="absolute size-2 -translate-x-1/2 -translate-y-1/2 rounded-full bg-primary" style={{ left: \`\${x}%\`, top: \`\${y}%\` }}>
                  {i % 4 === 0 ? <span className="absolute inset-0 rounded-full bg-primary animate-ping-slow" style={{ animationDelay: \`\${i * 0.3}s\` }} /> : null}
                </span>
              ))}
              <div className="absolute bottom-4 left-4 flex items-center gap-2 rounded-full border bg-background/90 px-3 py-1 text-xs shadow-sm backdrop-blur"><Globe className="size-3.5 text-primary" />€4,200 → Lisbon · arrived in 41s</div>
            </div>
          </Tile>
        </div>
      </div>
    </section>
  )
}
`;export{e as default};