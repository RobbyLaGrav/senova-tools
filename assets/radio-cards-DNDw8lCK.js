var e=`// SPDX-License-Identifier: MIT
// Copyright (c) 2026 Senova Systems LLC and contributors
import { useState } from "react"
import { Building2, Check, Rocket, Sparkles } from "@/components/ui/icons"
import { RadioCard, RadioCards } from "@/components/ui/radio-cards"
import type { Meta } from "@/lib/meta"

export const meta = {
  title: "Radio Cards",
  description: "A plan picker built from single-choice cards with prices, badges, icons and feature lists.",
  category: "Inputs",
  tags: ["radio", "cards", "plan", "pricing", "tier", "single select"],
  agent: "Use for choosing one plan, shipping speed or template where each option needs detail. Children are RadioCard (value, title, price, priceSuffix, badge, icon, description, children). Props: label, columns, value/onChange.",
} satisfies Meta

const PLANS = [
  { value: "starter", title: "Starter", price: "$0", icon: <Sparkles />, description: "For side projects and trying things out.", features: ["3 projects", "1 GB storage", "Community support"] },
  { value: "pro", title: "Pro", price: "$24", icon: <Rocket />, badge: "Popular", description: "For growing teams that ship every week.", features: ["Unlimited projects", "100 GB storage", "Priority support"] },
  { value: "business", title: "Business", price: "$79", icon: <Building2 />, description: "For companies with security needs.", features: ["SSO & SCIM", "Audit log", "99.99% uptime SLA"] },
]

export default function Example() {
  const [plan, setPlan] = useState("pro")
  return (
    <div className="w-full max-w-3xl">
      <RadioCards label="Choose a plan" description="Billed monthly. Switch or cancel any time." value={plan} onChange={setPlan}>
        {PLANS.map((p) => (
          <RadioCard key={p.value} value={p.value} title={p.title} price={p.price} priceSuffix="/ seat / month" icon={p.icon} badge={p.badge} description={p.description}>
            {/* Feature lists only once the plans sit side by side; stacked plans stay compact. */}
            <ul className="hidden flex-col gap-1.5 border-t pt-3 @lg:flex">
              {p.features.map((f) => (
                <li key={f} className="flex items-center gap-2"><Check className="size-3.5 text-success" /> {f}</li>
              ))}
            </ul>
          </RadioCard>
        ))}
      </RadioCards>
    </div>
  )
}
`;export{e as default};