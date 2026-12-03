var e=`// SPDX-License-Identifier: MIT
// Copyright (c) 2026 Senova Systems LLC and contributors
"use client"
import * as React from "react"
import { Form } from "react-aria-components"
import { ArrowLeft, Check, Fingerprint, KeyRound, Mail, ScanFace, Smartphone } from "@/components/ui/icons"
import { Button, LinkButton } from "@/components/ui/button"
import { TextField } from "@/components/ui/text-field"
import { PasswordField } from "@/components/ui/password-field"
import { Separator } from "@/components/ui/separator"
import { cn } from "@/lib/utils"
import type { Meta } from "@/lib/meta"

export const meta = {
  title: "Login: passkey first",
  description: "Passwordless sign-in that leads with a passkey prompt (Touch ID, Face ID or phone), animates the biometric scan, and falls back to email and password.",
  category: "Auth",
  tags: ["passkey", "webauthn", "biometric", "passwordless", "login", "face id"],
  agent: "Use when you support WebAuthn. Call navigator.credentials.get() in startPasskey instead of the timeout; keep the password fallback for unsupported devices.",
  height: 740,
} satisfies Meta

type Phase = "idle" | "scanning" | "success"

export default function AuthPasskey() {
  const [phase, setPhase] = React.useState<Phase>("idle")
  const [fallback, setFallback] = React.useState(false)
  const [pending, setPending] = React.useState(false)

  const startPasskey = () => {
    setPhase("scanning")
    setTimeout(() => setPhase("success"), 1800)
  }

  return (
    <div className="flex min-h-[740px] flex-col items-center justify-center bg-background px-4 py-14">
      <div className="mb-10 flex items-center gap-2 font-semibold tracking-tight">
        <span className="grid size-7 grid-cols-3 gap-px overflow-hidden rounded-md bg-foreground p-1">{Array.from({ length: 9 }, (_, k) => <span key={k} className={cn("rounded-[1px]", k % 2 ? "bg-background/40" : "bg-background")} />)}</span>
        Lattice
      </div>

      <div className="w-full max-w-sm">
        {!fallback ? (
          <div key="pk" className="flex animate-fade-in flex-col items-center text-center">
            <div className="relative flex size-36 items-center justify-center">
              {[0, 1, 2].map((r) => (
                <span key={r} className={cn("absolute rounded-full border border-primary/25 transition-all duration-700", phase === "scanning" ? "animate-ping-slow" : "", phase === "success" && "border-success/40")} style={{ inset: r * 14, animationDelay: \`\${r * 300}ms\` }} />
              ))}
              <span className={cn("relative flex size-20 items-center justify-center rounded-3xl shadow-lg transition-all duration-500 ease-spring", phase === "success" ? "scale-110 bg-success text-success-foreground" : "bg-gradient-to-br from-brand-from to-brand-to text-white")}>
                {phase === "success" ? <Check className="size-10 animate-zoom-in" strokeWidth={2.5} /> : <Fingerprint className={cn("size-10", phase === "scanning" && "animate-pulse-soft")} strokeWidth={1.5} />}
                {phase === "scanning" ? <span className="absolute inset-x-3 top-3 h-0.5 animate-[scan_1.2s_ease-in-out_infinite] rounded-full bg-white/90 shadow-[0_0_12px_white]" /> : null}
              </span>
            </div>
            <style>{"@keyframes scan{0%,100%{transform:translateY(0)}50%{transform:translateY(52px)}}"}</style>

            <h1 className="mt-8 text-2xl font-semibold tracking-tight">{phase === "success" ? "Welcome back, Ravi" : "Sign in with a passkey"}</h1>
            <p className="mt-2 text-sm text-muted-foreground">
              {phase === "idle" && "Use your fingerprint, face or device PIN. No password to remember or leak."}
              {phase === "scanning" && "Follow the prompt on your device…"}
              {phase === "success" && "Verified with Touch ID on MacBook Pro. Redirecting…"}
            </p>

            {phase !== "success" ? (
              <Button size="xl" className="mt-8 w-full" onPress={startPasskey} isPending={phase === "scanning"}><KeyRound /> Continue with passkey</Button>
            ) : (
              <Button variant="outline" className="mt-8 w-full" onPress={() => setPhase("idle")}>Not you? Switch account</Button>
            )}

            <div className="mt-6 flex items-center justify-center gap-5 text-xs text-muted-foreground">
              <span className="flex items-center gap-1.5"><Fingerprint className="size-3.5" />Touch ID</span>
              <span className="flex items-center gap-1.5"><ScanFace className="size-3.5" />Face ID</span>
              <span className="flex items-center gap-1.5"><Smartphone className="size-3.5" />Phone</span>
            </div>
            <Separator label="having trouble?" className="my-8 w-full" />
            <Button variant="ghost" className="w-full" onPress={() => setFallback(true)}><Mail /> Sign in with email and password</Button>
          </div>
        ) : (
          <div key="pw" className="animate-fade-in">
            <Button variant="ghost" size="sm" className="-ml-2 mb-6 text-muted-foreground" onPress={() => setFallback(false)}><ArrowLeft /> Use a passkey instead</Button>
            <h1 className="text-2xl font-semibold tracking-tight">Sign in with password</h1>
            <p className="mt-2 text-sm text-muted-foreground">After signing in, we'll offer to create a passkey for next time.</p>
            <Form className="mt-7 grid gap-4" onSubmit={(e) => { e.preventDefault(); setPending(true); setTimeout(() => setPending(false), 1000) }}>
              <TextField label="Email" type="email" name="email" placeholder="ravi@lattice.dev" autoComplete="username webauthn" isRequired />
              <PasswordField name="password" isRequired />
              <Button type="submit" size="lg" className="w-full" isPending={pending}>Sign in</Button>
            </Form>
            <p className="mt-6 text-center text-sm"><LinkButton variant="link" href="#" className="h-auto px-0 text-sm text-muted-foreground">Forgot password?</LinkButton></p>
          </div>
        )}
      </div>
    </div>
  )
}
`;export{e as default};