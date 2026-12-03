var e=`// SPDX-License-Identifier: MIT
// Copyright (c) 2026 Senova Systems LLC and contributors
import { ArrowRight, Sparkles } from "@/components/ui/icons"
import { SectionHeader } from "@/components/ui/section-header"
import { Button } from "@/components/ui/button"
import { Toaster, toast } from "@/components/ui/toast"
import type { Meta } from "@/lib/meta"

export const meta = {
  title: "Section Header",
  description: "Eyebrow, title, description and actions that open a marketing section, centered or left-aligned, sans or serif display.",
  category: "Layout",
  tags: ["section header", "heading", "eyebrow", "title", "marketing", "intro"],
  agent: "Use at the top of every marketing section (features, pricing, testimonials) for a consistent rhythm. Props: eyebrow, title, description, actions, align ('center' | 'left'), size ('sm' | 'md' | 'lg'), font ('sans' | 'display'), eyebrowStyle ('pill' | 'text' | 'gradient'), level. For app pages use PageHeader.",
} satisfies Meta

export default function Example() {
  return (
    <div className="flex w-full max-w-4xl flex-col gap-14 py-4">
      <SectionHeader
        eyebrow={<><Sparkles /> Introducing Autopilot</>}
        title="Your pipeline, updated while you sleep"
        description="Autopilot reads every email and call, then moves deals, logs next steps and flags risk before your Monday forecast."
        actions={
          <>
            <Button onPress={() => toast.success("Your Autopilot trial has started", { description: "14 days free. Connect your inbox to begin." })}>Start free trial</Button>
            <Button variant="ghost" onPress={() => toast.info("Playing the 2-minute tour", { description: "How Autopilot updates deals from email and calls." })}>See how it works <ArrowRight /></Button>
          </>
        }
      />
      <div className="grid gap-10 border-t pt-10 @xl:grid-cols-2">
        <SectionHeader align="left" size="sm" eyebrowStyle="text" eyebrow="Security" title="Enterprise-grade from day one" description="SOC 2 Type II, SSO, SCIM and audit logs on every Business plan." />
        <SectionHeader align="left" size="sm" font="display" eyebrowStyle="gradient" eyebrow="Customer stories" title="Loved by 4,000 calm teams" description="From two-person studios to public companies." />
      </div>
      <Toaster />
    </div>
  )
}
`;export{e as default};