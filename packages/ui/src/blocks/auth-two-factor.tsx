// SPDX-License-Identifier: MIT
// Copyright (c) 2026 Senova Systems LLC and contributors
"use client"
import * as React from "react"
import { Form } from "react-aria-components"
import { ArrowLeft, Check, MessageSquareText, ShieldCheck, Smartphone } from "lucide-react"
import { Button } from "@/components/ui/button"
import { OtpField } from "@/components/ui/otp-field"
import { TextField } from "@/components/ui/text-field"
import { Checkbox } from "@/components/ui/checkbox"
import { useInterval } from "@/hooks/use-interval"
import { cn } from "@/lib/utils"
import type { Meta } from "@/lib/meta"

export const meta = {
  title: "Two-factor: authenticator code",
  description: "Second-step verification with a six-digit OTP field that auto-submits, method switching (app or SMS), a resend timer, backup codes and trust-this-device.",
  category: "Auth",
  tags: ["2fa", "two factor", "mfa", "otp", "verification code", "totp"],
  agent: "Show after password sign-in when MFA is on. Replace verify() with your MFA check; DEMO_CODE is the accepted code in this demo.",
  height: 720,
} satisfies Meta

const DEMO_CODE = "246810"
const METHODS = [
  { id: "app", label: "Authenticator app", hint: "Open Google Authenticator, 1Password or Authy", icon: Smartphone },
  { id: "sms", label: "Text message", hint: "Sent to •••• •••• 4821", icon: MessageSquareText },
] as const

export default function AuthTwoFactor() {
  const [method, setMethod] = React.useState<"app" | "sms">("app")
  const [mode, setMode] = React.useState<"otp" | "backup">("otp")
  const [code, setCode] = React.useState("")
  const [state, setState] = React.useState<"idle" | "checking" | "error" | "ok">("idle")
  const [left, setLeft] = React.useState(0)
  useInterval(() => setLeft((s) => s - 1), left > 0 ? 1000 : null)

  const verify = (c: string) => {
    setState("checking")
    setTimeout(() => setState(c === DEMO_CODE || mode === "backup" ? "ok" : "error"), 800)
  }
  const m = METHODS.find((x) => x.id === method)!

  return (
    <div className="flex min-h-[720px] items-center justify-center bg-background px-4 py-12">
      <div className="w-full max-w-[440px]">
        <div className="mb-8 flex items-center gap-2.5">
          <span className="flex size-9 items-center justify-center rounded-xl bg-primary/10 text-primary"><ShieldCheck className="size-5" /></span>
          <div className="text-sm"><p className="font-semibold tracking-tight">Sentinel</p><p className="text-muted-foreground">Signing in as noah@sentinel.sh</p></div>
        </div>

        {state === "ok" ? (
          <div className="animate-rise rounded-2xl border bg-card p-8 text-center">
            <span className="mx-auto flex size-12 items-center justify-center rounded-full bg-success text-success-foreground"><Check className="size-6" strokeWidth={3} /></span>
            <h1 className="mt-4 text-xl font-semibold tracking-tight">Verified</h1>
            <p className="mt-1 text-sm text-muted-foreground">Taking you to your console…</p>
            <Button variant="ghost" size="sm" className="mt-4" onPress={() => { setState("idle"); setCode("") }}>Start over</Button>
          </div>
        ) : (
          <>
            <h1 className="text-2xl font-semibold tracking-tight">Two-step verification</h1>
            <p className="mt-2 text-sm text-muted-foreground">{mode === "otp" ? m.hint + " and enter the 6-digit code." : "Enter one of the 10-character backup codes you saved when you set up 2FA."}</p>

            {mode === "otp" ? (
              <>
                <div className="mt-6 grid grid-cols-2 gap-1 rounded-xl bg-muted p-1" role="radiogroup" aria-label="Verification method">
                  {METHODS.map((x) => (
                    <Button
                      key={x.id}
                      role="radio"
                      aria-checked={method === x.id}
                      variant="ghost"
                      size="sm"
                      onPress={() => { setMethod(x.id); setCode(""); setState("idle"); if (x.id === "sms") setLeft(30) }}
                      className={cn("h-9 text-muted-foreground", method === x.id && "bg-background text-foreground shadow-sm data-[hovered]:bg-background")}
                    >
                      <x.icon /> <span className="truncate">{x.id === "app" ? "App" : "SMS"}</span>
                    </Button>
                  ))}
                </div>
                <Form className="mt-7 grid gap-5" onSubmit={(e) => { e.preventDefault(); verify(code) }}>
                  <OtpField
                    aria-label="Verification code"
                    size="lg"
                    value={code}
                    onChange={(v) => { setCode(v); if (state === "error") setState("idle") }}
                    onComplete={verify}
                    isInvalid={state === "error"}
                    errorMessage="That code didn't match. Codes refresh every 30 seconds."
                    autoFocus
                  />
                  <Checkbox defaultSelected>Trust this device for 30 days</Checkbox>
                  <Button type="submit" size="lg" className="w-full" isPending={state === "checking"} isDisabled={code.length < 6}>Verify</Button>
                </Form>
                <div className="mt-6 flex flex-wrap items-center justify-between gap-2 text-sm">
                  {method === "sms" ? (
                    left > 0 ? <span className="tabular-nums text-muted-foreground">Resend code in 0:{String(left).padStart(2, "0")}</span>
                      : <Button variant="link" className="text-sm" onPress={() => setLeft(30)}>Resend code</Button>
                  ) : <span className="text-muted-foreground">Demo code: <span className="font-mono text-foreground">{DEMO_CODE}</span></span>}
                  <Button variant="link" className="text-sm" onPress={() => setMode("backup")}>Use a backup code</Button>
                </div>
              </>
            ) : (
              <Form className="mt-7 grid animate-fade-in gap-5" onSubmit={(e) => { e.preventDefault(); verify("") }}>
                <TextField label="Backup code" name="backup" placeholder="XXXXX-XXXXX" className="[&_input]:font-mono [&_input]:tracking-widest" isRequired autoFocus />
                <Button type="submit" size="lg" className="w-full" isPending={state === "checking"}>Verify backup code</Button>
                <Button variant="ghost" onPress={() => setMode("otp")}><ArrowLeft /> Back to verification code</Button>
              </Form>
            )}
            <p className="mt-10 border-t pt-5 text-xs leading-relaxed text-muted-foreground">Lost access to your device? <a href="#" className="font-medium text-foreground underline-offset-4 hover:underline">Start account recovery</a>. Recovery takes up to 24 hours for your security.</p>
          </>
        )}
      </div>
    </div>
  )
}
