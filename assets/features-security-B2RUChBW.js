var e=`// SPDX-License-Identifier: MIT
// Copyright (c) 2026 Senova Systems LLC and contributors
import { ArrowRight, Eye, FileLock as FileLock2, KeyRound, Lock, Scroll as ScrollText, ServerCog } from "@/components/ui/icons"
import { LinkButton } from "@/components/ui/button"
import type { Meta } from "@/lib/meta"
import { Toaster, toast } from "@/components/ui/toast"

export const meta = {
  title: "Features: security and compliance",
  description: "Dark trust section with an encryption visual (concentric rings around a lock with streaming ciphertext), compliance badges and security controls.",
  category: "Marketing",
  tags: ["features", "security", "compliance", "soc 2", "hipaa", "encryption", "trust", "enterprise"],
  agent: "Security/trust section for enterprise pages. Forced dark via the \`dark\` class. Replace BADGES and CONTROLS; link to your trust center.",
  height: 760,
} satisfies Meta

const BADGES = [
  { name: "SOC 2", sub: "Type II" }, { name: "ISO", sub: "27001" }, { name: "HIPAA", sub: "BAA available" }, { name: "GDPR", sub: "EU data residency" },
]
const CONTROLS = [
  { icon: KeyRound, title: "Customer-managed keys", body: "Bring your own KMS key. Revoke it and your data is unreadable, even to us." },
  { icon: ScrollText, title: "Immutable audit logs", body: "Every read, write and export, streamed to your SIEM in real time." },
  { icon: Eye, title: "Zero standing access", body: "Engineers get time-boxed, approved access with session recording." },
  { icon: ServerCog, title: "Single-tenant option", body: "Dedicated infrastructure in the AWS or GCP region of your choice." },
]
const CIPHER = "a9f3·0c7e·d41b·88e2·5f60·b7c9·12ad·e93f·4c08·7be1·f2d6·039a·6e5c·b1f7·8d24·c0e9"

export default function FeaturesSecurity() {
  return (
    <section className="dark relative isolate overflow-hidden bg-background px-4 py-20 text-foreground sm:px-6 sm:py-24">
      <div aria-hidden className="absolute inset-0 -z-10 bg-[radial-gradient(ellipse_at_70%_40%,color-mix(in_oklch,var(--color-success)_14%,transparent),transparent_55%)]" />
      <div className="mx-auto grid max-w-6xl items-center gap-14 lg:grid-cols-2">
        <div>
          <p className="flex items-center gap-2 text-sm font-medium text-success"><FileLock2 className="size-4" />Vaultline security</p>
          <h2 className="mt-4 text-balance text-3xl font-semibold tracking-tight sm:text-5xl">Your patients’ data never sees daylight</h2>
          <p className="mt-4 max-w-md text-pretty text-muted-foreground sm:text-lg">AES-256 at rest, TLS 1.3 in transit and field-level encryption for every PHI column. Audited twice a year by people who enjoy finding things.</p>
          <div className="mt-8 grid grid-cols-2 gap-3 sm:grid-cols-4">
            {BADGES.map((b) => (
              <div key={b.name} className="flex flex-col items-center rounded-xl border border-border bg-card/60 px-3 py-4 text-center">
                <svg viewBox="0 0 40 46" className="size-9 text-success" aria-hidden><path d="M20 2 37 8v14c0 11-7.5 18.5-17 22C10.5 40.5 3 33 3 22V8z" fill="currentColor" fillOpacity=".12" stroke="currentColor" strokeWidth="1.5" /><path d="m13 23 5 5 9-10" fill="none" stroke="currentColor" strokeWidth="2.2" strokeLinecap="round" /></svg>
                <p className="mt-2 text-sm font-semibold">{b.name}</p>
                <p className="text-[11px] text-muted-foreground">{b.sub}</p>
              </div>
            ))}
          </div>
          <LinkButton href="#" onPress={() => toast("Would open /trust", { description: "Reports, policies and subprocessors." })} variant="link" className="mt-6 text-success">Visit the trust center<ArrowRight /></LinkButton>
        </div>

        <div>
          <div className="relative mx-auto grid aspect-square max-w-sm place-items-center">
            {[100, 78, 56].map((s, i) => (
              <div key={s} aria-hidden className="absolute rounded-full border border-success/25" style={{ width: \`\${s}%\`, height: \`\${s}%\` }}>
                <span className="absolute left-1/2 top-0 size-2 -translate-x-1/2 -translate-y-1/2 rounded-full bg-success shadow-[0_0_12px] shadow-success" />
                <div className="absolute inset-0 rounded-full animate-spin-slow" style={{ animationDuration: \`\${14 + i * 6}s\`, animationDirection: i % 2 ? "reverse" : "normal" }}>
                  <span className="absolute bottom-0 left-1/2 size-1.5 -translate-x-1/2 translate-y-1/2 rounded-full bg-success/70" />
                </div>
              </div>
            ))}
            <div className="relative grid size-24 place-items-center rounded-3xl border border-success/40 bg-card shadow-[0_0_60px_-10px] shadow-success/60">
              <Lock className="size-9 text-success" />
            </div>
            <div aria-hidden className="absolute inset-x-0 bottom-[8%] overflow-hidden [mask-image:linear-gradient(to_right,transparent,black_20%,black_80%,transparent)]">
              <p className="flex w-max animate-marquee gap-4 whitespace-nowrap font-mono text-[11px] text-success/60 [--marquee-duration:18s] [--marquee-gap:1rem]"><span>{CIPHER}</span><span aria-hidden>{CIPHER}</span></p>
            </div>
          </div>
          <div className="mt-10 grid gap-px overflow-hidden rounded-2xl border border-border bg-border sm:grid-cols-2">
            {CONTROLS.map((c) => (
              <div key={c.title} className="bg-background p-5">
                <c.icon className="size-4 text-success" />
                <p className="mt-3 text-sm font-medium">{c.title}</p>
                <p className="mt-1 text-xs leading-relaxed text-muted-foreground">{c.body}</p>
              </div>
            ))}
          </div>
        </div>
      </div>
      <Toaster />
    </section>
  )
}
`;export{e as default};