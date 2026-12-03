var e=`// SPDX-License-Identifier: MIT
// Copyright (c) 2026 Senova Systems LLC and contributors
import { useState } from "react"
import { Checkbox } from "@/components/ui/checkbox"
import type { Meta } from "@/lib/meta"

export const meta = {
  title: "Checkbox",
  description: "Accessible checkbox with springy check, indeterminate state, description and validation.",
  category: "Inputs",
  tags: ["checkbox", "check", "toggle", "indeterminate", "select all", "terms"],
  agent: "Use for independent on/off choices in forms, or 'select all' with isIndeterminate. For an instantly applied setting use Switch. Props: isSelected/onChange, description, isIndeterminate, isInvalid + errorMessage, size sm/md/lg. In a CheckboxGroup pass value.",
} satisfies Meta

const CHANNELS = ["Email", "Push", "SMS"]

export default function Example() {
  const [selected, setSelected] = useState<string[]>(["Email"])
  const all = selected.length === CHANNELS.length
  const some = selected.length > 0 && !all
  return (
    <div className="grid w-full max-w-2xl gap-10 @xl:grid-cols-2">
      <div className="flex flex-col gap-5">
        <Checkbox defaultSelected description="We’ll email you a receipt and nothing else.">Send me order updates</Checkbox>
        <Checkbox description="Includes early access to Lumen beta features.">Join the product newsletter</Checkbox>
        <Checkbox isInvalid errorMessage="You must accept the terms to continue.">I agree to the Terms of Service</Checkbox>
        <Checkbox isDisabled defaultSelected>Two-factor authentication (managed by your admin)</Checkbox>
      </div>
      <div className="flex flex-col gap-6">
        <div className="rounded-xl border bg-card p-4 shadow-xs">
          <Checkbox
            isSelected={all}
            isIndeterminate={some}
            onChange={(v) => setSelected(v ? CHANNELS : [])}
          >
            All notification channels
          </Checkbox>
          <div className="ml-6.5 mt-3 flex flex-col gap-2.5 border-l pl-4">
            {CHANNELS.map((c) => (
              <Checkbox
                key={c}
                isSelected={selected.includes(c)}
                onChange={(v) => setSelected((s) => (v ? [...s, c] : s.filter((x) => x !== c)))}
              >
                {c}
              </Checkbox>
            ))}
          </div>
        </div>
        <div className="flex items-center gap-5">
          <Checkbox size="sm" defaultSelected>Small</Checkbox>
          <Checkbox defaultSelected>Medium</Checkbox>
          <Checkbox size="lg" defaultSelected>Large</Checkbox>
        </div>
      </div>
    </div>
  )
}
`;export{e as default};