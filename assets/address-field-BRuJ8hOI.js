var e=`// SPDX-License-Identifier: MIT
// Copyright (c) 2026 Senova Systems LLC and contributors
import * as React from "react"
import { AddressField, formatAddress, validateAddress, type AddressValue } from "@/components/ui/address-field"
import { flagEmoji } from "@/components/ui/country-select"
import { Button } from "@/components/ui/button"
import { CopyButton } from "@/components/ui/copy-button"
import { Badge } from "@/components/ui/badge"
import { Toaster, toast } from "@/components/ui/toast"
import { Check } from "@/components/ui/icons"
import type { Meta } from "@/lib/meta"

export const meta = {
  title: "Address Field",
  description: "A structured postal address whose fields, labels and postcode rules change with the country, with a formatted preview and a paste-to-split helper.",
  category: "Forms",
  tags: ["address", "postal code", "zip", "postcode", "shipping", "billing", "country", "international", "checkout"],
  agent:
    "Use for shipping, billing and company addresses. Control with \`value\` / \`onChange\` (AddressValue: country, line1, line2, city, region, postalCode); set \`showErrors\` after a submit attempt and gate the submit on \`validateAddress(value)\` being empty. \`formatAddress\` gives the one-line version for receipts. Supports US, GB, CA and DE via ADDRESS_FORMATS; extend that map for more countries. For search-as-you-type lookups add a geocoder on top; this component makes no network calls.",
} satisfies Meta

const SAMPLES: { country: string; label: string; text: string }[] = [
  { country: "US", label: "New York office", text: "350 Fifth Avenue, Suite 5000, New York, NY 10118" },
  { country: "GB", label: "London studio", text: "221B Baker Street, London NW1 6XE, United Kingdom" },
  { country: "CA", label: "Toronto warehouse", text: "290 Bremner Blvd, Toronto, ON M5V 3L9, Canada" },
  { country: "DE", label: "Berlin hotel", text: "Unter den Linden 77, 10117 Berlin, Germany" },
]

export default function Example() {
  const [address, setAddress] = React.useState<AddressValue>({
    country: "US",
    line1: "1 Ferry Building",
    line2: "",
    city: "San Francisco",
    region: "CA",
    postalCode: "9411",
  })
  const [submitted, setSubmitted] = React.useState(false)
  const [saved, setSaved] = React.useState<string | null>(null)
  const errors = validateAddress(address)
  const count = Object.keys(errors).length

  const save = () => {
    setSubmitted(true)
    if (count) {
      toast.error(\`Check \${count === 1 ? "one field" : \`\${count} fields\`} in the address\`)
      return
    }
    const line = formatAddress(address)
    setSaved(line)
    toast.success("Shipping address saved", { description: line })
  }

  return (
    <div className="grid w-[820px] max-w-full grid-cols-1 items-start gap-5 @3xl:grid-cols-[minmax(0,1fr)_15rem]">
      <section className="rounded-2xl border bg-card p-4 shadow-xs @xl:p-5">
        <AddressField
          label="Shipping address"
          value={address}
          onChange={(v) => {
            setAddress(v)
            setSaved(null)
          }}
          showErrors={submitted}
        />
        <div className="mt-5 flex flex-wrap items-center justify-between gap-3 border-t pt-4">
          {saved ? (
            <Badge variant="success" dot>Saved</Badge>
          ) : (
            <p className="text-xs text-muted-foreground">{submitted && count ? <span className="font-medium text-destructive">{count} {count === 1 ? "field needs" : "fields need"} attention</span> : "Postcodes are checked for the selected country."}</p>
          )}
          <Button size="sm" onPress={save}>
            <Check /> Save address
          </Button>
        </div>
      </section>

      <aside className="flex flex-col gap-3 rounded-2xl border bg-muted/30 p-4">
        <div>
          <p className="text-sm font-medium">Try pasting one</p>
          <p className="mt-0.5 text-xs text-muted-foreground">Copy a line, open “Paste a full address” and split it.</p>
        </div>
        <ul className="flex flex-col gap-2">
          {SAMPLES.map((s) => (
            <li key={s.label} className="flex items-start gap-2 rounded-lg border bg-background p-2.5">
              <span aria-hidden className="text-base leading-5">{flagEmoji(s.country)}</span>
              <div className="min-w-0 flex-1">
                <p className="text-xs font-medium">{s.label}</p>
                <p className="mt-0.5 text-[11px] leading-snug text-muted-foreground">{s.text}</p>
              </div>
              <CopyButton value={s.text} size="icon-xs" aria-label={\`Copy \${s.label} address\`} onCopy={() => toast(\`\${s.label} copied\`, { description: "Paste it into the address helper." })} />
            </li>
          ))}
        </ul>
      </aside>
      <Toaster />
    </div>
  )
}
`;export{e as default};