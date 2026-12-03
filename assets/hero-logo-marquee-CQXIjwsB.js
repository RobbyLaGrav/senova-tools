var e=`// SPDX-License-Identifier: MIT
// Copyright (c) 2026 Senova Systems LLC and contributors
"use client"
import * as React from "react"
import { ArrowRight, MessageCircle, CircleCheck } from "@/components/ui/icons"
import { LinkButton, Button } from "@/components/ui/button"
import { cn } from "@/lib/utils"
import type { Meta } from "@/lib/meta"
import { DialogContent, DialogDescription, DialogHeader, DialogTitle } from "@/components/ui/dialog"
import { Form } from "@/components/ui/form"
import { TextField } from "@/components/ui/text-field"

export const meta = {
  title: "Hero: headline with logo marquee",
  description: "Bold centered hero with an endlessly scrolling band of customer wordmarks, each drawn in its own typographic style.",
  category: "Marketing",
  tags: ["hero", "logos", "marquee", "customers", "social proof", "scrolling"],
  agent: "Hero with customer proof. Replace LOGOS (name, glyph, className). The marquee pauses on hover and fades at the edges.",
  height: 640,
} satisfies Meta

type Logo = { name: string; glyph?: React.ReactNode; className: string }
const LOGOS: Logo[] = [
  { name: "Northwind", className: "font-bold tracking-tight", glyph: <svg viewBox="0 0 20 20" className="size-5" aria-hidden><path d="M10 1 19 18H1z" fill="currentColor" /></svg> },
  { name: "lumen", className: "font-light lowercase tracking-[0.2em]" },
  { name: "Halcyon", className: "font-display text-2xl italic", glyph: <svg viewBox="0 0 20 20" className="size-5" aria-hidden><circle cx="10" cy="10" r="8" fill="none" stroke="currentColor" strokeWidth="2.5" /></svg> },
  { name: "QUARRY", className: "font-black tracking-[0.15em]" },
  { name: "orbit.io", className: "font-mono font-semibold", glyph: <svg viewBox="0 0 20 20" className="size-5" aria-hidden><circle cx="10" cy="10" r="3.5" fill="currentColor" /><ellipse cx="10" cy="10" rx="9" ry="4" fill="none" stroke="currentColor" strokeWidth="1.5" /></svg> },
  { name: "Fieldnote", className: "font-semibold tracking-tight", glyph: <svg viewBox="0 0 20 20" className="size-5" aria-hidden><rect x="2" y="2" width="16" height="16" rx="4" fill="currentColor" /><path d="M6 7h8M6 10h8M6 13h5" stroke="var(--color-background)" strokeWidth="1.5" /></svg> },
  { name: "Parallax", className: "font-medium italic tracking-tight" },
  { name: "Brightline", className: "font-extrabold tracking-[-0.06em]", glyph: <svg viewBox="0 0 20 20" className="size-5" aria-hidden><path d="M11 1 3 12h6l-1 7 8-11h-6z" fill="currentColor" /></svg> },
  { name: "Kestrel", className: "font-display text-2xl" },
]

export default function HeroLogoMarquee() {
  const [cta, setCta] = React.useState<Cta | null>(null)
  return (
    <section className="relative isolate overflow-hidden bg-background py-20 sm:py-28">
      <div aria-hidden className="absolute inset-x-0 top-0 -z-10 h-[28rem] bg-[radial-gradient(ellipse_50%_80%_at_50%_0%,color-mix(in_oklch,var(--color-info)_14%,transparent),transparent)]" />
      <div className="mx-auto max-w-4xl px-4 text-center sm:px-6">
        <p className="inline-flex items-center gap-2 text-sm font-medium text-muted-foreground"><MessageCircle className="size-4 text-info" />Relay · customer messaging</p>
        <h1 className="mt-6 text-balance text-5xl font-semibold tracking-tighter sm:text-7xl">Every conversation, <span className="relative whitespace-nowrap"><span className="relative z-10">one inbox</span><span aria-hidden className="absolute inset-x-0 bottom-1 -z-0 h-4 -skew-x-6 bg-info/25 sm:h-6" /></span>.</h1>
        <p className="mx-auto mt-6 max-w-xl text-pretty text-lg text-muted-foreground">Email, chat, WhatsApp and SMS land in one shared queue with AI drafts that sound like your best agent on their best day.</p>
        <div className="mt-9 flex flex-col justify-center gap-3 sm:flex-row">
          <LinkButton href="#" onPress={() => setCta({ title: "Start for free", text: "Free forever for up to 3 seats. We\\'ll send a link to set up your inbox.", submit: "Create account", done: "Check your inbox" })} size="xl" className="bg-foreground text-background data-[hovered]:bg-foreground/90">Start for free<ArrowRight /></LinkButton>
          <LinkButton href="#" onPress={() => setCta({ title: "Talk to sales", text: "Tell us where to reach you and our team will reply within one business day.", submit: "Contact sales", done: "Thanks, we\\'ll be in touch" })} size="xl" variant="outline">Talk to sales</LinkButton>
        </div>
      </div>

      <div className="mt-20">
        <p className="mb-6 text-center text-xs font-medium uppercase tracking-[0.2em] text-muted-foreground">Answering 9 million customers a month for</p>
        <ul className="sr-only">{LOGOS.map((l) => <li key={l.name}>{l.name}</li>)}</ul>
        <div aria-hidden className="group relative flex overflow-hidden [mask-image:linear-gradient(to_right,transparent,black_12%,black_88%,transparent)]">
          <ul className="flex w-max animate-marquee items-center gap-14 [--marquee-duration:72s] [--marquee-gap:3.5rem] group-hover:[animation-play-state:paused]">
            {[...LOGOS, ...LOGOS, ...LOGOS, ...LOGOS].map((l, i) => (
              <li key={i} aria-hidden={i >= LOGOS.length || undefined} className={cn("flex shrink-0 items-center gap-2 text-xl text-muted-foreground/80 transition-colors hover:text-foreground", l.className)}>{l.glyph}{l.name}</li>
            ))}
          </ul>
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