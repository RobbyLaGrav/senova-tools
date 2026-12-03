var e=`// SPDX-License-Identifier: MIT
// Copyright (c) 2026 Senova Systems LLC and contributors
import * as React from "react"
import { ArrowRight, Terminal, CircleCheck } from "@/components/ui/icons"
import { LinkButton, Button } from "@/components/ui/button"
import type { Meta } from "@/lib/meta"
import { Toaster, toast } from "@/components/ui/toast"
import { DialogContent, DialogDescription, DialogHeader, DialogTitle } from "@/components/ui/dialog"
import { Form } from "@/components/ui/form"
import { TextField } from "@/components/ui/text-field"

export const meta = {
  title: "CTA: dark with glow",
  description: "A dark, cinematic closing CTA with a glowing horizon arc, a light beam, a copyable install command and keyboard-hint actions.",
  category: "Marketing",
  tags: ["cta", "dark", "glow", "developer", "cli", "install"],
  agent: "Use as the final CTA on developer-tool landing pages. Always dark (scoped .dark tokens). Edit the heading and INSTALL command.",
  height: 670,
} satisfies Meta

const INSTALL = "npm create nebula@latest"

export default function CtaDarkGlow() {
  const [cta, setCta] = React.useState<Cta | null>(null)
  return (
    <section className="dark relative isolate overflow-hidden bg-background px-4 pb-44 pt-24 text-foreground sm:px-6 sm:pb-52 sm:pt-28">
      {/* horizon arc */}
      <div aria-hidden className="absolute left-1/2 top-[80%] -z-10 aspect-square w-[180%] -translate-x-1/2 rounded-full border-t border-primary/60 bg-background shadow-[0_-30px_120px_-20px_var(--color-primary)] sm:w-[120%]" />
      <div aria-hidden className="absolute left-1/2 top-[76%] -z-20 h-48 w-[60%] -translate-x-1/2 rounded-full bg-primary/40 blur-[100px]" />
      {/* beam */}
      <div aria-hidden className="absolute left-1/2 top-[66%] -z-10 h-[14%] w-px -translate-x-1/2 bg-gradient-to-b from-transparent via-primary/50 to-primary" />
      {/* stars */}
      <div aria-hidden className="absolute inset-0 -z-10 opacity-50 [background-image:radial-gradient(1px_1px_at_20%_30%,white,transparent),radial-gradient(1px_1px_at_70%_20%,white,transparent),radial-gradient(1px_1px_at_40%_70%,white,transparent),radial-gradient(1px_1px_at_85%_55%,white,transparent),radial-gradient(1px_1px_at_10%_80%,white,transparent),radial-gradient(1px_1px_at_55%_10%,white,transparent)] [background-size:340px_340px]" />

      <div className="mx-auto max-w-3xl text-center">
        <h2 className="text-balance bg-gradient-to-b from-foreground to-foreground/60 bg-clip-text text-4xl font-semibold tracking-tight text-transparent sm:text-6xl">
          Deploy your first edge function in 60 seconds
        </h2>
        <p className="mx-auto mt-5 max-w-xl text-lg text-muted-foreground">Nebula runs your code in 310 cities, a few milliseconds from every user. Free for your first million requests.</p>

        <div className="mx-auto mt-10 flex w-full max-w-md items-center gap-3 rounded-xl border border-border bg-card/80 py-2 pl-4 pr-2 font-mono text-sm shadow-lg backdrop-blur">
          <Terminal className="size-4 shrink-0 text-muted-foreground" />
          <span className="text-primary">$</span>
          <span className="min-w-0 flex-1 truncate text-left">{INSTALL}</span>
          <kbd className="hidden rounded-md border border-border bg-muted px-1.5 py-0.5 text-[11px] text-muted-foreground sm:inline">⌘C</kbd>
        </div>

        <div className="mt-8 flex flex-col justify-center gap-3 sm:flex-row">
          <LinkButton href="#" onPress={() => setCta({ title: "Start deploying", text: "Free for your first million requests. No credit card needed.", submit: "Create account", done: "Account created" })} size="lg">Start deploying <ArrowRight /></LinkButton>
          <LinkButton href="#" onPress={() => toast("Would open /docs", { description: "The quickstart guide for edge functions." })} size="lg" variant="outline" className="border-border bg-transparent">Read the docs <kbd className="ml-1 rounded border border-border px-1 font-mono text-[10px] text-muted-foreground">D</kbd></LinkButton>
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