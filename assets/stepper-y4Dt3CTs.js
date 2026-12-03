var e=`// SPDX-License-Identifier: MIT
// Copyright (c) 2026 Senova Systems LLC and contributors
import * as React from "react"
import { Stepper } from "@/components/ui/stepper"
import { Button } from "@/components/ui/button"
import type { Meta } from "@/lib/meta"

export const meta = {
  title: "Stepper",
  description: "Progress through a multi-step flow with complete, current, upcoming and error states, horizontal or vertical, optionally clickable.",
  category: "Navigation",
  tags: ["stepper", "steps", "wizard", "progress", "onboarding", "checkout"],
  agent: "Use for linear flows with 3-6 steps (checkout, onboarding, setup). Props: steps [{ title, description, isError }], currentStep (0-based), orientation, onStepChange (lets users jump back to completed steps; allowSkipAhead for any). For a single progress value use ProgressBar.",
} satisfies Meta

const CHECKOUT = [
  { title: "Cart", description: "3 items" },
  { title: "Shipping", description: "Address & speed" },
  { title: "Payment", description: "Card or wallet" },
  { title: "Review", description: "Confirm order" },
]

const SETUP = [
  { title: "Create workspace", description: "Halcyon Labs · halcyon.io" },
  { title: "Connect your data", description: "Postgres, Stripe and HubSpot" },
  { title: "Invite your team", description: "Teammates get access instantly" },
  { title: "Build your first dashboard", description: "Start from a template or blank" },
]

export default function Example() {
  const [step, setStep] = React.useState(1)
  return (
    <div className="grid w-full max-w-4xl items-start gap-6 @xl:grid-cols-[1.4fr_1fr]">
      <div className="flex flex-col gap-6 rounded-xl border bg-card p-6">
        <Stepper steps={CHECKOUT} currentStep={step} onStepChange={setStep} aria-label="Checkout progress" />
        <div className="flex items-center justify-between border-t pt-4">
          <Button variant="outline" size="sm" isDisabled={step === 0} onPress={() => setStep((s) => s - 1)}>Back</Button>
          <span className="text-xs text-muted-foreground">Step {Math.min(step + 1, 4)} of 4</span>
          <Button size="sm" isDisabled={step === 4} onPress={() => setStep((s) => s + 1)}>{step >= 3 ? "Place order" : "Continue"}</Button>
        </div>
      </div>
      <div className="rounded-xl border bg-card p-6">
        <Stepper orientation="vertical" size="sm" steps={SETUP.map((s, i) => (i === 1 ? { ...s, isError: true, description: "Stripe key was rejected. Retry" } : s))} currentStep={2} aria-label="Workspace setup" />
      </div>
    </div>
  )
}
`;export{e as default};