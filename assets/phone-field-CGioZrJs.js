var e=`// SPDX-License-Identifier: MIT
// Copyright (c) 2026 Senova Systems LLC and contributors
import { useState } from "react"
import { PhoneField, type PhoneValue } from "@/components/ui/phone-field"
import type { Meta } from "@/lib/meta"

export const meta = {
  title: "Phone Field",
  description: "Phone input with a searchable-by-typing country code picker, flags and as-you-type national formatting.",
  category: "Inputs",
  tags: ["phone", "telephone", "country code", "mobile", "e164", "format"],
  agent: "Use for collecting phone numbers. onChange gives { country, national, e164, isComplete }. Props: defaultCountry / country + onCountryChange, countries (custom list with # patterns), label, description, isInvalid + errorMessage. Validate server-side too.",
} satisfies Meta

export default function Example() {
  const [phone, setPhone] = useState<PhoneValue | null>(null)
  return (
    <div className="grid w-full max-w-2xl items-start gap-x-8 gap-y-6 @xl:grid-cols-2">
      <div className="flex flex-col gap-1.5">
        <PhoneField label="Mobile number" defaultValue="4155550142" onChange={setPhone} description="We’ll text a code to verify it." />
        <p className="text-xs text-muted-foreground" aria-live="polite">
          Saved as <span className="font-mono text-foreground">{phone?.e164 || "+14155550142"}</span>
          {(phone?.isComplete ?? true) ? " · ready to verify" : " · keep typing"}
        </p>
      </div>
      <PhoneField label="Work phone" defaultCountry="GB" defaultValue="2079460958" />
      <PhoneField label="WhatsApp" defaultCountry="BR" />
      <PhoneField label="Emergency contact" defaultCountry="DE" defaultValue="301234" isInvalid errorMessage="This number looks too short." />
    </div>
  )
}
`;export{e as default};