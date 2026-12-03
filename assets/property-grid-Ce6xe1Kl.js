var e=`// SPDX-License-Identifier: MIT
// Copyright (c) 2026 Senova Systems LLC and contributors
import { useState } from "react"
import { Avatar } from "@/components/ui/avatar"
import { Building2, Calendar, CircleDollarSign, Crown, Globe, Hash, History, Mail, Phone, Tag, Users, Workflow } from "@/components/ui/icons"
import { PropertyGrid, formatPropertyValue, type PropertyDefinition, type PropertyValue } from "@/components/ui/property-grid"
import { SegmentedControl, SegmentedControlItem } from "@/components/ui/segmented-control"
import type { Meta } from "@/lib/meta"

export const meta = {
  title: "Property Grid",
  description: "An editable key/value panel for record details with the right inline editor per type (text, number, currency, date, select, tags, URL, email, phone, boolean), validation, read-only rows, copy buttons and a save flash.",
  category: "Data Display",
  tags: ["properties", "key value", "record", "crm", "inline edit", "details panel", "inspector", "fields"],
  agent: "Use for the details panel of a record (company, contact, deal, ticket) where people fix one field at a time. Pass \`properties\` ({ id, label, type, value, options?, currency?, readOnly?, validate? }) and handle \`onChange(id, value, previous)\`; \`density=\\"compact\\"\` for narrow side panels. For multi-field forms that submit together use Form; for a single title use InlineEdit.",
} satisfies Meta

const PROPERTIES: PropertyDefinition[] = [
  { id: "domain", label: "Website", type: "url", value: "https://halcyonrobotics.com", icon: <Globe /> },
  { id: "email", label: "Billing email", type: "email", value: "ap@halcyonrobotics.com", icon: <Mail /> },
  { id: "phone", label: "Phone", type: "phone", value: "+1 (415) 555-0142", icon: <Phone /> },
  { id: "arr", label: "Annual revenue", type: "currency", value: 14500000, currency: "USD", icon: <CircleDollarSign /> },
  {
    id: "employees",
    label: "Employees",
    type: "number",
    value: 320,
    icon: <Users />,
    validate: (v) => (typeof v === "number" && (v < 1 || !Number.isInteger(v)) ? "Use a whole number above 0" : null),
  },
  {
    id: "stage",
    label: "Lifecycle stage",
    type: "select",
    value: "customer",
    icon: <Workflow />,
    options: [
      { id: "lead", label: "Lead", tone: "secondary" },
      { id: "opportunity", label: "Opportunity", tone: "info" },
      { id: "customer", label: "Customer", tone: "success" },
      { id: "at-risk", label: "At risk", tone: "warning" },
      { id: "churned", label: "Churned", tone: "destructive" },
    ],
  },
  {
    id: "tags",
    label: "Tags",
    type: "multiselect",
    value: ["enterprise", "hardware"],
    icon: <Tag />,
    options: [
      { id: "enterprise", label: "Enterprise", tone: "secondary" },
      { id: "hardware", label: "Hardware", tone: "info" },
      { id: "partner", label: "Partner", tone: "success" },
      { id: "security-review", label: "Security review", tone: "warning" },
      { id: "emea", label: "EMEA", tone: "secondary" },
    ],
  },
  { id: "renewal", label: "Renewal date", type: "date", value: "2027-03-14", icon: <Calendar /> },
  { id: "priority", label: "Priority account", type: "boolean", value: true, icon: <Crown /> },
  { id: "account", label: "Account ID", type: "text", value: "acc_7Hq2Xk91", readOnly: true, copyable: true, icon: <Hash /> },
]

interface Change {
  id: number
  label: string
  from: string
  to: string
  at: Date
}

export default function Example() {
  const [density, setDensity] = useState("comfortable")
  const [changes, setChanges] = useState<Change[]>([])

  const record = (id: string, value: PropertyValue, previous: PropertyValue, p: PropertyDefinition) => {
    setChanges((c) => [{ id: Date.now(), label: p.label, from: formatPropertyValue(p, previous) || "Empty", to: formatPropertyValue(p, value) || "Empty", at: new Date() }, ...c].slice(0, 6))
  }

  return (
    <div className="@container w-[880px] max-w-full">
      <div className="grid grid-cols-1 items-start gap-4 @2xl:grid-cols-[minmax(0,1.25fr)_minmax(0,1fr)]">
        <section className="rounded-xl border bg-card p-3 shadow-xs" aria-label="Halcyon Robotics details">
          <div className="mb-2 flex flex-wrap items-center justify-between gap-3 px-2 pt-1">
            <div className="flex min-w-0 items-center gap-3">
              <Avatar name="Halcyon Robotics" shape="square" size="sm" />
              <div className="min-w-0">
                <h3 className="truncate text-sm font-semibold tracking-tight">Halcyon Robotics</h3>
                <p className="flex items-center gap-1 text-xs text-muted-foreground">
                  <Building2 aria-hidden className="size-3" /> Company · Owned by Priya Raman
                </p>
              </div>
            </div>
            <SegmentedControl aria-label="Density" size="sm" value={density} onChange={setDensity}>
              <SegmentedControlItem value="comfortable">Comfortable</SegmentedControlItem>
              <SegmentedControlItem value="compact">Compact</SegmentedControlItem>
            </SegmentedControl>
          </div>
          <PropertyGrid properties={PROPERTIES} density={density as "comfortable" | "compact"} onChange={record} />
        </section>

        <section className="rounded-xl border bg-card shadow-xs" aria-label="Changes">
          <div className="flex items-center justify-between border-b px-4 py-3">
            <h3 className="flex items-center gap-2 text-sm font-semibold tracking-tight">
              <History aria-hidden className="size-4 text-muted-foreground" /> Changes
            </h3>
            <span className="text-xs tabular-nums text-muted-foreground">{changes.length ? \`\${changes.length} this session\` : "None yet"}</span>
          </div>
          {changes.length ? (
            <ol className="flex flex-col divide-y" aria-live="polite">
              {changes.map((c) => (
                <li key={c.id} className="flex animate-fade-in flex-col gap-1 px-4 py-2.5 text-[13px]">
                  <div className="flex items-center justify-between gap-2">
                    <span className="font-medium">{c.label}</span>
                    <time className="text-[11px] tabular-nums text-muted-foreground">{c.at.toLocaleTimeString(undefined, { hour: "numeric", minute: "2-digit", second: "2-digit" })}</time>
                  </div>
                  <div className="flex min-w-0 flex-wrap items-center gap-1.5 text-muted-foreground">
                    <span className="truncate line-through decoration-muted-foreground/50">{c.from}</span>
                    <span aria-hidden>→</span>
                    <span className="truncate text-foreground">{c.to}</span>
                  </div>
                </li>
              ))}
            </ol>
          ) : (
            <p className="px-4 py-8 text-center text-[13px] text-muted-foreground">
              Click a value, change it and press Enter.
              <br />
              Each saved edit is logged here.
            </p>
          )}
        </section>
      </div>
    </div>
  )
}
`;export{e as default};