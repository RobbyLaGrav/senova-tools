var e=`// SPDX-License-Identifier: MIT
// Copyright (c) 2026 Senova Systems LLC and contributors
import { useState } from "react"
import { CurrencyField } from "@/components/ui/currency-field"
import type { Meta } from "@/lib/meta"

export const meta = {
  title: "Currency Field",
  description: "Amount input with a currency picker that formats symbols and decimals correctly for each currency.",
  category: "Inputs",
  tags: ["currency", "money", "amount", "price", "payment", "number"],
  agent: "Use for money amounts where the currency can vary (invoices, transfers). value is a number; currency via currency/onCurrencyChange. Props: defaultCurrency, currencies, minValue, hideCurrencyPicker for a fixed currency. For plain numbers use NumberField.",
} satisfies Meta

export default function Example() {
  const [amount, setAmount] = useState(1250)
  const [currency, setCurrency] = useState("EUR")
  const fee = amount * 0.012
  const fmt = (n: number) => new Intl.NumberFormat("en", { style: "currency", currency }).format(n)
  return (
    <div className="grid w-full max-w-2xl items-start gap-10 @xl:grid-cols-2">
      <div className="rounded-xl border bg-card p-5 shadow-xs">
        <CurrencyField label="You send" value={amount} onChange={setAmount} currency={currency} onCurrencyChange={setCurrency} />
        <dl className="mt-4 flex flex-col gap-2 border-t pt-4 text-sm">
          <div className="flex justify-between"><dt className="text-muted-foreground">Transfer fee (1.2%)</dt><dd className="tabular-nums">{fmt(fee || 0)}</dd></div>
          <div className="flex justify-between font-medium"><dt>Total</dt><dd className="tabular-nums">{fmt((amount || 0) + (fee || 0))}</dd></div>
        </dl>
      </div>
      <div className="flex flex-col gap-6">
        <CurrencyField label="Hourly rate" defaultValue={185} defaultCurrency="USD" description="Shown on invoices to Acme Corp." />
        <CurrencyField label="Budget" defaultValue={2400000} defaultCurrency="JPY" />
        <CurrencyField label="Refund amount" defaultValue={320} defaultCurrency="GBP" maxValue={249} hideCurrencyPicker isInvalid errorMessage="Refund can’t exceed the £249.00 paid." />
      </div>
    </div>
  )
}
`;export{e as default};