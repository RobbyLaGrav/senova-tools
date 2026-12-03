var e=`// SPDX-License-Identifier: MIT
// Copyright (c) 2026 Senova Systems LLC and contributors
"use client"
import * as React from "react"
import { Form } from "react-aria-components"
import { ArrowLeft, KeyRound, Mail, Send } from "@/components/ui/icons"
import { Button, LinkButton } from "@/components/ui/button"
import { TextField } from "@/components/ui/text-field"
import { useInterval } from "@/hooks/use-interval"
import { cn } from "@/lib/utils"
import { Toaster, toast } from "@/components/ui/toast"
import type { Meta } from "@/lib/meta"

export const meta = {
  title: "Forgot password: request and sent states",
  description: "Password recovery card that swaps from an email form to a confirmation with the masked address, a resend cooldown and a support fallback.",
  category: "Auth",
  tags: ["forgot password", "reset", "recovery", "auth", "email sent"],
  agent: "Use as /forgot-password. Replace the submit timeout with your reset-email API. Always show the sent state, even for unknown emails, to avoid account enumeration.",
  height: 680,
} satisfies Meta

const mask = (email: string) => {
  const [u = "", d = "example.com"] = email.split("@")
  return \`\${u.slice(0, 2)}\${"•".repeat(Math.max(2, u.length - 2))}@\${d}\`
}

export default function AuthForgotPassword() {
  const [email, setEmail] = React.useState("")
  const [sent, setSent] = React.useState(false)
  const [pending, setPending] = React.useState(false)
  const [cool, setCool] = React.useState(0)
  useInterval(() => setCool((c) => c - 1), cool > 0 ? 1000 : null)

  const submit = () => {
    setPending(true)
    setTimeout(() => { setPending(false); setSent(true); setCool(45) }, 900)
  }

  return (
    <div className="flex min-h-[680px] flex-col bg-muted/30">
      <div className="flex items-center gap-2 px-6 py-5 text-sm font-semibold tracking-tight">
        <span className="flex size-7 items-center justify-center rounded-md bg-primary text-primary-foreground"><KeyRound className="size-4" /></span>
        Keystone
      </div>
      <div className="flex flex-1 items-center justify-center px-4 pb-16">
        <div className="w-full max-w-[420px] rounded-2xl border bg-card p-6 shadow-sm sm:p-9">
          <div className="relative mb-6 flex size-12 items-center justify-center rounded-xl border bg-background shadow-xs">
            <Mail className={cn("size-5 transition-all duration-500", sent ? "scale-0 opacity-0" : "scale-100")} />
            <Send className={cn("absolute size-5 text-primary transition-all duration-500 ease-spring", sent ? "translate-x-0 scale-100 opacity-100" : "-translate-x-3 scale-50 opacity-0")} />
          </div>

          {!sent ? (
            <div className="animate-fade-in">
              <h1 className="text-2xl font-semibold tracking-tight">Forgot your password?</h1>
              <p className="mt-2 text-sm leading-relaxed text-muted-foreground">Enter the email linked to your account and we'll send you a link to reset it.</p>
              <Form className="mt-7 grid gap-4" onSubmit={(e) => { e.preventDefault(); submit() }}>
                <TextField label="Email" type="email" name="email" value={email} onChange={setEmail} placeholder="jordan@keystone.io" autoFocus isRequired />
                <Button type="submit" size="lg" className="w-full" isPending={pending}>Send reset link</Button>
              </Form>
            </div>
          ) : (
            <div className="animate-fade-in">
              <h1 className="text-2xl font-semibold tracking-tight">Check your email</h1>
              <p className="mt-2 text-sm leading-relaxed text-muted-foreground">
                If an account exists for <span className="font-medium text-foreground">{mask(email || "jordan@keystone.io")}</span>, you'll get a reset link within a minute. It expires in 1 hour.
              </p>
              <ol className="mt-6 grid gap-3 text-sm">
                {["Open the email from Keystone", "Click “Reset password”", "Choose a new password"].map((s, k) => (
                  <li key={s} className="flex items-center gap-3"><span className="flex size-6 items-center justify-center rounded-full bg-primary/10 text-xs font-semibold text-primary">{k + 1}</span>{s}</li>
                ))}
              </ol>
              <div className="mt-7 grid gap-2.5">
                <Button size="lg" className="w-full" isDisabled={cool > 0} isPending={pending} onPress={submit}>
                  {cool > 0 ? <span className="tabular-nums">Resend in {cool}s</span> : "Resend email"}
                </Button>
                <Button variant="ghost" className="w-full" onPress={() => setSent(false)}>Try another email</Button>
              </div>
            </div>
          )}

          <div className="mt-8 flex items-center justify-between border-t pt-5 text-sm">
            <LinkButton variant="link" href="#" className="h-auto px-0 text-sm text-muted-foreground" onPress={() => toast("Back to sign in")}><ArrowLeft className="size-4" /> Back to sign in</LinkButton>
            <LinkButton variant="link" href="#" className="h-auto px-0 text-sm text-muted-foreground" onPress={() => toast("Support chat opened", { description: "A Keystone teammate usually replies within 5 minutes." })}>Contact support</LinkButton>
          </div>
        </div>
      </div>
      <Toaster />
    </div>
  )
}
`;export{e as default};