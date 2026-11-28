// SPDX-License-Identifier: MIT
// Copyright (c) 2026 Senova Systems LLC and contributors
import { Database, Users, Webhook, Zap } from "@/components/ui/icons"
import { UsageMeter } from "@/components/ui/usage-meter"
import { Button } from "@/components/ui/button"
import type { Meta } from "@/lib/meta"

export const meta = {
  title: "Usage Meter",
  description: "Plan usage card with one accessible meter per quota, exact counts, and amber/red warnings as limits approach.",
  category: "Feedback",
  tags: ["usage", "quota", "billing", "limits", "plan", "metering", "api calls"],
  agent: "Use on billing and settings pages. Pass `items` [{label, used, limit, unit, format, icon}], `period` and an Upgrade button in `action`. `warnAt`/`criticalAt` (default 80/95%) set colours. For a single gauge use Meter.",
} satisfies Meta

const gb = (n: number) => `${n.toLocaleString(undefined, { maximumFractionDigits: 1 })} GB`

export default function Example() {
  return (
    <div className="grid w-[760px] max-w-full grid-cols-[1.25fr_1fr] items-start gap-5">
      <UsageMeter
        title="Growth plan"
        period="Billing period Nov 1 – Nov 30 · resets in 2 days"
        action={<Button size="sm" variant="gradient">Upgrade</Button>}
        items={[
          { label: "API calls", used: 8240, limit: 10000, unit: "calls", icon: <Zap /> },
          { label: "Seats", used: 18, limit: 25, icon: <Users /> },
          { label: "Storage", used: 47.6, limit: 50, format: gb, icon: <Database /> },
          { label: "Webhook deliveries", used: 31200, limit: 100000, icon: <Webhook /> },
        ]}
      />
      <UsageMeter
        title="AI credits"
        period="Shared across the workspace"
        items={[
          { label: "Completions", used: 1420, limit: 5000 },
          { label: "Embeddings", used: 0.8, limit: 2, unit: "M tokens", format: (n) => n.toFixed(1) },
        ]}
      />
    </div>
  )
}
