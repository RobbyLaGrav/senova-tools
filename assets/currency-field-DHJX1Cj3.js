var e=`// SPDX-License-Identifier: MIT
// Copyright (c) 2026 Senova Systems LLC and contributors
"use client"
import * as React from "react"
import { Button as AriaButton, Input, ListBox, ListBoxItem, NumberField, Select, SelectValue, composeRenderProps, type Key, type NumberFieldProps, type ValidationResult } from "react-aria-components"
import { Check, ChevronDown } from "@/components/ui/icons"
import { cn } from "@/lib/utils"
import { FieldDescription, FieldError, FieldGroup, Label } from "@/components/ui/field"
import { PopoverSurface } from "@/components/ui/popover"
import { itemStyles } from "@/components/ui/list-box"

export interface CurrencyOption {
  /** ISO 4217 code, e.g. "EUR". */
  code: string
  name: string
}

/** A starter list of common currencies. */
export const CURRENCIES: CurrencyOption[] = [
  { code: "USD", name: "US Dollar" },
  { code: "EUR", name: "Euro" },
  { code: "GBP", name: "British Pound" },
  { code: "JPY", name: "Japanese Yen" },
  { code: "CAD", name: "Canadian Dollar" },
  { code: "AUD", name: "Australian Dollar" },
  { code: "CHF", name: "Swiss Franc" },
  { code: "INR", name: "Indian Rupee" },
  { code: "BRL", name: "Brazilian Real" },
]

function symbolFor(code: string) {
  return new Intl.NumberFormat("en", { style: "currency", currency: code, currencyDisplay: "narrowSymbol" }).formatToParts(0).find((p) => p.type === "currency")?.value ?? code
}

export interface CurrencyFieldProps extends Omit<NumberFieldProps, "formatOptions"> {
  label?: React.ReactNode
  description?: React.ReactNode
  errorMessage?: string | ((v: ValidationResult) => string)
  placeholder?: string
  currencies?: CurrencyOption[]
  currency?: string
  defaultCurrency?: string
  onCurrencyChange?: (code: string) => void
  /** Hide the currency picker and show only the code (fixed currency). */
  hideCurrencyPicker?: boolean
}

/**
 * An amount input with a currency picker. Formats in the chosen currency (symbol, decimals: JPY has none) as you leave the field.
 * \`value\` is a plain number; read the currency from \`onCurrencyChange\`.
 */
export function CurrencyField({ label, description, errorMessage, placeholder, currencies = CURRENCIES, currency, defaultCurrency = "USD", onCurrencyChange, hideCurrencyPicker, className, minValue = 0, ...props }: CurrencyFieldProps) {
  const [internal, setInternal] = React.useState(defaultCurrency)
  const code = currency ?? internal
  const formatOptions = React.useMemo<Intl.NumberFormatOptions>(() => ({ style: "currency", currency: code, currencyDisplay: "narrowSymbol" }), [code])
  return (
    <NumberField {...props} minValue={minValue} formatOptions={formatOptions} className={composeRenderProps(className, (c) => cn("group flex flex-col gap-1.5", c))}>
      {label ? <Label>{label}</Label> : null}
      <FieldGroup className="w-full">
        <Input placeholder={placeholder ?? \`\${symbolFor(code)}0.00\`} className="w-full min-w-0 flex-1 bg-transparent px-3 text-sm tabular-nums outline-none placeholder:text-muted-foreground/50" />
        {hideCurrencyPicker ? (
          <span className="flex h-full items-center border-l bg-muted/50 px-3 text-sm font-medium text-muted-foreground">{code}</span>
        ) : (
          <Select
            aria-label="Currency"
            selectedKey={code}
            onSelectionChange={(k: Key | null) => { if (k == null) return; if (currency === undefined) setInternal(String(k)); onCurrencyChange?.(String(k)) }}
            className="h-full shrink-0"
          >
            <AriaButton className="flex h-full cursor-default items-center gap-1 border-l bg-muted/50 pl-3 pr-2 text-sm font-medium outline-none transition-colors data-[hovered]:bg-accent data-[focus-visible]:bg-accent data-[pressed]:bg-accent">
              <SelectValue>{() => code}</SelectValue>
              <ChevronDown aria-hidden className="size-3.5 text-muted-foreground" />
            </AriaButton>
            <PopoverSurface placement="bottom end" className="w-60">
              <ListBox items={currencies.map((c) => ({ ...c, id: c.code }))} className="max-h-72 overflow-auto p-1 outline-none">
                {(item) => (
                  <ListBoxItem id={item.code} textValue={\`\${item.code} \${item.name}\`} className={cn(itemStyles, "pr-2")}>
                    {({ isSelected }) => (
                      <>
                        <span className="flex size-6 items-center justify-center rounded-md bg-muted text-xs font-semibold text-muted-foreground">{symbolFor(item.code)}</span>
                        <span className="w-9 font-medium">{item.code}</span>
                        <span className="flex-1 truncate text-muted-foreground">{item.name}</span>
                        <Check aria-hidden className={cn("!text-primary", isSelected ? "opacity-100" : "opacity-0")} />
                      </>
                    )}
                  </ListBoxItem>
                )}
              </ListBox>
            </PopoverSurface>
          </Select>
        )}
      </FieldGroup>
      {description ? <FieldDescription>{description}</FieldDescription> : null}
      <FieldError>{errorMessage}</FieldError>
    </NumberField>
  )
}
`;export{e as default};