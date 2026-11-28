// SPDX-License-Identifier: MIT
// Copyright (c) 2026 Senova Systems LLC and contributors
import { ArrowRight, Check, Plus } from "@/components/ui/icons"
import { Avatar } from "@/components/ui/avatar"
import { LinkButton } from "@/components/ui/button"
import { cn } from "@/lib/utils"
import type { Meta } from "@/lib/meta"

export const meta = {
  title: "CTA: split with product mockup",
  description: "Copy and actions on the left, a CSS kanban-board product mockup bleeding off the right edge of a tinted panel.",
  category: "Marketing",
  tags: ["cta", "split", "mockup", "product", "screenshot", "kanban"],
  agent: "Use as a closing CTA that shows the product. Edit copy and COLUMNS (the mockup data). The mockup is pure CSS, no images.",
  height: 720,
} satisfies Meta

const COLUMNS = [
  { name: "Backlog", color: "bg-muted-foreground", cards: [{ t: "Bulk edit for invoices", tag: "Billing", who: "Nia Cole" }, { t: "Dark mode for emails", tag: "Design", who: "Omar Aziz" }] },
  { name: "In progress", color: "bg-warning", cards: [{ t: "Stripe Tax integration", tag: "Billing", who: "Lena Fox", progress: 60 }, { t: "Onboarding checklist v2", tag: "Growth", who: "Ivo Brandt", progress: 30 }] },
  { name: "Done", color: "bg-success", cards: [{ t: "SSO with Okta", tag: "Security", who: "Mae Lin", done: true }] },
]

export default function CtaSplitMockup() {
  return (
    <section className="bg-background px-4 py-16 sm:px-6 sm:py-24">
      <div className="relative mx-auto grid max-w-6xl overflow-hidden rounded-3xl border bg-muted/50 lg:grid-cols-[1fr_1.15fr]">
        <div className="relative z-10 px-6 py-14 sm:px-12 sm:py-16">
          <h2 className="text-balance text-4xl font-semibold tracking-tight sm:text-5xl">Plan less. Ship more.</h2>
          <p className="mt-5 max-w-md text-lg text-muted-foreground">Trellis keeps your team's work visible without the status meetings. Start with a template, invite your team, and go.</p>
          <ul className="mt-8 space-y-2.5 text-sm">
            {["Unlimited boards on every plan", "Two-way GitHub sync", "Automations without code"].map((f) => (
              <li key={f} className="flex items-center gap-2.5"><Check className="size-4 text-primary" />{f}</li>
            ))}
          </ul>
          <div className="mt-10 flex flex-wrap gap-3">
            <LinkButton href="#" size="lg">Start free trial <ArrowRight /></LinkButton>
            <LinkButton href="#" size="lg" variant="ghost">See templates</LinkButton>
          </div>
        </div>

        <div className="relative min-h-[340px] lg:min-h-0">
          <div className="absolute left-6 top-0 w-[640px] rounded-tl-2xl border-l border-t bg-card shadow-xl sm:left-12 lg:left-0 lg:top-14">
            <div className="flex items-center gap-2 border-b px-4 py-3">
              <span className="size-2.5 rounded-full bg-destructive/60" /><span className="size-2.5 rounded-full bg-warning/70" /><span className="size-2.5 rounded-full bg-success/70" />
              <span className="ml-3 text-xs font-medium">Q3 · Billing squad</span>
              <span className="ml-auto flex -space-x-1.5">
                {["Nia Cole", "Omar Aziz", "Lena Fox"].map((n) => <Avatar key={n} name={n} size="xs" className="rounded-full ring-2 ring-card" />)}
              </span>
            </div>
            <div className="grid grid-cols-3 gap-3 p-4">
              {COLUMNS.map((col) => (
                <div key={col.name} className="rounded-xl bg-muted/60 p-2">
                  <div className="flex items-center gap-2 px-1.5 pb-2 pt-1 text-xs font-medium">
                    <span className={cn("size-2 rounded-full", col.color)} />{col.name}
                    <span className="text-muted-foreground">{col.cards.length}</span>
                    <Plus className="ml-auto size-3.5 text-muted-foreground" />
                  </div>
                  <div className="space-y-2">
                    {col.cards.map((c) => (
                      <div key={c.t} className="rounded-lg border bg-card p-2.5 shadow-xs">
                        <p className={cn("text-xs font-medium leading-snug", "done" in c && c.done && "text-muted-foreground line-through")}>{c.t}</p>
                        {"progress" in c ? <div className="mt-2 h-1 rounded-full bg-muted"><div className="h-full rounded-full bg-primary" style={{ width: `${c.progress}%` }} /></div> : null}
                        <div className="mt-2.5 flex items-center justify-between">
                          <span className="rounded bg-primary/10 px-1.5 py-0.5 text-[10px] font-medium text-primary">{c.tag}</span>
                          <Avatar name={c.who} size="xs" />
                        </div>
                      </div>
                    ))}
                  </div>
                </div>
              ))}
            </div>
          </div>
        </div>
      </div>
    </section>
  )
}
