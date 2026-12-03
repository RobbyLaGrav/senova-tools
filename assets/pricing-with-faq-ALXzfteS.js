var e=`// SPDX-License-Identifier: MIT
// Copyright (c) 2026 Senova Systems LLC and contributors
"use client"
import * as React from "react"
import { Button as AriaButton, Disclosure, DisclosureGroup, DisclosurePanel, Heading } from "react-aria-components"
import { Check, Plus, CircleCheck } from "@/components/ui/icons"
import { Button } from "@/components/ui/button"
import { cn } from "@/lib/utils"
import type { Meta } from "@/lib/meta"
import { DialogContent, DialogDescription, DialogHeader, DialogTitle } from "@/components/ui/dialog"
import { Form } from "@/components/ui/form"
import { TextField } from "@/components/ui/text-field"

export const meta = {
  title: "Pricing: plans with FAQ",
  description: "Compact plan cards with an inline feature strip, followed by a billing FAQ accordion that answers objections before checkout.",
  category: "Marketing",
  tags: ["pricing", "faq", "accordion", "billing questions", "plans"],
  agent: "Use as a complete /pricing page section. Edit PLANS and FAQS. The accordion is a React Aria DisclosureGroup (keyboard accessible).",
  height: 1150,
} satisfies Meta

const PLANS = [
  { name: "Basic", price: 0, tagline: "1,000 responses / mo", cta: "Create a form" },
  { name: "Plus", price: 24, tagline: "10,000 responses / mo", cta: "Try Plus free", featured: true },
  { name: "Team", price: 79, tagline: "50,000 responses / mo", cta: "Try Team free" },
]

const SHARED = ["Unlimited forms", "Logic & calculations", "File uploads", "Zapier & webhooks", "Remove branding on Plus+"]

const FAQS = [
  { q: "What counts as a response?", a: "A response is a completed submission. Partial submissions, spam caught by our filters and test entries from the editor never count toward your limit." },
  { q: "What happens if I go over my limit?", a: "Your forms keep working. We'll email you at 80% and 100%, and you can upgrade or buy a one-off pack of 5,000 responses for $10. We never silently drop submissions." },
  { q: "Can I change plans later?", a: "Yes, any time. Upgrades are prorated to the day. Downgrades take effect at the end of your current billing period." },
  { q: "Do you offer refunds?", a: "If Paperplane isn't right for you, email us within 30 days of any charge and we'll refund it in full." },
  { q: "Is my data GDPR compliant?", a: "Yes. Data is stored in the EU (Frankfurt) by default, we sign DPAs on request and you can delete any respondent's data with one click." },
]

export default function PricingWithFaq() {
  const [cta, setCta] = React.useState<Cta | null>(null)
  return (
    <section className="bg-background py-20 sm:py-28">
      <div className="mx-auto max-w-5xl px-4 sm:px-6">
        <div className="text-center">
          <h2 className="text-balance text-4xl font-semibold tracking-tight sm:text-5xl">Forms people finish</h2>
          <p className="mx-auto mt-4 max-w-lg text-lg text-muted-foreground">Every Paperplane plan includes every feature. You only pay for more responses.</p>
        </div>

        <div className="mt-12 rounded-3xl border bg-muted/40 p-2">
          <div className="grid gap-2 md:grid-cols-3">
            {PLANS.map((p) => (
              <div key={p.name} className={cn("rounded-2xl p-6", p.featured ? "bg-card shadow-md ring-1 ring-border" : "")}>
                <div className="flex items-center justify-between">
                  <h3 className="font-semibold">{p.name}</h3>
                  {p.featured ? <span className="text-xs font-medium text-primary">Recommended</span> : null}
                </div>
                <p className="mt-4"><span className="text-4xl font-semibold tracking-tight">\${p.price}</span><span className="text-sm text-muted-foreground"> / month</span></p>
                <p className="mt-1 text-sm text-muted-foreground">{p.tagline}</p>
                <Button variant={p.featured ? "default" : "outline"} className="mt-6 w-full" onPress={() => setCta(p.price === 0 ? { title: "Create a form", text: "Free for 1,000 responses a month. We'll send a link to your first form.", submit: "Create account", done: "Check your inbox" } : { title: p.cta, text: \`14 days free, then $\${p.price}/mo for \${p.tagline}.\`, submit: "Start free trial", done: "Your trial has started" })}>{p.cta}</Button>
              </div>
            ))}
          </div>
          <ul className="flex flex-wrap justify-center gap-x-6 gap-y-2 px-4 py-4 text-sm text-muted-foreground">
            {SHARED.map((f) => <li key={f} className="flex items-center gap-1.5"><Check className="size-3.5 text-primary" />{f}</li>)}
          </ul>
        </div>

        <div className="mt-20 grid gap-10 md:grid-cols-[1fr_2fr]">
          <div>
            <h3 className="text-2xl font-semibold tracking-tight">Billing questions</h3>
            <p className="mt-3 text-sm text-muted-foreground">Can't find your answer? Chat with a human, average reply in 4 minutes.</p>
            <Button variant="link" className="mt-2" onPress={() => setCta({ title: "Chat with billing", text: "Leave your email and a human will reply here in about 4 minutes.", submit: "Start chat", done: "Chat started" })}>Open chat</Button>
          </div>
          <DisclosureGroup defaultExpandedKeys={["0"]} className="divide-y border-y">
            {FAQS.map((f, i) => (
              <Disclosure key={f.q} id={String(i)} className="group">
                <Heading>
                  <AriaButton slot="trigger" className="flex w-full items-center justify-between gap-6 py-5 text-left font-medium outline-none data-[focus-visible]:ring-2 data-[focus-visible]:ring-ring">
                    {f.q}
                    <Plus className="size-4 shrink-0 text-muted-foreground transition-transform duration-200 group-data-[expanded]:rotate-45" />
                  </AriaButton>
                </Heading>
                <DisclosurePanel className="text-sm leading-relaxed text-muted-foreground">
                  <p className="pb-5 pr-10">{f.a}</p>
                </DisclosurePanel>
              </Disclosure>
            ))}
          </DisclosureGroup>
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