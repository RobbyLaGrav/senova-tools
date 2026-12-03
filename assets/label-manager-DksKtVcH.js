var e=`// SPDX-License-Identifier: MIT
// Copyright (c) 2026 Senova Systems LLC and contributors
import * as React from "react"
import { LabelManager, LabelPicker, type LabelItem } from "@/components/ui/label-manager"
import type { Meta } from "@/lib/meta"

export const meta = {
  title: "Label Manager",
  description: "Create, recolour, rename and delete coloured labels, and assign them to items from a searchable popover.",
  category: "Inputs",
  tags: ["labels", "tags", "categories", "colour", "issue tracker", "assign", "taxonomy"],
  agent: "LabelManager is the admin list (labels + onLabelsChange, optional usage counts); LabelPicker assigns labels to one item (labels, value ids, onChange, onCreate to allow new ones). Keep the labels array in your store and pass it to both. For free-form tags without colours use TagField.",
} satisfies Meta

const INITIAL: LabelItem[] = [
  { id: "bug", name: "Bug", color: "var(--color-chart-1)" },
  { id: "feature", name: "Feature", color: "var(--color-chart-2)" },
  { id: "design", name: "Design", color: "var(--color-chart-5)" },
  { id: "billing", name: "Billing", color: "var(--color-chart-4)" },
  { id: "perf", name: "Performance", color: "var(--color-chart-3)" },
  { id: "docs", name: "Docs", color: "var(--color-muted-foreground)" },
]

const ISSUES = [
  { id: "ENG-1204", title: "Tax rounding is off by a cent on EU invoices", labels: ["bug", "billing"] },
  { id: "ENG-1211", title: "Dark mode for the onboarding checklist", labels: ["design", "feature"] },
  { id: "ENG-1218", title: "Dashboard takes 4 s to load with 50k rows", labels: ["perf"] },
]

export default function Example() {
  const [labels, setLabels] = React.useState(INITIAL)
  const [assigned, setAssigned] = React.useState<Record<string, string[]>>(Object.fromEntries(ISSUES.map((i) => [i.id, i.labels])))
  const usage: Record<string, number> = {}
  Object.values(assigned).forEach((ids) => ids.forEach((id) => (usage[id] = (usage[id] ?? 0) + 1)))
  const updateLabels = (next: LabelItem[]) => {
    setLabels(next)
    // Deleted labels disappear from every issue.
    const alive = new Set(next.map((l) => l.id))
    setAssigned((a) => Object.fromEntries(Object.entries(a).map(([k, ids]) => [k, ids.filter((id) => alive.has(id))])))
  }
  return (
    <div className="grid w-full max-w-3xl items-start gap-4 @2xl:grid-cols-[1fr_17rem]">
      <div className="flex flex-col rounded-2xl border bg-card shadow-xs">
        <div className="border-b px-4 py-3 text-sm font-semibold tracking-tight">Triage</div>
        <ul className="divide-y">
          {ISSUES.map((i) => (
            <li key={i.id} className="flex flex-col gap-2 px-4 py-3">
              <div className="flex items-baseline gap-2">
                <span className="shrink-0 whitespace-nowrap font-mono text-[11px] text-muted-foreground">{i.id}</span>
                <span className="text-sm font-medium">{i.title}</span>
              </div>
              <LabelPicker
                aria-label={\`Labels for \${i.id}\`}
                labels={labels}
                value={assigned[i.id] ?? []}
                onChange={(ids) => setAssigned((a) => ({ ...a, [i.id]: ids }))}
                onCreate={(l) => setLabels((ls) => [...ls, l])}
              />
            </li>
          ))}
        </ul>
      </div>
      <div className="rounded-2xl border bg-card p-3 shadow-xs">
        <div className="mb-2 flex items-baseline justify-between px-1">
          <span className="text-sm font-semibold tracking-tight">Labels</span>
          <span className="text-xs text-muted-foreground">{labels.length} labels · uses</span>
        </div>
        <LabelManager labels={labels} onLabelsChange={updateLabels} usage={usage} />
      </div>
    </div>
  )
}
`;export{e as default};