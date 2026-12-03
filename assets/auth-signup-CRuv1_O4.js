var e=`// SPDX-License-Identifier: MIT
// Copyright (c) 2026 Senova Systems LLC and contributors
"use client"
import * as React from "react"
import { Form } from "react-aria-components"
import { Check } from "@/components/ui/icons"
import { GitHubIcon, GoogleIcon } from "@/components/ui/brand-icons"
import { Button, LinkButton } from "@/components/ui/button"
import { TextField } from "@/components/ui/text-field"
import { PasswordField } from "@/components/ui/password-field"
import { Checkbox } from "@/components/ui/checkbox"
import { Separator } from "@/components/ui/separator"
import { fire } from "@/components/ui/confetti"
import { Toaster, toast } from "@/components/ui/toast"
import type { Meta } from "@/lib/meta"

export const meta = {
  title: "Signup: password strength and terms",
  description: "Account creation with name, work email, a live password strength meter and rule checklist, required terms consent and OAuth shortcuts.",
  category: "Auth",
  tags: ["signup", "register", "create account", "password strength", "terms"],
  agent: "Use as /signup. Replace the submit timeout with your registration call; pass server errors through Form validationErrors keyed by field name.",
  height: 860,
} satisfies Meta

const PERKS = ["14-day trial of every Pro feature", "No credit card required", "Invite up to 5 teammates free"]

export default function AuthSignup() {
  const [pending, setPending] = React.useState(false)
  const [created, setCreated] = React.useState<string | null>(null)
  const [social, setSocial] = React.useState<string | null>(null)
  const oauth = (via: string) => {
    setSocial(via)
    setTimeout(() => { setSocial(null); setCreated("there"); toast.success(\`Signed up with \${via}\`) }, 1000)
  }

  return (
    <div className="min-h-[860px] bg-background">
      <header className="flex items-center justify-between border-b px-4 py-4 sm:px-8">
        <div className="flex items-center gap-2 font-semibold tracking-tight">
          <span className="grid size-7 grid-cols-2 gap-0.5 rounded-lg bg-primary p-1.5"><span className="rounded-sm bg-primary-foreground" /><span className="rounded-sm bg-primary-foreground/50" /><span className="rounded-sm bg-primary-foreground/50" /><span className="rounded-sm bg-primary-foreground" /></span>
          Halcyon
        </div>
        <p className="text-sm text-muted-foreground"><span className="hidden sm:inline">Have an account? </span><LinkButton variant="outline" size="sm" href="#" onPress={() => toast("Taking you to sign in", { description: "Use the email you signed up with." })}>Sign in</LinkButton></p>
      </header>

      <div className="mx-auto max-w-md px-4 py-12 sm:py-16">
        {created ? (
          <div className="relative animate-rise rounded-2xl border bg-card p-8 text-center shadow-sm">
            <span className="mx-auto flex size-12 items-center justify-center rounded-full bg-success text-success-foreground"><Check className="size-6" strokeWidth={3} /></span>
            <h1 className="mt-5 text-2xl font-semibold tracking-tight">Welcome aboard, {created.split(" ")[0]}</h1>
            <p className="mt-2 text-sm text-muted-foreground">Your workspace is ready. We sent a confirmation to your inbox.</p>
            <Button className="mt-6 w-full" onPress={() => setCreated(null)}>Go to workspace</Button>
          </div>
        ) : (
          <>
            <h1 className="text-3xl font-semibold tracking-tight">Create your account</h1>
            <ul className="mt-4 grid gap-1.5 text-sm text-muted-foreground">
              {PERKS.map((p) => <li key={p} className="flex items-center gap-2"><Check className="size-4 text-success" />{p}</li>)}
            </ul>

            <div className="mt-8 grid grid-cols-2 gap-2.5">
              <Button variant="outline" isPending={social === "Google"} onPress={() => oauth("Google")}><GoogleIcon /> Google</Button>
              <Button variant="outline" isPending={social === "GitHub"} onPress={() => oauth("GitHub")}><GitHubIcon /> GitHub</Button>
            </div>
            <Separator label="or sign up with email" className="my-6" />

            <Form
              className="grid gap-5"
              onSubmit={(e) => {
                e.preventDefault()
                const data = new FormData(e.currentTarget)
                setPending(true)
                setTimeout(() => { setPending(false); setCreated(String(data.get("name") || "there")); void fire({ particleCount: 90, spread: 80, origin: { x: 0.5, y: 0.35 } }) }, 1200)
              }}
            >
              <div className="grid gap-5 sm:grid-cols-2">
                <TextField label="Full name" name="name" placeholder="Priya Raman" autoComplete="name" isRequired />
                <TextField label="Company" name="company" placeholder="Raman & Co." />
              </div>
              <TextField label="Work email" type="email" name="email" placeholder="priya@company.com" autoComplete="email" isRequired />
              <PasswordField name="password" showStrength showRules isRequired minLength={8} placeholder="Create a password" />
              <Checkbox name="terms" isRequired errorMessage="You must accept the terms to continue" description="We'll only email you about your account and major product updates.">
                <span className="font-normal">I agree to the <a href="#" onClick={(e) => { e.preventDefault(); toast("Terms of Service", { description: "Opens the full terms in a new tab." }) }} className="font-medium text-primary underline-offset-4 hover:underline">Terms of Service</a> and <a href="#" onClick={(e) => { e.preventDefault(); toast("Privacy Policy", { description: "Opens the privacy policy in a new tab." }) }} className="font-medium text-primary underline-offset-4 hover:underline">Privacy Policy</a></span>
              </Checkbox>
              <Button type="submit" size="lg" className="w-full" isPending={pending}>Create account</Button>
            </Form>
          </>
        )}
      </div>
      <Toaster />
    </div>
  )
}
`;export{e as default};