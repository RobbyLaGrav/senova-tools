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
  title: "CTA: centered gradient panel",
  description: "A bold, centered call to action on a slowly panning brand gradient with a dotted texture, concentric rings and two actions.",
  category: "Marketing",
  tags: ["cta", "call to action", "gradient", "centered", "signup"],
  agent: "Use as the closing section of a landing page. Edit the heading, copy and the two LinkButton hrefs. Gradient follows the theme's brand-from/brand-to.",
  height: 770,
} satisfies Meta

export default function CtaCenteredGradient() {
  const [cta, setCta] = React.useState<Cta | null>(null)
  return (
    <section className="bg-background px-4 py-16 sm:px-6 sm:py-24">
      <div className="relative isolate mx-auto max-w-6xl overflow-hidden rounded-[2rem] bg-gradient-to-br from-brand-from via-brand-to to-brand-from bg-[length:200%_200%] px-6 py-20 text-center text-white shadow-xl shadow-brand-to/20 animate-gradient sm:px-16 sm:py-24">
        <div aria-hidden className="absolute inset-0 -z-10 opacity-25 [background-image:radial-gradient(circle_at_1px_1px,white_1px,transparent_0)] [background-size:22px_22px] [mask-image:radial-gradient(ellipse_at_center,black,transparent_75%)]" />
        <div aria-hidden className="absolute left-1/2 top-1/2 -z-10 size-[44rem] -translate-x-1/2 -translate-y-1/2 rounded-full border border-white/15" />
        <div aria-hidden className="absolute left-1/2 top-1/2 -z-10 size-[30rem] -translate-x-1/2 -translate-y-1/2 rounded-full border border-white/20" />
        <div aria-hidden className="absolute left-1/2 top-1/2 -z-10 size-[16rem] -translate-x-1/2 -translate-y-1/2 rounded-full bg-white/10 blur-2xl" />

        <p className="mx-auto w-fit rounded-full border border-white/25 bg-white/10 px-3 py-1 text-xs font-medium backdrop-blur">Free for teams up to 10</p>
        <h2 className="mx-auto mt-6 max-w-3xl text-balance text-4xl font-semibold tracking-tight sm:text-6xl">Your roadmap, finally in one place</h2>
        <p className="mx-auto mt-5 max-w-xl text-pretty text-lg text-white/85">Stackwise connects planning, issues and releases so everyone knows what's shipping and why. Set up in five minutes.</p>
        <div className="mt-10 flex flex-col justify-center gap-3 sm:flex-row">
          <LinkButton href="#" onPress={() => setCta({ title: "Get started free", text: "Free for teams up to 10. We'll send a link to set up your workspace.", submit: "Create workspace", done: "Check your inbox" })} size="xl" className="bg-white text-foreground shadow-lg data-[hovered]:bg-white/90">Get started free <ArrowRight /></LinkButton>
          <LinkButton href="#" onPress={() => setCta({ title: "Book a demo", text: "A 30-minute walkthrough with our team, tailored to how you plan today.", submit: "Request demo", done: "Demo requested" })} size="xl" className="border border-white/30 bg-white/10 text-white backdrop-blur data-[hovered]:bg-white/20">Book a demo</LinkButton>
        </div>
        <p className="mt-6 text-sm text-white/70">No credit card · Import from Jira, Linear or Asana</p>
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