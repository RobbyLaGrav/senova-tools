var e=`// SPDX-License-Identifier: MIT
// Copyright (c) 2026 Senova Systems LLC and contributors
"use client"
import * as React from "react"
import { Form } from "react-aria-components"
import { Mail } from "@/components/ui/icons"
import { AppleIcon, GitHubIcon, GoogleIcon, XIcon } from "@/components/ui/brand-icons"
import { Button, LinkButton } from "@/components/ui/button"
import { TextField } from "@/components/ui/text-field"
import { Separator } from "@/components/ui/separator"
import { Badge } from "@/components/ui/badge"
import { Toaster, toast } from "@/components/ui/toast"
import type { Meta } from "@/lib/meta"

export const meta = {
  title: "Login: social first card",
  description: "Sign-in card that leads with Google, GitHub, Apple and X buttons, remembers the last method used and keeps email as a quiet fallback.",
  category: "Auth",
  tags: ["login", "social login", "oauth", "google", "github", "apple"],
  agent: "Use when most users sign in with OAuth. Wire each provider button to your OAuth redirect; LAST_USED should come from a cookie.",
  height: 760,
} satisfies Meta

const PROVIDERS = [
  { id: "google", label: "Google", icon: GoogleIcon },
  { id: "github", label: "GitHub", icon: GitHubIcon },
  { id: "apple", label: "Apple", icon: AppleIcon },
  { id: "x", label: "X", icon: XIcon },
] as const
const LAST_USED = "github"

export default function AuthLoginCardSocial() {
  const [busy, setBusy] = React.useState<string | null>(null)
  const [showEmail, setShowEmail] = React.useState(false)

  const go = (id: string) => {
    setBusy(id)
    setTimeout(() => { setBusy(null); toast.success(id === "email" ? "Check your inbox for a sign-in link" : "Signed in to Orbit") }, 1400)
  }

  return (
    <div className="flex min-h-[760px] items-center justify-center bg-muted/40 px-4 py-14">
      <div className="w-full max-w-md overflow-hidden rounded-2xl border bg-card shadow-lg">
        <div className="relative border-b bg-gradient-to-b from-primary/[0.07] to-transparent px-6 pb-6 pt-8 text-center sm:px-10">
          <div className="mx-auto mb-5 flex size-12 items-center justify-center rounded-2xl bg-gradient-to-br from-brand-from to-brand-to shadow-md shadow-brand-to/30">
            <span className="size-4 rounded-full border-[3px] border-white" />
          </div>
          <h1 className="text-xl font-semibold tracking-tight">Continue to Orbit</h1>
          <p className="mt-1 text-sm text-muted-foreground">One account for every project and every teammate.</p>
        </div>

        <div className="px-6 py-7 sm:px-10">
          <div className="grid gap-2.5">
            {PROVIDERS.slice(0, 2).map((p) => (
              <Button key={p.id} variant="outline" size="lg" className="relative w-full justify-center" isPending={busy === p.id} onPress={() => go(p.id)}>
                <p.icon /> Continue with {p.label}
                {p.id === LAST_USED ? <Badge variant="soft" size="sm" className="absolute right-3">Last used</Badge> : null}
              </Button>
            ))}
            <div className="grid grid-cols-2 gap-2.5">
              {PROVIDERS.slice(2).map((p) => (
                <Button key={p.id} variant="outline" size="lg" className="w-full" isPending={busy === p.id} onPress={() => go(p.id)}>
                  <p.icon /> {p.label}
                </Button>
              ))}
            </div>
          </div>

          <Separator label="or" className="my-6" />

          {showEmail ? (
            <Form className="grid animate-fade-in gap-3" onSubmit={(e) => { e.preventDefault(); go("email") }}>
              <TextField label="Work email" type="email" name="email" placeholder="ada@orbit.dev" autoFocus isRequired />
              <Button type="submit" className="w-full" isPending={busy === "email"}>Continue with email</Button>
            </Form>
          ) : (
            <Button variant="ghost" className="w-full text-muted-foreground" onPress={() => setShowEmail(true)}>
              <Mail /> Continue with email
            </Button>
          )}
        </div>

        <div className="border-t bg-muted/40 px-6 py-4 text-center text-xs leading-relaxed text-muted-foreground sm:px-10">
          By continuing you agree to Orbit's <LinkButton variant="link" href="#" className="h-auto px-0 text-xs" onPress={() => toast("Orbit Terms of Service")}>Terms</LinkButton> and{" "}
          <LinkButton variant="link" href="#" className="h-auto px-0 text-xs" onPress={() => toast("Orbit Privacy Policy")}>Privacy Policy</LinkButton>.
        </div>
      </div>
      <Toaster />
    </div>
  )
}
`;export{e as default};