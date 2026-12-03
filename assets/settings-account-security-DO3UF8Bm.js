var e=`// SPDX-License-Identifier: MIT
// Copyright (c) 2026 Senova Systems LLC and contributors
"use client"
import * as React from "react"
import { Form } from "react-aria-components"
import { Fingerprint, KeyRound, Laptop, LogOut, MessageSquareText, Monitor, ShieldCheck, Smartphone, Tablet } from "@/components/ui/icons"
import { PasswordField } from "@/components/ui/password-field"
import { Switch } from "@/components/ui/switch"
import { Button } from "@/components/ui/button"
import { Badge } from "@/components/ui/badge"
import { Dialog, DialogContent, DialogHeader, DialogTitle, DialogDescription, DialogFooter } from "@/components/ui/dialog"
import { cn } from "@/lib/utils"
import type { Meta } from "@/lib/meta"

export const meta = {
  title: "Settings: account security",
  description: "Security settings with a security-score summary, password change with strength meter, two-factor methods (authenticator, passkeys, SMS) and an active sessions list where each device can be revoked.",
  category: "Settings",
  tags: ["settings", "security", "password", "2fa", "mfa", "sessions", "passkeys"],
  agent: "Use at /settings/security. Wire the password form, 2FA switches and revoke handlers to your auth provider. Revoking removes the session row; 'Sign out everywhere else' asks for confirmation first.",
  height: 960,
} satisfies Meta

interface Session {
  id: string
  device: string
  browser: string
  location: string
  ip: string
  last: string
  current?: boolean
  kind: "laptop" | "phone" | "tablet" | "desktop"
}

const SESSIONS: Session[] = [
  { id: "s1", device: "MacBook Pro", browser: "Arc 1.62 on macOS", location: "Lisbon, PT", ip: "85.240.12.8", last: "Active now", current: true, kind: "laptop" },
  { id: "s2", device: "iPhone 16", browser: "Fieldnote iOS 4.2", location: "Lisbon, PT", ip: "85.240.12.8", last: "2 hours ago", kind: "phone" },
  { id: "s3", device: "iPad Air", browser: "Safari 19", location: "Porto, PT", ip: "188.81.4.120", last: "3 days ago", kind: "tablet" },
  { id: "s4", device: "Windows desktop", browser: "Chrome 141 on Windows 11", location: "London, UK", ip: "81.2.69.160", last: "Nov 12", kind: "desktop" },
]

const KIND_ICON = { laptop: <Laptop />, phone: <Smartphone />, tablet: <Tablet />, desktop: <Monitor /> }

function Card({ title, description, children, action }: { title: string; description: string; children: React.ReactNode; action?: React.ReactNode }) {
  return (
    <section className="rounded-2xl border bg-card shadow-xs">
      <div className="flex flex-col gap-3 border-b p-5 sm:flex-row sm:items-start sm:justify-between">
        <div>
          <h2 className="font-semibold tracking-tight">{title}</h2>
          <p className="mt-0.5 text-sm text-muted-foreground">{description}</p>
        </div>
        {action}
      </div>
      <div className="p-5">{children}</div>
    </section>
  )
}

export default function SettingsAccountSecurity() {
  const [sessions, setSessions] = React.useState(SESSIONS)
  const [totp, setTotp] = React.useState(true)
  const [passkey, setPasskey] = React.useState(true)
  const [sms, setSms] = React.useState(false)
  const [pwSaved, setPwSaved] = React.useState(false)
  const score = 40 + (totp ? 25 : 0) + (passkey ? 25 : 0) + (sms ? 5 : 0) + (sessions.length <= 2 ? 5 : 0)

  return (
    <div className="min-h-svh bg-muted/30">
      <div className="mx-auto flex max-w-3xl flex-col gap-6 p-4 sm:p-8">
        <header>
          <h1 className="text-2xl font-semibold tracking-tight">Security</h1>
          <p className="mt-1 text-sm text-muted-foreground">Keep your Fieldnote account safe. Changes apply to every workspace you belong to.</p>
        </header>

        <div className="flex items-center gap-4 rounded-2xl border bg-card p-5 shadow-xs">
          <div className="relative flex size-14 shrink-0 items-center justify-center">
            <svg viewBox="0 0 36 36" className="absolute inset-0 -rotate-90" aria-hidden>
              <circle cx="18" cy="18" r="15.5" fill="none" className="stroke-muted" strokeWidth="3" />
              <circle cx="18" cy="18" r="15.5" fill="none" className={cn("transition-[stroke-dasharray] duration-500", score >= 85 ? "stroke-success" : "stroke-warning")} strokeWidth="3" strokeLinecap="round" strokeDasharray={\`\${(score / 100) * 97.4} 97.4\`} />
            </svg>
            <ShieldCheck className={cn("size-5", score >= 85 ? "text-success" : "text-warning")} />
          </div>
          <div className="min-w-0 flex-1">
            <p className="font-semibold">Security score: {Math.min(100, score)}/100</p>
            <p className="text-sm text-muted-foreground">{score >= 85 ? "Strong. Two factors are on and your sessions look familiar." : "Turn on a second factor to protect your account."}</p>
          </div>
        </div>

        <Card title="Password" description="Last changed 4 months ago. Use at least 12 characters.">
          <Form
            className="grid gap-4 sm:max-w-md"
            onSubmit={(e) => {
              e.preventDefault()
              setPwSaved(true)
            }}
          >
            <PasswordField label="Current password" name="current" isRequired />
            <PasswordField label="New password" name="new" showStrength showRules isRequired onChange={() => setPwSaved(false)} />
            <div className="flex items-center gap-3">
              <Button type="submit" size="sm">Update password</Button>
              {pwSaved ? <span role="status" className="text-sm text-success">Password updated</span> : null}
            </div>
          </Form>
        </Card>

        <Card title="Two-factor authentication" description="Require a second step when signing in from a new device." action={<Badge variant={totp || passkey ? "success" : "warning"} dot>{totp || passkey ? "Enabled" : "Off"}</Badge>}>
          <ul className="divide-y">
            {[
              { icon: <KeyRound />, title: "Authenticator app", desc: "1Password · added Mar 2026", on: totp, set: setTotp },
              { icon: <Fingerprint />, title: "Passkeys", desc: "2 passkeys: MacBook Touch ID, YubiKey 5C", on: passkey, set: setPasskey },
              { icon: <MessageSquareText />, title: "Text message", desc: "Least secure. Use as a backup only.", on: sms, set: setSms },
            ].map((m) => (
              <li key={m.title} className="flex items-center gap-4 py-3 first:pt-0 last:pb-0">
                <span className="flex size-9 shrink-0 items-center justify-center rounded-lg bg-muted text-muted-foreground [&_svg]:size-4">{m.icon}</span>
                <div className="min-w-0 flex-1">
                  <p className="text-sm font-medium">{m.title}</p>
                  <p className="truncate text-xs text-muted-foreground">{m.desc}</p>
                </div>
                <Switch aria-label={m.title} isSelected={m.on} onChange={m.set} />
              </li>
            ))}
          </ul>
          <div className="mt-4 flex flex-wrap items-center gap-2 rounded-lg bg-muted/50 p-3 text-sm">
            <span className="text-muted-foreground">Recovery codes: 8 of 10 unused</span>
            <Button variant="link" size="sm" className="ml-auto">View codes</Button>
          </div>
        </Card>

        <Card
          title="Active sessions"
          description="Devices signed in to your account. Revoke anything you don't recognise."
          action={
            <Dialog>
              <Button variant="outline" size="sm" isDisabled={sessions.length <= 1}><LogOut /> Sign out everywhere else</Button>
              <DialogContent role="alertdialog" size="sm">
                {({ close }) => (
                  <>
                    <DialogHeader>
                      <DialogTitle>Sign out of {sessions.length - 1} other sessions?</DialogTitle>
                      <DialogDescription>You'll stay signed in on this MacBook Pro. Other devices will need to sign in again.</DialogDescription>
                    </DialogHeader>
                    <DialogFooter>
                      <Button variant="outline" onPress={close}>Cancel</Button>
                      <Button variant="destructive" onPress={() => { setSessions((s) => s.filter((x) => x.current)); close() }}>Sign out</Button>
                    </DialogFooter>
                  </>
                )}
              </DialogContent>
            </Dialog>
          }
        >
          <ul className="divide-y">
            {sessions.map((s) => (
              <li key={s.id} className="flex items-center gap-4 py-3 first:pt-0 last:pb-0">
                <span className="flex size-10 shrink-0 items-center justify-center rounded-xl border bg-background text-muted-foreground [&_svg]:size-5">{KIND_ICON[s.kind]}</span>
                <div className="min-w-0 flex-1">
                  <p className="flex flex-wrap items-center gap-2 text-sm font-medium">
                    {s.device}
                    {s.current ? <Badge variant="success" size="sm">This device</Badge> : null}
                  </p>
                  <p className="truncate text-xs text-muted-foreground">{s.browser}</p>
                  <p className="truncate text-xs text-muted-foreground">{s.location} · {s.ip} · {s.last}</p>
                </div>
                {s.current ? null : (
                  <Button variant="ghost" size="sm" className="text-destructive" onPress={() => setSessions((all) => all.filter((x) => x.id !== s.id))}>Revoke</Button>
                )}
              </li>
            ))}
          </ul>
        </Card>
      </div>
    </div>
  )
}
`;export{e as default};