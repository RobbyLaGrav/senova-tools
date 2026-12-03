var e=`// SPDX-License-Identifier: MIT
// Copyright (c) 2026 Senova Systems LLC and contributors
"use client"
import * as React from "react"
import { Button as AriaButton, Dialog as AriaDialog, Heading, Modal, ModalOverlay } from "react-aria-components"
import { Bell, Building2, CalendarDays, CheckCircle2, ChevronsUpDown, CircleDollarSign, Clock, Download, FileText, Filter, Home, KanbanSquare, LayoutDashboard, LogOut, Mail, MapPin, MoreHorizontal, Phone, Plus, Search, Settings, Sparkles, Star, Truck, Users, X } from "@/components/ui/icons"
import {
  Sidebar, SidebarContent, SidebarFooter, SidebarGroup, SidebarGroupLabel, SidebarHeader, SidebarInset, SidebarMenu, SidebarMenuButton,
  SidebarMenuItem, SidebarProvider, SidebarRail, SidebarTrigger, useSidebar,
} from "@/components/ui/sidebar"
import { CommandDialog, CommandGroup, CommandItem, useCommandShortcut } from "@/components/ui/command"
import { DataGrid, type DataGridColumn } from "@/components/ui/data-grid"
import { Kanban, type KanbanColumn } from "@/components/ui/kanban"
import { WeekView, type CalendarEvent } from "@/components/ui/week-view"
import { AreaChart } from "@/components/ui/area-chart"
import { ChartCard } from "@/components/ui/chart-card"
import { Stat, StatGroup } from "@/components/ui/stat"
import { Avatar, AvatarGroup } from "@/components/ui/avatar"
import { Badge } from "@/components/ui/badge"
import { Button } from "@/components/ui/button"
import { Tabs, TabList, Tab, TabPanel } from "@/components/ui/tabs"
import { TextField } from "@/components/ui/text-field"
import { Switch } from "@/components/ui/switch"
import { Select, SelectItem } from "@/components/ui/select"
import { Menu, MenuItem, MenuPopover, MenuSection, MenuSeparator, MenuTrigger } from "@/components/ui/menu"
import { cn, formatCurrency } from "@/lib/utils"
import { Toaster, toast } from "@/components/ui/toast"
import type { Meta } from "@/lib/meta"

export const meta = {
  title: "Template: CRM for a cleaning company",
  description: "ThoroClean, a complete field-service CRM: dashboard with KPIs, revenue and today's jobs, a client data grid with record sheet, drag-and-drop quote pipeline, weekly job schedule, invoices and settings, with a collapsible sidebar and ⌘K command palette.",
  category: "Templates",
  tags: ["template", "crm", "field service", "cleaning", "dashboard", "kanban", "schedule", "invoices", "app"],
  agent: "Starting point for a service-business CRM. Screens switch with state (\`screen\`); replace CLIENTS, DEALS, JOBS and INVOICES with your API data. Clicking a client row, deal card or job opens the record sheet. ⌘K opens the command palette; ⌘B collapses the sidebar. Sidebar becomes an off-canvas sheet below md.",
  height: 860,
} satisfies Meta

/* ---------------------------------------------------------------- data */

type Screen = "dashboard" | "contacts" | "pipeline" | "schedule" | "invoices" | "settings"
type ClientType = "Residential" | "Commercial"
type Plan = "Weekly" | "Biweekly" | "Monthly" | "One-off"
interface Client { id: string; name: string; contact: string; type: ClientType; plan: Plan; city: string; address: string; phone: string; ltv: number; lastVisit: string; rating: number; status: "Active" | "Paused" | "Lead" }

const FIRST = ["Maya", "Jonah", "Priya", "Lucas", "Amara", "Theo", "Sofia", "Kenji", "Elena", "Marcus", "Noor", "Owen", "Isla", "Diego", "Hana", "Felix", "Zara", "Ravi", "Clara", "Mateo"]
const LAST = ["Chen", "Okafor", "Patel", "Moreau", "Lindqvist", "Garcia", "Nakamura", "Rossi", "Haddad", "Novak", "Bennett", "Silva", "Fischer", "Reyes"]
const BIZ = ["Brightline Dental", "Copperleaf Offices", "Harbor Yoga Studio", "Northwind Law", "Tidal Health Clinic", "Mosaic Coworking", "Kestrel Realty", "Orbit Fitness"]
const STREETS = ["Maple Ave", "Oak St", "Harbor Rd", "Elm Ct", "Cedar Ln", "Birch Way", "Willow Dr", "Pine St"]
const CITIES = ["Portland", "Beaverton", "Lake Oswego", "Tigard", "Hillsboro"]
const PLANS: Plan[] = ["Weekly", "Biweekly", "Biweekly", "Monthly", "One-off"]

const CLIENTS: Client[] = Array.from({ length: 38 }, (_, i) => {
  const commercial = i % 5 === 2
  const person = \`\${FIRST[(i * 7) % FIRST.length]} \${LAST[(i * 5 + 3) % LAST.length]}\`
  const plan = commercial ? "Weekly" : PLANS[(i * 3) % PLANS.length]
  return {
    id: \`cl_\${1000 + i}\`,
    name: commercial ? BIZ[(i * 3) % BIZ.length] : person,
    contact: person,
    type: commercial ? "Commercial" : "Residential",
    plan,
    city: CITIES[i % CITIES.length],
    address: \`\${100 + ((i * 137) % 900)} \${STREETS[i % STREETS.length]}\`,
    phone: \`(503) 555-\${String(1000 + ((i * 739) % 9000)).slice(0, 4)}\`,
    ltv: (commercial ? 9000 : 900) + ((i * 613) % (commercial ? 18000 : 4200)),
    lastVisit: \`Nov \${28 - (i % 21)}\`,
    rating: [5, 5, 4.8, 5, 4.6, 4.9][i % 6],
    status: i % 11 === 4 ? "Paused" : i % 13 === 7 ? "Lead" : "Active",
  }
})

interface Deal { id: string; columnId: string; title: string; client: string; value: number; owner: string; sqft: string; hot?: boolean }
const DEAL_COLUMNS: KanbanColumn[] = [
  { id: "new", title: "New lead", tone: "neutral" },
  { id: "walk", title: "Walkthrough", tone: "info" },
  { id: "quote", title: "Quote sent", tone: "warning" },
  { id: "won", title: "Won", tone: "success" },
]
const DEALS: Deal[] = [
  { id: "d1", columnId: "new", title: "Weekly office clean", client: "Mosaic Coworking", value: 1850, owner: "Ana Duarte", sqft: "6,200 sq ft" },
  { id: "d2", columnId: "new", title: "Move-out deep clean", client: "Hana Fischer", value: 420, owner: "Ben Ito", sqft: "3 bed" },
  { id: "d3", columnId: "new", title: "Post-construction", client: "Kestrel Realty", value: 2600, owner: "Ana Duarte", sqft: "4 units", hot: true },
  { id: "d4", columnId: "walk", title: "Clinic sanitation", client: "Tidal Health Clinic", value: 3200, owner: "Cleo Park", sqft: "9,000 sq ft", hot: true },
  { id: "d5", columnId: "walk", title: "Biweekly home clean", client: "Owen Bennett", value: 260, owner: "Ben Ito", sqft: "4 bed" },
  { id: "d6", columnId: "quote", title: "Gym floors + lockers", client: "Orbit Fitness", value: 2150, owner: "Cleo Park", sqft: "12,000 sq ft" },
  { id: "d7", columnId: "quote", title: "Monthly window wash", client: "Northwind Law", value: 640, owner: "Ana Duarte", sqft: "3 floors" },
  { id: "d8", columnId: "won", title: "Studio weekly clean", client: "Harbor Yoga Studio", value: 980, owner: "Ben Ito", sqft: "2,400 sq ft" },
]

const CREWS = { A: ["Rosa Medina", "Luis Ortega"], B: ["Tasha Green", "Ivy Nguyen"], C: ["Marco Bianchi", "Dee Walker"] }
type CrewId = keyof typeof CREWS
interface Job { id: string; day: number; start: number; dur: number; client: string; service: string; crew: CrewId; address: string; status: "Done" | "In progress" | "Scheduled" }
const JOBS: Job[] = [
  { id: "j1", day: 0, start: 8, dur: 2, client: "Maya Chen", service: "Biweekly clean", crew: "A", address: "214 Maple Ave", status: "Done" },
  { id: "j2", day: 0, start: 9, dur: 3, client: "Brightline Dental", service: "Office sanitation", crew: "B", address: "88 Harbor Rd", status: "Done" },
  { id: "j3", day: 0, start: 11, dur: 2.5, client: "Jonah Okafor", service: "Deep clean", crew: "A", address: "731 Oak St", status: "In progress" },
  { id: "j4", day: 0, start: 13, dur: 1.5, client: "Priya Patel", service: "Weekly clean", crew: "C", address: "45 Elm Ct", status: "Scheduled" },
  { id: "j5", day: 0, start: 15, dur: 2, client: "Harbor Yoga Studio", service: "Studio clean", crew: "B", address: "19 Willow Dr", status: "Scheduled" },
  { id: "j6", day: 1, start: 8.5, dur: 3, client: "Copperleaf Offices", service: "Office clean", crew: "A", address: "500 Pine St", status: "Scheduled" },
  { id: "j7", day: 1, start: 10, dur: 2, client: "Elena Rossi", service: "Move-in clean", crew: "C", address: "62 Birch Way", status: "Scheduled" },
  { id: "j8", day: 1, start: 13, dur: 2, client: "Theo Garcia", service: "Biweekly clean", crew: "B", address: "903 Cedar Ln", status: "Scheduled" },
  { id: "j9", day: 2, start: 9, dur: 4, client: "Tidal Health Clinic", service: "Clinic sanitation", crew: "A", address: "1200 Harbor Rd", status: "Scheduled" },
  { id: "j10", day: 2, start: 14, dur: 2, client: "Sofia Lindqvist", service: "Weekly clean", crew: "C", address: "77 Maple Ave", status: "Scheduled" },
  { id: "j11", day: 3, start: 8, dur: 2, client: "Kenji Nakamura", service: "Biweekly clean", crew: "B", address: "15 Oak St", status: "Scheduled" },
  { id: "j12", day: 3, start: 11, dur: 3, client: "Northwind Law", service: "Window wash", crew: "A", address: "300 Pine St", status: "Scheduled" },
  { id: "j13", day: 3, start: 13.5, dur: 2, client: "Marcus Novak", service: "Deep clean", crew: "C", address: "48 Willow Dr", status: "Scheduled" },
  { id: "j14", day: 4, start: 9, dur: 3, client: "Orbit Fitness", service: "Gym clean", crew: "B", address: "2100 Cedar Ln", status: "Scheduled" },
  { id: "j15", day: 4, start: 12, dur: 2, client: "Noor Haddad", service: "Weekly clean", crew: "A", address: "9 Elm Ct", status: "Scheduled" },
]
const crewTone: Record<CrewId, CalendarEvent["tone"]> = { A: "primary", B: "info", C: "violet" }
const WEEK_START = new Date(2026, 10, 30)

type InvStatus = "Paid" | "Due" | "Overdue" | "Draft"
const INVOICES = Array.from({ length: 14 }, (_, i) => {
  const c = CLIENTS[(i * 3) % CLIENTS.length]
  const status: InvStatus = (["Paid", "Paid", "Due", "Paid", "Overdue", "Due", "Draft"] as InvStatus[])[i % 7]
  return { id: \`INV-\${2041 - i}\`, client: c.name, amount: c.type === "Commercial" ? 980 + ((i * 211) % 2400) : 140 + ((i * 47) % 260), issued: \`Nov \${27 - i}\`, due: \`Dec \${12 - (i % 10)}\`, status }
})

const REVENUE = ["Jun", "Jul", "Aug", "Sep", "Oct", "Nov"].map((m, i) => ({ month: m, residential: [21, 23, 22, 25, 27, 29][i] * 1000, commercial: [14, 15, 18, 17, 20, 24][i] * 1000 }))

/* ---------------------------------------------------------------- shared */

const NAV: { id: Screen; label: string; icon: React.ReactNode; badge?: number }[] = [
  { id: "dashboard", label: "Dashboard", icon: <LayoutDashboard /> },
  { id: "contacts", label: "Clients", icon: <Users /> },
  { id: "pipeline", label: "Pipeline", icon: <KanbanSquare />, badge: 3 },
  { id: "schedule", label: "Schedule", icon: <CalendarDays /> },
  { id: "invoices", label: "Invoices", icon: <FileText />, badge: 2 },
]

const statusBadge = { Active: "success", Paused: "secondary", Lead: "info" } as const
const invBadge: Record<InvStatus, "success" | "info" | "destructive" | "secondary"> = { Paid: "success", Due: "info", Overdue: "destructive", Draft: "secondary" }
const jobBadge = { Done: "success", "In progress": "warning", Scheduled: "secondary" } as const

function NavButton({ item, active, onSelect }: { item: (typeof NAV)[number] | { id: Screen; label: string; icon: React.ReactNode; badge?: number }; active: boolean; onSelect: (s: Screen) => void }) {
  const { isMobile, setOpenMobile } = useSidebar()
  return (
    <SidebarMenuItem>
      <SidebarMenuButton isActive={active} icon={item.icon} badge={item.badge} onPress={() => { onSelect(item.id); if (isMobile) setOpenMobile(false) }}>
        {item.label}
      </SidebarMenuButton>
    </SidebarMenuItem>
  )
}

/** Right-side record sheet. */
function Sheet({ isOpen, onOpenChange, title, children }: { isOpen: boolean; onOpenChange: (o: boolean) => void; title: string; children: React.ReactNode }) {
  return (
    <ModalOverlay isOpen={isOpen} onOpenChange={onOpenChange} isDismissable className="fixed inset-0 z-50 bg-black/30 backdrop-blur-[1px] data-[entering]:animate-fade-in data-[exiting]:animate-fade-out">
      <Modal className="fixed inset-y-0 right-0 flex w-full max-w-md flex-col border-l bg-background shadow-xl outline-none data-[entering]:animate-slide-in-right data-[exiting]:animate-slide-out-right">
        <AriaDialog aria-label={title} className="flex h-full flex-col outline-none">
          {({ close }) => (
            <>
              <div className="flex items-center justify-between border-b px-5 py-3">
                <Heading slot="title" className="text-sm font-medium text-muted-foreground">{title}</Heading>
                <Button variant="ghost" size="icon-sm" aria-label="Close" onPress={close}><X /></Button>
              </div>
              <div className="flex-1 overflow-y-auto">{children}</div>
            </>
          )}
        </AriaDialog>
      </Modal>
    </ModalOverlay>
  )
}

function PageHeader({ title, description, actions }: { title: string; description?: string; actions?: React.ReactNode }) {
  return (
    <div className="flex flex-col gap-3 sm:flex-row sm:items-end sm:justify-between">
      <div>
        <h1 className="text-2xl font-semibold tracking-tight">{title}</h1>
        {description ? <p className="mt-1 text-sm text-muted-foreground">{description}</p> : null}
      </div>
      {actions ? <div className="flex flex-wrap gap-2">{actions}</div> : null}
    </div>
  )
}

/* ---------------------------------------------------------------- screens */

function DashboardScreen({ onOpenJob, go }: { onOpenJob: (j: Job) => void; go: (s: Screen) => void }) {
  const today = JOBS.filter((j) => j.day === 0)
  return (
    <div className="flex flex-col gap-6">
      <PageHeader
        title="Good morning, Dana"
        description="Monday, November 30 · 5 jobs today across 3 crews"
        actions={<><Button variant="outline" size="sm" onPress={() => go("schedule")}><CalendarDays />View schedule</Button><Button size="sm"><Plus />New job</Button></>}
      />
      <StatGroup className="grid grid-cols-1 gap-4 divide-y-0 rounded-none border-0 bg-transparent shadow-none sm:grid-flow-row sm:grid-cols-2 sm:divide-x-0 xl:grid-cols-4">
        <Stat label="Revenue (Nov)" value={formatCurrency(53240)} delta={12.4} deltaLabel="vs Oct" icon={<CircleDollarSign />} />
        <Stat label="Jobs this week" value="68" delta={6} deltaLabel="vs last week" icon={<Truck />} />
        <Stat label="Avg. rating" value="4.92" delta="+0.04" trend="up" deltaLabel="312 reviews" icon={<Star />} />
        <Stat label="Outstanding" value={formatCurrency(7820)} delta={-8.1} invertTrend deltaLabel="2 overdue" icon={<FileText />} />
      </StatGroup>
      <div className="grid gap-4 xl:grid-cols-[minmax(0,1.6fr)_minmax(0,1fr)]">
        <ChartCard title="Revenue" value={formatCurrency(53240)} delta={12.4} deltaLabel="vs last month" periods={[{ id: "6m", label: "6M" }, { id: "1y", label: "1Y" }]} defaultPeriod="6m">
          <AreaChart data={REVENUE} index="month" series={[{ key: "residential", label: "Residential" }, { key: "commercial", label: "Commercial" }]} type="stacked" valueFormat="currency" height={230} showLegend />
        </ChartCard>
        <section className="flex min-w-0 flex-col rounded-xl border bg-card shadow-xs">
          <div className="flex items-center justify-between px-5 pt-5">
            <h3 className="text-sm font-medium text-muted-foreground">Today's jobs</h3>
            <span className="text-xs text-muted-foreground">2 of 5 done</span>
          </div>
          <ul className="mt-3 flex-1 divide-y">
            {today.map((j) => (
              <li key={j.id}>
                <AriaButton onPress={() => onOpenJob(j)} className="flex w-full items-center gap-3 px-5 py-3 text-left outline-none transition-colors data-[hovered]:bg-muted/50 data-[focus-visible]:bg-muted">
                  <span className="w-12 shrink-0 text-xs font-medium tabular-nums text-muted-foreground">{fmtHour(j.start)}</span>
                  <span className={cn("h-8 w-0.5 shrink-0 rounded-full", j.crew === "A" ? "bg-primary" : j.crew === "B" ? "bg-info" : "bg-chart-5")} />
                  <span className="min-w-0 flex-1">
                    <span className="block truncate text-sm font-medium">{j.client}</span>
                    <span className="block truncate text-xs text-muted-foreground">{j.service} · {j.address}</span>
                  </span>
                  <Badge variant={jobBadge[j.status]} size="sm" className="hidden sm:inline-flex">{j.status}</Badge>
                </AriaButton>
              </li>
            ))}
          </ul>
        </section>
      </div>
      <div className="grid gap-4 lg:grid-cols-3">
        <section className="rounded-xl border bg-card p-5 shadow-xs">
          <h3 className="text-sm font-medium text-muted-foreground">Crew utilisation this week</h3>
          <ul className="mt-4 space-y-4">
            {(Object.keys(CREWS) as CrewId[]).map((c, i) => {
              const pct = [86, 74, 62][i]
              return (
                <li key={c}>
                  <div className="flex items-center justify-between text-sm">
                    <span className="flex items-center gap-2"><AvatarGroup people={CREWS[c].map((name) => ({ name }))} size="xs" />Crew {c}</span>
                    <span className="tabular-nums text-muted-foreground">{pct}%</span>
                  </div>
                  <div className="mt-2 h-1.5 rounded-full bg-muted"><div className={cn("h-full rounded-full", i === 0 ? "bg-primary" : i === 1 ? "bg-info" : "bg-chart-5")} style={{ width: \`\${pct}%\` }} /></div>
                </li>
              )
            })}
          </ul>
        </section>
        <section className="rounded-xl border bg-card p-5 shadow-xs lg:col-span-2">
          <h3 className="text-sm font-medium text-muted-foreground">Recent activity</h3>
          <ul className="mt-4 space-y-4 text-sm">
            {[
              { icon: <CheckCircle2 className="size-4 text-success" />, text: <><b className="font-medium">Crew B</b> finished Office sanitation at Brightline Dental</>, time: "12 min ago" },
              { icon: <CircleDollarSign className="size-4 text-primary" />, text: <><b className="font-medium">Maya Chen</b> paid invoice INV-2041 · $185.00</>, time: "40 min ago" },
              { icon: <Star className="size-4 text-warning" />, text: <><b className="font-medium">Harbor Yoga Studio</b> left a 5-star review: "Spotless as always"</>, time: "2 h ago" },
              { icon: <KanbanSquare className="size-4 text-info" />, text: <><b className="font-medium">Tidal Health Clinic</b> moved to Walkthrough</>, time: "Yesterday" },
            ].map((a, i) => (
              <li key={i} className="flex items-start gap-3">
                <span className="mt-0.5 grid size-7 shrink-0 place-items-center rounded-full bg-muted">{a.icon}</span>
                <span className="flex-1 pt-1">{a.text}</span>
                <span className="shrink-0 pt-1 text-xs text-muted-foreground">{a.time}</span>
              </li>
            ))}
          </ul>
        </section>
      </div>
    </div>
  )
}

function ContactsScreen({ onOpen }: { onOpen: (c: Client) => void }) {
  const [type, setType] = React.useState<string>("all")
  const rows = CLIENTS.filter((c) => type === "all" || c.type.toLowerCase() === type)
  const columns: DataGridColumn<Client>[] = [
    { id: "name", header: "Client", sortable: true, hideable: false, width: 240, isRowHeader: true, value: (c) => \`\${c.name} \${c.contact}\`,
      cell: (c) => (
        <div className="flex min-w-0 items-center gap-3">
          {c.type === "Commercial" ? <span className="grid size-8 shrink-0 place-items-center rounded-lg bg-muted"><Building2 className="size-4 text-muted-foreground" /></span> : <Avatar name={c.name} size="sm" />}
          <div className="min-w-0"><div className="truncate font-medium">{c.name}</div><div className="truncate text-xs text-muted-foreground">{c.type === "Commercial" ? c.contact : c.phone}</div></div>
        </div>
      ) },
    { id: "plan", header: "Plan", sortable: true, value: (c) => c.plan, cell: (c) => <span className="text-sm">{c.plan}</span> },
    { id: "city", header: "Location", sortable: true, value: (c) => c.city, cell: (c) => <span className="whitespace-nowrap text-sm text-muted-foreground">{c.address}, {c.city}</span> },
    { id: "status", header: "Status", sortable: true, value: (c) => c.status, cell: (c) => <Badge variant={statusBadge[c.status]} dot size="sm">{c.status}</Badge> },
    { id: "ltv", header: "Lifetime value", sortable: true, align: "end", value: (c) => c.ltv, cell: (c) => <span className="tabular-nums">{formatCurrency(c.ltv)}</span> },
    { id: "last", header: "Last visit", value: (c) => c.lastVisit, cell: (c) => <span className="text-sm text-muted-foreground">{c.lastVisit}</span>, defaultHidden: false },
  ]
  return (
    <div className="flex flex-col gap-6">
      <PageHeader title="Clients" description={\`\${CLIENTS.length} clients · \${CLIENTS.filter((c) => c.status === "Active").length} on a recurring plan\`} actions={<><Button variant="outline" size="sm"><Download />Export</Button><Button size="sm"><Plus />Add client</Button></>} />
      <Tabs selectedKey={type} onSelectionChange={(k) => setType(String(k))} variant="pills">
        <TabList aria-label="Client type">
          <Tab id="all" count={CLIENTS.length}>All</Tab>
          <Tab id="residential" count={CLIENTS.filter((c) => c.type === "Residential").length}>Residential</Tab>
          <Tab id="commercial" count={CLIENTS.filter((c) => c.type === "Commercial").length}>Commercial</Tab>
        </TabList>
      </Tabs>
      <DataGrid
        columns={columns}
        rows={rows}
        searchable
        aria-label="Clients"
        searchPlaceholder="Search clients…"
        selectionMode="multiple"
        defaultPageSize={8}
        onRowAction={onOpen}
        bulkActions={(sel, clear) => <><Button size="xs" variant="ghost"><Mail />Email {sel.length}</Button><Button size="xs" variant="ghost" onPress={clear}>Clear</Button></>}
      />
    </div>
  )
}

function PipelineScreen({ onOpen }: { onOpen: (d: Deal) => void }) {
  const [deals, setDeals] = React.useState(DEALS)
  const open = deals.filter((d) => d.columnId !== "won").reduce((s, d) => s + d.value, 0)
  return (
    <div className="flex min-h-0 flex-col gap-6">
      <PageHeader title="Pipeline" description={\`\${formatCurrency(open)} in open quotes (monthly value) · drag cards to update stage\`} actions={<><Button variant="outline" size="sm"><Filter />Filter</Button><Button size="sm"><Plus />New quote</Button></>} />
      <div className="-mx-4 overflow-x-auto px-4 pb-2 sm:-mx-6 sm:px-6">
        <Kanban
          columns={DEAL_COLUMNS}
          items={deals}
          onItemsChange={setDeals}
          getTextValue={(d) => \`\${d.title}, \${d.client}\`}
          onCardAction={onOpen}
          columnSummary={(items) => <span className="tabular-nums">{formatCurrency(items.reduce((s, d) => s + d.value, 0))}</span>}
          renderCard={(d) => (
            <div className="space-y-3">
              <div className="flex items-start justify-between gap-2">
                <p className="text-sm font-medium leading-snug">{d.title}</p>
                {d.hot ? <Badge variant="destructive" size="sm">Hot</Badge> : null}
              </div>
              <p className="flex items-center gap-1.5 text-xs text-muted-foreground"><Home className="size-3" />{d.client} · {d.sqft}</p>
              <div className="flex items-center justify-between">
                <span className="text-sm font-semibold tabular-nums">{formatCurrency(d.value)}<span className="text-xs font-normal text-muted-foreground">/mo</span></span>
                <Avatar name={d.owner} size="xs" />
              </div>
            </div>
          )}
        />
      </div>
    </div>
  )
}

function fmtHour(h: number) {
  const hh = Math.floor(h), mm = Math.round((h - hh) * 60)
  return \`\${((hh + 11) % 12) + 1}:\${String(mm).padStart(2, "0")}\${hh < 12 ? "a" : "p"}\`
}

function ScheduleScreen({ onOpenJob, initialCrew = "all" }: { onOpenJob: (j: Job) => void; initialCrew?: "all" | CrewId }) {
  const [crew, setCrew] = React.useState<"all" | CrewId>(initialCrew)
  const events: CalendarEvent[] = JOBS.filter((j) => crew === "all" || j.crew === crew).map((j) => {
    const start = new Date(WEEK_START); start.setDate(start.getDate() + j.day); start.setHours(Math.floor(j.start), (j.start % 1) * 60)
    const end = new Date(start.getTime() + j.dur * 3600_000)
    return { id: j.id, title: j.client, start, end, tone: crewTone[j.crew], location: \`\${j.service} · Crew \${j.crew}\` }
  })
  return (
    <div className="flex flex-col gap-6">
      <PageHeader title="Schedule" description="68 jobs this week · drag-free planning, click a job to see details" actions={<Button size="sm"><Plus />Schedule job</Button>} />
      <div role="group" aria-label="Crew" className="flex flex-wrap gap-2">
        {(["all", "A", "B", "C"] as const).map((c) => (
          <AriaButton key={c} onPress={() => setCrew(c)} aria-pressed={crew === c} className={cn("flex h-8 items-center gap-2 rounded-full border px-3 text-sm font-medium outline-none transition-colors data-[focus-visible]:ring-2 data-[focus-visible]:ring-ring", crew === c ? "border-foreground bg-foreground text-background" : "text-muted-foreground data-[hovered]:text-foreground")}>
            {c !== "all" ? <span className={cn("size-2 rounded-full", c === "A" ? "bg-primary" : c === "B" ? "bg-info" : "bg-chart-5")} /> : null}
            {c === "all" ? "All crews" : \`Crew \${c}\`}
          </AriaButton>
        ))}
      </div>
      <WeekView events={events} defaultWeek={WEEK_START} hideWeekends startHour={7} endHour={18} maxHeight={560} onEventPress={(e) => { const j = JOBS.find((x) => x.id === e.id); if (j) onOpenJob(j) }} />
    </div>
  )
}

function InvoicesScreen() {
  const [tab, setTab] = React.useState<string>("all")
  const rows = INVOICES.filter((i) => tab === "all" || i.status.toLowerCase() === tab)
  const sum = (s: InvStatus) => INVOICES.filter((i) => i.status === s).reduce((a, i) => a + i.amount, 0)
  return (
    <div className="flex flex-col gap-6">
      <PageHeader title="Invoices" description="Auto-sent after each completed job" actions={<Button size="sm"><Plus />New invoice</Button>} />
      <div className="grid gap-4 sm:grid-cols-3">
        {[{ l: "Paid (30 days)", v: sum("Paid"), c: "text-success" }, { l: "Awaiting payment", v: sum("Due"), c: "text-info" }, { l: "Overdue", v: sum("Overdue"), c: "text-destructive" }].map((s) => (
          <div key={s.l} className="rounded-xl border bg-card p-5 shadow-xs">
            <p className="text-sm text-muted-foreground">{s.l}</p>
            <p className={cn("mt-1 text-2xl font-semibold tabular-nums tracking-tight", s.c)}>{formatCurrency(s.v)}</p>
          </div>
        ))}
      </div>
      <div className="overflow-hidden rounded-xl border bg-card shadow-xs">
        <Tabs selectedKey={tab} onSelectionChange={(k) => setTab(String(k))} className="border-b px-3">
          <TabList aria-label="Invoice status" className="shadow-none">
            {["all", "paid", "due", "overdue", "draft"].map((t) => <Tab key={t} id={t} className="capitalize">{t}</Tab>)}
          </TabList>
        </Tabs>
        <div className="overflow-x-auto">
          <table className="w-full min-w-[640px] text-sm">
            <thead className="text-left text-xs text-muted-foreground"><tr className="border-b"><th className="px-5 py-2.5 font-medium">Invoice</th><th className="px-5 py-2.5 font-medium">Client</th><th className="px-5 py-2.5 font-medium">Issued</th><th className="px-5 py-2.5 font-medium">Due</th><th className="px-5 py-2.5 font-medium">Status</th><th className="px-5 py-2.5 text-right font-medium">Amount</th><th className="w-12" /></tr></thead>
            <tbody className="divide-y">
              {rows.map((i) => (
                <tr key={i.id} className="transition-colors hover:bg-muted/40">
                  <td className="px-5 py-3 font-mono text-xs">{i.id}</td>
                  <td className="px-5 py-3 font-medium">{i.client}</td>
                  <td className="px-5 py-3 text-muted-foreground">{i.issued}</td>
                  <td className="px-5 py-3 text-muted-foreground">{i.due}</td>
                  <td className="px-5 py-3"><Badge variant={invBadge[i.status]} size="sm" dot>{i.status}</Badge></td>
                  <td className="px-5 py-3 text-right font-medium tabular-nums">{formatCurrency(i.amount)}</td>
                  <td className="px-2 py-3">
                    <MenuTrigger>
                      <Button variant="ghost" size="icon-xs" aria-label={\`Actions for \${i.id}\`}><MoreHorizontal /></Button>
                      <MenuPopover placement="bottom end">
                        <Menu aria-label="Invoice actions">
                          <MenuItem icon={<Mail />}>Send reminder</MenuItem>
                          <MenuItem icon={<Download />}>Download PDF</MenuItem>
                          <MenuSeparator />
                          <MenuItem icon={<CheckCircle2 />}>Mark as paid</MenuItem>
                        </Menu>
                      </MenuPopover>
                    </MenuTrigger>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </div>
    </div>
  )
}

function SettingsScreen() {
  return (
    <div className="flex flex-col gap-6">
      <PageHeader title="Settings" description="Manage your business profile, services and team" />
      <Tabs variant="vertical" defaultSelectedKey="business" className="flex-col md:flex-row">
        <TabList aria-label="Settings sections" className="w-full flex-row md:w-48 md:flex-col">
          <Tab id="business">Business</Tab>
          <Tab id="services">Services</Tab>
          <Tab id="team">Team</Tab>
          <Tab id="notifications">Notifications</Tab>
        </TabList>
        <TabPanel id="business" className="max-w-2xl space-y-5">
          <div className="grid gap-4 rounded-xl border bg-card p-5 sm:grid-cols-2">
            <TextField label="Business name" defaultValue="ThoroClean Co." />
            <TextField label="Support email" defaultValue="hello@thoroclean.com" type="email" />
            <TextField label="Phone" defaultValue="(503) 555-0142" />
            <Select label="Time zone" defaultSelectedKey="pt"><SelectItem id="pt">Pacific Time (PT)</SelectItem><SelectItem id="mt">Mountain Time (MT)</SelectItem><SelectItem id="et">Eastern Time (ET)</SelectItem></Select>
            <TextField label="Service area" defaultValue="Portland metro, up to 25 miles" className="sm:col-span-2" />
          </div>
          <div className="flex justify-end"><Button>Save changes</Button></div>
        </TabPanel>
        <TabPanel id="services" className="max-w-2xl">
          <ul className="divide-y rounded-xl border bg-card">
            {[["Standard clean", "2–3 hrs", 140], ["Deep clean", "4–5 hrs", 280], ["Move-in / move-out", "5–6 hrs", 360], ["Office clean", "per 1,000 sq ft", 65], ["Window wash", "per pane", 8]].map(([n, d, p]) => (
              <li key={n as string} className="flex items-center justify-between gap-4 px-5 py-4">
                <div><p className="font-medium">{n}</p><p className="text-xs text-muted-foreground">{d}</p></div>
                <span className="font-medium tabular-nums">{formatCurrency(p as number)}</span>
              </li>
            ))}
          </ul>
        </TabPanel>
        <TabPanel id="team" className="max-w-2xl">
          <ul className="divide-y rounded-xl border bg-card">
            {(Object.entries(CREWS) as [CrewId, string[]][]).flatMap(([c, people]) => people.map((p) => (
              <li key={p} className="flex items-center gap-3 px-5 py-3.5">
                <Avatar name={p} size="sm" />
                <div className="flex-1"><p className="text-sm font-medium">{p}</p><p className="text-xs text-muted-foreground">Cleaner · Crew {c}</p></div>
                <Badge variant="outline" size="sm">Field app</Badge>
              </li>
            )))}
          </ul>
        </TabPanel>
        <TabPanel id="notifications" className="max-w-2xl">
          <div className="space-y-5 rounded-xl border bg-card p-5">
            <Switch defaultSelected labelPosition="start" description="Text clients the evening before a visit">Appointment reminders</Switch>
            <Switch defaultSelected labelPosition="start" description="Email me when a crew marks a job complete">Job completed</Switch>
            <Switch labelPosition="start" description="A summary of revenue and reviews every Monday">Weekly digest</Switch>
          </div>
        </TabPanel>
      </Tabs>
    </div>
  )
}

/* ---------------------------------------------------------------- record sheets */

function ClientDetail({ c }: { c: Client }) {
  const jobs = JOBS.slice(0, 3)
  return (
    <div className="p-5">
      <div className="flex items-start gap-4">
        <Avatar name={c.name} size="xl" shape={c.type === "Commercial" ? "square" : "circle"} />
        <div className="min-w-0">
          <h2 className="truncate text-xl font-semibold tracking-tight">{c.name}</h2>
          <p className="text-sm text-muted-foreground">{c.type} · {c.plan} plan</p>
          <div className="mt-2 flex gap-1.5"><Badge variant={statusBadge[c.status]} dot size="sm">{c.status}</Badge><Badge variant="outline" size="sm"><Star className="fill-current text-warning" />{c.rating}</Badge></div>
        </div>
      </div>
      <div className="mt-5 flex gap-2"><Button size="sm" className="flex-1"><CalendarDays />Book visit</Button><Button size="sm" variant="outline" className="flex-1"><Phone />Call</Button><Button size="icon-sm" variant="outline" aria-label="Email"><Mail /></Button></div>
      <dl className="mt-6 grid grid-cols-2 gap-4 rounded-xl border p-4 text-sm">
        <div><dt className="text-xs text-muted-foreground">Contact</dt><dd className="font-medium">{c.contact}</dd></div>
        <div><dt className="text-xs text-muted-foreground">Phone</dt><dd className="font-medium">{c.phone}</dd></div>
        <div className="col-span-2"><dt className="text-xs text-muted-foreground">Address</dt><dd className="flex items-center gap-1.5 font-medium"><MapPin className="size-3.5 text-muted-foreground" />{c.address}, {c.city}, OR</dd></div>
        <div><dt className="text-xs text-muted-foreground">Lifetime value</dt><dd className="font-medium tabular-nums">{formatCurrency(c.ltv)}</dd></div>
        <div><dt className="text-xs text-muted-foreground">Last visit</dt><dd className="font-medium">{c.lastVisit}</dd></div>
      </dl>
      <h3 className="mt-6 text-sm font-semibold">Upcoming & recent visits</h3>
      <ul className="mt-3 space-y-2">
        {jobs.map((j, i) => (
          <li key={j.id} className="flex items-center gap-3 rounded-lg border px-3 py-2.5 text-sm">
            <Clock className="size-4 text-muted-foreground" />
            <span className="flex-1">{j.service}<span className="block text-xs text-muted-foreground">{["Dec 7", "Nov 23", "Nov 9"][i]} · Crew {j.crew}</span></span>
            <Badge size="sm" variant={i === 0 ? "info" : "success"}>{i === 0 ? "Scheduled" : "Done"}</Badge>
          </li>
        ))}
      </ul>
      <h3 className="mt-6 text-sm font-semibold">Notes</h3>
      <p className="mt-2 rounded-lg bg-muted/60 p-3 text-sm text-muted-foreground">Gate code 4417. Friendly dog (Biscuit). Use fragrance-free products in the nursery.</p>
    </div>
  )
}

function JobDetail({ j }: { j: Job }) {
  return (
    <div className="p-5">
      <Badge variant={jobBadge[j.status]} size="sm">{j.status}</Badge>
      <h2 className="mt-3 text-xl font-semibold tracking-tight">{j.service}</h2>
      <p className="text-sm text-muted-foreground">{j.client}</p>
      <dl className="mt-6 space-y-3 text-sm">
        <div className="flex items-center gap-3"><Clock className="size-4 text-muted-foreground" />{["Mon", "Tue", "Wed", "Thu", "Fri"][j.day]}, {fmtHour(j.start)} – {fmtHour(j.start + j.dur)} ({j.dur} h)</div>
        <div className="flex items-center gap-3"><MapPin className="size-4 text-muted-foreground" />{j.address}, Portland</div>
        <div className="flex items-center gap-3"><Users className="size-4 text-muted-foreground" />Crew {j.crew}: {CREWS[j.crew].join(", ")}</div>
      </dl>
      <h3 className="mt-6 text-sm font-semibold">Checklist</h3>
      <ul className="mt-3 space-y-2 text-sm">
        {["Kitchen surfaces and appliances", "Bathrooms sanitised", "Floors vacuumed and mopped", "Trash taken out"].map((t, i) => (
          <li key={t} className="flex items-center gap-2.5"><CheckCircle2 className={cn("size-4", j.status === "Done" || (j.status === "In progress" && i < 2) ? "text-success" : "text-muted-foreground/40")} />{t}</li>
        ))}
      </ul>
      <div className="mt-6 flex gap-2"><Button size="sm" className="flex-1">Message crew</Button><Button size="sm" variant="outline" className="flex-1">Reschedule</Button></div>
    </div>
  )
}

/* ---------------------------------------------------------------- app */

export default function TemplateCrmApp() {
  const [screen, setScreen] = React.useState<Screen>("dashboard")
  const [cmd, setCmd] = React.useState(false)
  const [branch, setBranch] = React.useState("Portland")
  const [record, setRecord] = React.useState<{ kind: "client"; c: Client } | { kind: "job"; j: Job } | { kind: "deal"; d: Deal } | null>(null)
  useCommandShortcut(() => setCmd((o) => !o))
  const mainRef = React.useRef<HTMLDivElement>(null)
  const [visit, setVisit] = React.useState(0)
  const [crewFilter, setCrewFilter] = React.useState<"all" | CrewId>("all")
  const go = (s: Screen, crew: "all" | CrewId = "all") => { setScreen(s); setCrewFilter(crew); setVisit((v) => v + 1); mainRef.current?.scrollTo({ top: 0 }) }

  const title = screen === "settings" ? "Settings" : NAV.find((n) => n.id === screen)?.label

  return (
    <SidebarProvider className="h-svh min-h-[600px]">
      <Sidebar variant="inset" collapsible="icon" aria-label="ThoroClean navigation">
        <SidebarHeader>
          <SidebarMenu>
            <SidebarMenuItem>
              <MenuTrigger>
                <SidebarMenuButton size="lg" tooltip="ThoroClean">
                  <span className="grid size-8 shrink-0 place-items-center rounded-lg bg-gradient-to-br from-brand-from to-brand-to text-white"><Sparkles className="size-4" /></span>
                  <span className="grid min-w-0 flex-1 leading-tight"><span className="truncate font-semibold text-sidebar-foreground">ThoroClean</span><span className="truncate text-xs text-sidebar-foreground/60">{branch} · Pro</span></span>
                  <ChevronsUpDown className="ml-auto size-4 text-sidebar-foreground/50" />
                </SidebarMenuButton>
                <MenuPopover placement="bottom start" className="w-56">
                  <Menu aria-label="Location" selectionMode="single" selectedKeys={[branch]} onSelectionChange={(k) => { const v = [...k][0]; if (v) { setBranch(String(v)); toast(\`Switched to ThoroClean \${String(v)}\`) } }}>
                    <MenuSection title="Locations">
                      <MenuItem id="Portland">Portland</MenuItem>
                      <MenuItem id="Seattle">Seattle</MenuItem>
                    </MenuSection>
                  </Menu>
                </MenuPopover>
              </MenuTrigger>
            </SidebarMenuItem>
          </SidebarMenu>
        </SidebarHeader>
        <SidebarContent>
          <SidebarGroup>
            <SidebarGroupLabel>Workspace</SidebarGroupLabel>
            <SidebarMenu>{NAV.map((n) => <NavButton key={n.id} item={n} active={screen === n.id} onSelect={go} />)}</SidebarMenu>
          </SidebarGroup>
          <SidebarGroup>
            <SidebarGroupLabel>Crews</SidebarGroupLabel>
            <SidebarMenu>
              {(Object.keys(CREWS) as CrewId[]).map((c, i) => (
                <SidebarMenuItem key={c}>
                  <SidebarMenuButton tooltip={\`Crew \${c}\`} isActive={screen === "schedule" && crewFilter === c} onPress={() => go("schedule", c)}>
                    <span className={cn("ml-1 size-2 shrink-0 rounded-full", ["bg-primary", "bg-info", "bg-chart-5"][i])} />
                    <span className="flex-1 truncate">Crew {c}</span>
                    <span className="text-xs text-sidebar-foreground/50">{[5, 4, 4][i]} jobs</span>
                  </SidebarMenuButton>
                </SidebarMenuItem>
              ))}
            </SidebarMenu>
          </SidebarGroup>
        </SidebarContent>
        <SidebarFooter>
          <SidebarMenu>
            <NavButton item={{ id: "settings", label: "Settings", icon: <Settings /> }} active={screen === "settings"} onSelect={go} />
            <SidebarMenuItem>
              <MenuTrigger>
                <SidebarMenuButton size="lg" tooltip="Dana Whitfield">
                  <Avatar name="Dana Whitfield" size="sm" />
                  <span className="grid min-w-0 flex-1 leading-tight"><span className="truncate text-sm font-medium text-sidebar-foreground">Dana Whitfield</span><span className="truncate text-xs text-sidebar-foreground/60">Owner</span></span>
                  <ChevronsUpDown className="ml-auto size-4 text-sidebar-foreground/50" />
                </SidebarMenuButton>
                <MenuPopover placement="top start" className="w-56">
                  <Menu aria-label="Account" onAction={(k) => (k === "settings" ? go("settings") : toast("Logged out", { description: "Demo: you stay signed in here." }))}>
                    <MenuItem id="settings" icon={<Settings />}>Settings</MenuItem>
                    <MenuSeparator />
                    <MenuItem id="logout" icon={<LogOut />}>Log out</MenuItem>
                  </Menu>
                </MenuPopover>
              </MenuTrigger>
            </SidebarMenuItem>
          </SidebarMenu>
        </SidebarFooter>
        <SidebarRail />
      </Sidebar>

      <SidebarInset ref={mainRef}>
        <header className="sticky top-0 z-20 flex h-14 shrink-0 items-center gap-2 border-b bg-background/85 px-3 backdrop-blur-md sm:px-4">
          <SidebarTrigger className="-ml-1" />
          <div aria-hidden className="mx-1 hidden h-4 w-px bg-border sm:block" />
          <p className="hidden text-sm sm:block"><span className="text-muted-foreground">ThoroClean</span><span className="mx-1.5 text-muted-foreground/50">/</span><span className="font-medium">{title}</span></p>
          <p className="truncate text-sm font-medium sm:hidden">{title}</p>
          <div className="flex-1" />
          <AriaButton onPress={() => setCmd(true)} className="flex h-8 min-w-0 items-center gap-2 rounded-lg border border-input bg-muted/40 px-2.5 text-sm text-muted-foreground outline-none transition-colors data-[hovered]:bg-muted/70 data-[focus-visible]:ring-[3px] data-[focus-visible]:ring-ring sm:w-64">
            <Search className="size-4 shrink-0" /><span className="hidden flex-1 truncate text-left sm:block">Search or jump to…</span><kbd className="hidden rounded border bg-background px-1.5 font-mono text-[10px] sm:inline">⌘K</kbd>
          </AriaButton>
          <Button variant="ghost" size="icon-sm" aria-label="Notifications" className="relative" onPress={() => toast("2 new notifications", { description: "Crew B finished Brightline Dental · Invoice #1043 was paid." })}><Bell /><span className="absolute right-1.5 top-1.5 size-1.5 rounded-full bg-primary" /></Button>
        </header>
        <div key={\`\${screen}-\${visit}\`} className="flex flex-1 animate-fade-in flex-col p-4 sm:p-6">
          {screen === "dashboard" && <DashboardScreen go={go} onOpenJob={(j) => setRecord({ kind: "job", j })} />}
          {screen === "contacts" && <ContactsScreen onOpen={(c) => setRecord({ kind: "client", c })} />}
          {screen === "pipeline" && <PipelineScreen onOpen={(d) => setRecord({ kind: "deal", d })} />}
          {screen === "schedule" && <ScheduleScreen initialCrew={crewFilter} onOpenJob={(j) => setRecord({ kind: "job", j })} />}
          {screen === "invoices" && <InvoicesScreen />}
          {screen === "settings" && <SettingsScreen />}
        </div>
      </SidebarInset>

      <Sheet isOpen={record !== null} onOpenChange={(o) => !o && setRecord(null)} title={record?.kind === "client" ? "Client" : record?.kind === "job" ? "Job" : "Quote"}>
        {record?.kind === "client" ? <ClientDetail c={record.c} /> : null}
        {record?.kind === "job" ? <JobDetail j={record.j} /> : null}
        {record?.kind === "deal" ? (
          <div className="p-5">
            <Badge variant="outline" size="sm">{DEAL_COLUMNS.find((c) => c.id === record.d.columnId)?.title}</Badge>
            <h2 className="mt-3 text-xl font-semibold tracking-tight">{record.d.title}</h2>
            <p className="text-sm text-muted-foreground">{record.d.client} · {record.d.sqft}</p>
            <p className="mt-6 text-3xl font-semibold tabular-nums tracking-tight">{formatCurrency(record.d.value)}<span className="text-base font-normal text-muted-foreground"> / month</span></p>
            <div className="mt-6 flex items-center gap-3 rounded-xl border p-4 text-sm"><Avatar name={record.d.owner} size="sm" /><div><p className="font-medium">{record.d.owner}</p><p className="text-xs text-muted-foreground">Quote owner</p></div></div>
            <div className="mt-6 flex gap-2"><Button size="sm" className="flex-1" onPress={() => toast.success("Quote sent", { description: \`Emailed to \${record.d.client}.\` })}>Send quote</Button><Button size="sm" variant="outline" className="flex-1" onPress={() => toast.success("Walkthrough booked", { description: "Tuesday at 10:00 AM with " + record.d.owner })}>Book walkthrough</Button></div>
          </div>
        ) : null}
      </Sheet>

      <CommandDialog isOpen={cmd} onOpenChange={setCmd} onAction={(k) => {
        const key = String(k)
        if (key.startsWith("go:")) go(key.slice(3) as Screen)
        else if (key.startsWith("client:")) { const c = CLIENTS.find((x) => x.id === key.slice(7)); if (c) setRecord({ kind: "client", c }) }
      }}>
        <CommandGroup title="Go to">
          {NAV.map((n) => <CommandItem key={n.id} id={\`go:\${n.id}\`} icon={n.icon}>{n.label}</CommandItem>)}
          <CommandItem id="go:settings" icon={<Settings />}>Settings</CommandItem>
        </CommandGroup>
        <CommandGroup title="Clients">
          {CLIENTS.slice(0, 8).map((c) => <CommandItem key={c.id} id={\`client:\${c.id}\`} icon={<Avatar name={c.name} size="xs" />} description={\`\${c.address}, \${c.city}\`}>{c.name}</CommandItem>)}
        </CommandGroup>
      </CommandDialog>
      <Toaster />
    </SidebarProvider>
  )
}
`;export{e as default};