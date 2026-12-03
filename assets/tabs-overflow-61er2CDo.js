var e=`// SPDX-License-Identifier: MIT
// Copyright (c) 2026 Senova Systems LLC and contributors
import * as React from "react"
import { useMove } from "react-aria"
import { TabsOverflow, type OverflowTab, type TabsOverflowVariant } from "@/components/ui/tabs-overflow"
import { Slider } from "@/components/ui/slider"
import { SegmentedControl, SegmentedControlItem } from "@/components/ui/segmented-control"
import { Avatar } from "@/components/ui/avatar"
import { Badge } from "@/components/ui/badge"
import { Activity, Briefcase, CreditCard, FileText, GripVertical, LayoutGrid, ListChecks, Mail, Settings, StickyNote, Users } from "@/components/ui/icons"
import type { Meta } from "@/lib/meta"

export const meta = {
  title: "Tabs Overflow",
  description: "Tabs that measure themselves and tuck the ones that don't fit into a More menu, always keeping the selected tab in view, with counts and underline or pill styles.",
  category: "Navigation",
  tags: ["tabs", "overflow", "more menu", "priority navigation", "responsive tabs", "record page", "resize observer"],
  agent:
    "Use for record pages and settings with more tabs than fit at every width (CRM records, project pages). \`<TabsOverflow items={[{ id, label, icon, count }]} selectedKey onSelectionChange variant=\\"underline\\" | \\"pills\\">{(item) => panel}</TabsOverflow>\`. It watches its own width with ResizeObserver, so it works in resizable panels. Choosing a tab from More swaps it into the row. For five or fewer short tabs use Tabs; for long scrolling pages use Anchor Nav.",
} satisfies Meta

const TABS: OverflowTab[] = [
  { id: "overview", label: "Overview", icon: <LayoutGrid /> },
  { id: "activity", label: "Activity", icon: <Activity />, count: 12 },
  { id: "deals", label: "Deals", icon: <Briefcase />, count: 3 },
  { id: "people", label: "People", icon: <Users />, count: 8 },
  { id: "files", label: "Files", icon: <FileText />, count: 24 },
  { id: "invoices", label: "Invoices", icon: <CreditCard />, count: 2 },
  { id: "tasks", label: "Tasks", icon: <ListChecks />, count: 5 },
  { id: "notes", label: "Notes", icon: <StickyNote /> },
  { id: "emails", label: "Emails", icon: <Mail />, count: 41 },
  { id: "settings", label: "Settings", icon: <Settings /> },
]

const PANELS: Record<string, { lead: string; rows: [string, string][] }> = {
  overview: { lead: "Freight forwarder, 140 staff, customer since March 2024.", rows: [["Annual value", "$186,400"], ["Health", "Strong, NPS 61"], ["Owner", "Priya Raman"]] },
  activity: { lead: "12 events in the last 7 days.", rows: [["Today 09:42", "Marcus replied to the renewal quote"], ["Yesterday", "Call with Ines, 24 min"], ["Mon", "Opened the Q4 pricing deck 3 times"]] },
  deals: { lead: "3 open deals worth $92,000.", rows: [["Fleet tracking renewal", "$54,000 · Negotiation"], ["Customs add-on", "$26,000 · Proposal"], ["EU warehouse pilot", "$12,000 · Discovery"]] },
  people: { lead: "8 contacts, 3 decision makers.", rows: [["Marcus Lindqvist", "Head of Operations"], ["Ines Duarte", "Finance Director"], ["Tomás Varga", "IT Lead"]] },
  files: { lead: "24 files, 3 shared this month.", rows: [["MSA-2024-signed.pdf", "1.2 MB"], ["Q4-pricing-deck.key", "8.4 MB"], ["Security-questionnaire.xlsx", "220 KB"]] },
  invoices: { lead: "2 invoices due, none overdue.", rows: [["INV-2041", "$15,500 · due Dec 4"], ["INV-2038", "$15,500 · paid Nov 4"], ["INV-2031", "$15,500 · paid Oct 3"]] },
  tasks: { lead: "5 open tasks, 1 due today.", rows: [["Send revised quote", "Today · Priya"], ["Book onsite in Rotterdam", "Dec 2 · Priya"], ["Check SSO requirements", "Dec 6 · Tomás"]] },
  notes: { lead: "Pinned: renewal hinges on the customs add-on.", rows: [["Nov 26", "Budget approved for 2027, pending CFO sign-off"], ["Nov 12", "Wants quarterly business reviews"], ["Oct 30", "Prefers email over calls"]] },
  emails: { lead: "41 emails in this thread history.", rows: [["Re: Renewal quote", "Marcus · 09:42"], ["Invoice INV-2041", "Billing · Nov 27"], ["Rotterdam visit", "Ines · Nov 25"]] },
  settings: { lead: "Record settings for Halcyon Logistics.", rows: [["Visibility", "Sales team"], ["Currency", "EUR"], ["Sync", "Gmail, Xero"]] },
}

export default function Example() {
  const [width, setWidth] = React.useState(100)
  const [variant, setVariant] = React.useState<TabsOverflowVariant>("underline")
  const [tab, setTab] = React.useState("overview")
  const stageRef = React.useRef<HTMLDivElement>(null)
  const clamp = (v: number) => Math.round(Math.min(100, Math.max(40, v)))
  const { moveProps } = useMove({
    onMove(e) {
      const w = stageRef.current?.clientWidth ?? 800
      setWidth((v) => Math.min(100, Math.max(40, v + (e.deltaX / w) * 100 * (e.pointerType === "keyboard" ? 5 : 1))))
    },
    onMoveEnd() {
      setWidth((v) => clamp(v))
    },
  })

  return (
    <div className="flex w-[860px] max-w-full flex-col gap-4">
      <div className="flex flex-wrap items-end gap-x-6 gap-y-3">
        <Slider label="Container width" value={width} onChange={(v) => setWidth(v as number)} minValue={40} maxValue={100} formatValue={(v) => \`\${Math.round(v)}%\`} className="w-56 max-w-full" />
        <SegmentedControl aria-label="Tab style" size="sm" value={variant} onChange={(v) => setVariant(v as TabsOverflowVariant)}>
          <SegmentedControlItem value="underline">Underline</SegmentedControlItem>
          <SegmentedControlItem value="pills">Pills</SegmentedControlItem>
        </SegmentedControl>
      </div>

      <div ref={stageRef} className="relative rounded-2xl bg-muted/50 p-2 ring-1 ring-border/60 ring-inset">
        <section
          className="relative min-w-0 rounded-xl border bg-card shadow-xs"
          style={{ width: \`\${width}%\` }}
        >
          <header className="flex flex-wrap items-center gap-3 px-5 pt-5">
            <Avatar name="Halcyon Logistics" shape="square" size="lg" />
            <div className="min-w-0 flex-1">
              <h3 className="truncate font-semibold tracking-tight">Halcyon Logistics</h3>
              <p className="truncate text-sm text-muted-foreground">Rotterdam, NL · halcyon-logistics.eu</p>
            </div>
            <Badge variant="success" dot>Customer</Badge>
          </header>
          <div className="px-3 pt-3">
            <TabsOverflow items={TABS} variant={variant} selectedKey={tab} onSelectionChange={setTab} aria-label="Halcyon Logistics record" listClassName={variant === "pills" ? "pb-1" : undefined}>
              {(item) => {
                const p = PANELS[item.id]!
                return (
                  <div className="px-2 pb-5 pt-1">
                    <p className="text-sm text-muted-foreground">{p.lead}</p>
                    <dl className="mt-3 divide-y rounded-lg border">
                      {p.rows.map(([k, v]) => (
                        <div key={k} className="flex flex-wrap items-baseline justify-between gap-x-4 gap-y-0.5 px-3 py-2.5 text-sm">
                          <dt className="font-medium">{k}</dt>
                          <dd className="text-muted-foreground">{v}</dd>
                        </div>
                      ))}
                    </dl>
                  </div>
                )
              }}
            </TabsOverflow>
          </div>
          <div
            {...moveProps}
            role="slider"
            tabIndex={0}
            aria-label="Resize record panel"
            aria-valuemin={40}
            aria-valuemax={100}
            aria-valuenow={Math.round(width)}
            aria-valuetext={\`\${Math.round(width)}% wide\`}
            className="absolute -right-2 top-1/2 flex h-12 w-4 -translate-y-1/2 cursor-ew-resize touch-none items-center justify-center rounded-md border bg-background text-muted-foreground shadow-sm outline-none transition-colors hover:text-foreground focus-visible:ring-2 focus-visible:ring-ring"
          >
            <GripVertical className="size-3.5" />
          </div>
        </section>
      </div>
      <p className="text-xs text-muted-foreground">Drag the handle or the slider: tabs that no longer fit move into More, and the one you're on always stays in the row.</p>
    </div>
  )
}
`;export{e as default};