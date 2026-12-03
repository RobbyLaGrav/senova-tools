var e=`// SPDX-License-Identifier: MIT
// Copyright (c) 2026 Senova Systems LLC and contributors
"use client"
import * as React from "react"
import { QueryBuilder, matchesQuery, type QueryField, type QueryGroup } from "@/components/ui/query-builder"
import { Badge } from "@/components/ui/badge"
import type { Meta } from "@/lib/meta"

export const meta = {
  title: "Query Builder",
  description: "A filter rule builder with type-aware value inputs, AND/OR groups nested one level and a plain-language summary.",
  category: "Forms",
  tags: ["filter", "query", "rules", "conditions", "segment", "advanced search", "and or"],
  agent: "Use for advanced filtering and segments (CRM lists, reports, automations). Pass \`fields\` ({ id, label, type: text|number|date|select, options, format }) and control with \`value\`/\`onChange\`. Filter data with \`matchesQuery(record, query, fields)\`; \`summarizeQuery\` gives the sentence. For a few quick filters use FilterBar instead.",
} satisfies Meta

const SERVICES = [
  { id: "standard", label: "Standard clean" },
  { id: "deep", label: "Deep clean" },
  { id: "office", label: "Office janitorial" },
  { id: "moveout", label: "Move-out" },
]

const FIELDS: QueryField[] = [
  { id: "name", label: "Client", type: "text" },
  { id: "service", label: "Service", type: "select", options: SERVICES },
  { id: "value", label: "Monthly value", type: "number", format: { style: "currency", currency: "USD", maximumFractionDigits: 0 } },
  { id: "nextVisit", label: "Next visit", type: "date" },
  { id: "city", label: "City", type: "text" },
]

const CLIENTS = [
  { name: "Harbor View Dental", service: "office", value: 1850, nextVisit: "2026-12-03", city: "Austin" },
  { name: "Lakeside Offices", service: "office", value: 4800, nextVisit: "2026-12-01", city: "Austin" },
  { name: "Okafor residence", service: "deep", value: 420, nextVisit: "2026-12-05", city: "Round Rock" },
  { name: "Pine & Co. Realty", service: "moveout", value: 650, nextVisit: "2026-12-09", city: "Pflugerville" },
  { name: "Fernhill Bakery", service: "standard", value: 380, nextVisit: "2026-12-02", city: "Austin" },
  { name: "Chen family", service: "standard", value: 260, nextVisit: "2026-12-04", city: "Round Rock" },
  { name: "Bluebonnet Yoga", service: "deep", value: 540, nextVisit: "2026-12-11", city: "Austin" },
  { name: "Riverside Vet Clinic", service: "office", value: 2200, nextVisit: "2026-12-08", city: "Cedar Park" },
  { name: "Park townhome #12", service: "moveout", value: 310, nextVisit: "2026-12-06", city: "Austin" },
]

const INITIAL: QueryGroup = {
  id: "root",
  kind: "group",
  combinator: "and",
  rules: [
    { id: "r1", kind: "rule", field: "value", operator: "gte", value: 400 },
    {
      id: "g1",
      kind: "group",
      combinator: "or",
      rules: [
        { id: "r2", kind: "rule", field: "city", operator: "is", value: "Austin" },
        { id: "r3", kind: "rule", field: "service", operator: "is", value: "deep" },
      ],
    },
  ],
}

export default function Example() {
  const [query, setQuery] = React.useState(INITIAL)
  const matches = CLIENTS.filter((c) => matchesQuery(c, query, FIELDS))
  return (
    <div className="w-full max-w-[860px] rounded-2xl border bg-card p-5 shadow-xs">
      <div className="mb-4 flex items-baseline justify-between gap-3">
        <p className="text-sm font-semibold tracking-tight">Filter clients</p>
        <p className="text-xs tabular-nums text-muted-foreground"><span className="font-semibold text-foreground">{matches.length}</span> of {CLIENTS.length} clients match</p>
      </div>
      <QueryBuilder fields={FIELDS} value={query} onChange={setQuery} />
      <div className="mt-3 flex flex-wrap gap-1.5 border-t pt-3" aria-label="Matching clients">
        {matches.length ? matches.map((c) => <Badge key={c.name} variant="outline" className="animate-fade-in">{c.name}</Badge>) : <span className="text-xs text-muted-foreground">No clients match these filters.</span>}
      </div>
    </div>
  )
}
`;export{e as default};