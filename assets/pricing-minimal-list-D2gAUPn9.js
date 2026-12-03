var e=`// SPDX-License-Identifier: MIT
// Copyright (c) 2026 Senova Systems LLC and contributors
import * as React from "react"
import { ArrowRight, CircleCheck } from "@/components/ui/icons"
import { LinkButton, Button } from "@/components/ui/button"
import type { Meta } from "@/lib/meta"
import { DialogContent, DialogDescription, DialogHeader, DialogTitle } from "@/components/ui/dialog"
import { Form } from "@/components/ui/form"
import { TextField } from "@/components/ui/text-field"

export const meta = {
  title: "Pricing: minimal list",
  description: "An editorial, type-led price list: each licence is a ruled row with a serif name, short terms and the price on the right.",
  category: "Marketing",
  tags: ["pricing", "minimal", "list", "editorial", "licenses", "serif"],
  agent: "Use for studios, type foundries and creative products that want a quiet, editorial price list. Edit LICENSES.",
  height: 960,
} satisfies Meta

const LICENSES = [
  { n: "01", name: "Desktop", terms: "Install on up to 5 computers. Print, packaging, logos and static images.", price: "$60" },
  { n: "02", name: "Web", terms: "Self-host on one domain, up to 250k monthly page views.", price: "$90" },
  { n: "03", name: "App", terms: "Embed in one iOS, Android or desktop application.", price: "$240" },
  { n: "04", name: "Studio", terms: "Desktop, web and app for teams of up to 20. Includes future weights.", price: "$680" },
  { n: "05", name: "Broadcast & Enterprise", terms: "Film, TV, unlimited users. Tailored to your organisation.", price: "Quote" },
]

export default function PricingMinimalList() {
  const [cta, setCta] = React.useState<Cta | null>(null)
  return (
    <section className="bg-background py-20 sm:py-28">
      <div className="mx-auto max-w-5xl px-4 sm:px-6">
        <div className="grid gap-6 md:grid-cols-[1fr_1fr] md:items-end">
          <div>
            <p className="text-sm text-muted-foreground">Atelier Type Co. · Grotto Sans</p>
            <h2 className="mt-3 font-display text-5xl leading-[0.95] tracking-tight sm:text-7xl">Licensing,<br /><em>plainly.</em></h2>
          </div>
          <p className="max-w-sm text-muted-foreground md:justify-self-end">One-time purchase, perpetual licence. All 14 styles, variable font and italics included in every tier.</p>
        </div>

        <ul className="mt-14 border-t border-foreground">
          {LICENSES.map((l) => (
            <li key={l.n} className="group border-b">
              <a href="#" onClick={(e) => { e.preventDefault(); setCta({ title: \`\${l.name} licence\`, text: l.price === "Quote" ? \`\${l.terms} We'll send a tailored quote.\` : \`\${l.terms} \${l.price}, one-time.\`, submit: l.price === "Quote" ? "Request a quote" : "Continue to checkout", done: l.price === "Quote" ? "Quote requested" : "Checkout link sent" }) }} className="grid grid-cols-[2rem_1fr_auto] items-baseline gap-x-4 gap-y-1 py-6 outline-none transition-colors focus-visible:bg-muted sm:grid-cols-[3rem_14rem_1fr_auto] sm:gap-x-8">
                <span className="font-mono text-xs text-muted-foreground">{l.n}</span>
                <span className="font-display text-2xl tracking-tight transition-transform duration-300 ease-out-expo group-hover:translate-x-1 sm:text-3xl">{l.name}</span>
                <span className="col-start-2 row-start-2 text-sm text-muted-foreground sm:col-start-3 sm:row-start-1">{l.terms}</span>
                <span className="col-start-3 row-start-1 flex items-center gap-3 text-xl font-medium tabular-nums sm:col-start-4">
                  {l.price}
                  <ArrowRight className="hidden size-4 -translate-x-2 opacity-0 transition-all duration-300 group-hover:translate-x-0 group-hover:opacity-100 sm:block" />
                </span>
              </a>
            </li>
          ))}
        </ul>

        <div className="mt-10 flex flex-col gap-4 sm:flex-row sm:items-center sm:justify-between">
          <p className="text-sm text-muted-foreground">Students and non-profits: 50% off any licence. Trial fonts are free for pitches.</p>
          <LinkButton href="#" onPress={() => setCta({ title: "Download trial fonts", text: "Free for pitches and mockups. We\\'ll email the trial files.", submit: "Send trial fonts", done: "Trial fonts sent" })} variant="outline">Download trial fonts</LinkButton>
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