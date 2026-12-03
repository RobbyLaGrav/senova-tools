var e=`// SPDX-License-Identifier: MIT
// Copyright (c) 2026 Senova Systems LLC and contributors
import { Gauge, ShieldCheck, Workflow } from "@/components/ui/icons"
import { SpotlightCard } from "@/components/ui/spotlight-card"
import type { Meta } from "@/lib/meta"

export const meta = {
  title: "Spotlight Card",
  description: "A card with a soft glow and border highlight that follow the cursor, driven by CSS variables.",
  category: "Motion",
  tags: ["glow", "hover", "cursor", "feature card", "radial gradient", "spotlight"],
  agent: "Use for feature grids and pricing cards. size (glow radius px), color (any CSS colour or token var, default primary), border (highlight the border, default true). Content in children; add your own padding.",
} satisfies Meta

const features = [
  { icon: Gauge, title: "Edge-fast", text: "Pages render in 38 regions, so every user is close to a server.", color: "var(--primary)" },
  { icon: ShieldCheck, title: "Secure by default", text: "SSO, audit logs and encryption at rest on every plan.", color: "var(--info)" },
  { icon: Workflow, title: "Automations", text: "Trigger workflows from any event without writing glue code.", color: "var(--success)" },
]

export default function Example() {
  return (
    <div className="grid w-full max-w-4xl gap-4 @2xl:grid-cols-3">
      {features.map(({ icon: Icon, title, text, color }) => (
        <SpotlightCard key={title} color={color} className="p-6">
          <div className="flex size-10 items-center justify-center rounded-lg border bg-background shadow-xs">
            <Icon className="size-5" style={{ color }} />
          </div>
          <h3 className="mt-5 font-semibold tracking-tight">{title}</h3>
          <p className="mt-1.5 text-sm leading-6 text-muted-foreground">{text}</p>
        </SpotlightCard>
      ))}
    </div>
  )
}
`;export{e as default};