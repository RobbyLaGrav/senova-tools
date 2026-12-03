var e=`// SPDX-License-Identifier: MIT
// Copyright (c) 2026 Senova Systems LLC and contributors
"use client"
import * as React from "react"
import { InvoiceLineItems, invoiceTotals, type LineItem } from "@/components/ui/invoice-line-items"
import { Badge } from "@/components/ui/badge"
import { Button } from "@/components/ui/button"
import { Toaster, toast } from "@/components/ui/toast"
import { Send } from "@/components/ui/icons"
import type { Meta } from "@/lib/meta"

export const meta = {
  title: "Invoice Line Items",
  description: "Editable invoice lines with quantity, unit price, discount and tax, reorder and remove, and live totals formatted with Intl.",
  category: "Forms",
  tags: ["invoice", "line items", "quote", "estimate", "billing", "table", "totals", "currency"],
  agent: "Use inside invoice, quote or estimate forms. Control with \`value\` + \`onChange(items, totals)\`; set \`currency\` (ISO 4217) and \`defaultTaxRate\`; \`simple\` hides discount and tax. Recompute on the server with the exported \`invoiceTotals(items)\`. For a read-only receipt use a Table.",
} satisfies Meta

const INITIAL: LineItem[] = [
  { id: "a", description: "Deep clean: reception and four operatories", quantity: 1, unitPrice: 640, taxRate: 8.25, discount: 0 },
  { id: "b", description: "Carpet hot-water extraction (sq ft)", quantity: 850, unitPrice: 0.32, taxRate: 8.25, discount: 0 },
  { id: "c", description: "Exterior window cleaning, ground floor", quantity: 14, unitPrice: 9.5, taxRate: 8.25, discount: 10 },
  { id: "d", description: "Hospital-grade disinfectant supplies", quantity: 1, unitPrice: 45, taxRate: 0, discount: 100 },
]

export default function Example() {
  const [items, setItems] = React.useState(INITIAL)
  const [sent, setSent] = React.useState(false)
  const money = new Intl.NumberFormat("en-US", { style: "currency", currency: "USD" })
  return (
    <div className="flex w-full min-w-0 max-w-[860px] flex-col gap-3">
      <div className="flex flex-wrap items-end justify-between gap-3 px-1">
        <div className="leading-tight">
          <div className="flex items-center gap-2">
            <p className="text-base font-semibold tracking-tight">Invoice INV-2048</p>
            <Badge variant={sent ? "success" : "secondary"} dot>{sent ? "Sent" : "Draft"}</Badge>
          </div>
          <p className="text-xs text-muted-foreground">Brightside Cleaning Co. → Harbor View Dental · due 15 Dec 2026</p>
        </div>
        <Button
          size="sm"
          onPress={() => {
            setSent(true)
            toast.success("Invoice sent", { description: \`\${money.format(invoiceTotals(items).total)} to billing@harborviewdental.com\` })
          }}
        >
          <Send /> {sent ? "Resend" : "Send invoice"}
        </Button>
      </div>
      <InvoiceLineItems value={items} onChange={(next) => { setItems(next); setSent(false) }} defaultTaxRate={8.25} />
      <Toaster />
    </div>
  )
}
`;export{e as default};