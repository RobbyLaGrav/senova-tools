var e=`// SPDX-License-Identifier: MIT
// Copyright (c) 2026 Senova Systems LLC and contributors
"use client"
import * as React from "react"
import { Form } from "react-aria-components"
import { ArrowLeft, ArrowRight, MailCheck, Sparkles } from "@/components/ui/icons"
import { Button } from "@/components/ui/button"
import { TextField } from "@/components/ui/text-field"
import { useInterval } from "@/hooks/use-interval"
import type { Meta } from "@/lib/meta"

export const meta = {
  title: "Login: magic link",
  description: "Passwordless sign-in: enter an email, then a calm 'check your inbox' state with mail app shortcuts and a resend countdown.",
  category: "Auth",
  tags: ["login", "magic link", "passwordless", "email", "auth"],
  agent: "Use for passwordless products. Replace the submit timeout with your send-link API; RESEND_SECONDS controls the cooldown.",
  height: 720,
} satisfies Meta

const RESEND_SECONDS = 30
const MAIL_APPS = [
  { label: "Open Gmail", href: "https://mail.google.com" },
  { label: "Open Outlook", href: "https://outlook.live.com" },
]

export default function AuthLoginMagicLink() {
  const [email, setEmail] = React.useState("")
  const [step, setStep] = React.useState<"enter" | "sent">("enter")
  const [pending, setPending] = React.useState(false)
  const [left, setLeft] = React.useState(0)

  useInterval(() => setLeft((s) => Math.max(0, s - 1)), left > 0 ? 1000 : null)

  const send = () => {
    setPending(true)
    setTimeout(() => { setPending(false); setStep("sent"); setLeft(RESEND_SECONDS) }, 900)
  }

  return (
    <div className="grid min-h-[720px] bg-background md:grid-cols-[1fr_1.1fr]">
      <div className="relative hidden overflow-hidden border-r bg-muted/60 p-12 md:flex md:flex-col md:justify-between dark:bg-card">
        <div className="flex items-center gap-2 font-display text-xl">Fieldnote</div>
        <div className="space-y-6">
          <p className="max-w-sm font-display text-4xl leading-[1.1] tracking-tight">Write it down.<br />Find it later.<br /><span className="text-muted-foreground">Never lose a thought.</span></p>
          <div className="flex items-center gap-3 text-sm text-muted-foreground"><Sparkles className="size-4 text-primary" /> 48,000 researchers keep their notes here</div>
        </div>
        <svg aria-hidden viewBox="0 0 400 120" className="absolute -right-10 bottom-24 w-[420px] text-foreground/[0.07]" fill="none" stroke="currentColor" strokeWidth="2">
          {Array.from({ length: 6 }, (_, i) => <path key={i} d={\`M0 \${20 + i * 16} C 100 \${i * 16}, 300 \${40 + i * 16}, 400 \${20 + i * 16}\`} />)}
        </svg>
        <p className="text-xs text-muted-foreground">© 2026 Fieldnote Inc.</p>
      </div>

      <div className="flex items-center justify-center px-6 py-16">
        <div className="w-full max-w-sm">
          {step === "enter" ? (
            <div key="enter" className="animate-fade-in">
              <p className="mb-8 font-display text-xl md:hidden">Fieldnote</p>
              <h1 className="font-display text-3xl tracking-tight">Sign in with email</h1>
              <p className="mt-2 text-sm leading-relaxed text-muted-foreground">No password needed. We'll email you a secure link that signs you in instantly.</p>
              <Form className="mt-8 grid gap-4" onSubmit={(e) => { e.preventDefault(); send() }}>
                <TextField label="Email address" type="email" name="email" value={email} onChange={setEmail} placeholder="you@university.edu" autoFocus isRequired />
                <Button type="submit" size="lg" className="w-full" isPending={pending}>Send magic link <ArrowRight /></Button>
              </Form>
              <p className="mt-6 text-xs leading-relaxed text-muted-foreground">Links expire after 15 minutes and can only be used once.</p>
            </div>
          ) : (
            <div key="sent" className="animate-rise text-center">
              <div className="relative mx-auto mb-7 flex size-20 items-center justify-center">
                <span className="absolute inset-0 animate-ping-slow rounded-full bg-primary/15" />
                <span className="relative flex size-20 items-center justify-center rounded-full bg-primary/10 text-primary"><MailCheck className="size-9" strokeWidth={1.6} /></span>
              </div>
              <h1 className="font-display text-3xl tracking-tight">Check your inbox</h1>
              <p className="mt-3 text-sm leading-relaxed text-muted-foreground">
                We sent a sign-in link to<br /><span className="font-medium text-foreground">{email || "you@university.edu"}</span>
              </p>
              <div className="mt-8 grid grid-cols-2 gap-2.5">
                {MAIL_APPS.map((a) => (
                  <Button key={a.label} variant="outline" onPress={() => window.open(a.href, "_blank", "noopener")}>{a.label}</Button>
                ))}
              </div>
              <div className="mt-8 rounded-xl border border-dashed p-4 text-sm text-muted-foreground">
                Didn't get it? Check spam, or{" "}
                {left > 0 ? (
                  <span className="tabular-nums">resend in 0:{String(left).padStart(2, "0")}</span>
                ) : (
                  <Button variant="link" className="h-auto px-0 text-sm" onPress={send} isPending={pending}>resend the link</Button>
                )}
              </div>
              <Button variant="ghost" size="sm" className="mt-6 text-muted-foreground" onPress={() => setStep("enter")}><ArrowLeft /> Use a different email</Button>
            </div>
          )}
        </div>
      </div>
    </div>
  )
}
`;export{e as default};