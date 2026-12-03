var e=`// SPDX-License-Identifier: MIT
// Copyright (c) 2026 Senova Systems LLC and contributors
"use client"
import * as React from "react"
import { Form } from "react-aria-components"
import { ArrowRight, KeyRound, ShieldCheck } from "@/components/ui/icons"
import { Button, LinkButton } from "@/components/ui/button"
import { TextField } from "@/components/ui/text-field"
import { PasswordField } from "@/components/ui/password-field"
import { Checkbox } from "@/components/ui/checkbox"
import { Toaster, toast } from "@/components/ui/toast"
import { Separator } from "@/components/ui/separator"
import type { Meta } from "@/lib/meta"

export const meta = {
  title: "Login: centered card",
  description: "A focused, centered sign-in card on a soft grid backdrop with remember-me, forgot password and an SSO shortcut.",
  category: "Auth",
  tags: ["login", "sign in", "auth", "centered", "card"],
  agent: "Use as a minimal /login route. Replace BRAND and the onSubmit timeout with your auth call; the SSO link should route to your SSO flow.",
  height: 760,
} satisfies Meta

const BRAND = { name: "Lumen", tagline: "Analytics for product teams" }

export default function AuthLoginCentered() {
  const [pending, setPending] = React.useState(false)
  const [done, setDone] = React.useState(false)

  return (
    <div className="relative flex min-h-[760px] flex-col items-center justify-center overflow-hidden bg-background px-4 py-16">
      <div aria-hidden className="pointer-events-none absolute inset-0 [background-image:linear-gradient(to_right,var(--color-border)_1px,transparent_1px),linear-gradient(to_bottom,var(--color-border)_1px,transparent_1px)] [background-size:44px_44px] [mask-image:radial-gradient(ellipse_at_center,black_10%,transparent_70%)] opacity-60" />
      <div aria-hidden className="pointer-events-none absolute left-1/2 top-1/3 size-[520px] -translate-x-1/2 -translate-y-1/2 rounded-full bg-primary/10 blur-3xl" />

      <div className="relative w-full max-w-[400px]">
        <div className="mb-8 flex flex-col items-center text-center">
          <span className="mb-5 flex size-11 items-center justify-center rounded-xl bg-foreground text-background shadow-lg">
            <svg viewBox="0 0 24 24" className="size-5" fill="none" stroke="currentColor" strokeWidth={2.4} aria-hidden><path d="M5 4v16h14" strokeLinecap="round" strokeLinejoin="round" /><path d="M10 13l3-3 3 3 3-4" strokeLinecap="round" strokeLinejoin="round" /></svg>
          </span>
          <h1 className="text-2xl font-semibold tracking-tight">Sign in to {BRAND.name}</h1>
          <p className="mt-1.5 text-sm text-muted-foreground">Welcome back. Pick up where your team left off.</p>
        </div>

        <div className="rounded-2xl border bg-card p-6 shadow-xl shadow-foreground/[0.04] sm:p-8">
          {done ? (
            <div className="flex animate-fade-in flex-col items-center py-6 text-center">
              <span className="flex size-12 items-center justify-center rounded-full bg-success/12 text-success"><ShieldCheck className="size-6" /></span>
              <p className="mt-4 font-medium">You're signed in</p>
              <p className="mt-1 text-sm text-muted-foreground">Redirecting to your dashboard…</p>
              <Button variant="ghost" size="sm" className="mt-4" onPress={() => setDone(false)}>Back to sign in</Button>
            </div>
          ) : (
            <Form
              className="grid gap-5"
              onSubmit={(e) => {
                e.preventDefault()
                setPending(true)
                setTimeout(() => { setPending(false); setDone(true) }, 1100)
              }}
            >
              <TextField label="Email" type="email" name="email" placeholder="you@company.com" autoComplete="email" isRequired />
              <div className="relative">
                <PasswordField name="password" isRequired placeholder="••••••••" />
                <LinkButton variant="link" href="#" className="h-auto px-0 absolute right-0 top-0 text-xs font-medium" onPress={() => toast("Reset link sent", { description: "Check your inbox for a link to choose a new password." })}>Forgot password?</LinkButton>
              </div>
              <Checkbox name="remember" defaultSelected>Keep me signed in for 30 days</Checkbox>
              <Button type="submit" size="lg" className="w-full" isPending={pending}>Sign in <ArrowRight /></Button>
            </Form>
          )}
          <Separator label="or" className="my-6" />
          <Button variant="outline" className="w-full" onPress={() => toast.info("Redirecting to your identity provider", { description: "Enter your work email to find your company's SSO." })}><KeyRound /> Sign in with SSO</Button>
        </div>

        <p className="mt-6 text-center text-sm text-muted-foreground">
          New to {BRAND.name}? <LinkButton variant="link" href="#" className="h-auto px-0 text-sm" onPress={() => toast.success("Your 14-day trial is ready", { description: "No credit card needed." })}>Start a free trial</LinkButton>
        </p>
        <p className="mt-10 text-center text-xs text-muted-foreground/80">
          Protected by enterprise-grade encryption · <a href="#" onClick={(e) => { e.preventDefault(); toast("Privacy Policy", { description: "Opens in a new tab in your app." }) }} className="underline-offset-4 hover:underline">Privacy</a> · <a href="#" onClick={(e) => { e.preventDefault(); toast("Terms of Service", { description: "Opens in a new tab in your app." }) }} className="underline-offset-4 hover:underline">Terms</a>
        </p>
      </div>
      <Toaster />
    </div>
  )
}
`;export{e as default};