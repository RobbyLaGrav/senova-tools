var e=`// SPDX-License-Identifier: MIT
// Copyright (c) 2026 Senova Systems LLC and contributors
"use client"
import * as React from "react"
import { Form } from "react-aria-components"
import { CheckCircle2, LockKeyhole, LogOut } from "@/components/ui/icons"
import { Button } from "@/components/ui/button"
import { PasswordField } from "@/components/ui/password-field"
import { Switch } from "@/components/ui/switch"
import { Avatar } from "@/components/ui/avatar"
import type { Meta } from "@/lib/meta"

export const meta = {
  title: "Reset password: new password with confirmation",
  description: "Set-a-new-password screen with the account shown, strength rules, a match check, a sign-out-everywhere option and a success state.",
  category: "Auth",
  tags: ["reset password", "new password", "change password", "auth", "security"],
  agent: "Use as the target of the reset link (/reset-password?token=...). Replace ACCOUNT with the token's user and the submit timeout with your reset API.",
  height: 760,
} satisfies Meta

const ACCOUNT = { name: "Elena Marsh", email: "elena.marsh@vaultline.com" }

export default function AuthResetPassword() {
  const [pw, setPw] = React.useState("")
  const [confirm, setConfirm] = React.useState("")
  const [pending, setPending] = React.useState(false)
  const [done, setDone] = React.useState(false)

  return (
    <div className="relative flex min-h-[760px] items-center justify-center overflow-hidden bg-background px-4 py-14">
      <div aria-hidden className="absolute inset-x-0 top-0 h-72 bg-gradient-to-b from-primary/10 to-transparent" />
      <div className="relative w-full max-w-md">
        <div className="mb-8 flex items-center justify-center gap-2 text-sm font-semibold tracking-tight">
          <span className="flex size-7 items-center justify-center rounded-full bg-foreground text-background"><LockKeyhole className="size-3.5" /></span>
          Vaultline
        </div>
        <div className="rounded-2xl border bg-card shadow-lg">
          {done ? (
            <div className="flex animate-rise flex-col items-center p-10 text-center">
              <CheckCircle2 className="size-14 text-success" strokeWidth={1.5} />
              <h1 className="mt-5 text-2xl font-semibold tracking-tight">Password updated</h1>
              <p className="mt-2 max-w-xs text-sm text-muted-foreground">You can now sign in with your new password. We've emailed {ACCOUNT.email} to confirm the change.</p>
              <Button className="mt-7 w-full" size="lg" onPress={() => { setDone(false); setPw(""); setConfirm("") }}>Continue to sign in</Button>
            </div>
          ) : (
            <>
              <div className="border-b p-6 sm:p-8">
                <h1 className="text-2xl font-semibold tracking-tight">Choose a new password</h1>
                <div className="mt-4 flex items-center gap-3 rounded-xl bg-muted/60 p-3">
                  <Avatar name={ACCOUNT.name} size="sm" />
                  <div className="min-w-0 text-sm"><p className="font-medium">{ACCOUNT.name}</p><p className="truncate text-muted-foreground">{ACCOUNT.email}</p></div>
                </div>
              </div>
              <Form
                className="grid gap-5 p-6 sm:p-8"
                onSubmit={(e) => { e.preventDefault(); setPending(true); setTimeout(() => { setPending(false); setDone(true) }, 1000) }}
              >
                <PasswordField label="New password" name="password" value={pw} onChange={setPw} showStrength showRules isRequired />
                <PasswordField
                  label="Confirm password"
                  name="confirm"
                  value={confirm}
                  onChange={setConfirm}
                  isRequired
                  validate={(v) => (v && v !== pw ? "Passwords don't match" : null)}
                  description={confirm && confirm === pw ? "Passwords match" : undefined}
                />
                <div className="rounded-xl border p-4">
                  <Switch name="signout" defaultSelected labelPosition="start" description="Recommended if you think someone else knows your old password.">
                    <span className="flex items-center gap-2"><LogOut className="size-4 text-muted-foreground" /> Sign out of all other devices</span>
                  </Switch>
                </div>
                <Button type="submit" size="lg" className="w-full" isPending={pending}>Update password</Button>
              </Form>
            </>
          )}
        </div>
        <p className="mt-6 text-center text-xs text-muted-foreground">This reset link expires in 54 minutes.</p>
      </div>
    </div>
  )
}
`;export{e as default};