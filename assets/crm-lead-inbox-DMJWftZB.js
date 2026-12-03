var e=`// SPDX-License-Identifier: MIT
// Copyright (c) 2026 Senova Systems LLC and contributors
"use client"
import * as React from "react"
import { Ban, Check, Globe, Home, Mail, MapPin, Megaphone, Phone, Ruler, Sparkles, Users } from "@/components/ui/icons"
import { ListBox as AriaListBox, ListBoxItem as AriaListBoxItem } from "react-aria-components"
import { SplitView, SplitViewList, SplitViewDetail, SplitViewBackButton } from "@/components/ui/split-view"
import { Avatar } from "@/components/ui/avatar"
import { Badge } from "@/components/ui/badge"
import { Button } from "@/components/ui/button"
import { Select, SelectItem } from "@/components/ui/select"
import { ProgressCircle } from "@/components/ui/progress-circle"
import { Tabs, TabList, Tab } from "@/components/ui/tabs"
import { cn } from "@/lib/utils"
import type { Meta } from "@/lib/meta"

export const meta = {
  title: "Lead inbox: triage with detail pane",
  description: "A lead triage inbox: scored leads with source and age, a detail pane with the request, fit signals and assign, qualify or disqualify actions.",
  category: "CRM",
  tags: ["crm", "leads", "inbox", "triage", "qualify", "assign", "lead score"],
  agent: "Use as /leads. Replace LEADS and REPS. Qualify/Disqualify and Assign update local state; send them to your API. Collapses to list→detail below ~768px container width.",
  height: 780,
} satisfies Meta

type LeadStatus = "new" | "qualified" | "disqualified"

interface Lead {
  id: string
  name: string
  company?: string
  email: string
  phone: string
  source: "Website" | "Google Ads" | "Referral" | "Yelp" | "Facebook"
  service: string
  size: string
  location: string
  message: string
  score: number
  age: string
  status: LeadStatus
  assignee?: string
}

const REPS = ["Maya Chen", "Diego Alvarez", "Priya Raman", "Tom Becker"]

const LEADS: Lead[] = [
  { id: "l1", name: "Rachel Kim", email: "rachel.kim@gmail.com", phone: "(512) 555-0198", source: "Website", service: "Recurring home clean · bi-weekly", size: "4 bed · 3 bath · 2,600 sq ft", location: "Westlake Hills", message: "We just moved in and need someone reliable every other Friday. Two dogs, friendly. Would love eco products if possible.", score: 92, age: "12m", status: "new" },
  { id: "l2", name: "Marcus Bell", company: "Bell & Rowe Law", email: "mbell@bellrowe.law", phone: "(512) 555-0117", source: "Google Ads", service: "Office cleaning · 3×/week", size: "6,500 sq ft · 2 floors", location: "Downtown", message: "Our current vendor keeps missing nights. Looking to switch by January 1. Need a COI and background-checked staff.", score: 88, age: "48m", status: "new" },
  { id: "l3", name: "Ana Souza", email: "ana.souza@outlook.com", phone: "(737) 555-0144", source: "Referral", service: "Move-out deep clean", size: "2 bed · 2 bath apartment", location: "East Riverside", message: "Lease ends Dec 15. Need the landlord checklist done — oven, fridge, baseboards. Referred by Sofia M.", score: 74, age: "2h", status: "new" },
  { id: "l4", name: "Jordan Pike", company: "Pike Dental Studio", email: "office@pikedental.com", phone: "(512) 555-0186", source: "Yelp", service: "Medical office sanitation", size: "3,200 sq ft · 5 operatories", location: "Mueller", message: "Need nightly disinfecting of operatories and waiting room. OSHA compliant products only.", score: 81, age: "5h", status: "qualified", assignee: "Tom Becker" },
  { id: "l5", name: "Beth Carver", email: "bethc@yahoo.com", phone: "(512) 555-0102", source: "Facebook", service: "One-time clean", size: "Studio", location: "San Marcos", message: "How much for a quick clean this weekend?", score: 31, age: "1d", status: "new" },
  { id: "l6", name: "Tyler Nguyen", company: "Cedar & Stone Builders", email: "tyler@cedarstone.build", phone: "(512) 555-0163", source: "Referral", service: "Post-construction clean", size: "3 new-build homes", location: "Dripping Springs", message: "Three spec homes finishing in December. Need rough + final clean for each before listing photos.", score: 86, age: "1d", status: "new" },
  { id: "l7", name: "Cheap Cleans LLC", email: "deals@cheapcleans.biz", phone: "(000) 555-0000", source: "Website", service: "Partnership", size: "—", location: "—", message: "We sell leads at $2 each, reply for a sample list.", score: 4, age: "2d", status: "disqualified" },
]

const SOURCE_ICON: Record<Lead["source"], React.ReactNode> = {
  Website: <Globe />,
  "Google Ads": <Megaphone />,
  Referral: <Users />,
  Yelp: <Sparkles />,
  Facebook: <Megaphone />,
}

const scoreTone = (s: number) => (s >= 80 ? "success" : s >= 50 ? "warning" : "destructive") as "success" | "warning" | "destructive"

export default function CrmLeadInbox() {
  const [leads, setLeads] = React.useState(LEADS)
  const [selected, setSelected] = React.useState<string | null>("l1")
  const [tab, setTab] = React.useState<LeadStatus>("new")

  const list = leads.filter((l) => l.status === tab).sort((a, b) => b.score - a.score)
  const lead = leads.find((l) => l.id === selected)
  const update = (id: string, patch: Partial<Lead>) => setLeads((ls) => ls.map((l) => (l.id === id ? { ...l, ...patch } : l)))
  const counts = (s: LeadStatus) => leads.filter((l) => l.status === s).length

  return (
    <div className="flex h-[780px] flex-col bg-background text-foreground">
      <header className="flex flex-wrap items-center justify-between gap-3 border-b px-4 py-3 sm:px-6">
        <div>
          <h1 className="text-lg font-semibold tracking-tight">Lead inbox</h1>
          <p className="text-xs text-muted-foreground">Respond within 15 minutes to double close rates.</p>
        </div>
        <Tabs variant="pills" selectedKey={tab} onSelectionChange={(k) => setTab(k as LeadStatus)}>
          <TabList aria-label="Lead status">
            <Tab id="new" count={counts("new")}>New</Tab>
            <Tab id="qualified" count={counts("qualified")}>Qualified</Tab>
            <Tab id="disqualified" count={counts("disqualified")}>Disqualified</Tab>
          </TabList>
        </Tabs>
      </header>

      <SplitView hasSelection={!!lead} onBack={() => setSelected(null)} listWidth="24rem" className="min-h-0 flex-1">
        <SplitViewList>
          <AriaListBox
            aria-label="Leads"
            selectionMode="single"
            selectedKeys={selected ? [selected] : []}
            onSelectionChange={(k) => { const v = [...k][0]; if (v) setSelected(String(v)) }}
            className="flex flex-col p-2 outline-none"
            renderEmptyState={() => <p className="p-8 text-center text-sm text-muted-foreground">Inbox zero. Nice.</p>}
            items={list}
          >
            {(l) => (
              <AriaListBoxItem
                id={l.id}
                textValue={l.name}
                className={cn(
                  "group flex cursor-default gap-3 rounded-lg p-3 outline-none transition-colors",
                  "data-[hovered]:bg-muted/60 data-[selected]:bg-primary/[0.07] data-[focus-visible]:ring-2 data-[focus-visible]:ring-ring",
                )}
              >
                <ProgressCircle aria-label={\`Score \${l.score}\`} value={l.score} size={40} thickness={4} tone={scoreTone(l.score)}>
                  <span className="text-[11px] font-semibold tabular-nums">{l.score}</span>
                </ProgressCircle>
                <div className="min-w-0 flex-1">
                  <div className="flex items-baseline gap-2">
                    <span className="truncate text-sm font-medium">{l.name}</span>
                    <span className="ml-auto shrink-0 text-xs text-muted-foreground">{l.age}</span>
                  </div>
                  <div className="truncate text-xs text-muted-foreground">{l.company ?? l.location} · {l.service}</div>
                  <div className="mt-1.5 flex items-center gap-1.5">
                    <Badge size="sm" variant="outline">{l.source}</Badge>
                    {l.assignee ? <span className="inline-flex items-center gap-1 text-[11px] text-muted-foreground"><Avatar name={l.assignee} size="xs" className="scale-75" />{l.assignee.split(" ")[0]}</span> : <span className="text-[11px] text-warning-foreground dark:text-warning">Unassigned</span>}
                  </div>
                </div>
              </AriaListBoxItem>
            )}
          </AriaListBox>
        </SplitViewList>

        <SplitViewDetail className="bg-muted/20">
          {lead ? (
            <div className="flex flex-col gap-5 p-4 sm:p-6">
              <SplitViewBackButton />
              <div className="flex flex-wrap items-start gap-4">
                <Avatar name={lead.name} size="lg" />
                <div className="min-w-0 flex-1">
                  <div className="flex flex-wrap items-center gap-2">
                    <h2 className="text-xl font-semibold tracking-tight">{lead.name}</h2>
                    <Badge variant={scoreTone(lead.score) === "success" ? "success" : scoreTone(lead.score) === "warning" ? "warning" : "destructive"}>Score {lead.score}</Badge>
                  </div>
                  <p className="text-sm text-muted-foreground">{lead.company ?? "Residential"} · via <span className="inline-flex items-center gap-1 [&_svg]:size-3.5">{SOURCE_ICON[lead.source]}{lead.source}</span> · {lead.age} ago</p>
                </div>
              </div>

              <div className="flex flex-wrap gap-2">
                <Button size="sm" variant="outline"><Phone /> Call</Button>
                <Button size="sm" variant="outline"><Mail /> Email</Button>
                <div className="ml-auto flex flex-wrap gap-2">
                  <Button size="sm" variant="outline" className="text-destructive" onPress={() => update(lead.id, { status: "disqualified" })} isDisabled={lead.status === "disqualified"}><Ban /> Disqualify</Button>
                  <Button size="sm" onPress={() => update(lead.id, { status: "qualified", assignee: lead.assignee ?? "Maya Chen" })} isDisabled={lead.status === "qualified"}><Check /> Qualify</Button>
                </div>
              </div>

              <div className="rounded-xl border bg-card p-4">
                <div className="text-xs font-medium uppercase tracking-wider text-muted-foreground">Request</div>
                <p className="mt-2 text-sm leading-relaxed">“{lead.message}”</p>
              </div>

              <div className="grid gap-3 sm:grid-cols-3">
                {[
                  { icon: <Home />, label: "Service", value: lead.service },
                  { icon: <Ruler />, label: "Size", value: lead.size },
                  { icon: <MapPin />, label: "Area", value: lead.location },
                ].map((f) => (
                  <div key={f.label} className="rounded-xl border bg-card p-3">
                    <div className="flex items-center gap-1.5 text-xs text-muted-foreground [&_svg]:size-3.5">{f.icon}{f.label}</div>
                    <div className="mt-1 text-sm font-medium">{f.value}</div>
                  </div>
                ))}
              </div>

              <div className="grid gap-4 rounded-xl border bg-card p-4 sm:grid-cols-2">
                <Select
                  label="Assign to"
                  placeholder="Unassigned"
                  selectedKey={lead.assignee ?? null}
                  onSelectionChange={(k) => update(lead.id, { assignee: k ? String(k) : undefined })}
                >
                  {REPS.map((r) => <SelectItem key={r} id={r}>{r}</SelectItem>)}
                </Select>
                <div className="flex flex-col gap-1.5 text-sm">
                  <span className="font-medium">Contact</span>
                  <span className="truncate text-muted-foreground">{lead.email}</span>
                  <span className="text-muted-foreground">{lead.phone}</span>
                </div>
              </div>

              <div className="rounded-xl border border-primary/20 bg-primary/[0.04] p-4">
                <div className="flex items-center gap-2 text-sm font-medium"><Sparkles className="size-4 text-primary" /> Why this score</div>
                <ul className="mt-2 grid gap-1 text-sm text-muted-foreground">
                  <li>• In service area and matches a recurring package</li>
                  <li>• {lead.source === "Referral" ? "Referred by an existing customer (+20)" : \`Came from \${lead.source}, \${lead.score > 60 ? "high-intent keywords" : "low-intent campaign"}\`}</li>
                  <li>• Message length and specificity suggest a real need</li>
                </ul>
              </div>
            </div>
          ) : (
            <div className="flex flex-1 items-center justify-center p-8 text-sm text-muted-foreground">Select a lead to triage</div>
          )}
        </SplitViewDetail>
      </SplitView>
    </div>
  )
}
`;export{e as default};