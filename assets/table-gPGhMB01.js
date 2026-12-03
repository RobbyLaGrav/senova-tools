var e=`// SPDX-License-Identifier: MIT
// Copyright (c) 2026 Senova Systems LLC and contributors
import * as React from "react"
import type { SortDescriptor } from "react-aria-components"
import { Table, TableContainer, TableHeader, TableBody, Column, Row, Cell } from "@/components/ui/table"
import { Badge } from "@/components/ui/badge"
import { formatCurrency } from "@/lib/utils"
import type { Meta } from "@/lib/meta"

export const meta = {
  title: "Table",
  description: "Accessible data table with sortable and resizable columns, selection checkboxes, a sticky header, dense mode and an empty state.",
  category: "Data Display",
  tags: ["table", "grid", "rows", "columns", "sort", "resize", "select"],
  agent: "Use when you need full control over a table's markup. Wrap in TableContainer (maxHeight for sticky header, resizable for ColumnResizer). Set selectionMode='multiple' for checkboxes, sortDescriptor/onSortChange for sorting, dense for compact rows, and TableBody emptyState. For search + pagination + bulk actions out of the box use DataGrid.",
} satisfies Meta

const INVOICES = [
  { id: "INV-2093", customer: "Northwind Traders", issued: "2026-11-24", status: "Paid", amount: 12480 },
  { id: "INV-2092", customer: "Lumen Labs", issued: "2026-11-21", status: "Open", amount: 3200 },
  { id: "INV-2091", customer: "Halcyon Health", issued: "2026-11-19", status: "Overdue", amount: 8760 },
  { id: "INV-2090", customer: "Orbit Freight", issued: "2026-11-15", status: "Paid", amount: 1940 },
  { id: "INV-2089", customer: "Fieldnote", issued: "2026-11-12", status: "Paid", amount: 640 },
  { id: "INV-2088", customer: "Brightline Media", issued: "2026-11-08", status: "Draft", amount: 5125 },
  { id: "INV-2087", customer: "Kestrel Bank", issued: "2026-11-02", status: "Paid", amount: 22300 },
]
type Invoice = (typeof INVOICES)[number]
const tone = { Paid: "success", Open: "info", Overdue: "destructive", Draft: "secondary" } as const

export default function Example() {
  const [sort, setSort] = React.useState<SortDescriptor>({ column: "issued", direction: "descending" })
  const sorted = React.useMemo(() => {
    const k = sort.column as keyof Invoice
    return [...INVOICES].sort((a, b) => (a[k] < b[k] ? -1 : a[k] > b[k] ? 1 : 0) * (sort.direction === "descending" ? -1 : 1))
  }, [sort])

  return (
    <div className="grid w-[860px] max-w-full gap-6">
      <TableContainer resizable maxHeight={268}>
        <Table aria-label="Invoices" selectionMode="multiple" defaultSelectedKeys={["INV-2091"]} sortDescriptor={sort} onSortChange={setSort}>
          <TableHeader>
            <Column id="id" isRowHeader allowsSorting allowsResizing defaultWidth={116}>Invoice</Column>
            <Column id="customer" allowsSorting allowsResizing defaultWidth="1fr" minWidth={150}>Customer</Column>
            <Column id="issued" allowsSorting allowsResizing defaultWidth={126}>Issued</Column>
            <Column id="status" allowsResizing defaultWidth={112}>Status</Column>
            <Column id="amount" allowsSorting align="end" defaultWidth={104}>Amount</Column>
          </TableHeader>
          <TableBody items={sorted}>
            {(inv) => (
              <Row id={inv.id}>
                <Cell className="font-mono text-xs">{inv.id}</Cell>
                <Cell className="font-medium">{inv.customer}</Cell>
                <Cell className="text-muted-foreground">{new Date(inv.issued).toLocaleDateString("en", { month: "short", day: "numeric", year: "numeric" })}</Cell>
                <Cell><Badge variant={tone[inv.status as keyof typeof tone]} dot>{inv.status}</Badge></Cell>
                <Cell align="end" className="font-medium">{formatCurrency(inv.amount)}</Cell>
              </Row>
            )}
          </TableBody>
        </Table>
      </TableContainer>
      <div className="grid grid-cols-1 gap-6 @xl:grid-cols-2">
        <TableContainer>
          <Table aria-label="Top regions" dense>
            <TableHeader>
              <Column isRowHeader>Region</Column>
              <Column align="end">Seats</Column>
              <Column align="end">Growth</Column>
            </TableHeader>
            <TableBody>
              <Row><Cell>North America</Cell><Cell align="end">4,812</Cell><Cell align="end" className="text-success">+12.4%</Cell></Row>
              <Row><Cell>Europe</Cell><Cell align="end">3,106</Cell><Cell align="end" className="text-success">+8.1%</Cell></Row>
              <Row><Cell>Asia Pacific</Cell><Cell align="end">1,947</Cell><Cell align="end" className="text-destructive">−2.3%</Cell></Row>
            </TableBody>
          </Table>
        </TableContainer>
        <TableContainer>
          <Table aria-label="Pending refunds" dense>
            <TableHeader>
              <Column isRowHeader>Refund</Column>
              <Column align="end">Amount</Column>
            </TableHeader>
            <TableBody emptyState={<div className="py-8 text-center text-sm text-muted-foreground">No pending refunds. Nice work.</div>}>{[]}</TableBody>
          </Table>
        </TableContainer>
      </div>
    </div>
  )
}
`;export{e as default};