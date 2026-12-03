var e=`// SPDX-License-Identifier: MIT
// Copyright (c) 2026 Senova Systems LLC and contributors
"use client"
import * as React from "react"
import { Building2, CircleDot, Download, Inbox, LayoutDashboard, ListChecks, Mail, Plus, Settings, Tag as TagIcon, Trash2, UserPlus, Users, Workflow } from "@/components/ui/icons"
import { AppShell, AppShellSearch } from "@/components/ui/app-shell"
import { SidebarContent, SidebarFooter, SidebarGroup, SidebarGroupLabel, SidebarHeader, SidebarMenu, SidebarMenuButton, SidebarMenuItem } from "@/components/ui/sidebar"
import { PageHeader } from "@/components/ui/page-header"
import { DataGrid, type DataGridColumn } from "@/components/ui/data-grid"
import { FilterBar, type FilterField, type FilterValue } from "@/components/ui/filter-bar"
import { Avatar } from "@/components/ui/avatar"
import { Badge } from "@/components/ui/badge"
import { Button } from "@/components/ui/button"
import { Tabs, TabList, Tab } from "@/components/ui/tabs"
import type { Meta } from "@/lib/meta"

export const meta = {
  title: "Contacts: data grid with filters",
  description: "A full CRM contacts screen in an app shell: saved-view tabs, filter chips, searchable sortable grid with avatars, status, owner, tags and bulk actions.",
  category: "CRM",
  tags: ["crm", "contacts", "table", "data grid", "people", "filters", "bulk actions"],
  agent: "Use as the /contacts index of a CRM. Replace CONTACTS with your records and wire bulkActions and onRowAction to your API. Filters and search run client-side on the same data.",
  height: 820,
} satisfies Meta

type Status = "lead" | "active" | "customer" | "churned"

interface Contact {
  id: string
  name: string
  title: string
  company: string
  email: string
  status: Status
  owner: string
  lastContact: string // ISO date
  tags: string[]
}

const OWNERS = ["Maya Chen", "Diego Alvarez", "Priya Raman", "Tom Becker"]

const CONTACTS: Contact[] = [
  { id: "c1", name: "Harriet Okafor", title: "Facilities Manager", company: "Brightline Property Group", email: "harriet@brightline.co", status: "customer", owner: "Maya Chen", lastContact: "2026-11-27", tags: ["Commercial", "Weekly"] },
  { id: "c2", name: "Liam Gallagher", title: "Office Manager", company: "Tidewater Dental", email: "liam.g@tidewaterdental.com", status: "active", owner: "Diego Alvarez", lastContact: "2026-11-26", tags: ["Medical"] },
  { id: "c3", name: "Sofia Marchetti", title: "Homeowner", company: "Residential", email: "sofia.marchetti@gmail.com", status: "customer", owner: "Priya Raman", lastContact: "2026-11-25", tags: ["Residential", "Bi-weekly"] },
  { id: "c4", name: "Kenji Watanabe", title: "Head of Workplace", company: "Lumen Analytics", email: "kenji@lumen.io", status: "lead", owner: "Maya Chen", lastContact: "2026-11-24", tags: ["Commercial", "Enterprise"] },
  { id: "c5", name: "Amara Nwosu", title: "Property Manager", company: "Oakridge Apartments", email: "amara@oakridgeliving.com", status: "active", owner: "Tom Becker", lastContact: "2026-11-21", tags: ["Move-out"] },
  { id: "c6", name: "Ethan Brooks", title: "COO", company: "Halcyon Coworking", email: "ethan@halcyon.work", status: "customer", owner: "Diego Alvarez", lastContact: "2026-11-20", tags: ["Commercial", "Nightly"] },
  { id: "c7", name: "Grace Lindqvist", title: "Homeowner", company: "Residential", email: "grace.l@outlook.com", status: "churned", owner: "Priya Raman", lastContact: "2026-10-02", tags: ["Residential"] },
  { id: "c8", name: "Mateo Rivera", title: "Practice Owner", company: "Northside Vet Clinic", email: "mateo@northsidevet.com", status: "lead", owner: "Tom Becker", lastContact: "2026-11-18", tags: ["Medical", "Deep clean"] },
  { id: "c9", name: "Chloe Dubois", title: "Studio Director", company: "Fieldnote Yoga", email: "chloe@fieldnoteyoga.com", status: "active", owner: "Maya Chen", lastContact: "2026-11-17", tags: ["Commercial"] },
  { id: "c10", name: "Noah Fischer", title: "Homeowner", company: "Residential", email: "noah.fischer@icloud.com", status: "customer", owner: "Diego Alvarez", lastContact: "2026-11-15", tags: ["Residential", "Weekly"] },
  { id: "c11", name: "Isabella Rossi", title: "GM", company: "Orbit Fitness", email: "isabella@orbitfit.com", status: "lead", owner: "Priya Raman", lastContact: "2026-11-12", tags: ["Commercial", "Post-construction"] },
  { id: "c12", name: "Oliver Grant", title: "Realtor", company: "Grant & Hale Realty", email: "oliver@granthale.com", status: "active", owner: "Tom Becker", lastContact: "2026-11-10", tags: ["Move-out", "Referral"] },
  { id: "c13", name: "Zara Ahmed", title: "Ops Lead", company: "Acme Logistics", email: "zara.ahmed@acmelogistics.com", status: "churned", owner: "Maya Chen", lastContact: "2026-09-14", tags: ["Commercial"] },
  { id: "c14", name: "Lucas Moreau", title: "Homeowner", company: "Residential", email: "lucas.moreau@proton.me", status: "lead", owner: "Diego Alvarez", lastContact: "2026-11-08", tags: ["Residential", "Deep clean"] },
]

const STATUS: Record<Status, { label: string; variant: "info" | "soft" | "success" | "secondary" }> = {
  lead: { label: "Lead", variant: "info" },
  active: { label: "Active deal", variant: "soft" },
  customer: { label: "Customer", variant: "success" },
  churned: { label: "Churned", variant: "secondary" },
}

const ALL_TAGS = [...new Set(CONTACTS.flatMap((c) => c.tags))].sort()

const FIELDS: FilterField[] = [
  { id: "status", label: "Status", icon: <CircleDot />, options: (Object.keys(STATUS) as Status[]).map((s) => ({ id: s, label: STATUS[s].label })) },
  { id: "owner", label: "Owner", icon: <Users />, options: OWNERS.map((o) => ({ id: o, label: o, icon: <Avatar name={o} size="xs" /> })) },
  { id: "tags", label: "Tag", icon: <TagIcon />, options: ALL_TAGS.map((t) => ({ id: t, label: t })) },
]

const VIEWS = [
  { id: "all", label: "All contacts" },
  { id: "mine", label: "My contacts" },
  { id: "stale", label: "Not contacted 30d" },
]

const TODAY = new Date("2026-11-28")
function relative(iso: string) {
  const days = Math.round((TODAY.getTime() - new Date(iso).getTime()) / 86400000)
  if (days <= 0) return "Today"
  if (days === 1) return "Yesterday"
  if (days < 7) return \`\${days} days ago\`
  if (days < 30) return \`\${Math.floor(days / 7)}w ago\`
  return new Date(iso).toLocaleDateString("en", { month: "short", day: "numeric" })
}

export default function CrmContactsTable() {
  const [contacts, setContacts] = React.useState(CONTACTS)
  const [filters, setFilters] = React.useState<FilterValue>({})
  const [view, setView] = React.useState("all")

  const rows = contacts.filter((c) => {
    if (view === "mine" && c.owner !== "Maya Chen") return false
    if (view === "stale" && (TODAY.getTime() - new Date(c.lastContact).getTime()) / 86400000 < 30) return false
    if (filters.status?.length && !filters.status.includes(c.status)) return false
    if (filters.owner?.length && !filters.owner.includes(c.owner)) return false
    if (filters.tags?.length && !c.tags.some((t) => filters.tags!.includes(t))) return false
    return true
  })

  const columns: DataGridColumn<Contact>[] = [
    {
      id: "name",
      header: "Name",
      sortable: true,
      width: 260,
      cell: (c) => (
        <div className="flex min-w-0 items-center gap-3">
          <Avatar name={c.name} size="sm" />
          <div className="min-w-0">
            <div className="truncate font-medium text-foreground">{c.name}</div>
            <div className="truncate text-xs text-muted-foreground">{c.title}</div>
          </div>
        </div>
      ),
    },
    {
      id: "company",
      header: "Company",
      sortable: true,
      cell: (c) => (
        <span className="inline-flex items-center gap-2 whitespace-nowrap">
          <span className="flex size-5 items-center justify-center rounded bg-muted text-[10px] font-semibold text-muted-foreground">{c.company[0]}</span>
          {c.company}
        </span>
      ),
    },
    { id: "email", header: "Email", cell: (c) => <span className="whitespace-nowrap text-muted-foreground">{c.email}</span> },
    { id: "status", header: "Status", sortable: true, cell: (c) => <Badge variant={STATUS[c.status].variant} dot>{STATUS[c.status].label}</Badge> },
    {
      id: "owner",
      header: "Owner",
      sortable: true,
      cell: (c) => (
        <span className="inline-flex items-center gap-2 whitespace-nowrap">
          <Avatar name={c.owner} size="xs" />
          {c.owner.split(" ")[0]}
        </span>
      ),
    },
    { id: "lastContact", header: "Last contact", sortable: true, value: (c) => c.lastContact, cell: (c) => <span className="whitespace-nowrap tabular-nums text-muted-foreground">{relative(c.lastContact)}</span> },
    {
      id: "tags",
      header: "Tags",
      value: (c) => c.tags.join(" "),
      cell: (c) => (
        <div className="flex gap-1">
          {c.tags.map((t) => <Badge key={t} variant="outline" size="sm">{t}</Badge>)}
        </div>
      ),
    },
  ]

  const sidebar = (
    <>
      <SidebarHeader>
        <div className="flex items-center gap-2 px-2 py-1.5">
          <span className="flex size-7 items-center justify-center rounded-lg bg-gradient-to-br from-brand-from to-brand-to text-xs font-bold text-white">B</span>
          <span className="truncate text-sm font-semibold">Brightside Cleaning</span>
        </div>
      </SidebarHeader>
      <SidebarContent>
        <SidebarGroup>
          <SidebarMenu>
            <SidebarMenuItem><SidebarMenuButton icon={<LayoutDashboard />}>Home</SidebarMenuButton></SidebarMenuItem>
            <SidebarMenuItem><SidebarMenuButton icon={<Inbox />} badge={4}>Inbox</SidebarMenuButton></SidebarMenuItem>
            <SidebarMenuItem><SidebarMenuButton icon={<ListChecks />} badge={7}>Tasks</SidebarMenuButton></SidebarMenuItem>
          </SidebarMenu>
        </SidebarGroup>
        <SidebarGroup>
          <SidebarGroupLabel>Records</SidebarGroupLabel>
          <SidebarMenu>
            <SidebarMenuItem><SidebarMenuButton icon={<Users />} isActive badge={contacts.length}>Contacts</SidebarMenuButton></SidebarMenuItem>
            <SidebarMenuItem><SidebarMenuButton icon={<Building2 />}>Companies</SidebarMenuButton></SidebarMenuItem>
            <SidebarMenuItem><SidebarMenuButton icon={<Workflow />}>Deals</SidebarMenuButton></SidebarMenuItem>
          </SidebarMenu>
        </SidebarGroup>
      </SidebarContent>
      <SidebarFooter>
        <SidebarMenu>
          <SidebarMenuItem><SidebarMenuButton icon={<Settings />}>Settings</SidebarMenuButton></SidebarMenuItem>
        </SidebarMenu>
      </SidebarFooter>
    </>
  )

  return (
    <AppShell
      className="h-[820px] text-foreground"
      sidebar={sidebar}
      breadcrumbs={<span className="text-sm text-muted-foreground">Records <span className="mx-1">/</span> <span className="text-foreground">Contacts</span></span>}
      search={<AppShellSearch placeholder="Search records…" />}
      actions={<Avatar name="Maya Chen" size="sm" />}
    >
      <PageHeader
        title="Contacts"
        description="Everyone you clean for, quote or chase, in one list."
        bordered={false}
        actions={
          <>
            <Button variant="outline" size="sm"><Download /> Export</Button>
            <Button size="sm"><Plus /> New contact</Button>
          </>
        }
        tabs={
          <Tabs selectedKey={view} onSelectionChange={(k) => setView(String(k))}>
            <TabList aria-label="Saved views">
              {VIEWS.map((v) => <Tab key={v.id} id={v.id}>{v.label}</Tab>)}
            </TabList>
          </Tabs>
        }
      />
      <div className="flex min-w-0 flex-col gap-3">
        <FilterBar fields={FIELDS} value={filters} onChange={setFilters} summary={\`\${rows.length} of \${contacts.length} contacts\`} />
        <DataGrid
          aria-label="Contacts"
          columns={columns}
          rows={rows}
          searchPlaceholder="Search name, company, email…"
          defaultSort={{ column: "lastContact", direction: "descending" }}
          defaultPageSize={6}
          pageSizeOptions={[6, 25, 50]}
          bulkActions={(selected, clear) => (
            <>
              <Button size="xs" variant="ghost"><UserPlus /> Assign</Button>
              <Button size="xs" variant="ghost"><Mail /> Email {selected.length}</Button>
              <Button
                size="xs"
                variant="ghost"
                className="text-destructive"
                onPress={() => {
                  const ids = new Set(selected.map((s) => s.id))
                  setContacts((cs) => cs.filter((c) => !ids.has(c.id)))
                  clear()
                }}
              >
                <Trash2 /> Delete
              </Button>
            </>
          )}
        />
      </div>
    </AppShell>
  )
}
`;export{e as default};