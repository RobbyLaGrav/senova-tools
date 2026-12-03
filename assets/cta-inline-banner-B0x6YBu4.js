var e=`// SPDX-License-Identifier: MIT
// Copyright (c) 2026 Senova Systems LLC and contributors
"use client"
import * as React from "react"
import { ArrowRight, ArrowRightLeft, X, CircleCheck } from "@/components/ui/icons"
import { Button, LinkButton } from "@/components/ui/button"
import type { Meta } from "@/lib/meta"
import { DialogContent, DialogDescription, DialogHeader, DialogTitle } from "@/components/ui/dialog"
import { Form } from "@/components/ui/form"
import { TextField } from "@/components/ui/text-field"

export const meta = {
  title: "CTA: inline banner",
  description: "A slim, dismissible inline banner for mid-page prompts, with an icon tile, one-line pitch, migration logos and a compact action.",
  category: "Marketing",
  tags: ["cta", "banner", "inline", "migration", "dismissible", "promo"],
  agent: "Drop between content sections or inside docs/blog pages. Edit the copy and SOURCES. Dismissal is local state; persist it if needed.",
  height: 410,
} satisfies Meta

const SOURCES = ["Jira", "Asana", "Trello"]

/** Placeholder page copy so the banner reads as "inline" in the preview. */
function Lines({ widths }: { widths: string[] }) {
  return (
    <div aria-hidden className="space-y-3">
      {widths.map((w, i) => <div key={i} className={\`h-2.5 rounded-full bg-muted \${w}\`} />)}
    </div>
  )
}

export default function CtaInlineBanner() {
  const [cta, setCta] = React.useState<Cta | null>(null)
  const [open, setOpen] = React.useState(true)
  return (
    <section className="bg-background px-4 py-16 sm:px-6">
      <div className="mx-auto max-w-4xl">
        <Lines widths={["w-full", "w-11/12", "w-4/5"]} />
        <div className="my-8">
        {open ? (
          <div className="relative flex flex-col gap-5 overflow-hidden rounded-2xl border bg-card p-5 pr-12 shadow-sm sm:flex-row sm:items-center sm:p-4 sm:pr-14">
            <div className="flex items-center gap-4">
              <span className="grid size-11 shrink-0 place-items-center rounded-xl bg-gradient-to-br from-brand-from to-brand-to text-white shadow-md shadow-brand-to/25"><ArrowRightLeft className="size-5" /></span>
              <div>
                <p className="font-semibold tracking-tight">Switching to Pulse? We'll move everything for you.</p>
                <p className="mt-0.5 text-sm text-muted-foreground">
                  Issues, comments and attachments from{" "}
                  {SOURCES.map((s, i) => <React.Fragment key={s}><span className="font-medium text-foreground">{s}</span>{i < SOURCES.length - 2 ? ", " : i === SOURCES.length - 2 ? " or " : ""}</React.Fragment>)}
                  {" "}in about 10 minutes.
                </p>
              </div>
            </div>
            <LinkButton href="#" onPress={() => setCta({ title: "Start import", text: "We'll email you a secure link to connect your old tracker and start the move.", submit: "Send import link", done: "Import link sent" })} size="sm" className="w-fit shrink-0 sm:ml-auto">Start import <ArrowRight /></LinkButton>
            <Button variant="ghost" size="icon-sm" aria-label="Dismiss" className="absolute right-3 top-3 sm:top-1/2 sm:-translate-y-1/2" onPress={() => setOpen(false)}><X /></Button>
          </div>
        ) : (
          <div className="flex items-center justify-center gap-3 rounded-2xl border border-dashed p-6 text-sm text-muted-foreground">
            Banner dismissed.
            <Button variant="link" size="sm" onPress={() => setOpen(true)}>Show again</Button>
          </div>
        )}
        </div>
        <Lines widths={["w-full", "w-10/12", "w-full", "w-2/3"]} />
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