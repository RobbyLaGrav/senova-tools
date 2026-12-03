var e=`// SPDX-License-Identifier: MIT
// Copyright (c) 2026 Senova Systems LLC and contributors
import * as React from "react"
import type { Key } from "react-aria-components"
import { COUNTRIES, CountrySelect } from "@/components/ui/country-select"
import { Input } from "@/components/ui/text-field"
import { Label } from "@/components/ui/field"
import type { Meta } from "@/lib/meta"

export const meta = {
  title: "Country Select",
  description: "Searchable country picker with flag emoji, ISO codes and dialling codes for phone fields.",
  category: "Pickers",
  tags: ["country", "nationality", "flag", "phone", "dial code", "address"],
  agent: "Use in address, billing and phone forms. Keys are ISO 3166 alpha-2 codes. Props: selectedKey/onSelectionChange, showDialCode, countries (to restrict the list). Built on ComboBox so it supports label, description and validation.",
} satisfies Meta

export default function Example() {
  const [country, setCountry] = React.useState<Key | null>("DE")
  const dial = COUNTRIES.find((c) => c.code === country)?.dial ?? "+"
  return (
    <div className="grid w-full max-w-2xl gap-6 @md:grid-cols-2">
      <CountrySelect label="Country of residence" selectedKey={country} onSelectionChange={setCountry} description="Determines tax and currency." />
      <div className="flex flex-col gap-1.5">
        <Label htmlFor="phone">Phone number</Label>
        <div className="flex gap-2">
          <CountrySelect aria-label="Dialling code" showDialCode selectedKey={country} onSelectionChange={setCountry} className="w-40 shrink-0" popoverClassName="min-w-64" placeholder="Country" />
          <div className="relative flex-1">
            <span className="pointer-events-none absolute left-3 top-1/2 -translate-y-1/2 text-sm tabular-nums text-muted-foreground">{dial}</span>
            <Input id="phone" type="tel" placeholder="151 2345 6789" style={{ paddingLeft: \`\${dial.length * 0.55 + 1.1}rem\` }} />
          </div>
        </div>
      </div>
    </div>
  )
}
`;export{e as default};