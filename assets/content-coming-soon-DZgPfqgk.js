var e=`// SPDX-License-Identifier: MIT
// Copyright (c) 2026 Senova Systems LLC and contributors
"use client"
import * as React from "react"
import { Form, Link as AriaLink } from "react-aria-components"
import { ArrowRight, CircleCheck } from "@/components/ui/icons"
import { Countdown } from "@/components/ui/countdown"
import { Button } from "@/components/ui/button"
import { Input } from "@/components/ui/text-field"
import { GitHubIcon, LinkedInIcon, XIcon } from "@/components/ui/brand-icons"
import { Toaster, toast } from "@/components/ui/toast"
import type { Meta } from "@/lib/meta"

export const meta = {
  title: "Coming soon: launch countdown",
  description: "Dark launch page with a glowing horizon, live countdown tiles to launch day, an email capture with success state, and social links.",
  category: "Content",
  tags: ["coming soon", "launch", "countdown", "pre-launch", "email", "teaser"],
  agent: "Use as a pre-launch landing page. Set LAUNCH (a date) and copy; wire the form to your mailing list. The countdown shows a completed label once LAUNCH passes.",
  height: 760,
} satisfies Meta

const LAUNCH = new Date(Date.UTC(2027, 0, 20, 17, 0, 0))

export default function ContentComingSoon() {
  const [email, setEmail] = React.useState<string | null>(null)

  return (
    <section className="dark relative isolate flex min-h-[760px] items-center overflow-hidden bg-background px-4 py-20 text-foreground sm:px-6">
      <div aria-hidden className="absolute inset-0 -z-10">
        <div className="absolute left-1/2 top-[72%] h-[620px] w-[1200px] -translate-x-1/2 rounded-[100%] bg-gradient-to-r from-brand-from via-primary to-brand-to opacity-40 blur-[110px]" />
        <div className="absolute left-1/2 top-[82%] h-[900px] w-[1600px] -translate-x-1/2 rounded-[100%] border-t border-white/25 bg-background" />
        <div className="absolute inset-0 opacity-40 [mask-image:linear-gradient(to_bottom,black,transparent_70%)]" style={{ backgroundImage: "radial-gradient(circle at 1px 1px, rgb(255 255 255 / 0.18) 1px, transparent 0)", backgroundSize: "28px 28px" }} />
      </div>

      <div className="mx-auto w-full max-w-3xl text-center">
        <span className="inline-flex items-center gap-2 rounded-full border border-white/15 bg-white/5 px-3 py-1 text-xs font-medium text-muted-foreground backdrop-blur">
          <span className="size-1.5 rounded-full bg-primary" />Launching January 20, 2027
        </span>
        <h1 className="mt-6 text-balance text-5xl font-semibold tracking-tight sm:text-7xl">
          Halcyon <span className="bg-gradient-to-r from-brand-from to-brand-to bg-clip-text text-transparent">2.0</span>
        </h1>
        <p className="mx-auto mt-5 max-w-xl text-pretty text-lg text-muted-foreground">A calmer inbox for your whole team. Rebuilt from the ground up, ten times faster, and finally on every platform.</p>

        <Countdown target={LAUNCH} size="lg" completedLabel="We're live!" className="mx-auto mt-10 w-fit" />

        <div className="mx-auto mt-10 max-w-md">
          {email ? (
            <p role="status" className="flex animate-fade-in items-center justify-center gap-2 rounded-xl border border-success/30 bg-success/10 px-4 py-3 text-sm">
              <CircleCheck className="size-4 text-success" />You're on the list. We'll email {email} on launch day.
            </p>
          ) : (
            <Form className="flex flex-col gap-2 sm:flex-row" onSubmit={(e) => { e.preventDefault(); setEmail(String(new FormData(e.currentTarget).get("email"))) }}>
              <Input name="email" type="email" required aria-label="Email address" placeholder="Enter your email" className="h-11 w-full sm:flex-1 bg-white/5" />
              <Button type="submit" size="lg" className="h-11">Notify me<ArrowRight /></Button>
            </Form>
          )}
          <p className="mt-3 text-xs text-muted-foreground">Early subscribers get 3 months of Pro free.</p>
        </div>

        <div className="mt-12 flex justify-center gap-2">
          {[{ l: "X", I: XIcon }, { l: "GitHub", I: GitHubIcon }, { l: "LinkedIn", I: LinkedInIcon }].map(({ l, I }) => (
            <AriaLink key={l} href="#" onPress={() => toast(\`Opening Halcyon on \${l}\`, { description: "Follow along for launch updates." })} aria-label={\`Halcyon on \${l}\`} className="grid size-9 place-items-center rounded-full border border-white/10 text-muted-foreground outline-none transition-colors data-[hovered]:border-white/30 data-[hovered]:text-foreground data-[focus-visible]:ring-2 data-[focus-visible]:ring-ring">
              <I className="size-4" />
            </AriaLink>
          ))}
        </div>
      </div>
      <Toaster />
    </section>
  )
}
`;export{e as default};