var e=`// SPDX-License-Identifier: MIT
// Copyright (c) 2026 Senova Systems LLC and contributors
import * as React from "react"
import { Check, Sparkles } from "@/components/ui/icons"
import { Badge } from "@/components/ui/badge"
import { Button } from "@/components/ui/button"
import { GradientBorderCard } from "@/components/ui/gradient-border-card"
import { Toaster, toast } from "@/components/ui/toast"
import type { Meta } from "@/lib/meta"

export const meta = {
  title: "Gradient Border Card",
  description: "A card with a slowly rotating conic brand-gradient border and a soft halo and inner glow on hover.",
  category: "Signature",
  tags: ["gradient border", "conic", "glow", "pricing", "featured", "card", "animated border"],
  agent: "Use for the one highlighted plan or feature in a row; plain Card for the rest. Props: colors (gradient stops), duration (seconds per turn, 0 stops), borderWidth, glow, hoverOnly. Pure CSS. For a single light running round the border use BorderBeam.",
} satisfies Meta

const PLANS = [
  { name: "Starter", price: 0, blurb: "For side projects", features: ["3 projects", "Community support"] },
  { name: "Pro", price: 24, blurb: "For growing teams", features: ["Unlimited projects", "Preview branches", "Priority support"], featured: true },
  { name: "Scale", price: 79, blurb: "For larger orgs", features: ["SSO and audit logs", "99.99% SLA"] },
]

export default function Example() {
  return (
    <div className="grid w-full min-w-0 max-w-[820px] grid-cols-1 items-center justify-items-center gap-4 *:w-full *:max-w-sm @2xl:grid-cols-3 @2xl:*:max-w-none">
      {PLANS.map((p) => {
        const body = (
          <div className="flex flex-col p-6">
            <div className="flex items-center justify-between">
              <span className="font-medium">{p.name}</span>
              {p.featured ? <Badge variant="default" size="sm"><Sparkles /> Popular</Badge> : null}
            </div>
            <div className="mt-3 flex items-end gap-1"><span className="text-4xl font-semibold tracking-tight tabular-nums">\${p.price}</span><span className="pb-1 text-sm text-muted-foreground">/mo</span></div>
            <p className="text-sm text-muted-foreground">{p.blurb}</p>
            <ul className="mt-5 space-y-2 text-sm">
              {p.features.map((f) => <li key={f} className="flex items-center gap-2"><Check className="size-4 text-primary" /> {f}</li>)}
            </ul>
            <Button
              variant={p.featured ? "gradient" : "outline"}
              className="mt-6 w-full"
              onPress={() => toast.success(\`\${p.name} selected\`, { description: p.price ? \`$\${p.price}/mo, billed monthly. Change any time.\` : "Free forever. Upgrade when you're ready." })}
            >
              {p.price ? \`Choose \${p.name}\` : "Start free"}
            </Button>
          </div>
        )
        return p.featured ? (
          <GradientBorderCard key={p.name} className="py-3 shadow-lg">{body}</GradientBorderCard>
        ) : (
          <div key={p.name} className="rounded-2xl border bg-card shadow-xs">{body}</div>
        )
      })}
      <Toaster />
    </div>
  )
}
`;export{e as default};