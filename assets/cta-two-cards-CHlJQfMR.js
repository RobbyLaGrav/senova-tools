var e=`// SPDX-License-Identifier: MIT
// Copyright (c) 2026 Senova Systems LLC and contributors
import * as React from "react"
import { ArrowRight, BookOpen, CalendarDays, Code2, CircleCheck } from "@/components/ui/icons"
import { LinkButton, Button } from "@/components/ui/button"
import type { Meta } from "@/lib/meta"
import { Toaster, toast } from "@/components/ui/toast"
import { DialogContent, DialogDescription, DialogHeader, DialogTitle } from "@/components/ui/dialog"
import { Form } from "@/components/ui/form"
import { TextField } from "@/components/ui/text-field"

export const meta = {
  title: "CTA: two audience cards",
  description: "Two side-by-side CTA cards for different audiences: a code-forward developer card with a snippet and a sales card with a calendar booking preview.",
  category: "Marketing",
  tags: ["cta", "two cards", "developers", "sales", "demo", "docs"],
  agent: "Use when the page serves two audiences (builders vs buyers). Edit each card's copy, SNIPPET and SLOTS; wire the hrefs.",
  height: 720,
} satisfies Meta

const SNIPPET = [
  ["const", " ledger = ", "new", " Ledger(KEY)"],
  ["await", " ledger.payouts.create({ amount: ", "4200", " })"],
]

const SLOTS = ["Tue 10:00", "Tue 14:30", "Wed 09:00", "Thu 16:00"]

export default function CtaTwoCards() {
  const [cta, setCta] = React.useState<Cta | null>(null)
  const [slot, setSlot] = React.useState(1)
  return (
    <section className="bg-background py-16 sm:py-24">
      <div className="mx-auto max-w-6xl px-4 sm:px-6">
        <h2 className="text-center text-3xl font-semibold tracking-tight sm:text-4xl">Two ways to get started with Ledger</h2>
        <div className="mt-12 grid gap-5 lg:grid-cols-2">
          {/* Developers */}
          <div className="group relative flex flex-col overflow-hidden rounded-3xl border bg-card p-8 sm:p-10">
            <span className="grid size-10 place-items-center rounded-xl border bg-muted"><Code2 className="size-5" /></span>
            <h3 className="mt-6 text-2xl font-semibold tracking-tight">Start building today</h3>
            <p className="mt-2 max-w-sm text-muted-foreground">Grab test keys and send your first payout in minutes. SDKs for TypeScript, Python, Go and Ruby.</p>
            <pre className="mt-8 overflow-x-auto rounded-xl border bg-muted/60 p-4 font-mono text-xs leading-6">
              {SNIPPET.map((line, i) => (
                <code key={i} className="block">
                  <span className="text-chart-5">{line[0]}</span>{line[1]}<span className="text-chart-2">{line[2]}</span>{line[3]}
                </code>
              ))}
              <code className="block text-muted-foreground">{"// → po_8f2kq1 · paid in 1.2s"}</code>
            </pre>
            <div className="mt-8 flex flex-wrap gap-3">
              <LinkButton href="#" onPress={() => setCta({ title: "Get API keys", text: "Create a sandbox account and we'll issue test keys right away.", submit: "Get test keys", done: "Test keys on the way" })} variant="default">Get API keys <ArrowRight /></LinkButton>
              <LinkButton href="#" onPress={() => toast("Would open /docs", { description: "Quickstart, SDK guides and the API reference." })} variant="ghost"><BookOpen /> Read docs</LinkButton>
            </div>
          </div>

          {/* Sales */}
          <div className="relative isolate flex flex-col overflow-hidden rounded-3xl bg-gradient-to-br from-brand-from to-brand-to p-8 text-white sm:p-10">
            <div aria-hidden className="absolute -bottom-20 -right-20 -z-10 size-80 rounded-full bg-white/10" />
            <div aria-hidden className="absolute -bottom-6 right-24 -z-10 size-40 rounded-full bg-white/10" />
            <span className="grid size-10 place-items-center rounded-xl bg-white/15 ring-1 ring-white/25"><CalendarDays className="size-5" /></span>
            <h3 className="mt-6 text-2xl font-semibold tracking-tight">Moving more than $10M a year?</h3>
            <p className="mt-2 max-w-sm text-white/85">Talk to our payments team about volume pricing, multi-entity setups and a migration plan.</p>
            <div className="mt-8 rounded-2xl bg-white/12 p-4 ring-1 ring-white/20 backdrop-blur">
              <p className="text-xs font-medium text-white/80">Next available with Sam, Solutions Engineer</p>
              <div className="mt-3 grid grid-cols-2 gap-2 sm:grid-cols-4">
                {SLOTS.map((s, i) => (
                  <a key={s} href="#" aria-current={i === slot ? "true" : undefined} onClick={(e) => { e.preventDefault(); setSlot(i) }} className={i === slot ? "rounded-lg bg-white px-2 py-2 text-center text-xs font-semibold text-foreground" : "rounded-lg bg-white/10 px-2 py-2 text-center text-xs font-medium transition-colors hover:bg-white/20"}>{s}</a>
                ))}
              </div>
            </div>
            <div className="mt-8">
              <LinkButton href="#" onPress={() => toast.success(\`Call booked for \${SLOTS[slot]}\`, { description: "Sam will send a calendar invite shortly." })} className="bg-white text-foreground data-[hovered]:bg-white/90">Book a call <ArrowRight /></LinkButton>
            </div>
          </div>
        </div>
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