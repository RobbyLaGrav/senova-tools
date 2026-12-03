var e=`// SPDX-License-Identifier: MIT
// Copyright (c) 2026 Senova Systems LLC and contributors
"use client"
import * as React from "react"
import { Button as AriaButton, Input as AriaInput, NumberField as AriaNumberField, TextField as AriaTextField } from "react-aria-components"
import { ArrowDown, ArrowUp, Plus, Trash2 } from "@/components/ui/icons"
import { cn } from "@/lib/utils"
import { Button } from "@/components/ui/button"
import { ConfirmPopover } from "@/components/ui/confirm-popover"

export interface LineItem {
  id: string
  description: string
  quantity: number
  unitPrice: number
  /** Tax rate in percent, e.g. 8.25. */
  taxRate: number
  /** Discount in percent, applied before tax. */
  discount: number
}

export interface InvoiceTotals {
  subtotal: number
  discount: number
  tax: number
  total: number
}

export interface InvoiceLineItemsProps extends Omit<React.ComponentProps<"div">, "onChange" | "defaultValue"> {
  value?: LineItem[]
  defaultValue?: LineItem[]
  onChange?: (items: LineItem[], totals: InvoiceTotals) => void
  /** ISO 4217 code. Default "USD". */
  currency?: string
  locale?: string
  /** Default tax rate for new rows. */
  defaultTaxRate?: number
  /** Hide the tax and discount columns. */
  simple?: boolean
}

const round = (n: number) => Math.round(n * 100) / 100

/** Amount for one line: quantity × price, less discount, before tax. */
export function lineAmount(l: LineItem) {
  return round((l.quantity || 0) * (l.unitPrice || 0) * (1 - (l.discount || 0) / 100))
}

/** Subtotal (before discounts), discount, tax (on discounted amounts) and total, rounded per line to cents. */
export function invoiceTotals(items: LineItem[]): InvoiceTotals {
  let subtotal = 0, discount = 0, tax = 0
  for (const l of items) {
    const gross = round((l.quantity || 0) * (l.unitPrice || 0))
    const net = lineAmount(l)
    subtotal += gross
    discount += gross - net
    tax += round(net * (l.taxRate || 0) / 100)
  }
  subtotal = round(subtotal); discount = round(discount); tax = round(tax)
  return { subtotal, discount, tax, total: round(subtotal - discount + tax) }
}

const cell = cn(
  "h-8 w-full min-w-0 rounded-md border border-transparent bg-transparent px-2 text-sm outline-none transition-[border-color,background-color,box-shadow]",
  "placeholder:text-muted-foreground/60 data-[hovered]:border-input data-[hovered]:bg-background",
  "data-[focused]:border-ring data-[focused]:bg-background data-[focused]:ring-[3px] data-[focused]:ring-ring/30",
)
const iconBtn = cn(
  "flex size-7 cursor-default items-center justify-center rounded-md text-muted-foreground outline-none transition-colors [&_svg]:size-3.5",
  "data-[hovered]:bg-accent data-[hovered]:text-foreground data-[focus-visible]:ring-2 data-[focus-visible]:ring-ring data-[disabled]:opacity-30",
)

function NumCell({ label, value, onChange, format, min = 0 }: { label: string; value: number; onChange: (n: number) => void; format: Intl.NumberFormatOptions; min?: number }) {
  return (
    <AriaNumberField aria-label={label} value={value} onChange={(n) => onChange(Number.isNaN(n) ? 0 : n)} minValue={min} formatOptions={format}>
      <AriaInput className={cn(cell, "text-right tabular-nums")} />
    </AriaNumberField>
  )
}

const uid = () => Math.random().toString(36).slice(2, 9)

/**
 * An editable invoice table: description, quantity, unit price, discount % and tax % per row, with add, remove and
 * reorder (arrow buttons, or Alt+↑/↓ inside a row; removing a filled row asks first), and live subtotal, discount, tax and total formatted with Intl.
 * Use \`invoiceTotals(items)\` to compute the same numbers on the server.
 */
export function InvoiceLineItems({ value, defaultValue = [], onChange, currency = "USD", locale = "en-US", defaultTaxRate = 0, simple, className, ...props }: InvoiceLineItemsProps) {
  const [inner, setInner] = React.useState(defaultValue)
  const items = value ?? inner
  const totals = invoiceTotals(items)
  const money = React.useMemo(() => new Intl.NumberFormat(locale, { style: "currency", currency }), [locale, currency])
  const priceFormat: Intl.NumberFormatOptions = { style: "currency", currency }
  const pct: Intl.NumberFormatOptions = { style: "percent", maximumFractionDigits: 2 }
  const [focusRow, setFocusRow] = React.useState<string | null>(null)
  const tableRef = React.useRef<HTMLTableElement>(null)
  // Which edges of the table scroller hide columns, so a fade shows there is more to scroll to on narrow screens.
  const scrollerRef = React.useRef<HTMLDivElement>(null)
  const [edges, setEdges] = React.useState({ start: false, end: false })
  const measure = React.useCallback(() => {
    const el = scrollerRef.current
    if (!el) return
    const x = Math.abs(el.scrollLeft)
    const start = x > 1
    const end = x < el.scrollWidth - el.clientWidth - 1
    setEdges((e) => (e.start === start && e.end === end ? e : { start, end }))
  }, [])
  React.useLayoutEffect(() => {
    const el = scrollerRef.current
    if (!el) return
    measure()
    const ro = new ResizeObserver(measure)
    ro.observe(el)
    return () => ro.disconnect()
  }, [measure])

  const commit = (next: LineItem[]) => {
    if (value === undefined) setInner(next)
    onChange?.(next, invoiceTotals(next))
  }
  const patch = (id: string, p: Partial<LineItem>) => commit(items.map((l) => (l.id === id ? { ...l, ...p } : l)))
  const move = (i: number, dir: -1 | 1) => {
    const j = i + dir
    if (j < 0 || j >= items.length) return
    const next = [...items]
    ;[next[i], next[j]] = [next[j]!, next[i]!]
    commit(next)
  }
  const remove = (id: string) => commit(items.filter((x) => x.id !== id))
  const add = () => {
    const id = uid()
    commit([...items, { id, description: "", quantity: 1, unitPrice: 0, taxRate: defaultTaxRate, discount: 0 }])
    setFocusRow(id)
  }
  React.useEffect(() => {
    if (!focusRow) return
    tableRef.current?.querySelector<HTMLInputElement>(\`[data-row="\${focusRow}"] input\`)?.focus()
    setFocusRow(null)
  }, [focusRow])

  return (
    <div className={cn("w-full overflow-hidden rounded-xl border bg-card", className)} {...props}>
      {/* relative: the sr-only header labels are absolutely positioned and must stay inside the scroller, not widen the page. */}
      <div
        ref={scrollerRef}
        onScroll={measure}
        className={cn(
          "relative overflow-x-auto",
          edges.start && edges.end && "[mask-image:linear-gradient(to_right,transparent,black_1.5rem,black_calc(100%-2rem),transparent)]",
          !edges.start && edges.end && "[mask-image:linear-gradient(to_right,black_calc(100%-2rem),transparent)]",
          edges.start && !edges.end && "[mask-image:linear-gradient(to_right,transparent,black_1.5rem)]",
        )}
      >
        <table ref={tableRef} className="w-full min-w-[42rem] border-collapse text-sm">
          <thead>
            <tr className="border-b bg-muted/40 text-left text-xs font-medium text-muted-foreground">
              <th className="w-14 py-2 pl-2 font-medium"><span className="sr-only">Order</span></th>
              <th className="px-2 py-2 font-medium">Description</th>
              <th className="w-14 px-2 py-2 text-right font-medium">Qty</th>
              <th className="w-24 px-2 py-2 text-right font-medium">Unit price</th>
              {simple ? null : <th className="w-16 px-2 py-2 text-right font-medium">Disc.</th>}
              {simple ? null : <th className="w-[4.5rem] px-2 py-2 text-right font-medium">Tax</th>}
              <th className="w-28 px-3 py-2 text-right font-medium">Amount</th>
              <th className="w-10"><span className="sr-only">Remove</span></th>
            </tr>
          </thead>
          <tbody>
            {items.map((l, i) => (
              <tr
                key={l.id}
                data-row={l.id}
                onKeyDown={(e) => { if (e.altKey && (e.key === "ArrowUp" || e.key === "ArrowDown")) { e.preventDefault(); move(i, e.key === "ArrowUp" ? -1 : 1) } }}
                className="group/row border-b last:border-b-0 transition-colors hover:bg-muted/30 focus-within:bg-muted/30"
              >
                <td className="py-1.5 pl-2">
                  <div className="flex items-center opacity-40 transition-opacity group-hover/row:opacity-100 group-focus-within/row:opacity-100">
                    <AriaButton aria-label={\`Move line \${i + 1} up\`} isDisabled={i === 0} onPress={() => move(i, -1)} className={iconBtn}><ArrowUp /></AriaButton>
                    <AriaButton aria-label={\`Move line \${i + 1} down\`} isDisabled={i === items.length - 1} onPress={() => move(i, 1)} className={iconBtn}><ArrowDown /></AriaButton>
                  </div>
                </td>
                <td className="px-1 py-1.5">
                  <AriaTextField aria-label={\`Line \${i + 1} description\`} value={l.description} onChange={(description) => patch(l.id, { description })}>
                    <AriaInput placeholder="Describe the work" className={cn(cell, "font-medium")} />
                  </AriaTextField>
                </td>
                <td className="px-1 py-1.5"><NumCell label={\`Line \${i + 1} quantity\`} value={l.quantity} onChange={(quantity) => patch(l.id, { quantity })} format={{ maximumFractionDigits: 2 }} /></td>
                <td className="px-1 py-1.5"><NumCell label={\`Line \${i + 1} unit price\`} value={l.unitPrice} onChange={(unitPrice) => patch(l.id, { unitPrice })} format={priceFormat} /></td>
                {simple ? null : <td className="px-1 py-1.5"><NumCell label={\`Line \${i + 1} discount\`} value={l.discount / 100} onChange={(d) => patch(l.id, { discount: Math.min(100, d * 100) })} format={pct} /></td>}
                {simple ? null : <td className="px-1 py-1.5"><NumCell label={\`Line \${i + 1} tax rate\`} value={l.taxRate / 100} onChange={(t) => patch(l.id, { taxRate: t * 100 })} format={pct} /></td>}
                <td className="px-3 py-1.5 text-right font-medium tabular-nums">
                  {money.format(lineAmount(l))}
                  {l.discount ? <span className="block text-[10.5px] font-normal text-muted-foreground line-through">{money.format(l.quantity * l.unitPrice)}</span> : null}
                </td>
                <td className="py-1.5 pr-2">
                  {l.description.trim() ? (
                    <ConfirmPopover title="Remove this line?" description={\`“\${l.description}” will be taken off the invoice.\`} confirmLabel="Remove" placement="left" onConfirm={() => remove(l.id)}>
                      <AriaButton aria-label={\`Remove line \${i + 1}\`} className={cn(iconBtn, "data-[hovered]:bg-destructive/10 data-[hovered]:text-destructive")}><Trash2 /></AriaButton>
                    </ConfirmPopover>
                  ) : (
                    <AriaButton aria-label={\`Remove line \${i + 1}\`} onPress={() => remove(l.id)} className={cn(iconBtn, "data-[hovered]:bg-destructive/10 data-[hovered]:text-destructive")}><Trash2 /></AriaButton>
                  )}
                </td>
              </tr>
            ))}
            {items.length === 0 ? (
              <tr><td colSpan={8} className="px-4 py-8 text-center text-sm text-muted-foreground">No line items yet. Add the first one below.</td></tr>
            ) : null}
          </tbody>
        </table>
      </div>
      <div className="flex flex-col gap-4 border-t bg-muted/20 p-3 sm:flex-row sm:items-start sm:justify-between">
        <Button size="sm" variant="ghost" onPress={add} className="self-start"><Plus /> Add line</Button>
        <dl className="grid min-w-60 grid-cols-[1fr_auto] gap-x-8 gap-y-1.5 pr-1 text-sm tabular-nums" aria-live="polite">
          <dt className="text-muted-foreground">Subtotal</dt><dd className="text-right">{money.format(totals.subtotal)}</dd>
          {totals.discount ? <><dt className="text-muted-foreground">Discounts</dt><dd className="text-right text-success">−{money.format(totals.discount)}</dd></> : null}
          <dt className="text-muted-foreground">Tax</dt><dd className="text-right">{money.format(totals.tax)}</dd>
          <div className="col-span-2 mt-1.5 flex items-baseline justify-between border-t pt-2">
            <dt className="font-semibold">Total due</dt>
            <dd className="text-right text-lg font-semibold tracking-tight">{money.format(totals.total)}</dd>
          </div>
        </dl>
      </div>
    </div>
  )
}
`;export{e as default};