var e=`// SPDX-License-Identifier: MIT
// Copyright (c) 2026 Senova Systems LLC and contributors
import * as React from "react"
import { Archive, Download, Plus, RefreshCw } from "@/components/ui/icons"
import { DataGrid, type DataGridColumn } from "@/components/ui/data-grid"
import { Avatar } from "@/components/ui/avatar"
import { Badge } from "@/components/ui/badge"
import { Button } from "@/components/ui/button"
import { formatCurrency } from "@/lib/utils"
import type { Meta } from "@/lib/meta"

export const meta = {
  title: "Data Grid",
  description: "A complete CRM-grade table: search, sorting, cross-page selection with bulk actions, column visibility, pagination, skeleton loading and empty states.",
  category: "Data Display",
  tags: ["table", "datatable", "grid", "crm", "pagination", "bulk actions", "sort", "filter"],
  agent: "Use for any list of records users search, sort and act on (customers, deals, invoices). Pass \`columns\` ({id, header, cell, value, sortable, width, align}) and \`rows\` with an \`id\`. \`bulkActions(selectedRows, clear)\` renders the selection bar; \`toolbar\` adds right-side buttons; \`loading\` shows skeletons. For a hand-built table use Table instead.",
} satisfies Meta

type Status = "Active" | "Trial" | "Past due" | "Churned"
interface Customer {
  id: string
  name: string
  email: string
  company: string
  plan: "Starter" | "Growth" | "Scale"
  status: Status
  mrr: number
  lastSeen: Date
}

const FIRST = ["Maya", "Jonah", "Priya", "Lucas", "Amara", "Theo", "Sofia", "Kenji", "Elena", "Marcus", "Noor", "Owen", "Isla", "Diego", "Hana", "Felix", "Zara", "Ravi", "Clara", "Mateo", "Ines", "Sam", "Leah", "Tomás"]
const LAST = ["Chen", "Okafor", "Patel", "Moreau", "Lindqvist", "Garcia", "Nakamura", "Rossi", "Haddad", "Novak", "Bennett", "Kowalski", "Silva", "Fischer", "Abara", "Reyes"]
const COMPANIES = ["Northwind", "Lumen Labs", "Halcyon", "Orbit Freight", "Fieldnote", "Acme Robotics", "Brightline", "Copperleaf", "Tidal Health", "Vantage AI", "Kestrel Bank", "Mosaic Studio"]
const STATUSES: Status[] = ["Active", "Active", "Active", "Trial", "Active", "Past due", "Trial", "Churned"]
const PLANS = ["Starter", "Growth", "Scale"] as const

const NOW = Date.UTC(2026, 10, 28, 15, 0)
const CUSTOMERS: Customer[] = Array.from({ length: 46 }, (_, i) => {
  const first = FIRST[(i * 7) % FIRST.length]
  const last = LAST[(i * 5 + 3) % LAST.length]
  const company = COMPANIES[(i * 3) % COMPANIES.length]
  const plan = PLANS[(i * 11) % 3]
  const status = STATUSES[(i * 3 + 1) % STATUSES.length]
  const base = plan === "Starter" ? 49 : plan === "Growth" ? 399 : 1890
  return {
    id: \`cus_\${(1042 + i * 17).toString(36)}\`,
    name: \`\${first} \${last}\`,
    email: \`\${first.toLowerCase()}@\${company.toLowerCase().replace(/[^a-z]/g, "")}.com\`,
    company,
    plan,
    status,
    mrr: status === "Churned" ? 0 : status === "Trial" ? 0 : base + ((i * 137) % 9) * (plan === "Scale" ? 120 : 20),
    lastSeen: new Date(NOW - ((i * 7919) % 2400) * 60_000 * (i % 4 === 0 ? 30 : 1)),
  }
})

const statusVariant = { Active: "success", Trial: "info", "Past due": "warning", Churned: "secondary" } as const

function ago(d: Date) {
  const mins = Math.round((NOW - d.getTime()) / 60_000)
  const rtf = new Intl.RelativeTimeFormat("en", { numeric: "auto", style: "short" })
  if (mins < 60) return rtf.format(-mins, "minute")
  if (mins < 60 * 24) return rtf.format(-Math.round(mins / 60), "hour")
  return rtf.format(-Math.round(mins / 1440), "day")
}

const columns: DataGridColumn<Customer>[] = [
  {
    id: "name",
    header: "Customer",
    sortable: true,
    hideable: false,
    width: 228,
    value: (c) => \`\${c.name} \${c.email}\`,
    cell: (c) => (
      <div className="flex min-w-0 items-center gap-3">
        <Avatar name={c.name} size="sm" />
        <div className="min-w-0">
          <div className="truncate font-medium">{c.name}</div>
          <div className="truncate text-xs text-muted-foreground">{c.email}</div>
        </div>
      </div>
    ),
  },
  { id: "company", header: "Company", sortable: true, cell: (c) => <span className="whitespace-nowrap text-foreground/90">{c.company}</span> },
  { id: "plan", header: "Plan", sortable: true, defaultHidden: false, cell: (c) => <span className="text-muted-foreground">{c.plan}</span> },
  {
    id: "status",
    header: "Status",
    sortable: true,
    cell: (c) => (
      <Badge variant={statusVariant[c.status]} dot>
        {c.status}
      </Badge>
    ),
  },
  { id: "mrr", header: "MRR", sortable: true, align: "end", cell: (c) => <span className="font-medium tabular-nums">{c.mrr ? formatCurrency(c.mrr) : <span className="text-muted-foreground">—</span>}</span> },
  { id: "lastSeen", header: "Last seen", sortable: true, align: "end", searchable: false, cell: (c) => <span className="whitespace-nowrap text-muted-foreground">{ago(c.lastSeen)}</span> },
]

export default function Example() {
  const [rows, setRows] = React.useState(CUSTOMERS)
  const [loading, setLoading] = React.useState(false)
  const added = React.useRef(0)
  // Adds a new customer at the top so the button shows what it does.
  const addCustomer = () => {
    const n = ++added.current
    setRows((r) => [{ ...r[0]!, id: \`new-\${n}\`, name: n === 1 ? "Ines Moreau" : \`New customer \${n}\`, email: n === 1 ? "ines@harborclean.co" : \`customer\${n}@example.com\`, company: "Harbor Clean Co.", mrr: 0, status: "Trial" as (typeof r)[number]["status"] }, ...r])
  }
  const refresh = () => {
    setLoading(true)
    window.setTimeout(() => setLoading(false), 1200)
  }
  return (
    <div className="w-[860px] max-w-full">
      <DataGrid
        aria-label="Customers"
        columns={columns}
        rows={rows}
        defaultPageSize={5}
        pageSizeOptions={[5, 10, 25]}
        defaultSort={{ column: "mrr", direction: "descending" }}
        searchPlaceholder="Search customers…"
        loading={loading}
        toolbar={
          <>
            <Button variant="outline" size="icon-sm" aria-label="Refresh" onPress={refresh}>
              <RefreshCw />
            </Button>
            <Button size="sm" onPress={addCustomer}>
              <Plus /> Add customer
            </Button>
          </>
        }
        bulkActions={(selected, clear) => (
          <>
            <Button size="xs" variant="outline">
              <Download /> Export {selected.length}
            </Button>
            <Button
              size="xs"
              variant="outline"
              className="text-destructive"
              onPress={() => {
                const ids = new Set(selected.map((s) => s.id))
                setRows((r) => r.filter((x) => !ids.has(x.id)))
                clear()
              }}
            >
              <Archive /> Archive
            </Button>
          </>
        )}
      />
    </div>
  )
}
`;export{e as default};