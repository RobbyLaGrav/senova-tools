var e=`// SPDX-License-Identifier: MIT
// Copyright (c) 2026 Senova Systems LLC and contributors
"use client"
import * as React from "react"
import { Building2, ExternalLink, Globe, MapPin, MoreHorizontal, Plus, Users } from "@/components/ui/icons"
import { LinkedInIcon } from "@/components/ui/brand-icons"
import { Avatar, AvatarGroup } from "@/components/ui/avatar"
import { Badge } from "@/components/ui/badge"
import { Button } from "@/components/ui/button"
import { DescriptionList, DescriptionItem } from "@/components/ui/description-list"
import { ChartCard } from "@/components/ui/chart-card"
import { BarChart } from "@/components/ui/bar-chart"
import { Tabs, TabList, Tab, TabPanel } from "@/components/ui/tabs"
import { Toaster, toast } from "@/components/ui/toast"
import { Dialog, DialogContent, DialogHeader, DialogTitle, DialogDescription, DialogFooter } from "@/components/ui/dialog"
import { AlertDialog } from "@/components/ui/alert-dialog"
import { MenuTrigger, MenuPopover, Menu, MenuItem } from "@/components/ui/menu"
import { TextField } from "@/components/ui/text-field"
import { NumberField } from "@/components/ui/number-field"
import { Select, SelectItem } from "@/components/ui/select"
import { Form } from "@/components/ui/form"
import { formatCurrency } from "@/lib/utils"
import type { Meta } from "@/lib/meta"

export const meta = {
  title: "Company record: firmographics and revenue",
  description: "An account page with a banner header, firmographic grid, monthly revenue chart, people at the company and its open and closed deals.",
  category: "CRM",
  tags: ["crm", "company", "account", "organization", "firmographics", "revenue", "chart"],
  agent: "Use as /companies/[id]. Replace COMPANY, REVENUE, PEOPLE and DEALS. The revenue chart period picker swaps between REVENUE series; feed it your invoicing data.",
  height: 900,
} satisfies Meta

const COMPANY = {
  name: "Brightline Property Group",
  domain: "brightline.co",
  industry: "Commercial real estate",
  employees: "120–250",
  hq: "Austin, TX",
  founded: "2009",
  sites: 6,
  sqft: "412,000 sq ft",
  arr: 52800,
  health: "Healthy",
  owner: "Maya Chen",
}

const REVENUE: Record<string, { month: string; recurring: number; oneOff: number }[]> = {
  "12m": [
    { month: "Dec", recurring: 3800, oneOff: 0 }, { month: "Jan", recurring: 3800, oneOff: 1200 }, { month: "Feb", recurring: 3800, oneOff: 0 },
    { month: "Mar", recurring: 4100, oneOff: 650 }, { month: "Apr", recurring: 4100, oneOff: 0 }, { month: "May", recurring: 4100, oneOff: 2400 },
    { month: "Jun", recurring: 4100, oneOff: 0 }, { month: "Jul", recurring: 4400, oneOff: 0 }, { month: "Aug", recurring: 4400, oneOff: 980 },
    { month: "Sep", recurring: 4400, oneOff: 0 }, { month: "Oct", recurring: 4400, oneOff: 1600 }, { month: "Nov", recurring: 4400, oneOff: 450 },
  ],
  "6m": [
    { month: "Jun", recurring: 4100, oneOff: 0 }, { month: "Jul", recurring: 4400, oneOff: 0 }, { month: "Aug", recurring: 4400, oneOff: 980 },
    { month: "Sep", recurring: 4400, oneOff: 0 }, { month: "Oct", recurring: 4400, oneOff: 1600 }, { month: "Nov", recurring: 4400, oneOff: 450 },
  ],
}

type Person = { name: string; title: string; email: string; primary?: boolean }

const PEOPLE: Person[] = [
  { name: "Harriet Okafor", title: "Facilities Manager", email: "harriet@brightline.co", primary: true },
  { name: "Samuel Ortiz", title: "VP Operations", email: "s.ortiz@brightline.co" },
  { name: "Wen Li", title: "Accounts Payable", email: "ap@brightline.co" },
  { name: "Daniel Kowalski", title: "Building Engineer", email: "dkowalski@brightline.co" },
]

type Deal = { name: string; stage: string; value: number; close: string; variant: "warning" | "soft" | "success" | "outline" }

const DEALS: Deal[] = [
  { name: "2027 renewal — 6 sites", stage: "Negotiation", value: 52800, close: "Jan 3", variant: "warning" as const },
  { name: "Riverside expansion", stage: "Proposal", value: 18400, close: "Dec 15", variant: "soft" as const },
  { name: "Post-renovation deep clean", stage: "Won", value: 2400, close: "May 9", variant: "success" as const },
  { name: "2026 annual contract", stage: "Won", value: 49200, close: "Jan 2", variant: "success" as const },
]

export default function CrmCompanyProfile() {
  const [period, setPeriod] = React.useState("12m")
  const data = REVENUE[period]!
  const total = data.reduce((s, d) => s + d.recurring + d.oneOff, 0)
  const [people, setPeople] = React.useState(PEOPLE)
  const [deals, setDeals] = React.useState(DEALS)
  const [tab, setTab] = React.useState<string | number>("deals")
  const [archiveOpen, setArchiveOpen] = React.useState(false)
  const [archived, setArchived] = React.useState(false)
  const [stage, setStage] = React.useState("Discovery")
  const [dealValue, setDealValue] = React.useState(12000)

  return (
    <div className="min-h-[900px] bg-background text-foreground">
      <div className="relative h-32 overflow-hidden bg-gradient-to-r from-chart-1/25 via-chart-2/20 to-chart-4/25 sm:h-40">
        <svg aria-hidden className="absolute inset-0 size-full text-foreground/[0.06]" preserveAspectRatio="none">
          <defs>
            <pattern id="cp-grid" width="28" height="28" patternUnits="userSpaceOnUse"><path d="M28 0H0V28" fill="none" stroke="currentColor" /></pattern>
          </defs>
          <rect width="100%" height="100%" fill="url(#cp-grid)" />
        </svg>
      </div>

      <div className="mx-auto max-w-6xl px-4 sm:px-6 lg:px-8">
        <div className="-mt-10 flex flex-col gap-4 sm:-mt-8 sm:flex-row sm:items-end sm:justify-between">
          <div className="flex flex-col gap-3 sm:flex-row sm:items-end sm:gap-4">
            <span className="relative flex size-20 shrink-0 items-center justify-center rounded-2xl border-4 border-background bg-foreground text-2xl font-bold text-background shadow-md sm:size-24">BP</span>
            <div className="min-w-0 pb-1">
              <h1 className="text-2xl font-semibold tracking-tight">{COMPANY.name}</h1>
              <div className="mt-1 flex flex-wrap items-center gap-x-3 gap-y-1 text-sm text-muted-foreground">
                <span className="inline-flex items-center gap-1"><Globe className="size-3.5" />{COMPANY.domain}</span>
                <span className="inline-flex items-center gap-1"><MapPin className="size-3.5" />{COMPANY.hq}</span>
                <span className="inline-flex items-center gap-1"><LinkedInIcon className="size-3.5" />LinkedIn</span>
              </div>
            </div>
          </div>
          <div className="flex items-center gap-2 pb-1">
            <AvatarGroup people={people} max={3} size="sm" />
            <Dialog>
              <Button variant="outline" size="sm"><Plus /> Add person</Button>
              <DialogContent size="sm">
                {({ close }) => (
                  <Form
                    className="gap-4"
                    onSubmit={(e) => {
                      e.preventDefault()
                      const f = new FormData(e.currentTarget)
                      const person = { name: String(f.get("name")).trim(), title: String(f.get("title") || "").trim(), email: String(f.get("email") || "").trim() }
                      setPeople((ps) => [...ps, person])
                      toast.success(\`\${person.name} added to \${COMPANY.name}\`)
                      close()
                    }}
                  >
                    <DialogHeader>
                      <DialogTitle>Add person</DialogTitle>
                      <DialogDescription>Add a contact at {COMPANY.name}.</DialogDescription>
                    </DialogHeader>
                    <TextField name="name" label="Full name" placeholder="Priya Raman" isRequired autoFocus />
                    <TextField name="title" label="Job title" placeholder="Office Manager" />
                    <TextField name="email" type="email" label="Email" placeholder={\`name@\${COMPANY.domain}\`} />
                    <DialogFooter>
                      <Button variant="outline" onPress={close}>Cancel</Button>
                      <Button type="submit">Add person</Button>
                    </DialogFooter>
                  </Form>
                )}
              </DialogContent>
            </Dialog>
            <Dialog>
              <Button size="sm">New deal</Button>
              <DialogContent size="sm">
                {({ close }) => (
                  <Form
                    className="gap-4"
                    onSubmit={(e) => {
                      e.preventDefault()
                      const f = new FormData(e.currentTarget)
                      const name = String(f.get("name")).trim()
                      setDeals((ds) => [{ name, stage, value: dealValue, close: String(f.get("close") || "Dec 31").trim() || "Dec 31", variant: "outline" }, ...ds])
                      setTab("deals")
                      toast.success(\`Deal “\${name}” created\`, { description: \`\${formatCurrency(dealValue)} · \${stage}\` })
                      close()
                    }}
                  >
                    <DialogHeader>
                      <DialogTitle>New deal</DialogTitle>
                      <DialogDescription>For {COMPANY.name}, owned by {COMPANY.owner}.</DialogDescription>
                    </DialogHeader>
                    <TextField name="name" label="Deal name" placeholder="Mueller Commons — day porter" isRequired autoFocus />
                    <NumberField label="Value" value={dealValue} onChange={setDealValue} minValue={0} step={500} formatOptions={{ style: "currency", currency: "USD", maximumFractionDigits: 0 }} />
                    <Select label="Stage" selectedKey={stage} onSelectionChange={(k) => setStage(String(k))}>
                      {["Discovery", "Proposal", "Negotiation"].map((x) => <SelectItem key={x} id={x}>{x}</SelectItem>)}
                    </Select>
                    <TextField name="close" label="Expected close" placeholder="Dec 31" />
                    <DialogFooter>
                      <Button variant="outline" onPress={close}>Cancel</Button>
                      <Button type="submit">Create deal</Button>
                    </DialogFooter>
                  </Form>
                )}
              </DialogContent>
            </Dialog>
            <MenuTrigger>
              <Button variant="ghost" size="icon-sm" aria-label="More"><MoreHorizontal /></Button>
              <MenuPopover placement="bottom end">
                <Menu>
                  <MenuItem onAction={() => { navigator.clipboard?.writeText(\`https://\${COMPANY.domain}\`).catch(() => {}); toast.success("Website copied", { description: COMPANY.domain }) }}>Copy website</MenuItem>
                  <MenuItem onAction={() => toast.success("Account exported", { description: \`\${people.length} people · \${deals.length} deals\` })}>Export account</MenuItem>
                  <MenuItem variant="destructive" isDisabled={archived} onAction={() => setArchiveOpen(true)}>Archive account</MenuItem>
                </Menu>
              </MenuPopover>
            </MenuTrigger>
            <AlertDialog
              isOpen={archiveOpen}
              onOpenChange={setArchiveOpen}
              title={\`Archive \${COMPANY.name}?\`}
              description="The account and its people are hidden from lists and reports. Open deals stay open. You can restore it any time."
              confirmLabel="Archive"
              onConfirm={() => { setArchived(true); toast.success(\`\${COMPANY.name} archived\`) }}
            />
          </div>
        </div>

        <div className="mt-6 flex flex-wrap gap-2">
          {archived ? <Badge variant="secondary" dot>Archived</Badge> : <Badge variant="success" dot>{COMPANY.health}</Badge>}
          <Badge variant="outline">{COMPANY.industry}</Badge>
          <Badge variant="outline">{COMPANY.sites} sites</Badge>
          <Badge variant="outline">Net 30</Badge>
        </div>

        <DescriptionList layout="grid" columns={4} className="mt-6">
          <DescriptionItem term="Annual contract value"><span className="tabular-nums">{formatCurrency(COMPANY.arr)}</span></DescriptionItem>
          <DescriptionItem term="Employees">{COMPANY.employees}</DescriptionItem>
          <DescriptionItem term="Cleaned area">{COMPANY.sqft}</DescriptionItem>
          <DescriptionItem term="Account owner"><span className="inline-flex items-center gap-2"><Avatar name={COMPANY.owner} size="xs" />{COMPANY.owner}</span></DescriptionItem>
        </DescriptionList>

        <div className="mt-6 grid gap-6 pb-10 lg:grid-cols-[minmax(0,1fr)_340px]">
          <div className="flex min-w-0 flex-col gap-6">
            <ChartCard
              title="Revenue from this account"
              value={formatCurrency(total)}
              delta={15.8}
              deltaLabel="vs prior period"
              periods={[{ id: "12m", label: "Last 12 months" }, { id: "6m", label: "Last 6 months" }]}
              period={period}
              onPeriodChange={setPeriod}
            >
              <BarChart
                data={data}
                index="month"
                series={[{ key: "recurring", label: "Recurring" }, { key: "oneOff", label: "One-off jobs" }]}
                type="stacked"
                height={220}
                valueFormat="currency"
                showLegend
                legendPosition="bottom"
              />
            </ChartCard>

            <Tabs selectedKey={tab} onSelectionChange={setTab}>
              <TabList aria-label="Account records">
                <Tab id="deals" count={deals.length}>Deals</Tab>
                <Tab id="sites" count={COMPANY.sites}>Sites</Tab>
              </TabList>
              <TabPanel id="deals" className="pt-2">
                <ul className="divide-y rounded-xl border bg-card">
                  {deals.map((d) => (
                    <li key={d.name} className="flex flex-wrap items-center gap-3 px-4 py-3">
                      <div className="min-w-0 flex-1">
                        <div className="truncate text-sm font-medium">{d.name}</div>
                        <div className="text-xs text-muted-foreground">Close {d.close}</div>
                      </div>
                      <Badge variant={d.variant}>{d.stage}</Badge>
                      <span className="w-20 text-right text-sm font-semibold tabular-nums">{formatCurrency(d.value)}</span>
                    </li>
                  ))}
                </ul>
              </TabPanel>
              <TabPanel id="sites" className="pt-2">
                <div className="grid gap-3 sm:grid-cols-2">
                  {["410 Congress Ave", "Riverside Plaza A", "Riverside Plaza B", "1200 Barton Springs", "The Domain, Bldg 4", "Mueller Commons"].map((s, i) => (
                    <div key={s} className="flex items-center gap-3 rounded-xl border bg-card p-3">
                      <span className="flex size-9 items-center justify-center rounded-lg bg-muted text-muted-foreground"><Building2 className="size-4" /></span>
                      <div className="min-w-0">
                        <div className="truncate text-sm font-medium">{s}</div>
                        <div className="text-xs text-muted-foreground">{i < 4 ? "Nightly · 5×/week" : "Starting Jan 2027"}</div>
                      </div>
                    </div>
                  ))}
                </div>
              </TabPanel>
            </Tabs>
          </div>

          <aside className="flex flex-col gap-6">
            <section className="rounded-xl border bg-card">
              <header className="flex items-center justify-between px-4 py-3">
                <h2 className="flex items-center gap-2 text-sm font-semibold"><Users className="size-4 text-muted-foreground" /> People</h2>
                <span className="text-xs text-muted-foreground">{people.length}</span>
              </header>
              <ul className="divide-y border-t">
                {people.map((p) => (
                  <li key={p.name} className="flex items-center gap-3 px-4 py-3">
                    <Avatar name={p.name} size="sm" />
                    <div className="min-w-0 flex-1">
                      <div className="flex items-center gap-1.5 text-sm font-medium">
                        <span className="truncate">{p.name}</span>
                        {p.primary ? <Badge size="sm" variant="soft">Primary</Badge> : null}
                      </div>
                      <div className="truncate text-xs text-muted-foreground">{p.title}</div>
                    </div>
                    <Dialog>
                      <Button variant="ghost" size="icon-xs" aria-label={\`Open \${p.name}\`}><ExternalLink /></Button>
                      <DialogContent size="sm">
                        {({ close }) => (
                          <>
                            <div className="flex items-center gap-3">
                              <Avatar name={p.name} size="lg" />
                              <div className="min-w-0">
                                <DialogTitle>{p.name}</DialogTitle>
                                <DialogDescription>{p.title || "No title"} · {COMPANY.name}</DialogDescription>
                              </div>
                            </div>
                            <DescriptionList>
                              <DescriptionItem term="Email">{p.email || "—"}</DescriptionItem>
                              <DescriptionItem term="Role">{p.primary ? "Primary contact" : "Contact"}</DescriptionItem>
                            </DescriptionList>
                            <DialogFooter>
                              <Button variant="outline" onPress={close}>Close</Button>
                              <Button onPress={() => { toast.success(\`Email draft to \${p.name.split(" ")[0]} opened\`, { description: p.email }); close() }}>Send email</Button>
                            </DialogFooter>
                          </>
                        )}
                      </DialogContent>
                    </Dialog>
                  </li>
                ))}
              </ul>
            </section>
            <section className="rounded-xl border bg-card p-4">
              <h2 className="text-sm font-semibold">About</h2>
              <p className="mt-2 text-sm leading-relaxed text-muted-foreground">Owner-operator of mid-rise office buildings across central Austin. Brightline has used us for nightly janitorial since 2024 and handles tenant fit-outs in-house.</p>
              <DescriptionList className="mt-3">
                <DescriptionItem term="Founded">{COMPANY.founded}</DescriptionItem>
                <DescriptionItem term="Industry">{COMPANY.industry}</DescriptionItem>
              </DescriptionList>
            </section>
          </aside>
        </div>
      </div>
      <Toaster />
    </div>
  )
}
`;export{e as default};