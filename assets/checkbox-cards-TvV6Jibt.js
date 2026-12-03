var e=`// SPDX-License-Identifier: MIT
// Copyright (c) 2026 Senova Systems LLC and contributors
import { useState } from "react"
import { BarChart3, CalendarDays, CreditCard, Mail, MessageSquare, Users } from "@/components/ui/icons"
import { CheckboxCard, CheckboxCards } from "@/components/ui/checkbox-cards"
import type { Meta } from "@/lib/meta"

export const meta = {
  title: "Checkbox Cards",
  description: "Multi-select option cards in a responsive grid with icons, descriptions and a footer slot.",
  category: "Inputs",
  tags: ["checkbox", "cards", "tiles", "multi select", "onboarding", "add-ons"],
  agent: "Use for onboarding or add-on selection where each option needs an icon and a sentence. Children are CheckboxCard (value, title, description, icon, footer). Props: label, columns 1-4, value/onChange. For one choice use RadioCards.",
} satisfies Meta

const MODULES = [
  { value: "crm", title: "Contacts & CRM", description: "Track every customer conversation.", icon: <Users />, price: "Included" },
  { value: "billing", title: "Billing", description: "Invoices, subscriptions and dunning.", icon: <CreditCard />, price: "+$12/mo" },
  { value: "analytics", title: "Analytics", description: "Funnels, cohorts and live dashboards.", icon: <BarChart3 />, price: "+$18/mo" },
  { value: "inbox", title: "Shared inbox", description: "Answer email as a team.", icon: <Mail />, price: "+$9/mo" },
  { value: "chat", title: "Live chat", description: "Talk to visitors on your site.", icon: <MessageSquare />, price: "+$15/mo" },
  { value: "booking", title: "Scheduling", description: "Let customers book time with you.", icon: <CalendarDays />, price: "+$6/mo", disabled: true },
]

export default function Example() {
  const [value, setValue] = useState(["crm", "analytics"])
  return (
    <div className="w-full max-w-3xl">
      <CheckboxCards label="Choose your modules" description="You can add or remove modules any time from Settings." value={value} onChange={setValue}>
        {MODULES.map((m) => (
          <CheckboxCard
            key={m.value}
            value={m.value}
            title={m.title}
            description={m.description}
            icon={m.icon}
            isDisabled={m.disabled}
            footer={<span className="text-xs font-medium tabular-nums text-muted-foreground">{m.disabled ? "Coming soon" : m.price}</span>}
          />
        ))}
      </CheckboxCards>
      <p className="mt-4 text-xs text-muted-foreground">{value.length} modules selected</p>
    </div>
  )
}
`;export{e as default};