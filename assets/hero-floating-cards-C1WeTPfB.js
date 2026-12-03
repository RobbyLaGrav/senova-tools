var e=`// SPDX-License-Identifier: MIT
// Copyright (c) 2026 Senova Systems LLC and contributors
"use client"
import * as React from "react"
import { ArrowRight, CalendarCheck, CheckCircle2, Clock, PartyPopper, TrendingUp, CircleCheck } from "@/components/ui/icons"
import { LinkButton, Button } from "@/components/ui/button"
import { Avatar, AvatarGroup } from "@/components/ui/avatar"
import { cn } from "@/lib/utils"
import type { Meta } from "@/lib/meta"
import { DialogContent, DialogDescription, DialogHeader, DialogTitle } from "@/components/ui/dialog"
import { Form } from "@/components/ui/form"
import { TextField } from "@/components/ui/text-field"

export const meta = {
  title: "Hero: headline with floating UI cards",
  description: "Centered HR-platform hero orbited by gently floating product cards: approvals, payroll, onboarding and a time-off request.",
  category: "Marketing",
  tags: ["hero", "floating", "cards", "hr", "people", "animation", "ui fragments"],
  agent: "Hero that hints at many product surfaces. Cards float around the headline on lg+ and become a tidy row below it on smaller screens. Replace card content.",
  height: 760,
} satisfies Meta

function Float({ className, delay = 0, children }: { className?: string; delay?: number; children: React.ReactNode }) {
  return (
    <div className={cn("animate-float rounded-2xl border bg-card/95 p-4 text-left shadow-lg backdrop-blur", className)} style={{ animationDelay: \`\${delay}s\` }}>
      {children}
    </div>
  )
}

const Cards = {
  payroll: (
    <>
      <div className="flex items-center justify-between text-xs text-muted-foreground"><span>November payroll</span><TrendingUp className="size-3.5 text-success" /></div>
      <p className="mt-1 text-2xl font-semibold tracking-tight">$1,284,920</p>
      <div className="mt-3 flex h-8 items-end gap-1">{[40, 55, 48, 62, 70, 66, 84].map((h, i) => <span key={i} className={cn("flex-1 rounded-sm", i === 6 ? "bg-primary" : "bg-primary/20")} style={{ height: \`\${h}%\` }} />)}</div>
      <p className="mt-2 flex items-center gap-1 text-[11px] text-success"><CheckCircle2 className="size-3" />Paid on time to 214 people in 9 countries</p>
    </>
  ),
  timeoff: (
    <>
      <div className="flex items-center gap-3"><Avatar name="Leila Haddad" size="sm" /><div><p className="text-sm font-medium">Leila Haddad</p><p className="text-xs text-muted-foreground">Dec 22 – Jan 2 · Vacation</p></div></div>
      <div className="mt-3 flex gap-2"><span className="flex-1 rounded-lg bg-primary py-1.5 text-center text-xs font-medium text-primary-foreground">Approve</span><span className="flex-1 rounded-lg border py-1.5 text-center text-xs">Decline</span></div>
    </>
  ),
  onboarding: (
    <>
      <p className="flex items-center gap-1.5 text-xs text-muted-foreground"><PartyPopper className="size-3.5 text-warning" />Starting Monday</p>
      <AvatarGroup className="mt-2" people={[{ name: "Theo Grant" }, { name: "Mei Lin" }, { name: "Ravi Shah" }, { name: "Ana Souza" }]} size="sm" />
      <div className="mt-3 h-1.5 rounded-full bg-muted"><div className="h-full w-3/4 rounded-full bg-success" /></div>
      <p className="mt-1.5 text-[11px] text-muted-foreground">Laptops shipped · 3 of 4 contracts signed</p>
    </>
  ),
  review: (
    <div className="flex items-center gap-3">
      <span className="grid size-9 place-items-center rounded-xl bg-info/10 text-info"><CalendarCheck className="size-4" /></span>
      <div><p className="text-sm font-medium">Q4 reviews</p><p className="flex items-center gap-1 text-xs text-muted-foreground"><Clock className="size-3" />87% complete · due Fri</p></div>
    </div>
  ),
}

export default function HeroFloatingCards() {
  const [cta, setCta] = React.useState<Cta | null>(null)
  return (
    <section className="relative isolate overflow-hidden bg-background px-4 py-20 sm:px-6 lg:py-32">
      <div aria-hidden className="absolute inset-0 -z-10 [background-image:radial-gradient(circle_at_center,var(--color-border)_1px,transparent_1px)] [background-size:28px_28px] [mask-image:radial-gradient(ellipse_at_center,black_20%,transparent_70%)]" />
      <div className="relative mx-auto max-w-6xl">
        <div className="pointer-events-none absolute inset-0 hidden lg:block" aria-hidden>
          <Float className="absolute left-0 top-0 w-64 -rotate-3" delay={0}>{Cards.payroll}</Float>
          <Float className="absolute right-4 top-6 w-64 rotate-2" delay={1.2}>{Cards.timeoff}</Float>
          <Float className="absolute bottom-0 left-10 w-60 rotate-2" delay={2.1}>{Cards.review}</Float>
          <Float className="absolute bottom-[-1rem] right-0 w-64 -rotate-2" delay={0.6}>{Cards.onboarding}</Float>
        </div>
        <div className="relative mx-auto max-w-xl py-6 text-center lg:py-20">
          <p className="text-sm font-semibold text-primary">Tempo HR</p>
          <h1 className="mt-4 text-balance text-4xl font-semibold tracking-tight sm:text-6xl">People ops on autopilot</h1>
          <p className="mx-auto mt-5 max-w-md text-pretty text-lg text-muted-foreground">Hiring, onboarding, payroll and time off in one calm workspace. Your team gets answers; you get Fridays back.</p>
          <div className="mt-8 flex flex-col justify-center gap-3 sm:flex-row">
            <LinkButton href="#" onPress={() => setCta({ title: "Start a 14-day trial", text: "Full access for 14 days. No credit card needed.", submit: "Start free trial", done: "Your trial has started" })} size="lg" className="rounded-full">Start a 14-day trial<ArrowRight /></LinkButton>
            <LinkButton href="#" onPress={() => setCta({ title: "Get a demo", text: "A 30-minute walkthrough with our team, tailored to your setup.", submit: "Request demo", done: "Demo requested" })} size="lg" variant="outline" className="rounded-full">Get a demo</LinkButton>
          </div>
        </div>
        <div className="mt-12 grid gap-3 sm:grid-cols-2 lg:hidden">
          <Float className="[animation:none]">{Cards.payroll}</Float>
          <Float className="[animation:none]">{Cards.timeoff}</Float>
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