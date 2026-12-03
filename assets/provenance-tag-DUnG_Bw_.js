var e=`// SPDX-License-Identifier: MIT
// Copyright (c) 2026 Senova Systems LLC and contributors
import * as React from "react"
import { Clock, Mail, RefreshCw, Webhook } from "@/components/ui/icons"
import { ProvenanceTag, type ProvenanceKind } from "@/components/ui/provenance-tag"
import { SegmentedControl, SegmentedControlItem } from "@/components/ui/segmented-control"
import type { Meta } from "@/lib/meta"

export const meta = {
  title: "Provenance Tag",
  description: "Who did this and how: a person, the assistant (its own info-coloured mark, never an avatar), an integration or the system, with an optional via and time, and the full story on hover or focus.",
  category: "AI",
  tags: ["attribution", "author", "audit", "activity", "assistant", "ai disclosure", "source", "byline"],
  agent: "Use wherever a record, comment or activity entry needs an author, especially when AI and integrations act alongside people. Set \`kind\` (person | assistant | integration | system), \`name\`, and optionally \`via\`, \`at\` (short time) with \`dateTime\` (ISO, shown in the tooltip), \`icon\` for integrations, \`size\` sm | md and \`appearance\` inline | chip. AssistantMark is exported for other assistant UI.",
} satisfies Meta

type Entry = { id: string; kind: ProvenanceKind; name: string; via?: string; at: string; dateTime: string; icon?: React.ReactNode; text: React.ReactNode }

const ENTRIES: Entry[] = [
  { id: "1", kind: "assistant", name: "Assistant", via: "Priya's email", at: "08:12", dateTime: "2026-11-30T08:12:00", text: <>Moved <b className="font-medium">Harbor & Pine Dental</b> to Won after you accepted the suggestion.</> },
  { id: "2", kind: "person", name: "Dana Ortiz", at: "08:20", dateTime: "2026-11-30T08:20:00", text: <>Added a kickoff call with Priya Nair for Monday at 10:00.</> },
  { id: "3", kind: "integration", name: "QuickBooks sync", icon: <RefreshCw />, at: "09:41", dateTime: "2026-11-30T09:41:00", text: <>Updated payment terms to <b className="font-medium">Net 15</b> and the credit limit to $25,000.</> },
  { id: "4", kind: "person", name: "Marcus Bell", via: "mobile", at: "10:05", dateTime: "2026-11-30T10:05:00", text: <>Uploaded 6 photos from the Westlake walkthrough.</> },
  { id: "5", kind: "assistant", name: "Assistant", via: "rule: overdue > 14 days", at: "11:30", dateTime: "2026-11-30T11:30:00", text: <>Drafted a reminder for invoice <span className="font-mono text-[12px]">INV-2041</span> ($4,820). Waiting for your OK.</> },
  { id: "6", kind: "integration", name: "Gmail", icon: <Mail />, at: "12:02", dateTime: "2026-11-30T12:02:00", text: <>Logged a reply from Jamie Lee to the Oakridge thread.</> },
  { id: "7", kind: "system", name: "Senova", icon: <Clock />, via: "nightly job", at: "00:00", dateTime: "2026-11-30T00:00:00", text: <>Closed 3 stale leads with no activity for 90 days.</> },
]

const FILTERS = { all: "All", person: "People", assistant: "Assistant", integration: "Integrations" } as const
type Filter = keyof typeof FILTERS

export default function Example() {
  const [filter, setFilter] = React.useState<Filter>("all")
  const shown = ENTRIES.filter((e) => filter === "all" || e.kind === filter).sort((a, b) => b.dateTime.localeCompare(a.dateTime))
  const count = (f: Filter) => (f === "all" ? ENTRIES.length : ENTRIES.filter((e) => e.kind === f).length)

  return (
    <div className="flex w-full min-w-0 max-w-3xl flex-col gap-4">
      <dl className="flex flex-wrap gap-x-7 gap-y-3 rounded-xl border bg-card px-4 py-3.5 shadow-xs">
        {([
          ["Person", <ProvenanceTag key="p" kind="person" name="Dana Ortiz" size="md" appearance="chip" at="2m ago" dateTime="2026-11-30T12:10:00" />],
          ["Assistant", <ProvenanceTag key="a" kind="assistant" name="Assistant" size="md" appearance="chip" via="Gmail" />],
          ["Integration", <ProvenanceTag key="i" kind="integration" name="Stripe webhook" icon={<Webhook />} size="md" appearance="chip" />],
          ["System", <ProvenanceTag key="s" kind="system" name="Senova" size="md" appearance="chip" />],
        ] as const).map(([label, tag]) => (
          <div key={label} className="flex min-w-0 max-w-full flex-col items-start gap-1.5">
            <dt className="text-[10.5px] font-medium uppercase tracking-wide text-muted-foreground">{label}</dt>
            <dd className="max-w-full">{tag}</dd>
          </div>
        ))}
      </dl>

      <section aria-label="Activity" className="overflow-hidden rounded-2xl border bg-card shadow-xs">
        <header className="flex flex-wrap items-center gap-3 border-b px-4 py-3">
          <div className="mr-auto">
            <h3 className="text-sm font-semibold tracking-tight">Activity</h3>
            <p className="text-xs text-muted-foreground">Today · {shown.length} {shown.length === 1 ? "entry" : "entries"}</p>
          </div>
          <SegmentedControl size="sm" aria-label="Show activity from" value={filter} onChange={(v) => setFilter(v as Filter)}>
            {(Object.keys(FILTERS) as Filter[]).map((f) => (
              <SegmentedControlItem key={f} value={f}>
                {FILTERS[f]} <span className="tabular-nums text-muted-foreground/80">{count(f)}</span>
              </SegmentedControlItem>
            ))}
          </SegmentedControl>
        </header>
        <ol className="divide-y">
          {shown.map((e) => (
            <li key={e.id} className="animate-fade-in px-4 py-3">
              <p className="text-[13.5px] leading-relaxed">{e.text}</p>
              <ProvenanceTag className="mt-1.5" kind={e.kind} name={e.name} via={e.via} icon={e.icon} at={e.at} dateTime={e.dateTime} />
            </li>
          ))}
        </ol>
      </section>
    </div>
  )
}
`;export{e as default};