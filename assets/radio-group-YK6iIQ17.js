var e=`// SPDX-License-Identifier: MIT
// Copyright (c) 2026 Senova Systems LLC and contributors
import { useState } from "react"
import { Radio, RadioGroup } from "@/components/ui/radio-group"
import type { Meta } from "@/lib/meta"

export const meta = {
  title: "Radio Group",
  description: "Single-choice options with arrow-key navigation, descriptions, horizontal layout and validation.",
  category: "Inputs",
  tags: ["radio", "choice", "option", "single select", "form"],
  agent: "Use for 2-6 mutually exclusive options that should all be visible. Children are Radio (value, description). Props: label, value/onChange, orientation, isRequired + errorMessage. For many options use Select; for visual tiles use RadioCards; for view switching use SegmentedControl.",
} satisfies Meta

export default function Example() {
  const [shipping, setShipping] = useState("standard")
  return (
    <div className="grid w-full max-w-2xl gap-10 @xs:grid-cols-2">
      <div className="flex flex-col gap-4">
        <RadioGroup label="Shipping method" value={shipping} onChange={setShipping}>
          <Radio value="standard" description="4–6 business days · Free">Standard</Radio>
          <Radio value="express" description="2–3 business days · $9.00">Express</Radio>
          <Radio value="overnight" description="Next business day · $24.00">Overnight</Radio>
          <Radio value="pickup" isDisabled description="No pickup locations near 94110">Store pickup</Radio>
        </RadioGroup>
        <p className="text-xs text-muted-foreground">Selected shipping: <span className="font-medium capitalize text-foreground">{shipping}</span></p>
      </div>
      <div className="flex flex-col gap-8">
        <RadioGroup label="Billing cycle" orientation="horizontal" defaultValue="yearly">
          <Radio value="monthly">Monthly</Radio>
          <Radio value="yearly">Yearly (save 20%)</Radio>
        </RadioGroup>
        <RadioGroup label="How did you hear about us?" isRequired isInvalid errorMessage="Please choose an option.">
          <Radio value="friend">A friend or colleague</Radio>
          <Radio value="search">Search engine</Radio>
          <Radio value="social">Social media</Radio>
        </RadioGroup>
      </div>
    </div>
  )
}
`;export{e as default};