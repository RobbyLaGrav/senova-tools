var e=`// SPDX-License-Identifier: MIT
// Copyright (c) 2026 Senova Systems LLC and contributors
"use client"
import * as React from "react"
import { cva, type VariantProps } from "class-variance-authority"
import { ClipboardPaste, MapPin } from "@/components/ui/icons"
import { Button } from "@/components/ui/button"
import { TextField } from "@/components/ui/text-field"
import { Select, SelectItem } from "@/components/ui/select"
import { flagEmoji } from "@/components/ui/country-select"
import { cn } from "@/lib/utils"

export type AddressCountry = "US" | "GB" | "CA" | "DE"

export interface AddressValue {
  country: AddressCountry
  line1: string
  line2: string
  city: string
  /** State (US), province (CA) or county (GB). Codes for US and CA ("NY", "ON"). Unused for DE. */
  region: string
  postalCode: string
}

type FieldKey = "line1" | "line2" | "city" | "region" | "postalCode"

interface Region {
  code: string
  name: string
}

export interface AddressFormat {
  code: AddressCountry
  name: string
  labels: Record<FieldKey, string>
  placeholders: Partial<Record<FieldKey, string>>
  /** Which fields appear, row by row, in the order this country writes them. */
  rows: FieldKey[][]
  required: FieldKey[]
  /** Pick-list regions (US states, CA provinces). Without it the region is free text. */
  regions?: Region[]
  postal: { pattern: RegExp; example: string; noun: string; normalize: (v: string) => string }
}

const US_STATES: Region[] = [
  ["AL", "Alabama"], ["AK", "Alaska"], ["AZ", "Arizona"], ["AR", "Arkansas"], ["CA", "California"], ["CO", "Colorado"], ["CT", "Connecticut"],
  ["DE", "Delaware"], ["DC", "District of Columbia"], ["FL", "Florida"], ["GA", "Georgia"], ["HI", "Hawaii"], ["ID", "Idaho"], ["IL", "Illinois"],
  ["IN", "Indiana"], ["IA", "Iowa"], ["KS", "Kansas"], ["KY", "Kentucky"], ["LA", "Louisiana"], ["ME", "Maine"], ["MD", "Maryland"],
  ["MA", "Massachusetts"], ["MI", "Michigan"], ["MN", "Minnesota"], ["MS", "Mississippi"], ["MO", "Missouri"], ["MT", "Montana"], ["NE", "Nebraska"],
  ["NV", "Nevada"], ["NH", "New Hampshire"], ["NJ", "New Jersey"], ["NM", "New Mexico"], ["NY", "New York"], ["NC", "North Carolina"],
  ["ND", "North Dakota"], ["OH", "Ohio"], ["OK", "Oklahoma"], ["OR", "Oregon"], ["PA", "Pennsylvania"], ["RI", "Rhode Island"],
  ["SC", "South Carolina"], ["SD", "South Dakota"], ["TN", "Tennessee"], ["TX", "Texas"], ["UT", "Utah"], ["VT", "Vermont"], ["VA", "Virginia"],
  ["WA", "Washington"], ["WV", "West Virginia"], ["WI", "Wisconsin"], ["WY", "Wyoming"],
].map(([code, name]) => ({ code, name }))

const CA_PROVINCES: Region[] = [
  ["AB", "Alberta"], ["BC", "British Columbia"], ["MB", "Manitoba"], ["NB", "New Brunswick"], ["NL", "Newfoundland and Labrador"],
  ["NS", "Nova Scotia"], ["NT", "Northwest Territories"], ["NU", "Nunavut"], ["ON", "Ontario"], ["PE", "Prince Edward Island"],
  ["QC", "Quebec"], ["SK", "Saskatchewan"], ["YT", "Yukon"],
].map(([code, name]) => ({ code, name }))

const UK_COUNTIES = /^(greater london|greater manchester|merseyside|west midlands|west yorkshire|south yorkshire|north yorkshire|east sussex|west sussex|kent|surrey|essex|devon|cornwall|dorset|somerset|norfolk|suffolk|cumbria|middlesex|tyne and wear|.+shire)$/i

/** Address layouts, labels and postal rules for each supported country. Extend with your own. */
export const ADDRESS_FORMATS: Record<AddressCountry, AddressFormat> = {
  US: {
    code: "US",
    name: "United States",
    labels: { line1: "Street address", line2: "Apt, suite or unit", city: "City", region: "State", postalCode: "ZIP code" },
    placeholders: { line1: "350 Fifth Avenue", line2: "Suite 5000", city: "New York", postalCode: "10118" },
    rows: [["line1"], ["line2"], ["city", "region", "postalCode"]],
    required: ["line1", "city", "region", "postalCode"],
    regions: US_STATES,
    postal: { pattern: /^\\d{5}(-\\d{4})?$/, example: "10118 or 10118-0110", noun: "ZIP", normalize: (v) => v.replace(/[^\\d-]/g, "") },
  },
  GB: {
    code: "GB",
    name: "United Kingdom",
    labels: { line1: "Address line 1", line2: "Address line 2", city: "Town or city", region: "County", postalCode: "Postcode" },
    placeholders: { line1: "221B Baker Street", line2: "Flat 2", city: "London", region: "Greater London", postalCode: "NW1 6XE" },
    rows: [["line1"], ["line2"], ["city", "region", "postalCode"]],
    required: ["line1", "city", "postalCode"],
    postal: {
      pattern: /^[A-Z]{1,2}\\d[A-Z\\d]? \\d[A-Z]{2}$/,
      example: "SW1A 2AA",
      noun: "postcode",
      normalize: (v) => {
        const s = v.toUpperCase().replace(/[^A-Z0-9]/g, "")
        return s.length > 3 ? \`\${s.slice(0, -3)} \${s.slice(-3)}\` : s
      },
    },
  },
  CA: {
    code: "CA",
    name: "Canada",
    labels: { line1: "Street address", line2: "Apartment or unit", city: "City", region: "Province", postalCode: "Postal code" },
    placeholders: { line1: "290 Bremner Blvd", line2: "Unit 4", city: "Toronto", postalCode: "M5V 3L9" },
    rows: [["line1"], ["line2"], ["city", "region", "postalCode"]],
    required: ["line1", "city", "region", "postalCode"],
    regions: CA_PROVINCES,
    postal: {
      pattern: /^[ABCEGHJ-NPRSTVXY]\\d[ABCEGHJ-NPRSTV-Z] \\d[ABCEGHJ-NPRSTV-Z]\\d$/,
      example: "M5V 3L9",
      noun: "postal code",
      normalize: (v) => {
        const s = v.toUpperCase().replace(/[^A-Z0-9]/g, "")
        return s.length > 3 ? \`\${s.slice(0, 3)} \${s.slice(3)}\` : s
      },
    },
  },
  DE: {
    code: "DE",
    name: "Germany",
    labels: { line1: "Street and number", line2: "Additional line", city: "City", region: "", postalCode: "PLZ" },
    placeholders: { line1: "Unter den Linden 77", line2: "c/o Hotel Adlon", city: "Berlin", postalCode: "10117" },
    rows: [["line1"], ["line2"], ["postalCode", "city"]],
    required: ["line1", "city", "postalCode"],
    postal: { pattern: /^\\d{5}$/, example: "10117", noun: "PLZ", normalize: (v) => v.replace(/\\D/g, "") },
  },
}

const ROW_COLS: Record<string, string> = {
  "city,region,postalCode": "@md:grid-cols-[minmax(0,1.3fr)_minmax(0,1fr)_minmax(0,0.8fr)]",
  "postalCode,city": "@md:grid-cols-[8rem_minmax(0,1fr)]",
}

// Lower-case a label for a sentence, keeping acronyms ("ZIP code", "PLZ").
const lower = (label: string) => (/^[A-Z]{2,}/.test(label) ? label : label.toLowerCase())

/** Check a postal code against a country's format. Normalises spacing and case first. */
export function validatePostalCode(country: AddressCountry, code: string) {
  const f = ADDRESS_FORMATS[country]
  return f.postal.pattern.test(f.postal.normalize(code.trim()))
}

/** Field errors for an address (required fields and the postal format), keyed by field. Empty when valid. */
export function validateAddress(value: AddressValue): Partial<Record<FieldKey, string>> {
  const f = ADDRESS_FORMATS[value.country]
  const errors: Partial<Record<FieldKey, string>> = {}
  const shown = new Set(f.rows.flat())
  for (const k of f.required) {
    if (shown.has(k) && !value[k].trim()) errors[k] = k === "region" && f.regions ? \`Choose a \${lower(f.labels.region)}.\` : \`Enter the \${lower(f.labels[k])}.\`
  }
  if (value.postalCode.trim() && !validatePostalCode(value.country, value.postalCode)) {
    errors.postalCode = \`Use a \${f.postal.noun} like \${f.postal.example.split(" or ")[0]}.\`
  }
  return errors
}

/** One-line address in the country's usual order, e.g. "350 Fifth Avenue, New York, NY 10118, United States". */
export function formatAddress(value: AddressValue, { includeCountry = true }: { includeCountry?: boolean } = {}) {
  const f = ADDRESS_FORMATS[value.country]
  const t = (s: string) => s.trim()
  const raw = t(value.postalCode)
  const postal = raw && f.postal.pattern.test(f.postal.normalize(raw)) ? f.postal.normalize(raw) : raw
  const join = (...xs: string[]) => xs.filter(Boolean).join(" ")
  let locality: string[]
  switch (value.country) {
    case "US":
      locality = [join(t(value.city) && (t(value.region) || postal) ? \`\${t(value.city)},\` : t(value.city), t(value.region), postal)]
      break
    case "CA":
      locality = [join(t(value.city), t(value.region), postal)]
      break
    case "GB":
      locality = [t(value.city), t(value.region), postal]
      break
    case "DE":
      locality = [join(postal, t(value.city))]
      break
  }
  return [t(value.line1), t(value.line2), ...locality, includeCountry ? f.name : ""].filter(Boolean).join(", ")
}

const COUNTRY_ALIASES: [RegExp, AddressCountry][] = [
  [/^(us|usa|u\\.s\\.a?\\.?|united states( of america)?|america)$/i, "US"],
  [/^(uk|u\\.k\\.|gb|great britain|united kingdom|england|scotland|wales|northern ireland)$/i, "GB"],
  [/^(ca|canada)$/i, "CA"],
  [/^(de|germany|deutschland)$/i, "DE"],
]

const POSTAL_SEARCH: Record<AddressCountry, RegExp> = {
  CA: /\\b([A-Z]\\d[A-Z])\\s?(\\d[A-Z]\\d)\\b/i,
  GB: /\\b([A-Z]{1,2}\\d[A-Z\\d]?)\\s*(\\d[A-Z]{2})\\b/i,
  US: /\\b(\\d{5}(?:-\\d{4})?)\\b/,
  DE: /\\b(\\d{5})\\b/,
}

function findRegion(regions: Region[] | undefined, text: string) {
  if (!regions) return null
  const esc = (x: string) => x.replace(/[.*+?^\${}()|[\\]\\\\]/g, "\\\\$&")
  // Codes first and case-sensitive ("IN", "OR" are also words), then full names.
  const tries: [Region, RegExp][] = [
    ...regions.map((r): [Region, RegExp] => [r, new RegExp(\`(^|[\\\\s,])(\${r.code})(?=$|[\\\\s,.])\`)]),
    ...regions.map((r): [Region, RegExp] => [r, new RegExp(\`(^|[\\\\s,])(\${esc(r.name)})(?=$|[\\\\s,.])\`, "i")]),
  ]
  for (const [r, re] of tries) {
    const m = text.match(re)
    if (m) return { region: r.code, rest: (text.slice(0, m.index! + m[1].length) + text.slice(m.index! + m[0].length)).replace(/\\s+/g, " ").replace(/^[\\s,]+|[\\s,.]+$/g, "").trim() }
  }
  return null
}

/**
 * Split a pasted one-line or multi-line address into fields with simple heuristics (no network).
 * Detects the country from a trailing country name or the postal code shape; falls back to \`fallback\`.
 */
export function parseAddress(text: string, fallback: AddressCountry = "US"): Partial<AddressValue> & { country: AddressCountry } {
  let parts = text.split(/[\\n,;]+/).map((s) => s.replace(/\\s+/g, " ").trim()).filter(Boolean)
  let country: AddressCountry | null = null
  const last = parts[parts.length - 1]
  const alias = last ? COUNTRY_ALIASES.find(([re]) => re.test(last)) : undefined
  if (alias && parts.length > 1) {
    country = alias[1]
    parts = parts.slice(0, -1)
  }
  const joined = parts.join(", ")
  if (!country) {
    if (POSTAL_SEARCH.CA.test(joined) && /\\b[A-Z]\\d[A-Z]\\s?\\d[A-Z]\\d\\b/i.test(joined)) country = "CA"
    else if (/\\b[A-Z]{1,2}\\d[A-Z\\d]?\\s*\\d[A-Z]{2}\\b/i.test(joined)) country = "GB"
    else if (/\\b[A-Z]{2}\\s+\\d{5}(-\\d{4})?\\b/.test(joined)) country = "US"
    else if (/(^|,\\s*)\\d{5}\\s+\\p{L}/u.test(joined)) country = "DE"
    else country = fallback
  }
  const f = ADDRESS_FORMATS[country]
  const out: Partial<AddressValue> & { country: AddressCountry } = { country }
  let pi = -1
  let rest = ""
  for (let i = parts.length - 1; i >= 1 && pi === -1; i--) {
    const m = parts[i].match(POSTAL_SEARCH[country])
    if (m) {
      pi = i
      out.postalCode = f.postal.normalize(m[0])
      rest = parts[i].replace(m[0], " ").replace(/\\s+/g, " ").trim()
    }
  }
  let cityIdx = parts.length - 1
  if (pi !== -1) {
    const r = findRegion(f.regions, rest)
    if (r) {
      out.region = r.region
      rest = r.rest
    }
    if (rest) cityIdx = pi
    else cityIdx = pi - 1
  } else {
    rest = parts[cityIdx] ?? ""
    const r = cityIdx > 0 ? findRegion(f.regions, rest) : null
    if (r) {
      out.region = r.region
      rest = r.rest
    }
  }
  if (!rest && cityIdx >= 1) rest = parts[cityIdx]
  if (rest && cityIdx >= 1) {
    // Pasted "City, ST" with the region in its own part (or a UK county after the town).
    if (f.regions && !out.region) {
      const r = findRegion(f.regions, rest)
      if (r && !r.rest && cityIdx >= 2) {
        out.region = r.region
        cityIdx -= 1
        rest = parts[cityIdx]
      }
    }
    if (country === "GB" && UK_COUNTIES.test(rest) && cityIdx >= 2) {
      out.region = rest
      cityIdx -= 1
      rest = parts[cityIdx]
    }
    out.city = rest
  }
  if (parts[0]) out.line1 = parts[0]
  const middle = parts.slice(1, Math.max(1, cityIdx))
  if (middle.length) out.line2 = middle.join(", ")
  return out
}

export const addressFieldVariants = cva("@container flex w-full min-w-0 flex-col", {
  variants: {
    size: { sm: "gap-3", md: "gap-4" },
  },
  defaultVariants: { size: "md" },
})

export interface AddressFieldProps extends Omit<React.ComponentProps<"fieldset">, "onChange" | "defaultValue">, VariantProps<typeof addressFieldVariants> {
  value?: AddressValue
  defaultValue?: Partial<AddressValue>
  onChange?: (value: AddressValue) => void
  /** Group label shown as the legend. Default "Address". */
  label?: React.ReactNode
  /** Countries to offer (default all four). */
  countries?: AddressCountry[]
  /** Show every error now (e.g. after a submit attempt), not only for fields the user has left. */
  showErrors?: boolean
  /** Show the one-line formatted preview under the fields. Default true. */
  showPreview?: boolean
  /** Show the "Paste a full address" helper. Default true. */
  showPasteHelper?: boolean
  isDisabled?: boolean
}

const EMPTY: AddressValue = { country: "US", line1: "", line2: "", city: "", region: "", postalCode: "" }

/**
 * A structured postal address whose fields, labels, order and postal-code rules follow the chosen country (US, UK, CA, DE),
 * with a one-line preview and a "paste a full address" splitter. Control with \`value\` / \`onChange\`; check with \`validateAddress\`.
 */
export function AddressField({
  value,
  defaultValue,
  onChange,
  label = "Address",
  countries = ["US", "GB", "CA", "DE"],
  showErrors = false,
  showPreview = true,
  showPasteHelper = true,
  isDisabled,
  size,
  className,
  ...props
}: AddressFieldProps) {
  const [inner, setInner] = React.useState<AddressValue>({ ...EMPTY, ...defaultValue })
  const address = value ?? inner
  const [touched, setTouched] = React.useState<Set<FieldKey>>(new Set())
  const [pasteOpen, setPasteOpen] = React.useState(false)
  const [pasteText, setPasteText] = React.useState("")
  const [notice, setNotice] = React.useState("")
  const [flash, setFlash] = React.useState<Set<FieldKey>>(new Set())
  const panelId = React.useId()
  const legendId = React.useId()
  const rootRef = React.useRef<HTMLFieldSetElement>(null)
  const f = ADDRESS_FORMATS[address.country]
  const errors = validateAddress(address)

  const set = (next: AddressValue) => {
    if (value === undefined) setInner(next)
    onChange?.(next)
  }
  const patch = (p: Partial<AddressValue>) => set({ ...address, ...p })
  const touch = (k: FieldKey) => setTouched((t) => (t.has(k) ? t : new Set(t).add(k)))

  React.useEffect(() => {
    if (!notice) return
    const t = setTimeout(() => setNotice(""), 6000)
    return () => clearTimeout(t)
  }, [notice])

  React.useEffect(() => {
    if (!flash.size) return
    const t = setTimeout(() => setFlash(new Set()), 1600)
    return () => clearTimeout(t)
  }, [flash])

  const changeCountry = (c: AddressCountry) => {
    if (c === address.country) return
    const nf = ADDRESS_FORMATS[c]
    // Keep what still applies; a state code means nothing in another country's list.
    const region = nf.regions ? (nf.regions.some((r) => r.code === address.region) ? address.region : "") : nf.rows.flat().includes("region") && !f.regions ? address.region : ""
    // A postcode from another country can't be right here; clear it rather than keep a confusing error.
    const postalCode = address.postalCode && !validatePostalCode(c, address.postalCode) ? "" : address.postalCode
    set({ ...address, country: c, region, postalCode })
    setNotice(\`Showing \${nf.name} address fields\`)
  }

  const fillFromPaste = () => {
    const parsed = parseAddress(pasteText, address.country)
    const country = countries.includes(parsed.country) ? parsed.country : address.country
    const next: AddressValue = { ...EMPTY, ...parsed, country }
    const filled = (Object.keys(parsed) as (keyof AddressValue)[]).filter((k) => k !== "country" && parsed[k]) as FieldKey[]
    set(next)
    setTouched(new Set(filled))
    setFlash(new Set(filled))
    setPasteOpen(false)
    setPasteText("")
    const msg = filled.length ? \`Filled \${filled.length} \${filled.length === 1 ? "field" : "fields"} for \${ADDRESS_FORMATS[country].name}. Check them before saving.\` : "Couldn't find address parts in that text."
    setNotice(msg)
    requestAnimationFrame(() => rootRef.current?.querySelector<HTMLInputElement>("input")?.focus())
  }

  const field = (k: FieldKey) => {
    const required = f.required.includes(k)
    const err = (showErrors || touched.has(k)) && errors[k] ? errors[k] : undefined
    const labelText = (
      <span>
        {f.labels[k]}
        {!required ? <span className="font-normal text-muted-foreground"> (optional)</span> : null}
      </span>
    )
    const ring = flash.has(k) ? "[&_input]:bg-info/8 [&_button]:bg-info/8 [&_input]:transition-colors [&_button]:transition-colors" : ""
    if (k === "region" && f.regions) {
      return (
        <Select
          key={\`\${address.country}-region\`}
          label={labelText}
          placeholder={\`Choose…\`}
          selectedKey={address.region || null}
          onSelectionChange={(key) => {
            patch({ region: key ? String(key) : "" })
            touch("region")
          }}
          onBlur={() => touch("region")}
          isInvalid={!!err}
          errorMessage={err}
          isRequired={required}
          isDisabled={isDisabled}
          className={ring}
        >
          {f.regions.map((r) => (
            <SelectItem key={r.code} id={r.code} textValue={r.name}>
              {r.name}
            </SelectItem>
          ))}
        </Select>
      )
    }
    return (
      <TextField
        key={\`\${address.country}-\${k}\`}
        label={labelText}
        value={address[k]}
        onChange={(v) => patch({ [k]: v })}
        onBlur={() => {
          touch(k)
          if (k === "postalCode" && address.postalCode.trim()) {
            const n = f.postal.normalize(address.postalCode.trim())
            if (n !== address.postalCode) patch({ postalCode: n })
          }
        }}
        placeholder={f.placeholders[k]}
        isInvalid={!!err}
        errorMessage={err}
        isRequired={required}
        isDisabled={isDisabled}
        autoComplete={AUTOCOMPLETE[k]}
        inputMode={k === "postalCode" && (address.country === "US" || address.country === "DE") ? "numeric" : undefined}
        description={k === "postalCode" && !err ? \`e.g. \${f.postal.example.split(" or ")[0]}\` : undefined}
        className={ring}
      />
    )
  }

  const preview = formatAddress(address)
  const hasContent = !!(address.line1 || address.city || address.postalCode)

  return (
    <fieldset {...props} ref={rootRef} aria-labelledby={legendId} disabled={isDisabled} className={cn(addressFieldVariants({ size }), "m-0 border-0 p-0", className)}>
      <div className="flex flex-wrap items-center justify-between gap-2">
        <span id={legendId} className="text-sm font-semibold tracking-tight text-foreground">{label}</span>
        {showPasteHelper ? (
          <Button
            size="xs"
            variant="ghost"
            aria-expanded={pasteOpen}
            aria-controls={panelId}
            onPress={() => setPasteOpen((o) => !o)}
            isDisabled={isDisabled}
            className="text-muted-foreground"
          >
            <ClipboardPaste /> Paste a full address
          </Button>
        ) : null}
      </div>

      {showPasteHelper && pasteOpen ? (
        <div id={panelId} className="flex animate-fade-in flex-col gap-3 rounded-xl border border-dashed bg-muted/30 p-3">
          <TextField
            label="Full address"
            description="Paste it on one line or several. We split it into the fields below; nothing leaves your browser."
            multiline
            rows={2}
            value={pasteText}
            onChange={setPasteText}
            placeholder="350 Fifth Avenue, Suite 5000, New York, NY 10118"
            autoFocus
            onKeyDown={(e) => {
              if (e.key === "Enter" && (e.metaKey || e.ctrlKey) && pasteText.trim()) fillFromPaste()
              if (e.key === "Escape") setPasteOpen(false)
            }}
          />
          <div className="flex flex-wrap justify-end gap-2">
            <Button size="sm" variant="ghost" onPress={() => setPasteOpen(false)}>Cancel</Button>
            <Button size="sm" onPress={fillFromPaste} isDisabled={!pasteText.trim()}>Split into fields</Button>
          </div>
        </div>
      ) : null}

      <Select
        label="Country or region"
        selectedKey={address.country}
        onSelectionChange={(k) => k && changeCountry(k as AddressCountry)}
        isDisabled={isDisabled}
        autoComplete="country"
      >
        {countries.map((c) => (
          <SelectItem key={c} id={c} textValue={ADDRESS_FORMATS[c].name}>
            <span aria-hidden className="mr-2">{flagEmoji(c)}</span>
            {ADDRESS_FORMATS[c].name}
          </SelectItem>
        ))}
      </Select>

      {f.rows.map((row) => (
        <div key={\`\${address.country}-\${row.join()}\`} className={cn("grid grid-cols-1 items-start gap-3", row.length > 1 && (ROW_COLS[row.join()] ?? "@md:grid-cols-2"))}>
          {row.map((k) => field(k))}
        </div>
      ))}

      {showPreview ? (
        <div className="flex items-start gap-2.5 rounded-xl border bg-muted/40 px-3 py-2.5">
          <MapPin aria-hidden className={cn("mt-0.5 size-4 shrink-0", hasContent ? "text-primary" : "text-muted-foreground")} />
          <div className="min-w-0">
            <p className="text-[11px] font-medium uppercase tracking-wide text-muted-foreground">Formatted</p>
            <p className={cn("break-words text-sm", hasContent ? "text-foreground" : "text-muted-foreground")}>{hasContent ? preview : "Start typing and the address appears here as it will print."}</p>
          </div>
        </div>
      ) : null}

      <p aria-live="polite" className={cn("-mt-1 text-xs text-info", !notice && "sr-only")}>{notice}</p>
    </fieldset>
  )
}

const AUTOCOMPLETE: Record<FieldKey, string> = {
  line1: "address-line1",
  line2: "address-line2",
  city: "address-level2",
  region: "address-level1",
  postalCode: "postal-code",
}
`;export{e as default};