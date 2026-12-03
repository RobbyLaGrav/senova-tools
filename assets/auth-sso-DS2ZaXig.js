var e=`// SPDX-License-Identifier: MIT
// Copyright (c) 2026 Senova Systems LLC and contributors
"use client"
import * as React from "react"
import { Form } from "react-aria-components"
import { ArrowLeft, ArrowRight, Building, CheckCircle2, ExternalLink, Lock, ShieldCheck } from "@/components/ui/icons"
import { Button, LinkButton } from "@/components/ui/button"
import { TextField } from "@/components/ui/text-field"
import { Spinner } from "@/components/ui/spinner"
import { cn } from "@/lib/utils"
import { Toaster, toast } from "@/components/ui/toast"
import type { Meta } from "@/lib/meta"

export const meta = {
  title: "SSO: enterprise domain sign-in",
  description: "Enterprise single sign-on entry: type a work email or domain, the block detects the identity provider (Okta, Entra ID, Google Workspace), then shows a redirect handoff.",
  category: "Auth",
  tags: ["sso", "saml", "oidc", "enterprise", "okta", "identity provider"],
  agent: "Use as /sso. Replace DOMAINS with a lookup against your SSO connections and redirect to the IdP URL instead of the simulated handoff.",
  height: 720,
} satisfies Meta

const IDPS = {
  okta: { name: "Okta", color: "bg-[#007dc1]", letter: "O" },
  entra: { name: "Microsoft Entra ID", color: "bg-[#0078d4]", letter: "E" },
  google: { name: "Google Workspace", color: "bg-[#34a853]", letter: "G" },
  onelogin: { name: "OneLogin", color: "bg-[#1c1f2a]", letter: "1" },
}
type IdpKey = keyof typeof IDPS
const DOMAINS: Record<string, { org: string; idp: IdpKey }> = {
  "acmecorp.com": { org: "Acme Corporation", idp: "okta" },
  "globex.io": { org: "Globex", idp: "entra" },
  "initech.co": { org: "Initech", idp: "google" },
}

export default function AuthSso() {
  const [value, setValue] = React.useState("")
  const [phase, setPhase] = React.useState<"enter" | "looking" | "found" | "missing" | "redirect">("enter")
  const domain = (value.includes("@") ? value.split("@")[1] : value)?.trim().toLowerCase() ?? ""
  const match = DOMAINS[domain]

  const lookup = () => {
    setPhase("looking")
    setTimeout(() => setPhase(DOMAINS[domain] ? "found" : "missing"), 700)
  }

  return (
    <div className="grid min-h-[720px] bg-background lg:grid-cols-[minmax(0,420px)_1fr]">
      <aside className="hidden flex-col justify-between border-r bg-muted/40 p-10 lg:flex">
        <div className="flex items-center gap-2 font-semibold tracking-tight"><span className="flex size-7 items-center justify-center rounded-md bg-foreground text-background"><Building className="size-4" /></span>Bastion</div>
        <div className="space-y-5">
          {[{ icon: ShieldCheck, t: "SAML 2.0 & OIDC", d: "Works with every major identity provider." }, { icon: Lock, t: "SCIM provisioning", d: "Users and groups stay in sync automatically." }, { icon: CheckCircle2, t: "SOC 2 Type II", d: "Audited annually by an independent firm." }].map((f) => (
            <div key={f.t} className="flex gap-3"><f.icon className="mt-0.5 size-5 shrink-0 text-primary" /><div><p className="text-sm font-medium">{f.t}</p><p className="text-sm text-muted-foreground">{f.d}</p></div></div>
          ))}
        </div>
        <p className="text-xs text-muted-foreground">Trusted by security teams at 600+ enterprises.</p>
      </aside>

      <main className="flex items-center justify-center px-6 py-16">
        <div className="w-full max-w-sm">
          <p className="mb-8 flex items-center gap-2 font-semibold tracking-tight lg:hidden"><Building className="size-5" />Bastion</p>
          {phase === "redirect" && match ? (
            <div className="animate-fade-in text-center">
              <div className="mx-auto flex items-center justify-center gap-3">
                <span className="flex size-12 items-center justify-center rounded-xl bg-foreground text-background"><Building className="size-5" /></span>
                <span className="flex gap-1">{[0, 1, 2].map((k) => <span key={k} className="size-1.5 animate-pulse-soft rounded-full bg-muted-foreground" style={{ animationDelay: \`\${k * 150}ms\` }} />)}</span>
                <span className={cn("flex size-12 items-center justify-center rounded-xl text-lg font-bold text-white", IDPS[match.idp].color)}>{IDPS[match.idp].letter}</span>
              </div>
              <h1 className="mt-7 text-xl font-semibold tracking-tight">Redirecting to {IDPS[match.idp].name}</h1>
              <p className="mt-2 text-sm text-muted-foreground">Finish signing in with your {match.org} account. You'll come right back here.</p>
              <Button variant="outline" className="mt-7" onPress={() => setPhase("found")}>Cancel</Button>
            </div>
          ) : (
            <>
              <h1 className="text-2xl font-semibold tracking-tight">Sign in with SSO</h1>
              <p className="mt-2 text-sm text-muted-foreground">Enter your work email or company domain and we'll send you to your identity provider.</p>
              <Form className="mt-8 grid gap-4" onSubmit={(e) => { e.preventDefault(); if (phase === "found") setPhase("redirect"); else lookup() }}>
                <TextField label="Work email or domain" name="domain" value={value} onChange={(v) => { setValue(v); if (phase !== "enter") setPhase("enter") }} placeholder="jane@acmecorp.com" autoFocus isRequired />
                {phase === "found" && match ? (
                  <div className="flex animate-fade-in items-center gap-3 rounded-xl border border-success/30 bg-success/5 p-3">
                    <span className={cn("flex size-9 items-center justify-center rounded-lg text-sm font-bold text-white", IDPS[match.idp].color)}>{IDPS[match.idp].letter}</span>
                    <div className="min-w-0 flex-1 text-sm"><p className="font-medium">{match.org}</p><p className="text-muted-foreground">via {IDPS[match.idp].name}</p></div>
                    <CheckCircle2 className="size-5 text-success" />
                  </div>
                ) : null}
                {phase === "missing" ? (
                  <p className="animate-fade-in rounded-xl border border-warning/40 bg-warning/10 p-3 text-sm">
                    SSO isn't set up for <span className="font-medium">{domain || "that domain"}</span>. Ask your admin, or <LinkButton variant="link" href="#" className="h-auto px-0 text-sm">sign in with email</LinkButton>.
                  </p>
                ) : null}
                <Button type="submit" size="lg" className="w-full" isPending={phase === "looking"}>
                  {phase === "found" ? <>Continue to {match ? IDPS[match.idp].name.split(" ")[0] : "provider"} <ExternalLink /></> : <>Continue <ArrowRight /></>}
                </Button>
              </Form>
              <div className="mt-8">
                <p className="text-xs text-muted-foreground">Try a demo domain</p>
                <div className="mt-2 flex flex-wrap gap-2">
                  {Object.keys(DOMAINS).map((d) => (
                    <Button key={d} size="xs" variant="secondary" onPress={() => { setValue(d); setPhase("enter") }}>{d}</Button>
                  ))}
                </div>
              </div>
              <div className="mt-10 border-t pt-5 text-sm text-muted-foreground">
                <LinkButton variant="link" href="#" className="h-auto px-0 text-sm text-muted-foreground" onPress={() => toast("Other sign-in options", { description: "Sign in with email and password, or a magic link." })}><ArrowLeft className="size-4" /> Other sign-in options</LinkButton>
              </div>
            </>
          )}
          {phase === "looking" ? <span className="sr-only"><Spinner /> Looking up domain</span> : null}
        </div>
      </main>
      <Toaster />
    </div>
  )
}
`;export{e as default};