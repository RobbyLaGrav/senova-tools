var e=`// SPDX-License-Identifier: MIT
// Copyright (c) 2026 Senova Systems LLC and contributors
"use client"
import * as React from "react"
import { Copy, Filter, Lock, MoreHorizontal, Pin, Plus, Search, Send, Trash2, Users, Zap } from "@/components/ui/icons"
import { Sparkline } from "@/components/ui/stat"
import { AvatarGroup } from "@/components/ui/avatar"
import { Badge } from "@/components/ui/badge"
import { Button } from "@/components/ui/button"
import { SearchField } from "@/components/ui/search-field"
import { Tabs, TabList, Tab } from "@/components/ui/tabs"
import { TextField } from "@/components/ui/text-field"
import { Select, SelectItem } from "@/components/ui/select"
import { Dialog, DialogContent, DialogHeader, DialogTitle, DialogDescription, DialogFooter } from "@/components/ui/dialog"
import { MenuTrigger, MenuPopover, Menu, MenuItem, MenuSeparator } from "@/components/ui/menu"
import { cn } from "@/lib/utils"
import type { Meta } from "@/lib/meta"

export const meta = {
  title: "Segments: saved views with criteria chips",
  description: "Saved CRM segments as rows with live counts, 30-day trend, readable criteria chips, owners and a builder dialog to create a new segment.",
  category: "CRM",
  tags: ["crm", "segments", "saved views", "lists", "audiences", "filters", "smart lists"],
  agent: "Use as /segments or /lists. Replace SEGMENTS; each criterion is { field, op, value }. The create dialog adds a segment locally; persist it and compute counts server-side.",
  height: 820,
} satisfies Meta

interface Criterion { field: string; op: string; value: string }
interface Segment {
  id: string
  name: string
  description: string
  count: number
  trend: number[]
  criteria: Criterion[]
  owners: string[]
  kind: "dynamic" | "static"
  shared: boolean
  pinned?: boolean
  usedIn?: string
}

const SEGMENTS: Segment[] = [
  { id: "s1", name: "Recurring residential", description: "Active weekly or bi-weekly home clients", count: 482, trend: [410, 418, 430, 441, 452, 460, 471, 482], criteria: [{ field: "Status", op: "is", value: "Customer" }, { field: "Service", op: "is any of", value: "Weekly, Bi-weekly" }, { field: "Type", op: "is", value: "Residential" }], owners: ["Priya Raman", "Maya Chen"], kind: "dynamic", shared: true, pinned: true, usedIn: "Holiday schedule email" },
  { id: "s2", name: "Commercial renewals in 60 days", description: "Contracts ending before Jan 31", count: 17, trend: [9, 11, 12, 12, 14, 15, 16, 17], criteria: [{ field: "Contract end", op: "within", value: "60 days" }, { field: "Type", op: "is", value: "Commercial" }], owners: ["Maya Chen"], kind: "dynamic", shared: true, pinned: true },
  { id: "s3", name: "Hot leads, uncontacted", description: "Score ≥ 80, no reply logged", count: 9, trend: [14, 12, 15, 11, 10, 12, 8, 9], criteria: [{ field: "Lead score", op: "≥", value: "80" }, { field: "Last contacted", op: "is", value: "never" }], owners: ["Diego Alvarez", "Tom Becker"], kind: "dynamic", shared: true, usedIn: "Round-robin assignment" },
  { id: "s4", name: "At-risk accounts", description: "2+ re-cleans or a complaint in 30 days", count: 6, trend: [3, 4, 4, 6, 5, 7, 6, 6], criteria: [{ field: "Re-cleans (30d)", op: "≥", value: "2" }, { field: "or Ticket tag", op: "is", value: "complaint" }], owners: ["Tom Becker"], kind: "dynamic", shared: false },
  { id: "s5", name: "Move-out referrals — realtors", description: "Agents who have referred a move-out clean", count: 38, trend: [22, 24, 27, 29, 31, 33, 36, 38], criteria: [{ field: "Title", op: "contains", value: "Realtor" }, { field: "Referrals", op: "≥", value: "1" }], owners: ["Priya Raman"], kind: "dynamic", shared: true },
  { id: "s6", name: "Spring deep-clean 2026 attendees", description: "Imported from the March promo list", count: 214, trend: [214, 214, 214, 214, 214, 214, 214, 214], criteria: [{ field: "Imported from", op: "is", value: "spring-promo.csv" }], owners: ["Maya Chen"], kind: "static", shared: false },
]

const FIELDS = ["Status", "Type", "Service", "Lead score", "City", "Last contacted"]

export default function CrmSegments() {
  const [segments, setSegments] = React.useState(SEGMENTS)
  const [tab, setTab] = React.useState("all")
  const [query, setQuery] = React.useState("")
  const [draftName, setDraftName] = React.useState("Westlake homes, no visit in 45d")
  const [draftField, setDraftField] = React.useState("City")
  const [draftValue, setDraftValue] = React.useState("Westlake Hills")

  const shown = segments.filter(
    (s) => (tab === "all" || (tab === "pinned" ? s.pinned : tab === "mine" ? s.owners.includes("Maya Chen") : s.kind === "static")) && s.name.toLowerCase().includes(query.toLowerCase()),
  )

  return (
    <div className="min-h-[820px] bg-background text-foreground">
      <div className="mx-auto max-w-6xl px-4 py-8 sm:px-6 lg:px-8">
        <div className="flex flex-wrap items-end justify-between gap-4">
          <div>
            <h1 className="text-2xl font-semibold tracking-tight">Segments</h1>
            <p className="mt-1 text-sm text-muted-foreground">Saved views that update as your contacts change. Use them in emails, automations and reports.</p>
          </div>
          <Dialog>
            <Button size="sm"><Plus /> New segment</Button>
            <DialogContent size="md">
              {({ close }) => (
                <>
                  <DialogHeader>
                    <DialogTitle>New segment</DialogTitle>
                    <DialogDescription>Contacts matching all conditions are included automatically.</DialogDescription>
                  </DialogHeader>
                  <TextField label="Name" value={draftName} onChange={setDraftName} />
                  <div className="rounded-xl border bg-muted/30 p-3">
                    <div className="mb-2 text-xs font-medium text-muted-foreground">Where</div>
                    <div className="grid gap-2 sm:grid-cols-[1fr_auto_1fr] sm:items-center">
                      <Select aria-label="Field" selectedKey={draftField} onSelectionChange={(k) => setDraftField(String(k))}>
                        {FIELDS.map((f) => <SelectItem key={f} id={f}>{f}</SelectItem>)}
                      </Select>
                      <span className="text-center text-sm text-muted-foreground">is</span>
                      <TextField aria-label="Value" value={draftValue} onChange={setDraftValue} />
                    </div>
                    <Button variant="ghost" size="xs" className="mt-2"><Plus /> Add condition</Button>
                  </div>
                  <p className="flex items-center gap-1.5 text-sm text-muted-foreground"><Users className="size-4" /> About <b className="font-semibold text-foreground">63 contacts</b> match right now</p>
                  <DialogFooter>
                    <Button variant="outline" onPress={close}>Cancel</Button>
                    <Button
                      isDisabled={!draftName.trim()}
                      onPress={() => {
                        setSegments((s) => [{ id: \`s\${Date.now()}\`, name: draftName.trim(), description: "Created just now", count: 63, trend: [51, 54, 55, 57, 58, 60, 61, 63], criteria: [{ field: draftField, op: "is", value: draftValue }], owners: ["Maya Chen"], kind: "dynamic", shared: false, pinned: true }, ...s])
                        setTab("all")
                        close()
                      }}
                    >
                      Create segment
                    </Button>
                  </DialogFooter>
                </>
              )}
            </DialogContent>
          </Dialog>
        </div>

        <div className="mt-6 flex flex-wrap items-center justify-between gap-3">
          <Tabs selectedKey={tab} onSelectionChange={(k) => setTab(String(k))}>
            <TabList aria-label="Segment filter">
              <Tab id="all" count={segments.length}>All</Tab>
              <Tab id="pinned" icon={<Pin />}>Pinned</Tab>
              <Tab id="mine">Mine</Tab>
              <Tab id="static">Static lists</Tab>
            </TabList>
          </Tabs>
          <SearchField aria-label="Search segments" placeholder="Search segments" size="sm" value={query} onChange={setQuery} className="w-full sm:w-56" />
        </div>

        <ul className="mt-4 flex flex-col gap-3">
          {shown.map((s) => {
            const delta = s.trend[s.trend.length - 1]! - s.trend[0]!
            return (
              <li key={s.id} className="group grid gap-4 rounded-xl border bg-card p-4 transition-colors hover:border-foreground/15 md:grid-cols-[minmax(0,1fr)_140px_120px_auto] md:items-center">
                <div className="min-w-0">
                  <div className="flex flex-wrap items-center gap-2">
                    <span className={cn("flex size-7 items-center justify-center rounded-lg [&_svg]:size-3.5", s.kind === "dynamic" ? "bg-primary/10 text-primary" : "bg-muted text-muted-foreground")}>
                      {s.kind === "dynamic" ? <Zap /> : <Filter />}
                    </span>
                    <h2 className="font-medium">{s.name}</h2>
                    {s.pinned ? <Pin aria-label="Pinned" className="size-3.5 fill-current text-muted-foreground" /> : null}
                    {!s.shared ? <Badge size="sm" variant="outline"><Lock /> Private</Badge> : null}
                    {s.usedIn ? <Badge size="sm" variant="info"><Send /> {s.usedIn}</Badge> : null}
                  </div>
                  <p className="mt-1 text-sm text-muted-foreground">{s.description}</p>
                  <div className="mt-2.5 flex flex-wrap gap-1.5">
                    {s.criteria.map((c, i) => (
                      <span key={i} className="inline-flex items-center gap-1 rounded-md border bg-muted/40 px-2 py-0.5 text-xs">
                        <span className="text-muted-foreground">{c.field}</span>
                        <span className="text-muted-foreground/70">{c.op}</span>
                        <span className="font-medium">{c.value}</span>
                      </span>
                    ))}
                  </div>
                </div>
                <div className="flex items-center gap-3 md:block">
                  <div className="text-xl font-semibold tabular-nums tracking-tight">{s.count.toLocaleString()}</div>
                  <div className={cn("text-xs tabular-nums", delta > 0 ? "text-success" : delta < 0 ? "text-destructive" : "text-muted-foreground")}>{delta > 0 ? \`+\${delta}\` : delta === 0 ? "No change" : delta} in 30d</div>
                </div>
                <div className="hidden md:block"><Sparkline data={s.trend} height={32} tone={delta < 0 ? "text-destructive" : "text-primary"} /></div>
                <div className="flex items-center gap-2 md:justify-end">
                  <AvatarGroup people={s.owners.map((n) => ({ name: n }))} size="xs" />
                  <MenuTrigger>
                    <Button variant="ghost" size="icon-sm" aria-label={\`Actions for \${s.name}\`}><MoreHorizontal /></Button>
                    <MenuPopover placement="bottom end">
                      <Menu onAction={(k) => {
                        if (k === "pin") setSegments((all) => all.map((x) => (x.id === s.id ? { ...x, pinned: !x.pinned } : x)))
                        if (k === "delete") setSegments((all) => all.filter((x) => x.id !== s.id))
                      }}>
                        <MenuItem id="pin" icon={<Pin className="size-4" />}>{s.pinned ? "Unpin" : "Pin to sidebar"}</MenuItem>
                        <MenuItem id="dup" icon={<Copy className="size-4" />}>Duplicate</MenuItem>
                        <MenuItem id="email" icon={<Send className="size-4" />}>Email this segment</MenuItem>
                        <MenuSeparator />
                        <MenuItem id="delete" variant="destructive" icon={<Trash2 className="size-4" />}>Delete</MenuItem>
                      </Menu>
                    </MenuPopover>
                  </MenuTrigger>
                </div>
              </li>
            )
          })}
          {!shown.length ? (
            <li className="flex flex-col items-center gap-2 rounded-xl border border-dashed p-10 text-center text-sm text-muted-foreground"><Search className="size-5" />No segments match.</li>
          ) : null}
        </ul>
      </div>
    </div>
  )
}
`;export{e as default};