var e=`// SPDX-License-Identifier: MIT
// Copyright (c) 2026 Senova Systems LLC and contributors
import * as React from "react"
import { Avatar } from "@/components/ui/avatar"
import { Badge } from "@/components/ui/badge"
import { ChangePreview, summarizeChanges, type FieldChange } from "@/components/ui/change-preview"
import { Switch } from "@/components/ui/switch"
import { cn } from "@/lib/utils"
import type { Meta } from "@/lib/meta"

export const meta = {
  title: "Change Preview",
  description: "A compact list of field changes: the old value struck through, an arrow and the new value tinted by tone, with added and removed rows and a summary line, inline or stacked.",
  category: "AI",
  tags: ["diff", "changes", "before after", "field changes", "assistant", "review", "audit", "update"],
  agent: "Use to show exactly what an update will change before (or after) it is applied: assistant suggestions, sync conflicts, bulk edits, audit entries. Pass \`changes\` ({ field, from, to, tone }); omit \`from\` for an added row and \`to\` for a removed one. \`variant\` is inline (one wrapping line, for cards and footers) or stacked (a small table). \`summary\` takes text or \`true\` for an automatic count. For code or text diffs use DiffViewer.",
} satisfies Meta

type Customer = { terms: string; limit: string; email: string; tax: string | null; tags: string[] }
const BEFORE: Customer = { terms: "Net 30", limit: "$15,000", email: "ap@lakesideoffices.com", tax: "TX-88-1043", tags: ["Commercial"] }
const AFTER: Customer = { terms: "Net 15", limit: "$25,000", email: "billing@lakesideoffices.com", tax: null, tags: ["Commercial", "Priority"] }
const CHANGES: FieldChange[] = [
  { field: "Payment terms", from: "Net 30", to: "Net 15", tone: "positive" },
  { field: "Credit limit", from: "$15,000", to: "$25,000", tone: "positive" },
  { field: "Billing email", from: "ap@lakesideoffices.com", to: "billing@lakesideoffices.com" },
  { field: "Tax exemption", from: "TX-88-1043" },
  { field: "Tag", to: "Priority" },
]

const PRICE: FieldChange[] = [
  { field: "Unit price", from: "$42.00", to: "$46.50", tone: "negative" },
  { field: "Margin", from: "31%", to: "28%", tone: "negative" },
  { field: "Lead time", from: "5 days", to: "3 days", tone: "positive" },
]

export default function Example() {
  const [applied, setApplied] = React.useState(false)
  const c = applied ? AFTER : BEFORE
  const changed = (k: keyof Customer) => applied && BEFORE[k] !== AFTER[k]

  return (
    <div className="flex w-full min-w-0 max-w-3xl flex-col gap-6">
      <div className="grid items-start gap-4 @2xl:grid-cols-[minmax(0,1fr)_15rem]">
        <section aria-label="Proposed update" className="min-w-0">
          <div className="mb-2.5 flex flex-wrap items-center justify-between gap-x-4 gap-y-2">
            <div className="min-w-0">
              <h3 className="text-sm font-semibold tracking-tight">Update from QuickBooks</h3>
              <p className="text-xs text-muted-foreground">Lakeside Offices · synced 09:41</p>
            </div>
            <Switch size="sm" isSelected={applied} onChange={setApplied}>Apply to record</Switch>
          </div>
          <ChangePreview
            changes={CHANGES}
            className={cn("transition-opacity duration-300", applied && "[&_dl]:opacity-60")}
            summary={applied ? \`Applied \${CHANGES.length} updates to Lakeside Offices.\` : \`\${summarizeChanges(CHANGES)} · nothing changes until you apply\`}
          />
        </section>

        <aside aria-label="Customer record" className="rounded-2xl border bg-card p-4 text-[13px] shadow-xs">
          <div className="flex items-center gap-2.5">
            <Avatar name="Lakeside Offices" shape="square" size="sm" />
            <div className="min-w-0 leading-tight">
              <p className="truncate font-semibold">Lakeside Offices</p>
              <p className="text-xs text-muted-foreground">Customer since 2023</p>
            </div>
          </div>
          <dl className="mt-4 space-y-2.5">
            <Row label="Terms" hl={changed("terms")}>{c.terms}</Row>
            <Row label="Credit limit" hl={changed("limit")}><span className="tabular-nums">{c.limit}</span></Row>
            <Row label="Billing email" hl={changed("email")}><span className="break-all">{c.email}</span></Row>
            <Row label="Tax exemption" hl={changed("tax")}>{c.tax ?? <span className="text-muted-foreground">None</span>}</Row>
            <Row label="Tags" hl={applied}>
              <span className="flex flex-wrap gap-1">{c.tags.map((t) => <Badge key={t} size="sm" variant={t === "Priority" ? "info" : "secondary"}>{t}</Badge>)}</span>
            </Row>
          </dl>
        </aside>
      </div>

      <section aria-label="Inline variant" className="rounded-xl border bg-card px-4 py-3">
        <p className="mb-2 text-[13px]"><span className="font-medium">Supplier price change</span> <span className="text-muted-foreground">· Microfiber mop heads, case of 50</span></p>
        <ChangePreview variant="inline" changes={PRICE} />
      </section>
    </div>
  )
}

function Row({ label, hl, children }: { label: string; hl: boolean; children: React.ReactNode }) {
  return (
    <div className="grid gap-0.5">
      <dt className="text-xs text-muted-foreground">{label}</dt>
      <dd className={cn("-mx-1.5 rounded-md px-1.5 py-0.5 transition-colors duration-500", hl && "bg-success/10")}>{children}</dd>
    </div>
  )
}
`;export{e as default};