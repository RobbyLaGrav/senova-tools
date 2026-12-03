var e=`// SPDX-License-Identifier: MIT
// Copyright (c) 2026 Senova Systems LLC and contributors
"use client"
import * as React from "react"
import type { Key } from "react-aria-components"
import { Globe } from "@/components/ui/icons"
import { ComboBox, ComboBoxItem, type ComboBoxProps } from "@/components/ui/combobox"

export interface Country {
  /** ISO 3166-1 alpha-2 code, e.g. "DE". */
  code: string
  name: string
  /** International dialling code, e.g. "+49". */
  dial: string
}

/** ~60 commonly used countries. Replace or extend with your own list. */
export const COUNTRIES: Country[] = [
  { code: "AR", name: "Argentina", dial: "+54" }, { code: "AU", name: "Australia", dial: "+61" }, { code: "AT", name: "Austria", dial: "+43" },
  { code: "BE", name: "Belgium", dial: "+32" }, { code: "BR", name: "Brazil", dial: "+55" }, { code: "BG", name: "Bulgaria", dial: "+359" },
  { code: "CA", name: "Canada", dial: "+1" }, { code: "CL", name: "Chile", dial: "+56" }, { code: "CN", name: "China", dial: "+86" },
  { code: "CO", name: "Colombia", dial: "+57" }, { code: "HR", name: "Croatia", dial: "+385" }, { code: "CZ", name: "Czechia", dial: "+420" },
  { code: "DK", name: "Denmark", dial: "+45" }, { code: "EG", name: "Egypt", dial: "+20" }, { code: "EE", name: "Estonia", dial: "+372" },
  { code: "FI", name: "Finland", dial: "+358" }, { code: "FR", name: "France", dial: "+33" }, { code: "DE", name: "Germany", dial: "+49" },
  { code: "GH", name: "Ghana", dial: "+233" }, { code: "GR", name: "Greece", dial: "+30" }, { code: "HK", name: "Hong Kong", dial: "+852" },
  { code: "HU", name: "Hungary", dial: "+36" }, { code: "IS", name: "Iceland", dial: "+354" }, { code: "IN", name: "India", dial: "+91" },
  { code: "ID", name: "Indonesia", dial: "+62" }, { code: "IE", name: "Ireland", dial: "+353" }, { code: "IL", name: "Israel", dial: "+972" },
  { code: "IT", name: "Italy", dial: "+39" }, { code: "JP", name: "Japan", dial: "+81" }, { code: "KE", name: "Kenya", dial: "+254" },
  { code: "LV", name: "Latvia", dial: "+371" }, { code: "LT", name: "Lithuania", dial: "+370" }, { code: "LU", name: "Luxembourg", dial: "+352" },
  { code: "MY", name: "Malaysia", dial: "+60" }, { code: "MX", name: "Mexico", dial: "+52" }, { code: "MA", name: "Morocco", dial: "+212" },
  { code: "NL", name: "Netherlands", dial: "+31" }, { code: "NZ", name: "New Zealand", dial: "+64" }, { code: "NG", name: "Nigeria", dial: "+234" },
  { code: "NO", name: "Norway", dial: "+47" }, { code: "PK", name: "Pakistan", dial: "+92" }, { code: "PE", name: "Peru", dial: "+51" },
  { code: "PH", name: "Philippines", dial: "+63" }, { code: "PL", name: "Poland", dial: "+48" }, { code: "PT", name: "Portugal", dial: "+351" },
  { code: "RO", name: "Romania", dial: "+40" }, { code: "SA", name: "Saudi Arabia", dial: "+966" }, { code: "SG", name: "Singapore", dial: "+65" },
  { code: "SK", name: "Slovakia", dial: "+421" }, { code: "SI", name: "Slovenia", dial: "+386" }, { code: "ZA", name: "South Africa", dial: "+27" },
  { code: "KR", name: "South Korea", dial: "+82" }, { code: "ES", name: "Spain", dial: "+34" }, { code: "SE", name: "Sweden", dial: "+46" },
  { code: "CH", name: "Switzerland", dial: "+41" }, { code: "TW", name: "Taiwan", dial: "+886" }, { code: "TH", name: "Thailand", dial: "+66" },
  { code: "TR", name: "Türkiye", dial: "+90" }, { code: "UA", name: "Ukraine", dial: "+380" }, { code: "AE", name: "United Arab Emirates", dial: "+971" },
  { code: "GB", name: "United Kingdom", dial: "+44" }, { code: "US", name: "United States", dial: "+1" }, { code: "VN", name: "Vietnam", dial: "+84" },
]

/** Turn an ISO country code into its flag emoji ("DE" → 🇩🇪) using regional indicator symbols. */
export function flagEmoji(code: string) {
  return code.toUpperCase().replace(/./g, (c) => String.fromCodePoint(127397 + c.charCodeAt(0)))
}

export interface CountrySelectProps extends Omit<ComboBoxProps<Country>, "children" | "items"> {
  /** Override the list (defaults to COUNTRIES). */
  countries?: Country[]
  /** Show dialling codes (for phone inputs). */
  showDialCode?: boolean
}

/**
 * Searchable country picker with flag emoji and optional dialling codes. Keys are ISO codes ("US", "DE").
 * Search matches name, code and dial code. Use \`showDialCode\` next to phone fields.
 */
export function CountrySelect({ countries = COUNTRIES, showDialCode = false, placeholder = "Search countries…", selectedKey, defaultSelectedKey, onSelectionChange, ...props }: CountrySelectProps) {
  const [inner, setInner] = React.useState<Key | null>(defaultSelectedKey ?? null)
  const current = selectedKey !== undefined ? selectedKey : inner
  const country = countries.find((c) => c.code === current)
  return (
    <ComboBox
      placeholder={placeholder}
      items={countries}
      selectedKey={current}
      onSelectionChange={(k) => {
        setInner(k)
        onSelectionChange?.(k)
      }}
      icon={country ? <span className="text-base leading-none">{flagEmoji(country.code)}</span> : <Globe />}
      {...props}
    >
      {(c) => (
        <ComboBoxItem id={c.code} textValue={c.name} icon={flagEmoji(c.code)} detail={showDialCode ? c.dial : c.code}>
          {c.name}
        </ComboBoxItem>
      )}
    </ComboBox>
  )
}
`;export{e as default};