var e=`// SPDX-License-Identifier: MIT
// Copyright (c) 2026 Senova Systems LLC and contributors
"use client"
import * as React from "react"
import { CalendarDays, Flame, LayoutGrid, List, Plus, SlidersHorizontal } from "@/components/ui/icons"
import { Kanban, type KanbanColumn, type KanbanItem } from "@/components/ui/kanban"
import { Avatar } from "@/components/ui/avatar"
import { Badge } from "@/components/ui/badge"
import { Button } from "@/components/ui/button"
import { SearchField } from "@/components/ui/search-field"
import { ToggleGroup, ToggleGroupItem } from "@/components/ui/toggle-group"
import { SegmentedControl, SegmentedControlItem } from "@/components/ui/segmented-control"
import { Toaster, toast } from "@/components/ui/toast"
import { Dialog, DialogContent, DialogHeader, DialogTitle, DialogDescription, DialogFooter } from "@/components/ui/dialog"
import { TextField } from "@/components/ui/text-field"
import { NumberField } from "@/components/ui/number-field"
import { Select, SelectItem } from "@/components/ui/select"
import { Form } from "@/components/ui/form"
import { cn, formatCurrency } from "@/lib/utils"
import type { Meta } from "@/lib/meta"

export const meta = {
  title: "Pipeline: drag-and-drop deal board",
  description: "A sales pipeline kanban with weighted stage totals, a forecast strip, owner and search filters, and deal cards you drag between stages.",
  category: "CRM",
  tags: ["crm", "pipeline", "kanban", "deals", "board", "drag and drop", "sales"],
  agent: "Use as /deals. Replace STAGES and DEALS; onItemsChange gives the reordered list with updated columnId, persist it there. Owner and search filters only hide cards.",
  height: 780,
} satisfies Meta

interface Deal extends KanbanItem {
  id: string
  columnId: string
  name: string
  company: string
  value: number
  owner: string
  close: string
  hot?: boolean
  type: "Commercial" | "Residential" | "Post-construction"
}

const STAGES: (KanbanColumn & { probability: number })[] = [
  { id: "lead", title: "New lead", tone: "neutral", probability: 0.1 },
  { id: "qualified", title: "Qualified", tone: "info", probability: 0.25 },
  { id: "proposal", title: "Proposal sent", tone: "violet", probability: 0.5 },
  { id: "negotiation", title: "Negotiation", tone: "warning", probability: 0.75 },
  { id: "won", title: "Won", tone: "success", probability: 1 },
]

const OWNERS = ["Maya Chen", "Diego Alvarez", "Priya Raman", "Tom Becker"]

const DEALS: Deal[] = [
  { id: "d1", columnId: "lead", name: "Nightly janitorial", company: "Lumen Analytics", value: 42000, owner: "Maya Chen", close: "Jan 20", type: "Commercial" },
  { id: "d2", columnId: "lead", name: "Move-out clean, 3 units", company: "Grant & Hale Realty", value: 1350, owner: "Tom Becker", close: "Dec 6", type: "Residential" },
  { id: "d3", columnId: "lead", name: "Gym deep clean", company: "Orbit Fitness", value: 6800, owner: "Priya Raman", close: "Dec 19", type: "Commercial" },
  { id: "d4", columnId: "qualified", name: "Clinic sanitation contract", company: "Northside Vet Clinic", value: 21600, owner: "Tom Becker", close: "Jan 8", type: "Commercial", hot: true },
  { id: "d5", columnId: "qualified", name: "Bi-weekly home clean", company: "Lucas Moreau", value: 3120, owner: "Diego Alvarez", close: "Dec 12", type: "Residential" },
  { id: "d6", columnId: "proposal", name: "Riverside expansion", company: "Brightline Property", value: 18400, owner: "Maya Chen", close: "Dec 15", type: "Commercial", hot: true },
  { id: "d7", columnId: "proposal", name: "New-build handover", company: "Cedar & Stone Builders", value: 9800, owner: "Priya Raman", close: "Dec 22", type: "Post-construction" },
  { id: "d8", columnId: "proposal", name: "Studio weekly", company: "Fieldnote Yoga", value: 7200, owner: "Maya Chen", close: "Jan 5", type: "Commercial" },
  { id: "d9", columnId: "negotiation", name: "2027 renewal — 6 sites", company: "Brightline Property", value: 52800, owner: "Maya Chen", close: "Jan 3", type: "Commercial", hot: true },
  { id: "d10", columnId: "negotiation", name: "Co-working nightly", company: "Halcyon Coworking", value: 31200, owner: "Diego Alvarez", close: "Dec 30", type: "Commercial" },
  { id: "d11", columnId: "won", name: "Dental office weekly", company: "Tidewater Dental", value: 11400, owner: "Diego Alvarez", close: "Nov 21", type: "Commercial" },
  { id: "d12", columnId: "won", name: "Weekly home clean", company: "Sofia Marchetti", value: 4680, owner: "Priya Raman", close: "Nov 18", type: "Residential" },
]

const TYPE_TONE: Record<Deal["type"], string> = {
  Commercial: "bg-info/12 text-info",
  Residential: "bg-success/12 text-success",
  "Post-construction": "bg-warning/18 text-warning-foreground dark:text-warning",
}

function DealCard({ deal }: { deal: Deal }) {
  return (
    <div className="flex flex-col gap-2.5">
      <div className="min-w-0 pr-5">
        <div className="flex items-center gap-1.5">
          <span className="truncate font-medium leading-tight">{deal.name}</span>
          {deal.hot ? <Flame aria-label="Hot deal" className="size-3.5 shrink-0 text-destructive" /> : null}
        </div>
        <div className="truncate text-xs text-muted-foreground">{deal.company}</div>
      </div>
      <div className="flex items-center gap-2">
        <span className="text-base font-semibold tabular-nums tracking-tight">{formatCurrency(deal.value)}</span>
        <span className={cn("rounded px-1.5 py-0.5 text-[10.5px] font-medium", TYPE_TONE[deal.type])}>{deal.type}</span>
      </div>
      <div className="flex items-center justify-between border-t pt-2 text-xs text-muted-foreground">
        <span className="inline-flex items-center gap-1"><CalendarDays className="size-3.5" />{deal.close}</span>
        <Avatar name={deal.owner} size="xs" />
      </div>
    </div>
  )
}

export default function CrmPipelineBoard() {
  const [deals, setDeals] = React.useState(DEALS)
  const [owners, setOwners] = React.useState<Set<string>>(new Set())
  const [query, setQuery] = React.useState("")
  const [view, setView] = React.useState("board")
  const [nd, setNd] = React.useState({ stage: "lead", owner: OWNERS[0]!, type: "Commercial" as Deal["type"], value: 5000 })

  const visible = deals.filter(
    (d) => (owners.size === 0 || owners.has(d.owner)) && (!query || \`\${d.name} \${d.company}\`.toLowerCase().includes(query.toLowerCase())),
  )
  const open = visible.filter((d) => d.columnId !== "won")
  const pipeline = open.reduce((s, d) => s + d.value, 0)
  const weighted = open.reduce((s, d) => s + d.value * (STAGES.find((st) => st.id === d.columnId)?.probability ?? 0), 0)
  const won = visible.filter((d) => d.columnId === "won").reduce((s, d) => s + d.value, 0)

  // Apply drag results to the full list (hidden cards keep their place).
  const onItemsChange = (next: Deal[]) => {
    const moved = new Map(next.map((d) => [d.id, d]))
    const hidden = deals.filter((d) => !moved.has(d.id))
    setDeals([...next, ...hidden])
  }

  return (
    <div className="flex min-h-[780px] flex-col bg-background text-foreground">
      <div className="flex flex-col gap-4 border-b px-4 py-5 sm:px-6">
        <div className="flex flex-wrap items-end justify-between gap-4">
          <div>
            <p className="text-sm text-muted-foreground">Sales pipeline · Q4 FY26</p>
            <h1 className="text-2xl font-semibold tracking-tight">Commercial & residential deals</h1>
          </div>
          <div className="flex items-center gap-2">
            <SegmentedControl aria-label="View" value={view} onChange={setView} size="sm">
              <SegmentedControlItem value="board" icon={<LayoutGrid />} aria-label="Board" />
              <SegmentedControlItem value="list" icon={<List />} aria-label="List" />
            </SegmentedControl>
            <Dialog onOpenChange={(o) => { if (o) setNd({ stage: "lead", owner: OWNERS[0]!, type: "Commercial", value: 5000 }) }}>
              <Button size="sm"><Plus /> New deal</Button>
              <DialogContent size="sm">
                {({ close }) => (
                  <Form
                    className="gap-4"
                    onSubmit={(e) => {
                      e.preventDefault()
                      const f = new FormData(e.currentTarget)
                      const deal: Deal = { id: \`d\${Date.now()}\`, columnId: nd.stage, name: String(f.get("name")).trim(), company: String(f.get("company")).trim() || "New client", value: nd.value, owner: nd.owner, close: String(f.get("close")).trim() || "Dec 31", type: nd.type }
                      setDeals((all) => [deal, ...all])
                      setQuery("")
                      setOwners(new Set())
                      toast.success(\`Deal “\${deal.name}” added\`, { description: \`\${formatCurrency(deal.value)} · \${STAGES.find((s) => s.id === deal.columnId)!.title}\` })
                      close()
                    }}
                  >
                    <DialogHeader>
                      <DialogTitle>New deal</DialogTitle>
                      <DialogDescription>It appears at the top of its stage.</DialogDescription>
                    </DialogHeader>
                    <TextField name="name" label="Deal name" placeholder="Weekly office clean" isRequired autoFocus />
                    <TextField name="company" label="Company or client" placeholder="Riverside Dental" />
                    <div className="grid grid-cols-2 gap-3">
                      <NumberField label="Value" value={nd.value} onChange={(v) => setNd((x) => ({ ...x, value: v }))} minValue={0} step={500} formatOptions={{ style: "currency", currency: "USD", maximumFractionDigits: 0 }} />
                      <TextField name="close" label="Close date" placeholder="Dec 31" />
                    </div>
                    <div className="grid grid-cols-2 gap-3">
                      <Select label="Stage" selectedKey={nd.stage} onSelectionChange={(k) => setNd((x) => ({ ...x, stage: String(k) }))}>
                        {STAGES.map((s) => <SelectItem key={s.id} id={s.id}>{s.title}</SelectItem>)}
                      </Select>
                      <Select label="Owner" selectedKey={nd.owner} onSelectionChange={(k) => setNd((x) => ({ ...x, owner: String(k) }))}>
                        {OWNERS.map((o) => <SelectItem key={o} id={o}>{o}</SelectItem>)}
                      </Select>
                    </div>
                    <Select label="Type" selectedKey={nd.type} onSelectionChange={(k) => setNd((x) => ({ ...x, type: k as Deal["type"] }))}>
                      {(["Commercial", "Residential", "Post-construction"] as const).map((t) => <SelectItem key={t} id={t}>{t}</SelectItem>)}
                    </Select>
                    <DialogFooter>
                      <Button variant="outline" onPress={close}>Cancel</Button>
                      <Button type="submit">Create deal</Button>
                    </DialogFooter>
                  </Form>
                )}
              </DialogContent>
            </Dialog>
          </div>
        </div>

        <dl className="grid grid-cols-2 gap-px overflow-hidden rounded-xl border bg-border sm:grid-cols-4">
          {[
            { label: "Open pipeline", value: formatCurrency(pipeline), note: \`\${open.length} deals\` },
            { label: "Weighted forecast", value: formatCurrency(Math.round(weighted)), note: "by stage probability" },
            { label: "Won this quarter", value: formatCurrency(won), note: "of $140,000 target" },
            { label: "Avg. deal size", value: formatCurrency(Math.round(visible.reduce((s, d) => s + d.value, 0) / Math.max(1, visible.length))), note: "all stages" },
          ].map((s) => (
            <div key={s.label} className="bg-card px-4 py-3">
              <dt className="text-xs text-muted-foreground">{s.label}</dt>
              <dd className="mt-0.5 text-lg font-semibold tabular-nums tracking-tight">{s.value}</dd>
              <dd className="text-xs text-muted-foreground">{s.note}</dd>
            </div>
          ))}
        </dl>

        <div className="flex flex-wrap items-center gap-3">
          <SearchField aria-label="Search deals" placeholder="Search deals…" size="sm" value={query} onChange={setQuery} className="w-full sm:w-64" />
          <ToggleGroup
            aria-label="Filter by owner"
            selectionMode="multiple"
            selectedKeys={owners}
            onSelectionChange={(k) => setOwners(new Set([...k].map(String)))}
            variant="ghost"
          >
            {OWNERS.map((o) => (
              <ToggleGroupItem key={o} id={o} aria-label={o} className="px-1.5">
                <Avatar name={o} size="xs" />
                <span className="hidden md:inline">{o.split(" ")[0]}</span>
              </ToggleGroupItem>
            ))}
          </ToggleGroup>
          <Button variant="ghost" size="sm" className="ml-auto"><SlidersHorizontal /> Display</Button>
        </div>
      </div>

      <div className="min-w-0 flex-1 p-4 sm:p-6">
        {view === "board" ? (
          <Kanban
            columns={STAGES}
            items={visible}
            onItemsChange={onItemsChange}
            getTextValue={(d) => \`\${d.name}, \${d.company}, \${formatCurrency(d.value)}\`}
            renderCard={(d) => <DealCard deal={d} />}
            columnWidth={226}
            columnSummary={(items) => formatCurrency(items.reduce((s, d) => s + d.value, 0))}
            columnFooter={() => (
              <Button variant="ghost" size="sm" className="w-full justify-start text-muted-foreground"><Plus /> Add deal</Button>
            )}
          />
        ) : (
          <div className="overflow-x-auto rounded-xl border">
            <table className="w-full min-w-[640px] text-sm">
              <thead className="bg-muted/50 text-left text-xs text-muted-foreground">
                <tr><th className="px-4 py-2.5 font-medium">Deal</th><th className="px-4 py-2.5 font-medium">Stage</th><th className="px-4 py-2.5 font-medium">Owner</th><th className="px-4 py-2.5 font-medium">Close</th><th className="px-4 py-2.5 text-right font-medium">Value</th></tr>
              </thead>
              <tbody className="divide-y">
                {visible.map((d) => (
                  <tr key={d.id}>
                    <td className="px-4 py-3"><div className="font-medium">{d.name}</div><div className="text-xs text-muted-foreground">{d.company}</div></td>
                    <td className="px-4 py-3"><Badge variant="outline">{STAGES.find((s) => s.id === d.columnId)?.title}</Badge></td>
                    <td className="px-4 py-3"><span className="inline-flex items-center gap-2"><Avatar name={d.owner} size="xs" />{d.owner}</span></td>
                    <td className="px-4 py-3 text-muted-foreground">{d.close}</td>
                    <td className="px-4 py-3 text-right font-medium tabular-nums">{formatCurrency(d.value)}</td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        )}
      </div>
      <Toaster />
    </div>
  )
}
`;export{e as default};