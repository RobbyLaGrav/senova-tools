var e=`// SPDX-License-Identifier: MIT
// Copyright (c) 2026 Senova Systems LLC and contributors
import * as React from "react"
import { SortableList } from "@/components/ui/sortable-list"
import { Badge } from "@/components/ui/badge"
import type { Meta } from "@/lib/meta"

export const meta = {
  title: "Sortable List",
  description: "Drag-to-reorder list with grab handles, drop indicators and full keyboard and screen reader reordering.",
  category: "Data Display",
  tags: ["sortable", "reorder", "drag and drop", "dnd", "priority", "ranking", "handles"],
  agent: "Use to let users set an order (priorities, pipeline stages, menu items). Pass \`items\` (with id) + \`onItemsChange\`, \`renderItem\`, \`getTextValue\`; \`numbered\` shows positions. Keyboard: focus the handle, Enter, arrows, Enter. For boards with columns use Kanban.",
} satisfies Meta

const STAGES = [
  { id: "lead", name: "Lead", deals: 42, prob: 10 },
  { id: "qualified", name: "Qualified", deals: 27, prob: 25 },
  { id: "demo", name: "Demo scheduled", deals: 18, prob: 40 },
  { id: "proposal", name: "Proposal", deals: 11, prob: 60 },
  { id: "negotiation", name: "Negotiation", deals: 6, prob: 80 },
  { id: "won", name: "Closed won", deals: 94, prob: 100 },
]

export default function Example() {
  const [stages, setStages] = React.useState(STAGES)
  return (
    <div className="grid w-[720px] max-w-full grid-cols-1 items-start gap-6 @xl:grid-cols-[1.4fr_1fr]">
      <div className="flex flex-col gap-2">
        <div className="flex flex-wrap items-baseline justify-between gap-x-3">
          <p className="text-sm font-medium">Pipeline stages</p>
          <p className="text-xs text-muted-foreground">Drag or use the keyboard to reorder</p>
        </div>
        <SortableList
          aria-label="Pipeline stages"
          items={stages}
          onItemsChange={setStages}
          numbered
          getTextValue={(s) => s.name}
          renderItem={(s) => (
            <>
              <span className="flex-1 truncate font-medium">{s.name}</span>
              <span className="text-xs tabular-nums text-muted-foreground">{s.deals} deals</span>
              <Badge size="sm" variant={s.prob === 100 ? "success" : "secondary"} className="w-11 justify-center tabular-nums">{s.prob}%</Badge>
            </>
          )}
        />
      </div>
      <div className="rounded-xl border bg-muted/30 p-4 text-sm">
        <p className="mb-2 font-medium">Current order</p>
        <ol className="list-inside list-decimal space-y-1 text-muted-foreground">
          {stages.map((s) => <li key={s.id}>{s.name}</li>)}
        </ol>
      </div>
    </div>
  )
}
`;export{e as default};