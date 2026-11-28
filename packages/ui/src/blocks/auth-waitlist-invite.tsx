// SPDX-License-Identifier: MIT
// Copyright (c) 2026 Senova Systems LLC and contributors
"use client"
import * as React from "react"
import { Form } from "react-aria-components"
import { ArrowRight, Check, Copy, Sparkles, Ticket } from "lucide-react"
import { Button } from "@/components/ui/button"
import { OtpField } from "@/components/ui/otp-field"
import { TextField } from "@/components/ui/text-field"
import { AvatarGroup } from "@/components/ui/avatar"
import { useCopyToClipboard } from "@/hooks/use-copy-to-clipboard"
import type { Meta } from "@/lib/meta"

export const meta = {
  title: "Waitlist: invite code or join the line",
  description: "Private-beta gate on a dark aurora backdrop: redeem an 8-character invite code, or join the waitlist and see your position with a referral link to skip ahead.",
  category: "Auth",
  tags: ["waitlist", "invite code", "beta", "early access", "referral"],
  agent: "Use as the entry page of an invite-only beta. Replace VALID_CODE with a server check and the waitlist submit with your signup API.",
  height: 760,
} satisfies Meta

const VALID_CODE = "NOVA2026"
const EARLY = ["Ari Cohen", "Bea Santos", "Chen Wu", "Dara Nwosu", "Eli Park", "Fay Lin"]

export default function AuthWaitlistInvite() {
  const [mode, setMode] = React.useState<"code" | "wait" | "joined" | "unlocked">("code")
  const [code, setCode] = React.useState("")
  const [error, setError] = React.useState(false)
  const [pending, setPending] = React.useState(false)
  const { copy, copied } = useCopyToClipboard()

  const redeem = (c: string) => {
    setPending(true)
    setTimeout(() => { setPending(false); if (c === VALID_CODE) setMode("unlocked"); else setError(true) }, 700)
  }

  return (
    <div className="dark relative flex min-h-[760px] items-center justify-center overflow-hidden bg-zinc-950 px-4 py-16 text-white [color-scheme:dark]">
      <div aria-hidden className="absolute inset-0 opacity-70">
        <div className="absolute left-1/2 top-[-20%] h-[520px] w-[900px] -translate-x-1/2 animate-gradient rounded-full bg-[conic-gradient(from_180deg,var(--color-brand-from),var(--color-brand-to),transparent,var(--color-brand-from))] opacity-40 blur-[120px]" />
        <div className="absolute inset-0 [background-image:radial-gradient(white_1px,transparent_1px)] [background-size:28px_28px] opacity-[0.07]" />
      </div>

      <div className="relative w-full max-w-md text-center">
        <span className="inline-flex items-center gap-1.5 rounded-full border border-white/15 bg-white/5 px-3 py-1 text-xs text-white/80 backdrop-blur"><Sparkles className="size-3.5 text-brand-to" /> Nebula is in private beta</span>
        <h1 className="mt-6 text-4xl font-semibold tracking-tight sm:text-5xl">The IDE that<br /><span className="bg-gradient-to-r from-brand-from to-brand-to bg-clip-text text-transparent">thinks ahead</span></h1>

        <div className="mt-10 rounded-2xl border border-white/10 bg-white/[0.04] p-6 text-left shadow-2xl backdrop-blur-xl sm:p-8">
          {mode === "code" ? (
            <Form className="grid animate-fade-in gap-5" onSubmit={(e) => { e.preventDefault(); redeem(code) }}>
              <div className="flex items-center gap-2 text-sm font-medium"><Ticket className="size-4 text-brand-to" /> Have an invite code?</div>
              <OtpField
                aria-label="Invite code"
                length={8}
                groupSize={4}
                charset="alphanumeric"
                value={code}
                onChange={(v) => { setCode(v); setError(false) }}
                onComplete={redeem}
                isInvalid={error}
                errorMessage="That code isn't valid or was already used."
                className="[&_span[data-filled]]:border-white/30 max-[400px]:[&_.h-11]:w-8"
              />
              <Button type="submit" variant="gradient" size="lg" className="w-full" isDisabled={code.length < 8} isPending={pending}>Unlock access <ArrowRight /></Button>
              <p className="text-center text-sm text-white/60">No code? <Button variant="link" className="text-sm text-white" onPress={() => setMode("wait")}>Join the waitlist</Button></p>
            </Form>
          ) : mode === "wait" ? (
            <Form className="grid animate-fade-in gap-4" onSubmit={(e) => { e.preventDefault(); setPending(true); setTimeout(() => { setPending(false); setMode("joined") }, 800) }}>
              <TextField label="Email" type="email" name="email" placeholder="you@studio.dev" isRequired autoFocus />
              <TextField label="What will you build? (optional)" name="why" placeholder="A Rust game engine…" />
              <Button type="submit" variant="gradient" size="lg" className="w-full" isPending={pending}>Request access</Button>
              <Button variant="ghost" className="text-white/70" onPress={() => setMode("code")}>I have a code</Button>
            </Form>
          ) : mode === "joined" ? (
            <div className="animate-rise text-center">
              <p className="text-sm text-white/60">You're on the list. Your position:</p>
              <p className="mt-2 bg-gradient-to-r from-brand-from to-brand-to bg-clip-text text-6xl font-semibold tabular-nums tracking-tight text-transparent">#2,184</p>
              <p className="mt-4 text-sm text-white/60">Each friend who joins moves you up 100 spots.</p>
              <div className="mt-5 flex items-center gap-2 rounded-lg border border-white/10 bg-black/30 p-1.5 pl-3 text-left font-mono text-xs text-white/80">
                <span className="min-w-0 flex-1 truncate">nebula.dev/r/ravi-7f3k</span>
                <Button size="sm" variant="secondary" onPress={() => copy("https://nebula.dev/r/ravi-7f3k")}>{copied ? <Check /> : <Copy />}{copied ? "Copied" : "Copy"}</Button>
              </div>
            </div>
          ) : (
            <div className="animate-rise text-center">
              <span className="mx-auto flex size-12 items-center justify-center rounded-full bg-gradient-to-br from-brand-from to-brand-to"><Check className="size-6" strokeWidth={3} /></span>
              <p className="mt-4 text-lg font-semibold">You're in.</p>
              <p className="mt-1 text-sm text-white/60">Invite accepted. Create your account to get started.</p>
              <Button variant="gradient" size="lg" className="mt-6 w-full">Create account</Button>
            </div>
          )}
        </div>

        <div className="mt-8 flex items-center justify-center gap-3 text-sm text-white/60">
          <AvatarGroup people={EARLY.map((name) => ({ name }))} max={5} size="xs" className="[&_span]:ring-zinc-950" />
          11,400 developers waiting
        </div>
        <p className="mt-3 text-xs text-white/40">Try code <span className="font-mono text-white/70">{VALID_CODE}</span></p>
      </div>
    </div>
  )
}
