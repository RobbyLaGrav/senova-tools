var e=`// SPDX-License-Identifier: MIT
// Copyright (c) 2026 Senova Systems LLC and contributors
"use client"
import * as React from "react"
import { Form, TextField } from "react-aria-components"
import { CircleCheck, Mail } from "@/components/ui/icons"
import { AvatarGroup } from "@/components/ui/avatar"
import { Button } from "@/components/ui/button"
import { FieldError, Label } from "@/components/ui/field"
import { Input } from "@/components/ui/text-field"
import type { Meta } from "@/lib/meta"

export const meta = {
  title: "CTA: newsletter signup",
  description: "Newsletter signup with an inline email form, validation and success state, reader avatars and a fanned stack of recent issue cards.",
  category: "Marketing",
  tags: ["cta", "newsletter", "email", "subscribe", "form"],
  agent: "Use on blogs and content sites. Replace onSubmit with your ESP call (ConvertKit, Resend, Beehiiv). Edit ISSUES for the preview cards.",
  height: 620,
} satisfies Meta

const ISSUES = [
  { n: 142, title: "Why your p99 lies to you", read: "6 min" },
  { n: 141, title: "Postgres is eating the stack", read: "8 min" },
  { n: 140, title: "The quiet death of microservices", read: "5 min" },
]

const READERS = [{ name: "Ana Lopes" }, { name: "Ben Ito" }, { name: "Cy Park" }, { name: "Dee Moss" }, { name: "Eli Shaw" }]

export default function CtaNewsletter() {
  const [done, setDone] = React.useState<string | null>(null)
  const [pending, setPending] = React.useState(false)

  return (
    <section className="overflow-hidden bg-background py-20 sm:py-28">
      <div className="mx-auto grid max-w-6xl items-center gap-14 px-4 sm:px-6 lg:grid-cols-2">
        <div>
          <p className="flex items-center gap-2 text-sm font-medium text-primary"><Mail className="size-4" /> The Overflow, every Thursday</p>
          <h2 className="mt-4 text-balance font-display text-5xl leading-[1.02] tracking-tight sm:text-6xl">Engineering essays worth your inbox</h2>
          <p className="mt-5 max-w-md text-lg text-muted-foreground">One deep dive a week on systems, scaling and the craft of software. No hot takes, no sponsors you'd be embarrassed by.</p>

          {done ? (
            <div role="status" className="mt-8 flex max-w-md items-start gap-3 rounded-xl border border-success/30 bg-success/10 p-4 text-sm animate-fade-in">
              <CircleCheck className="mt-0.5 size-4 shrink-0 text-success" />
              <p>Almost there. We sent a confirmation link to <span className="font-medium">{done}</span>.</p>
            </div>
          ) : (
            <Form
              className="mt-8 max-w-md"
              onSubmit={(e) => {
                e.preventDefault()
                const email = String(new FormData(e.currentTarget).get("email"))
                setPending(true)
                setTimeout(() => { setPending(false); setDone(email) }, 700)
              }}
            >
              <TextField name="email" type="email" isRequired className="group flex flex-col gap-2">
                <Label className="sr-only">Email address</Label>
                <div className="flex flex-col gap-2 sm:flex-row">
                  <Input placeholder="you@work.com" className="h-11 flex-1" />
                  <Button type="submit" size="lg" className="h-11" isPending={pending}>Subscribe</Button>
                </div>
                <FieldError />
              </TextField>
            </Form>
          )}
          <div className="mt-6 flex items-center gap-3">
            <AvatarGroup people={READERS} max={5} size="sm" />
            <p className="text-sm text-muted-foreground">Read by <span className="font-medium text-foreground">58,000+</span> engineers</p>
          </div>
        </div>

        <div className="relative mx-auto h-80 w-full max-w-md sm:h-96">
          {ISSUES.map((iss, i) => (
            <article
              key={iss.n}
              aria-hidden={i > 0 || undefined}
              className="absolute inset-x-6 top-6 rounded-2xl border bg-card p-6 shadow-lg sm:inset-x-10"
              style={{ transform: \`rotate(\${i === 0 ? 0 : i === 1 ? -5 : 5}deg) translateY(\${i * 22}px)\`, zIndex: ISSUES.length - i }}
            >
              <div className="flex items-center justify-between text-xs text-muted-foreground">
                <span className="font-mono">Issue #{iss.n}</span><span>{iss.read} read</span>
              </div>
              <h3 className="mt-6 font-display text-3xl leading-tight tracking-tight">{iss.title}</h3>
              <div className="mt-6 space-y-2">
                <div className="h-2 w-full rounded-full bg-muted" /><div className="h-2 w-11/12 rounded-full bg-muted" /><div className="h-2 w-2/3 rounded-full bg-muted" />
              </div>
            </article>
          ))}
        </div>
      </div>
    </section>
  )
}
`;export{e as default};