var e=`// SPDX-License-Identifier: MIT
// Copyright (c) 2026 Senova Systems LLC and contributors
import * as React from "react"
import { CalendarClock, Plus } from "@/components/ui/icons"
import { Kanban, type KanbanColumn } from "@/components/ui/kanban"
import { Avatar } from "@/components/ui/avatar"
import { Button } from "@/components/ui/button"
import { cn, formatCompact, formatCurrency } from "@/lib/utils"
import type { Meta } from "@/lib/meta"

export const meta = {
  title: "Kanban",
  description: "Drag-and-drop board with lanes, counts and totals: move cards between columns or reorder within one, fully keyboard and screen reader accessible.",
  category: "Data Display",
  tags: ["board", "pipeline", "drag and drop", "dnd", "trello", "deals", "crm", "sortable"],
  agent: "Use for pipelines and workflow boards. Pass \`columns\` ({id, title, tone}), \`items\` (each with id and columnId) + \`onItemsChange\`, \`renderCard(item)\` for the body and \`getTextValue(item)\` for accessibility. \`columnSummary(items)\` shows lane totals; \`columnFooter\` adds an Add button. For a single reorderable list use SortableList.",
} satisfies Meta

interface Deal {
  id: string
  columnId: string
  title: string
  company: string
  value: number
  owner: string
  due: string
  hot?: boolean
}

const COLUMNS: KanbanColumn[] = [
  { id: "lead", title: "Lead", tone: "neutral" },
  { id: "qualified", title: "Qualified", tone: "info" },
  { id: "proposal", title: "Proposal", tone: "warning" },
  { id: "won", title: "Won", tone: "success" },
]

const DEALS: Deal[] = [
  { id: "d1", columnId: "lead", title: "Fleet telematics pilot", company: "Orbit Freight", value: 18000, owner: "Maya Chen", due: "Dec 4" },
  { id: "d2", columnId: "lead", title: "Design system rollout", company: "Mosaic Studio", value: 9500, owner: "Theo Garcia", due: "Dec 9" },
  { id: "d3", columnId: "lead", title: "Analytics add-on", company: "Copperleaf", value: 4200, owner: "Priya Patel", due: "Dec 12" },
  { id: "d4", columnId: "qualified", title: "Enterprise SSO upgrade", company: "Kestrel Bank", value: 64000, owner: "Jonah Okafor", due: "Dec 2", hot: true },
  { id: "d5", columnId: "qualified", title: "Clinic scheduling suite", company: "Tidal Health", value: 27500, owner: "Maya Chen", due: "Dec 6" },
  { id: "d6", columnId: "proposal", title: "Annual renewal + 40 seats", company: "Northwind", value: 48000, owner: "Elena Rossi", due: "Nov 30", hot: true },
  { id: "d7", columnId: "proposal", title: "API usage tier", company: "Vantage AI", value: 15600, owner: "Priya Patel", due: "Dec 3" },
  { id: "d8", columnId: "won", title: "Onboarding services", company: "Lumen Labs", value: 12000, owner: "Theo Garcia", due: "Nov 21" },
]

function CompanyMark({ name }: { name: string }) {
  return (
    <span aria-hidden className="flex size-5 items-center justify-center rounded-md bg-gradient-to-br from-brand-from/15 to-brand-to/25 text-[10px] font-semibold text-foreground/80">
      {name[0]}
    </span>
  )
}

export default function Example() {
  const [deals, setDeals] = React.useState(DEALS)
  return (
    <div className="w-[980px] max-w-full">
      <Kanban
        aria-label="Sales pipeline"
        columns={COLUMNS}
        items={deals}
        onItemsChange={setDeals}
        columnWidth={220}
        getTextValue={(d) => \`\${d.title}, \${d.company}, \${formatCurrency(d.value)}\`}
        columnSummary={(items) => formatCurrency(items.reduce((s, d) => s + d.value, 0)).replace(/\\.00$/, "")}
        columnFooter={(col) => (
          <Button
            variant="ghost"
            size="xs"
            className="w-full text-muted-foreground data-[hovered]:bg-background"
            onPress={() =>
              setDeals((list) => [
                ...list,
                { id: \`new-\${list.length + 1}\`, columnId: String(col.id), title: "New deal", company: "Untitled company", value: 0, owner: "Maya Chen", due: "No date" },
              ])
            }
          >
            <Plus /> Add deal
          </Button>
        )}
        renderCard={(d) => (
          <div className="flex flex-col gap-2.5">
            <div className="flex items-center gap-1.5 pr-6 text-xs text-muted-foreground">
              <CompanyMark name={d.company} />
              <span className="truncate">{d.company}</span>
            </div>
            <p className="font-medium leading-snug tracking-tight">{d.title}</p>
            <div className="flex items-center justify-between">
              <span className="text-sm font-semibold tabular-nums">\${formatCompact(d.value)}</span>
              <div className="flex items-center gap-2">
                <span className={cn("flex items-center gap-1 text-xs", d.hot ? "text-destructive" : "text-muted-foreground")}>
                  <CalendarClock className="size-3.5" /> {d.due}
                </span>
                <Avatar name={d.owner} size="xs" />
              </div>
            </div>
          </div>
        )}
      />
    </div>
  )
}
`;export{e as default};