var e=`// SPDX-License-Identifier: MIT
// Copyright (c) 2026 Senova Systems LLC and contributors
"use client"
import * as React from "react"
import { Form, TextField as AriaTextField } from "react-aria-components"
import { ArrowRight, CheckCircle2 } from "@/components/ui/icons"
import { Button } from "@/components/ui/button"
import { Input } from "@/components/ui/text-field"
import { AvatarGroup } from "@/components/ui/avatar"
import type { Meta } from "@/lib/meta"

export const meta = {
  title: "Hero: waitlist email capture",
  description: "Pre-launch hero with a pill-shaped email capture, waitlist social proof with avatars and a success state with queue position.",
  category: "Marketing",
  tags: ["hero", "waitlist", "email", "pre-launch", "signup", "form", "coming soon"],
  agent: "Coming-soon / pre-launch page. Replace onSubmit with your waitlist API. WAITLIST holds the count and avatars.",
  height: 680,
} satisfies Meta

const WAITLIST = {
  count: 2400,
  people: [{ name: "Rina Okada" }, { name: "Jonas Weber" }, { name: "Amara Diallo" }, { name: "Luca Bianchi" }, { name: "Sofia Petrov" }, { name: "Ethan Cole" }],
}

const TILES = ["oklch(0.85 0.09 30)", "oklch(0.82 0.1 350)", "oklch(0.86 0.08 80)", "oklch(0.8 0.08 250)"]

export default function HeroWaitlist() {
  const [joined, setJoined] = React.useState<string | null>(null)
  const [pending, setPending] = React.useState(false)
  return (
    <section className="relative isolate flex min-h-[680px] items-center overflow-hidden bg-background px-4 py-20 sm:px-6">
      {/* tessellated corner art */}
      <div aria-hidden className="absolute -right-24 -top-24 -z-10 grid rotate-12 grid-cols-4 gap-3 opacity-60 sm:-right-10">
        {Array.from({ length: 16 }).map((_, i) => (
          <div key={i} className="size-16 rounded-2xl sm:size-20" style={{ background: TILES[(i * 7) % 4], opacity: ((i * 37) % 10) / 12 + 0.15, borderRadius: i % 3 === 0 ? "999px" : undefined }} />
        ))}
      </div>
      <div aria-hidden className="absolute -bottom-24 -left-24 -z-10 grid -rotate-12 grid-cols-3 gap-3 opacity-40">
        {Array.from({ length: 9 }).map((_, i) => <div key={i} className="size-16 rounded-2xl" style={{ background: TILES[(i * 3) % 4], borderRadius: i % 2 ? "999px 999px 16px 16px" : undefined }} />)}
      </div>
      <div aria-hidden className="absolute inset-0 -z-10 bg-gradient-to-b from-background/40 via-background/80 to-background" />

      <div className="mx-auto w-full max-w-2xl text-center">
        <div className="mx-auto mb-8 grid size-14 place-items-center rounded-2xl bg-foreground text-background shadow-lg">
          <svg viewBox="0 0 24 24" className="size-7" aria-hidden><path d="M4 4h7v7H4zM13 13h7v7h-7z" fill="currentColor" /><path d="M13 4h7v7h-7z" fill="currentColor" opacity=".45" /><circle cx="7.5" cy="16.5" r="3.5" fill="currentColor" opacity=".7" /></svg>
        </div>
        <p className="font-mono text-xs uppercase tracking-[0.2em] text-muted-foreground">Tessellate · Private beta · Spring 2027</p>
        <h1 className="mt-4 text-balance text-4xl font-semibold tracking-tight sm:text-6xl">Design systems that design themselves</h1>
        <p className="mx-auto mt-5 max-w-lg text-pretty text-lg text-muted-foreground">Point Tessellate at your Figma file and codebase. It finds the drift, proposes tokens and opens the pull request.</p>

        {joined ? (
          <div role="status" className="mx-auto mt-10 flex max-w-md items-center gap-3 rounded-2xl border bg-card p-4 text-left shadow-md animate-zoom-in">
            <CheckCircle2 className="size-8 shrink-0 text-success" />
            <div><p className="font-medium">You are #{(WAITLIST.count + 1).toLocaleString()} in line</p><p className="text-sm text-muted-foreground">We sent a confirmation to {joined}. Share your link to move up.</p></div>
          </div>
        ) : (
          <Form
            className="mx-auto mt-10 flex max-w-md flex-col gap-2 rounded-2xl border bg-card p-1.5 shadow-md sm:flex-row sm:rounded-full"
            onSubmit={(e) => {
              e.preventDefault()
              const email = String(new FormData(e.currentTarget).get("email") ?? "")
              setPending(true)
              setTimeout(() => { setPending(false); setJoined(email) }, 700)
            }}
          >
            <AriaTextField name="email" type="email" isRequired aria-label="Email address" className="flex-1">
              <Input placeholder="you@studio.com" className="h-11 border-0 bg-transparent px-4 shadow-none focus:ring-0 data-[focused]:ring-0 sm:rounded-full" />
            </AriaTextField>
            <Button type="submit" size="lg" isPending={pending} className="h-11 rounded-xl sm:rounded-full">Join the waitlist<ArrowRight /></Button>
          </Form>
        )}

        <div className="mt-8 flex items-center justify-center gap-3">
          <AvatarGroup people={WAITLIST.people} max={5} size="sm" />
          <p className="text-left text-sm text-muted-foreground"><span className="font-semibold text-foreground">{WAITLIST.count.toLocaleString()}</span> designers and engineers<br className="sm:hidden" /> on the waitlist</p>
        </div>
      </div>
    </section>
  )
}
`;export{e as default};