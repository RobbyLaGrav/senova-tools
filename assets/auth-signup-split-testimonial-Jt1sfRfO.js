var e=`// SPDX-License-Identifier: MIT
// Copyright (c) 2026 Senova Systems LLC and contributors
"use client"
import * as React from "react"
import { Form, ToggleButton } from "react-aria-components"
import { ArrowRight, Star } from "@/components/ui/icons"
import { GoogleIcon } from "@/components/ui/brand-icons"
import { Button, LinkButton } from "@/components/ui/button"
import { TextField } from "@/components/ui/text-field"
import { PasswordField } from "@/components/ui/password-field"
import { Separator } from "@/components/ui/separator"
import { Avatar } from "@/components/ui/avatar"
import { cn } from "@/lib/utils"
import { Toaster, toast } from "@/components/ui/toast"
import type { Meta } from "@/lib/meta"

export const meta = {
  title: "Signup: split with rotating testimonials",
  description: "Two-column signup: a short form on the left and a dark panel with rotating customer quotes, ratings and outcome metrics on the right.",
  category: "Auth",
  tags: ["signup", "register", "split", "testimonial", "social proof"],
  agent: "Use as /signup when social proof matters. Replace TESTIMONIALS and STATS; the panel hides below lg.",
  height: 780,
} satisfies Meta

const TESTIMONIALS = [
  { quote: "Cadence cut our release planning from two days to forty minutes. The team actually looks forward to Mondays now.", name: "Daniel Okafor", role: "VP Engineering, Brightline", metric: "4.2×", metricLabel: "faster planning" },
  { quote: "We moved 140 engineers off spreadsheets in a week. Nobody asked to go back, which never happens.", name: "Sofia Lindqvist", role: "Director of Product, Kestrel", metric: "140", metricLabel: "engineers onboarded" },
  { quote: "The first tool our designers and engineers both open voluntarily. Our cycle time dropped by a third.", name: "Marcus Webb", role: "CTO, Parallel Health", metric: "-34%", metricLabel: "cycle time" },
]
const LOGOS = ["Brightline", "Kestrel", "Parallel", "Monarch"]

export default function AuthSignupSplitTestimonial() {
  const [i, setI] = React.useState(0)
  const [pending, setPending] = React.useState(false)
  const [google, setGoogle] = React.useState(false)
  React.useEffect(() => {
    const t = setInterval(() => setI((n) => (n + 1) % TESTIMONIALS.length), 6000)
    return () => clearInterval(t)
  }, [])
  const t = TESTIMONIALS[i]!

  return (
    <div className="grid min-h-[780px] bg-background lg:grid-cols-[1fr_1fr]">
      <div className="flex flex-col px-6 py-10 sm:px-12 lg:px-20">
        <div className="flex items-center gap-2 text-lg font-semibold tracking-tight">
          <svg viewBox="0 0 24 24" className="size-6 text-primary" aria-hidden><path fill="currentColor" d="M3 12h3l3-8 4 16 3-8h5" stroke="currentColor" strokeWidth="2.2" strokeLinejoin="round" strokeLinecap="round" fillOpacity="0" /></svg>
          Cadence
        </div>
        <div className="mx-auto flex w-full max-w-sm flex-1 flex-col justify-center py-12">
          <h1 className="text-3xl font-semibold tracking-tight">Start shipping on rhythm</h1>
          <p className="mt-2 text-sm text-muted-foreground">Free for teams up to 10. Upgrade when you're ready.</p>
          <Button variant="outline" size="lg" className="mt-8 w-full" isPending={google} onPress={() => { setGoogle(true); setTimeout(() => { setGoogle(false); toast.success("Account created with Google", { description: "Welcome to Cadence." }) }, 1000) }}><GoogleIcon /> Sign up with Google</Button>
          <Separator label="or" className="my-6" />
          <Form className="grid gap-4" onSubmit={(e) => { e.preventDefault(); setPending(true); setTimeout(() => { setPending(false); toast.success("Account created", { description: "Check your inbox to confirm your email." }) }, 1200) }}>
            <TextField label="Work email" type="email" name="email" placeholder="you@company.com" isRequired />
            <PasswordField name="password" showStrength isRequired minLength={8} placeholder="8+ characters" />
            <Button type="submit" size="lg" className="w-full" isPending={pending}>Create free account <ArrowRight /></Button>
          </Form>
          <p className="mt-5 text-xs leading-relaxed text-muted-foreground">By signing up you agree to our <LinkButton variant="link" href="#" className="h-auto px-0 text-xs" onPress={() => toast("Cadence Terms of Service")}>Terms</LinkButton> and <LinkButton variant="link" href="#" className="h-auto px-0 text-xs" onPress={() => toast("Cadence Privacy Policy")}>Privacy Policy</LinkButton>.</p>
          <p className="mt-8 text-sm text-muted-foreground">Already on Cadence? <LinkButton variant="link" href="#" className="h-auto px-0 text-sm" onPress={() => toast("Taking you to sign in")}>Sign in</LinkButton></p>
        </div>
      </div>

      <div className="relative m-3 hidden overflow-hidden rounded-3xl bg-zinc-950 p-12 text-white lg:flex lg:flex-col">
        <div aria-hidden className="absolute -right-32 -top-32 size-[460px] rounded-full bg-brand-to/40 blur-[100px]" />
        <div aria-hidden className="absolute -bottom-40 -left-20 size-[420px] rounded-full bg-brand-from/30 blur-[100px]" />
        <div className="relative flex gap-1">{Array.from({ length: 5 }, (_, k) => <Star key={k} className="size-4 fill-amber-400 text-amber-400" />)}<span className="ml-2 text-sm text-white/70">4.9 on G2 · 1,200+ reviews</span></div>

        <div className="relative mt-auto">
          <div key={i} className="animate-rise">
            <p className="text-5xl font-semibold tracking-tight">{t.metric}</p>
            <p className="mt-1 text-sm uppercase tracking-widest text-white/60">{t.metricLabel}</p>
            <blockquote className="mt-8 max-w-lg text-2xl font-medium leading-snug tracking-tight">“{t.quote}”</blockquote>
            <div className="mt-6 flex items-center gap-3">
              <Avatar name={t.name} size="md" />
              <div><p className="font-medium">{t.name}</p><p className="text-sm text-white/60">{t.role}</p></div>
            </div>
          </div>
          <div className="mt-10 flex items-center gap-2" aria-label="Testimonials" role="group">
            {TESTIMONIALS.map((x, k) => (
              <ToggleButton key={x.name} isSelected={k === i} aria-label={\`Show quote from \${x.name}\`} onChange={() => setI(k)} className={cn("h-1.5 rounded-full outline-none transition-all data-[focus-visible]:ring-2 data-[focus-visible]:ring-white data-[hovered]:bg-white/60", k === i ? "w-10 bg-white" : "w-4 bg-white/30")} />
            ))}
          </div>
          <div className="mt-10 flex flex-wrap items-center gap-x-8 gap-y-3 border-t border-white/10 pt-6 text-sm font-semibold tracking-tight text-white/40">
            {LOGOS.map((l) => <span key={l}>{l}</span>)}
          </div>
        </div>
      </div>
      <Toaster />
    </div>
  )
}
`;export{e as default};