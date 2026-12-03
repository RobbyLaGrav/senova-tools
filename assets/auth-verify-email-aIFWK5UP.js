var e=`// SPDX-License-Identifier: MIT
// Copyright (c) 2026 Senova Systems LLC and contributors
"use client"
import * as React from "react"
import { CheckCircle2, Inbox, Pencil, RefreshCw } from "@/components/ui/icons"
import { Button } from "@/components/ui/button"
import { Spinner } from "@/components/ui/spinner"
import { useInterval } from "@/hooks/use-interval"
import { cn } from "@/lib/utils"
import type { Meta } from "@/lib/meta"

export const meta = {
  title: "Verify email: waiting with email preview",
  description: "Post-signup 'confirm your email' page with a faithful preview of the email that was sent, a live waiting indicator, resend cooldown and change-email action.",
  category: "Auth",
  tags: ["verify email", "confirm email", "email verification", "signup", "onboarding"],
  agent: "Show right after signup. Poll your API (or listen on a socket) and flip to verified; replace USER and the simulated verification.",
  height: 760,
} satisfies Meta

const USER = { first: "Theo", email: "theo.nakamura@gmail.com" }

export default function AuthVerifyEmail() {
  const [verified, setVerified] = React.useState(false)
  const [checking, setChecking] = React.useState(false)
  const [cool, setCool] = React.useState(20)
  const [email, setEmail] = React.useState(USER.email)
  const [editing, setEditing] = React.useState(false)
  const [draft, setDraft] = React.useState(USER.email)
  useInterval(() => setCool((c) => c - 1), cool > 0 ? 1000 : null)

  const check = () => {
    setChecking(true)
    setTimeout(() => { setChecking(false); setVerified(true) }, 1200)
  }

  return (
    <div className="min-h-[760px] overflow-hidden bg-gradient-to-b from-muted/60 to-background px-4 py-12 sm:py-16">
      <div className="mx-auto grid max-w-5xl items-center gap-12 lg:min-h-[630px] lg:grid-cols-2">
        <div>
          <div className="mb-10 flex items-center gap-2 font-semibold tracking-tight">
            <span className="size-6 rounded-full bg-gradient-to-br from-brand-from to-brand-to ring-4 ring-primary/10" /> Pebble
          </div>
          {verified ? (
            <div className="animate-rise">
              <CheckCircle2 className="size-12 text-success" strokeWidth={1.6} />
              <h1 className="mt-5 text-3xl font-semibold tracking-tight sm:text-4xl">Email verified</h1>
              <p className="mt-3 max-w-md text-muted-foreground">Thanks, {USER.first}. Your account is fully set up and your 30-day trial has started.</p>
              <Button size="lg" className="mt-8">Open Pebble</Button>
            </div>
          ) : (
            <div>
              <span className="inline-flex items-center gap-2 rounded-full border bg-background px-3 py-1 text-xs font-medium text-muted-foreground shadow-xs">
                <span className="relative flex size-2"><span className="absolute inset-0 animate-ping rounded-full bg-primary/60" /><span className="relative size-2 rounded-full bg-primary" /></span>
                Waiting for confirmation
              </span>
              <h1 className="mt-5 text-3xl font-semibold tracking-tight sm:text-4xl">Confirm your email</h1>
              <p className="mt-3 max-w-md text-muted-foreground">
                We sent a confirmation link to <span className="font-medium text-foreground">{email}</span>. This page updates automatically once you click it.
              </p>
              <div className="mt-8 flex flex-wrap gap-2.5">
                <Button size="lg" onPress={check} isPending={checking}>I've confirmed it</Button>
                <Button size="lg" variant="outline" isDisabled={cool > 0} onPress={() => setCool(60)}>
                  <RefreshCw /> {cool > 0 ? <span className="tabular-nums">Resend in {cool}s</span> : "Resend email"}
                </Button>
              </div>
              {editing ? (
                <form className="mt-5 flex max-w-md flex-wrap items-end gap-2" onSubmit={(e) => { e.preventDefault(); if (!/^\\S+@\\S+\\.\\S+$/.test(draft)) return; setEmail(draft.trim()); setEditing(false); setCool(60) }}>
                  <label className="grid min-w-0 flex-1 gap-1 text-sm"><span className="text-muted-foreground">New email address</span>
                    <input autoFocus type="email" required value={draft} onChange={(e) => setDraft(e.target.value)} className="h-9 rounded-lg border bg-background px-3 text-sm outline-none focus:border-ring focus:ring-[3px] focus:ring-ring/40" />
                  </label>
                  <Button type="submit" size="sm">Send new link</Button>
                  <Button size="sm" variant="ghost" onPress={() => { setDraft(email); setEditing(false) }}>Cancel</Button>
                </form>
              ) : (
                <Button variant="link" className="h-auto px-0 mt-5 text-sm text-muted-foreground" onPress={() => setEditing(true)}><Pencil className="size-3.5" /> Wrong address? Change email</Button>
              )}
            </div>
          )}
        </div>

        <div className="relative">
          <div aria-hidden className="absolute -inset-6 rounded-[2rem] bg-primary/5 blur-2xl" />
          <div className="relative overflow-hidden rounded-2xl border bg-card shadow-xl">
            <div className="flex items-center gap-2 border-b bg-muted/50 px-4 py-2.5 text-xs text-muted-foreground">
              <Inbox className="size-3.5" /> Inbox <span className="ml-auto rounded bg-primary px-1.5 py-0.5 text-[10px] font-semibold text-primary-foreground">1 new</span>
            </div>
            <div className="border-b px-5 py-4">
              <div className="flex items-baseline justify-between gap-3">
                <p className="text-sm font-semibold">Pebble</p><p className="shrink-0 text-xs text-muted-foreground">just now</p>
              </div>
              <p className="mt-0.5 text-sm">Confirm your email address</p>
              <p className="text-xs text-muted-foreground">to {USER.email}</p>
            </div>
            <div className="space-y-4 px-5 py-6 text-sm sm:px-8">
              <span className="block size-8 rounded-full bg-gradient-to-br from-brand-from to-brand-to" />
              <p className="text-base font-semibold tracking-tight">Hi {USER.first}, one last step</p>
              <p className="leading-relaxed text-muted-foreground">Tap the button below to confirm this is your email. The link works for 24 hours.</p>
              <div className={cn("inline-flex h-10 items-center rounded-lg px-5 text-sm font-medium transition-all duration-500", verified ? "bg-success text-success-foreground" : "bg-primary text-primary-foreground", checking && "scale-95")}>
                {checking ? <Spinner className="mr-2" /> : null}{verified ? "Confirmed ✓" : "Confirm email"}
              </div>
              <div className="space-y-1.5 pt-2">
                <span className="block h-2 w-11/12 rounded bg-muted" /><span className="block h-2 w-3/4 rounded bg-muted" />
              </div>
              <p className="border-t pt-4 text-xs text-muted-foreground">Didn't sign up for Pebble? You can safely ignore this email.</p>
            </div>
          </div>
        </div>
      </div>
    </div>
  )
}
`;export{e as default};