var e=`// SPDX-License-Identifier: MIT
// Copyright (c) 2026 Senova Systems LLC and contributors
"use client"
import * as React from "react"
import { Button as AriaButton, Input, ListBox, ListBoxItem, Select, SelectValue, TextField, composeRenderProps, type Key, type TextFieldProps, type ValidationResult } from "react-aria-components"
import { Check, ChevronDown } from "@/components/ui/icons"
import { cn } from "@/lib/utils"
import { FieldDescription, FieldError, FieldGroup, Label } from "@/components/ui/field"
import { PopoverSurface } from "@/components/ui/popover"
import { itemStyles } from "@/components/ui/list-box"

export interface PhoneCountry {
  /** ISO 3166-1 alpha-2 code, e.g. "US". */
  code: string
  name: string
  dial: string
  /** National format, # = digit. */
  pattern: string
}

/** A starter list of countries with national number formats. Pass your own via \`countries\`. */
export const PHONE_COUNTRIES: PhoneCountry[] = [
  { code: "US", name: "United States", dial: "+1", pattern: "(###) ###-####" },
  { code: "CA", name: "Canada", dial: "+1", pattern: "(###) ###-####" },
  { code: "GB", name: "United Kingdom", dial: "+44", pattern: "#### ######" },
  { code: "DE", name: "Germany", dial: "+49", pattern: "### ########" },
  { code: "FR", name: "France", dial: "+33", pattern: "# ## ## ## ##" },
  { code: "ES", name: "Spain", dial: "+34", pattern: "### ### ###" },
  { code: "NL", name: "Netherlands", dial: "+31", pattern: "# ########" },
  { code: "IN", name: "India", dial: "+91", pattern: "##### #####" },
  { code: "JP", name: "Japan", dial: "+81", pattern: "##-####-####" },
  { code: "AU", name: "Australia", dial: "+61", pattern: "### ### ###" },
  { code: "BR", name: "Brazil", dial: "+55", pattern: "(##) #####-####" },
  { code: "MX", name: "Mexico", dial: "+52", pattern: "## #### ####" },
  { code: "NG", name: "Nigeria", dial: "+234", pattern: "### ### ####" },
  { code: "SG", name: "Singapore", dial: "+65", pattern: "#### ####" },
]

/** Emoji flag from an ISO country code. */
export function flagEmoji(code: string) {
  return String.fromCodePoint(...[...code.toUpperCase()].map((c) => 0x1f1a5 + c.charCodeAt(0)))
}

/** Format digits into a national pattern ("(###) ###-####"), stopping at the last typed digit. */
export function formatPhone(digits: string, pattern: string) {
  let out = ""
  let i = 0
  for (const ch of pattern) {
    if (i >= digits.length) break
    if (ch === "#") out += digits[i++]
    else out += ch
  }
  return out
}

export interface PhoneValue {
  country: string
  /** Digits only, national part. */
  national: string
  /** E.164, e.g. "+14155550142". Empty when no digits. */
  e164: string
  /** True when every digit of the pattern is filled. */
  isComplete: boolean
}

export interface PhoneFieldProps extends Omit<TextFieldProps, "value" | "defaultValue" | "onChange"> {
  label?: React.ReactNode
  description?: React.ReactNode
  errorMessage?: string | ((v: ValidationResult) => string)
  countries?: PhoneCountry[]
  /** Selected country code. */
  country?: string
  defaultCountry?: string
  onCountryChange?: (code: string) => void
  /** National digits (controlled). */
  value?: string
  defaultValue?: string
  onChange?: (value: PhoneValue) => void
}

/**
 * A phone number input with a country code picker and as-you-type national formatting. Emits E.164 via \`onChange\`.
 * Pass \`countries\` to customise the list; \`defaultCountry\` sets the initial one.
 */
export function PhoneField({ label, description, errorMessage, countries = PHONE_COUNTRIES, country, defaultCountry = "US", onCountryChange, value, defaultValue = "", onChange, className, ...props }: PhoneFieldProps) {
  const [internalCountry, setInternalCountry] = React.useState(defaultCountry)
  const code = country ?? internalCountry
  const c = countries.find((x) => x.code === code) ?? countries[0]
  const maxDigits = c.pattern.split("#").length - 1
  const [internal, setInternal] = React.useState(defaultValue.replace(/\\D/g, ""))
  const digits = (value ?? internal).replace(/\\D/g, "").slice(0, maxDigits)

  const emit = (d: string, cc: PhoneCountry) => {
    const max = cc.pattern.split("#").length - 1
    onChange?.({ country: cc.code, national: d, e164: d ? \`\${cc.dial}\${d}\` : "", isComplete: d.length === max })
  }
  const setDigits = (d: string) => {
    if (value === undefined) setInternal(d)
    emit(d, c)
  }

  return (
    <TextField
      {...props}
      value={formatPhone(digits, c.pattern)}
      onChange={(v) => {
        let d = v.replace(/\\D/g, "")
        // Backspacing over a format character should delete the previous digit.
        if (v.length < formatPhone(digits, c.pattern).length && d.length === digits.length) d = d.slice(0, -1)
        setDigits(d.slice(0, maxDigits))
      }}
      type="tel"
      inputMode="tel"
      autoComplete="tel-national"
      className={composeRenderProps(className, (cls) => cn("group flex flex-col gap-1.5", cls))}
    >
      {label ? <Label>{label}</Label> : null}
      <FieldGroup className="w-full">
        <Select
          aria-label="Country code"
          selectedKey={code}
          onSelectionChange={(k: Key | null) => {
            if (k == null) return
            const next = countries.find((x) => x.code === k)!
            if (country === undefined) setInternalCountry(String(k))
            onCountryChange?.(String(k))
            emit(digits.slice(0, next.pattern.split("#").length - 1), next)
          }}
          className="h-full shrink-0"
        >
          <AriaButton className="flex h-full cursor-default items-center gap-1.5 border-r bg-muted/50 pl-3 pr-2 text-sm outline-none transition-colors data-[hovered]:bg-accent data-[focus-visible]:bg-accent data-[pressed]:bg-accent">
            <SelectValue className="flex items-center gap-1.5">
              {() => (
                <>
                  <span className="text-base leading-none" aria-hidden>{flagEmoji(c.code)}</span>
                  <span className="tabular-nums text-muted-foreground">{c.dial}</span>
                </>
              )}
            </SelectValue>
            <ChevronDown aria-hidden className="size-3.5 text-muted-foreground" />
          </AriaButton>
          <PopoverSurface className="w-64">
            <ListBox items={countries} className="max-h-72 overflow-auto p-1 outline-none">
              {(item) => (
                <ListBoxItem id={item.code} textValue={item.name} className={cn(itemStyles, "pr-2")}>
                  {({ isSelected }) => (
                    <>
                      <span className="text-base leading-none" aria-hidden>{flagEmoji(item.code)}</span>
                      <span className="flex-1 truncate">{item.name}</span>
                      <span className="tabular-nums text-muted-foreground">{item.dial}</span>
                      <Check aria-hidden className={cn("!text-primary", isSelected ? "opacity-100" : "opacity-0")} />
                    </>
                  )}
                </ListBoxItem>
              )}
            </ListBox>
          </PopoverSurface>
        </Select>
        <Input placeholder={c.pattern.replace(/#/g, "0")} className="w-full min-w-0 flex-1 bg-transparent px-3 text-sm tabular-nums outline-none placeholder:text-muted-foreground/50" />
      </FieldGroup>
      {description ? <FieldDescription>{description}</FieldDescription> : null}
      <FieldError>{errorMessage}</FieldError>
    </TextField>
  )
}
`;export{e as default};