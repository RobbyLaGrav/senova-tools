var e=`// SPDX-License-Identifier: MIT
// Copyright (c) 2026 Senova Systems LLC and contributors
import * as React from "react"
import { useDragAndDrop, type Selection } from "react-aria-components"
import { useListData } from "react-stately"
import { Calendar, CreditCard, Database, MessageSquare, Mail } from "@/components/ui/icons"
import { GridList, GridListItem, GridListDescription } from "@/components/ui/grid-list"
import { Badge } from "@/components/ui/badge"
import type { Meta } from "@/lib/meta"

export const meta = {
  title: "Grid List",
  description: "Keyboard-navigable list or tile grid of rich items with checkbox selection, row actions and drag-and-drop reordering.",
  category: "Data Display",
  tags: ["gridlist", "selectable list", "tiles", "cards", "multi select", "reorder", "drag and drop"],
  agent: "Use when users select or act on rich items (integrations, files, templates). \`selectionMode\` adds checkboxes, \`layout='grid'\` + \`columns\` for tiles, \`onAction\` for open, \`dragAndDropHooks\` from useDragAndDrop to reorder. GridListDescription for the second line. For read-only rows use List.",
} satisfies Meta

const INTEGRATIONS = [
  { id: "slack", name: "Slack", desc: "Post deal updates to #sales", icon: MessageSquare, tone: "bg-chart-5/12 text-chart-5", status: "Connected" },
  { id: "gmail", name: "Gmail", desc: "Log emails to contacts automatically", icon: Mail, tone: "bg-destructive/10 text-destructive", status: "Connected" },
  { id: "stripe", name: "Stripe", desc: "Sync MRR and invoices", icon: CreditCard, tone: "bg-info/12 text-info", status: "Needs auth" },
  { id: "calendar", name: "Google Calendar", desc: "Create meetings from deals", icon: Calendar, tone: "bg-success/12 text-success", status: "" },
  { id: "snowflake", name: "Snowflake", desc: "Nightly warehouse export", icon: Database, tone: "bg-chart-2/12 text-chart-2", status: "" },
]

const COVERS = ["from-brand-from/70 to-brand-to/70", "from-chart-2/60 to-chart-3/60", "from-chart-4/70 to-chart-1/60", "from-chart-5/60 to-chart-2/60", "from-chart-3/60 to-chart-4/60", "from-foreground/40 to-foreground/10"]

export default function Example() {
  const [selected, setSelected] = React.useState<Selection>(new Set(["slack", "gmail"]))
  const templates = useListData({
    initialItems: [
      { id: "t1", name: "Q4 board update", meta: "Slides · 14 pages" },
      { id: "t2", name: "Renewal playbook", meta: "Doc · edited 2d ago" },
      { id: "t3", name: "Pricing one-pager", meta: "PDF · 1 page" },
      { id: "t4", name: "Onboarding checklist", meta: "Doc · 9 steps" },
      { id: "t5", name: "Security overview", meta: "PDF · 6 pages" },
      { id: "t6", name: "Case study: Northwind", meta: "Doc · published" },
    ],
  })
  const { dragAndDropHooks } = useDragAndDrop({
    getItems: (keys) => [...keys].map((k) => ({ "text/plain": templates.getItem(k)?.name ?? "" })),
    onReorder(e) {
      if (e.target.dropPosition === "before") templates.moveBefore(e.target.key, e.keys)
      else if (e.target.dropPosition === "after") templates.moveAfter(e.target.key, e.keys)
    },
  })

  return (
    <div className="grid w-[880px] min-w-0 max-w-full grid-cols-1 items-start gap-6 *:min-w-0 @3xl:grid-cols-[1fr_1.15fr]">
      <div className="flex flex-col gap-2">
        <p className="text-sm font-medium">Integrations <span className="font-normal text-muted-foreground">· {selected === "all" ? INTEGRATIONS.length : selected.size} selected</span></p>
        <GridList aria-label="Integrations" items={INTEGRATIONS} selectionMode="multiple" selectedKeys={selected} onSelectionChange={setSelected}>
          {(it) => (
            <GridListItem textValue={it.name}>
              <span className={\`flex size-9 shrink-0 items-center justify-center rounded-lg \${it.tone}\`}>
                <it.icon className="size-[18px]" />
              </span>
              <div className="min-w-0 flex-1">
                <div className="font-medium">{it.name}</div>
                <GridListDescription>{it.desc}</GridListDescription>
              </div>
              {it.status ? <Badge size="sm" variant={it.status === "Connected" ? "success" : "warning"}>{it.status}</Badge> : null}
            </GridListItem>
          )}
        </GridList>
      </div>
      <div className="flex flex-col gap-2">
        <p className="text-sm font-medium">Templates <span className="font-normal text-muted-foreground">· drag to reorder</span></p>
        <GridList aria-label="Templates" layout="grid" columns={3} items={templates.items} selectionMode="single" defaultSelectedKeys={["t2"]} dragAndDropHooks={dragAndDropHooks}>
          {(t) => (
            <GridListItem textValue={t.name}>
              <div aria-hidden className={\`h-20 rounded-lg bg-gradient-to-br \${COVERS[Number(t.id.slice(1)) - 1]}\`} />
              <div className="min-w-0 px-0.5">
                <div className="break-words font-medium">{t.name}</div>
                <GridListDescription className="text-xs">{t.meta}</GridListDescription>
              </div>
            </GridListItem>
          )}
        </GridList>
      </div>
    </div>
  )
}
`;export{e as default};