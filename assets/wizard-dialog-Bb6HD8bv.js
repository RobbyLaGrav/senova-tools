var e=`// SPDX-License-Identifier: MIT
// Copyright (c) 2026 Senova Systems LLC and contributors
import * as React from "react"
import { Radio, RadioGroup } from "react-aria-components"
import { Rocket } from "@/components/ui/icons"
import { Button } from "@/components/ui/button"
import { Select, SelectItem } from "@/components/ui/select"
import { TextField } from "@/components/ui/text-field"
import { WizardDialog, WizardDialogTrigger, type WizardStep, type WizardValues } from "@/components/ui/wizard-dialog"
import { cn } from "@/lib/utils"
import type { Meta } from "@/lib/meta"

export const meta = {
  title: "Wizard Dialog",
  description: "Multi-step modal with an animated step indicator, per-step validation (native and async) and values preserved across Back.",
  category: "Overlays",
  tags: ["stepper", "multi step", "onboarding", "setup", "create flow"],
  agent: "Use for 3-5 step creation flows (new workspace, connect integration). <WizardDialog steps onComplete/> inside WizardDialogTrigger. Each step: { id, label, title, description, content (fields with name + validation props), validate(values) }. Long or non-modal flows belong on a page.",
} satisfies Meta

const plans = [
  { id: "starter", name: "Starter", price: "Free", hint: "Up to 3 members" },
  { id: "team", name: "Team", price: "$12", hint: "per member / month" },
  { id: "business", name: "Business", price: "$24", hint: "SSO, audit log" },
]

const steps: WizardStep[] = [
  {
    id: "workspace",
    label: "Workspace",
    title: "Name your workspace",
    description: "You can change this later in settings.",
    content: (
      <>
        <TextField name="name" label="Workspace name" placeholder="Northwind" isRequired autoFocus />
        <TextField name="slug" label="URL" placeholder="northwind" isRequired pattern="[a-z0-9\\-]{3,}" description="orbit.app/ + at least 3 lowercase letters, numbers or dashes" errorMessage={({ validationDetails, validationErrors }) => (validationDetails.patternMismatch ? "Use at least 3 lowercase letters, numbers or dashes." : validationErrors.join(" "))} />
      </>
    ),
    // Simulate a server availability check.
    validate: async (v) => {
      await new Promise((r) => setTimeout(r, 400))
      return ["acme", "orbit", "admin"].includes(String(v.slug)) ? { slug: \`orbit.app/\${String(v.slug)} is taken.\` } : null
    },
  },
  {
    id: "team",
    label: "Team",
    title: "Invite your team",
    description: "Separate emails with commas. Invites expire in 7 days.",
    content: (
      <>
        <TextField name="invites" label="Emails" multiline rows={3} placeholder="maya@northwind.com, omar@northwind.com" />
        <Select name="role" label="Default role" defaultSelectedKey="member">
          <SelectItem id="member">Member</SelectItem>
          <SelectItem id="admin">Admin</SelectItem>
          <SelectItem id="guest">Guest</SelectItem>
        </Select>
      </>
    ),
    validate: (v) => {
      const bad = String(v.invites ?? "").split(",").map((s) => s.trim()).filter((s) => s && !/^\\S+@\\S+\\.\\S+$/.test(s))
      return bad.length ? { invites: \`Check \${bad.length === 1 ? "this address" : "these addresses"}: \${bad.join(", ")}\` } : null
    },
  },
  {
    id: "plan",
    label: "Plan",
    title: "Choose a plan",
    description: "Every plan starts with a 14-day trial of Business.",
    content: (
      <RadioGroup name="plan" aria-label="Plan" defaultValue="team" className="grid gap-2 sm:grid-cols-3">
        {plans.map((p) => (
          <Radio key={p.id} value={p.id} className={({ isSelected, isFocusVisible }) => cn("cursor-default rounded-xl border p-3 outline-none transition-colors", isSelected ? "border-primary bg-primary/5 ring-1 ring-primary" : "hover:border-foreground/25", isFocusVisible && "ring-[3px] ring-ring")}>
            <p className="text-sm font-medium">{p.name}</p>
            <p className="mt-1 text-lg font-semibold tracking-tight">{p.price}</p>
            <p className="text-xs text-muted-foreground">{p.hint}</p>
          </Radio>
        ))}
      </RadioGroup>
    ),
  },
]

export default function Example() {
  const [result, setResult] = React.useState<WizardValues | null>(null)
  return (
    <div className="flex flex-col items-center gap-4">
      <WizardDialogTrigger>
        <Button variant="gradient"><Rocket /> Create workspace</Button>
        <WizardDialog steps={steps} submitLabel="Create workspace" onComplete={(v) => new Promise((r) => setTimeout(r, 600)).then(() => setResult(v))} />
      </WizardDialogTrigger>
      <p className="text-sm text-muted-foreground" aria-live="polite">
        {result ? <>Created <span className="font-medium text-foreground">{String(result.name)}</span> on the {String(result.plan)} plan.</> : "Try a taken URL like “acme” to see async validation."}
      </p>
    </div>
  )
}
`;export{e as default};