var e=`// SPDX-License-Identifier: MIT
// Copyright (c) 2026 Senova Systems LLC and contributors
import * as React from "react"
import { Checkbox, Radio, RadioGroup } from "react-aria-components"
import { Check } from "@/components/ui/icons"
import { Badge } from "@/components/ui/badge"
import { Fieldset } from "@/components/ui/fieldset"
import { TextField } from "@/components/ui/text-field"
import { cn } from "@/lib/utils"
import type { Meta } from "@/lib/meta"

export const meta = {
  title: "Fieldset",
  description: "Native fieldset with a real legend, description and action slot, in plain, card and inset styles.",
  category: "Forms",
  tags: ["group", "legend", "form section", "checkbox group", "radio group"],
  agent: "Wrap related controls (address lines, notification channels) in <Fieldset legend description>. Use variant='card' to box it. For a titled two-column form area use FormSection; for a single checkbox/radio group with its own label use CheckboxGroup/RadioGroup.",
} satisfies Meta

function Row({ title, hint, children }: { title: string; hint: string; children: React.ReactNode }) {
  return (
    <div className="flex items-start gap-3">
      {children}
      <div className="flex flex-col">
        <span className="text-sm font-medium">{title}</span>
        <span className="text-xs text-muted-foreground">{hint}</span>
      </div>
    </div>
  )
}

const channels = [
  { id: "email", title: "Email", hint: "A digest of mentions and assignments." },
  { id: "push", title: "Push", hint: "Real-time on your phone and desktop." },
  { id: "sms", title: "SMS", hint: "Only for security alerts." },
]

export default function Example() {
  return (
    <div className="grid w-full max-w-3xl gap-6 @xl:grid-cols-2">
      <Fieldset variant="card" legend="Notifications" description="Choose where we reach you." action={<Badge variant="soft" size="sm">Recommended</Badge>}>
        {channels.map((c) => (
          <Checkbox key={c.id} name="channels" value={c.id} defaultSelected={c.id !== "sms"} className="group flex cursor-default items-start gap-3 outline-none">
            {({ isSelected }) => (
              <Row title={c.title} hint={c.hint}>
                <span
                  className={cn(
                    "mt-0.5 flex size-4 shrink-0 items-center justify-center rounded-[5px] border border-input bg-background shadow-xs transition-colors",
                    "group-data-[focus-visible]:ring-2 group-data-[focus-visible]:ring-ring group-data-[focus-visible]:ring-offset-2 group-data-[focus-visible]:ring-offset-card",
                    isSelected && "border-primary bg-primary text-primary-foreground",
                  )}
                >
                  {isSelected ? <Check className="size-3" strokeWidth={3} /> : null}
                </span>
              </Row>
            )}
          </Checkbox>
        ))}
      </Fieldset>
      <div className="flex flex-col gap-6">
        <Fieldset variant="inset" legend="Billing cycle" description="Switch any time; we prorate the difference.">
          <RadioGroup aria-label="Billing cycle" defaultValue="yearly" className="flex flex-col gap-3">
            {[
              { id: "monthly", title: "Monthly", hint: "$24 per seat" },
              { id: "yearly", title: "Yearly", hint: "$19 per seat · save 20%" },
            ].map((o) => (
              <Radio key={o.id} value={o.id} className="group flex cursor-default items-start gap-3 outline-none">
                {({ isSelected }) => (
                  <Row title={o.title} hint={o.hint}>
                    <span className={cn("mt-0.5 flex size-4 shrink-0 items-center justify-center rounded-full border border-input bg-background shadow-xs transition-colors group-data-[focus-visible]:ring-2 group-data-[focus-visible]:ring-ring", isSelected && "border-[5px] border-primary")} />
                  </Row>
                )}
              </Radio>
            ))}
          </RadioGroup>
        </Fieldset>
        <Fieldset legend="Shipping address" description="Locked while an order is in transit." disabled>
          <div className="grid gap-3 @xl:grid-cols-[2fr_1fr]">
            <TextField aria-label="Street" defaultValue="Rua Augusta 112" isDisabled />
            <TextField aria-label="Postcode" defaultValue="1100-053" isDisabled />
          </div>
        </Fieldset>
      </div>
    </div>
  )
}
`;export{e as default};