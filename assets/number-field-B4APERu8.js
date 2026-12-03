var e=`// SPDX-License-Identifier: MIT
// Copyright (c) 2026 Senova Systems LLC and contributors
import { Ruler } from "@/components/ui/icons"
import { NumberField } from "@/components/ui/number-field"
import type { Meta } from "@/lib/meta"

export const meta = {
  title: "Number Field",
  description: "Numeric input with stepper buttons, locale-aware currency, percent and unit formatting, and keyboard stepping.",
  category: "Inputs",
  tags: ["number", "stepper", "quantity", "currency", "percent", "units", "spinbutton"],
  agent: "Use for exact numbers (quantity, price, dimensions). Props: label, value/onChange, minValue/maxValue/step, formatOptions ({style:'currency',currency:'EUR'} / percent / unit), variant 'split' (−/+) or 'stacked' (chevrons), prefix, size. For rough values use Slider.",
} satisfies Meta

export default function Example() {
  return (
    <div className="grid w-full max-w-2xl gap-x-8 gap-y-6 @xl:grid-cols-2">
      <NumberField label="Quantity" defaultValue={2} minValue={1} maxValue={20} description="Max 20 per order." className="sm:max-w-40" />
      <NumberField
        label="Unit price"
        variant="stacked"
        defaultValue={49.5}
        minValue={0}
        step={0.5}
        formatOptions={{ style: "currency", currency: "USD" }}
      />
      <NumberField label="Discount" variant="stacked" defaultValue={0.15} minValue={0} maxValue={1} step={0.05} formatOptions={{ style: "percent" }} />
      <NumberField label="Height" variant="stacked" prefix={<Ruler />} defaultValue={182} minValue={50} maxValue={250} formatOptions={{ style: "unit", unit: "centimeter" }} />
      <NumberField label="Distance" defaultValue={42.2} step={0.1} formatOptions={{ style: "unit", unit: "kilometer", maximumFractionDigits: 1 }} size="lg" />
      <NumberField label="Guests" defaultValue={12} minValue={1} maxValue={40} isInvalid errorMessage="The Garden Room seats 10. Pick a larger room." variant="stacked" />
    </div>
  )
}
`;export{e as default};