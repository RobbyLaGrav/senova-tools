var e=`// SPDX-License-Identifier: MIT
// Copyright (c) 2026 Senova Systems LLC and contributors
import * as React from "react"
import { Button } from "@/components/ui/button"
import { ConfirmPopover } from "@/components/ui/confirm-popover"
import { RotateCcw } from "@/components/ui/icons"
import { Spreadsheet, type CellMap } from "@/components/ui/spreadsheet"
import type { Meta } from "@/lib/meta"

export const meta = {
  title: "Spreadsheet",
  description: "An editable grid with A/B/C columns, numbered rows, a formula bar, formulas like =SUM(A1:A5) and =A1*B1, keyboard navigation and range selection.",
  category: "Data Display",
  tags: ["spreadsheet", "grid", "formula", "excel", "sheet", "table", "calculator", "budget"],
  agent: "Use for small editable tables of numbers where people expect spreadsheet behaviour (budgets, quotes, estimates). Control with \`cells\` / \`onCellsChange\` (a map like { A1: 'Qty', B2: '=A2*3' }); \`columns\`, \`rows\`, \`columnWidths\`, \`columnFormats\` (currency, percent, text) and \`emphasisRows\`. For record lists with sorting and filtering use DataGrid or Table.",
} satisfies Meta

const QUOTE: CellMap = {
  A1: "Item", B1: "Qty", C1: "Unit price", D1: "Total",
  A2: "MacBook Pro 14", B2: "4", C2: "1999", D2: "=B2*C2",
  A3: "Studio Display", B3: "4", C3: "1599", D3: "=B3*C3",
  A4: "Magic Keyboard", B4: "6", C4: "99", D4: "=B4*C4",
  A5: "USB-C hub", B5: "8", C5: "49.5", D5: "=B5*C5",
  A6: "AppleCare+", B6: "4", C6: "279", D6: "=B6*C6",
  A7: "Subtotal", B7: "=SUM(B2:B6)", D7: "=SUM(D2:D6)",
  A8: "Tax", C8: "8.875%", D8: "=ROUND(D7*C8, 2)",
  A9: "Total", D9: "=D7+D8",
  A11: "Average unit", C11: "=AVERAGE(C2:C6)",
  A12: "Over budget?", C12: "25000", D12: "=IF(D9>C12, \\"Yes\\", \\"No\\")",
}

export default function Example() {
  const [cells, setCells] = React.useState<CellMap>(QUOTE)
  return (
    <div className="flex w-full max-w-[44rem] flex-col gap-3">
      <div className="flex flex-wrap items-center justify-between gap-3">
        <div className="min-w-0 flex-1 basis-56">
          <h3 className="text-sm font-semibold tracking-tight">Q1 hardware quote</h3>
          <p className="text-xs text-muted-foreground">Edit a quantity or price: totals recalculate. Try =MAX(C2:C6) in an empty cell.</p>
        </div>
        <ConfirmPopover title="Reset the sheet?" description="Your edits will be replaced with the original quote." confirmLabel="Reset" onConfirm={() => setCells(QUOTE)}>
          <Button variant="outline" size="sm" isDisabled={cells === QUOTE}>
            <RotateCcw /> Reset
          </Button>
        </ConfirmPopover>
      </div>
      <Spreadsheet
        aria-label="Q1 hardware quote"
        cells={cells}
        onCellsChange={setCells}
        columns={5}
        rows={12}
        columnWidths={{ A: 190, B: 80, C: 136, D: 152, E: 100 }}
        columnFormats={{ C: "currency", D: "currency" }}
        emphasisRows={[1, 7, 9]}
        height={424}
      />
    </div>
  )
}
`;export{e as default};