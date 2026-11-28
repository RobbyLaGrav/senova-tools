// SPDX-License-Identifier: MIT
// Copyright (c) 2026 Senova Systems LLC and contributors
import { PasswordField } from "@/components/ui/password-field"
import type { Meta } from "@/lib/meta"

export const meta = {
  title: "Password Field",
  description: "Password input with show/hide toggle, a four-step strength meter and a live requirements checklist.",
  category: "Inputs",
  tags: ["password", "strength", "sign up", "security", "show hide", "requirements"],
  agent: "Use for sign-in (plain) and sign-up / change password (showStrength + showRules). Props: value/onChange, rules (custom {label,test}[]), showStrength, showRules, isInvalid + errorMessage. Strength is a heuristic from rules, not a breach check.",
} satisfies Meta

export default function Example() {
  return (
    <div className="grid w-full max-w-2xl items-start gap-10 sm:grid-cols-2">
      <div className="rounded-xl border bg-card p-5 shadow-xs">
        <p className="font-semibold tracking-tight">Create your account</p>
        <p className="mb-4 mt-1 text-sm text-muted-foreground">Choose a password for Lumen.</p>
        <PasswordField label="New password" defaultValue="Northwind2" showStrength showRules placeholder="Create a password" />
      </div>
      <div className="flex flex-col gap-6">
        <PasswordField label="Current password" defaultValue="hunter2-but-longer" />
        <PasswordField label="Confirm password" defaultValue="Northwind" isInvalid errorMessage="Passwords don’t match." />
        <PasswordField label="Vault PIN" placeholder="••••" description="Six digits you don’t use elsewhere." showStrength rules={[{ label: "Six digits", test: (v) => /^\d{6}$/.test(v) }]} />
      </div>
    </div>
  )
}
