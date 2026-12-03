var e=`// SPDX-License-Identifier: MIT
// Copyright (c) 2026 Senova Systems LLC and contributors
import * as React from "react"
import { ArrowUpRight, Bell, Building2, ChevronsUpDown, CircleDollarSign, Contact, LayoutDashboard, LineChart, Plus, Settings, Sparkles } from "@/components/ui/icons"
import { AppShell, AppShellSearch } from "@/components/ui/app-shell"
import {
  SidebarContent,
  SidebarFooter,
  SidebarGroup,
  SidebarGroupLabel,
  SidebarHeader,
  SidebarMenu,
  SidebarMenuButton,
  SidebarMenuItem,
} from "@/components/ui/sidebar"
import { Breadcrumbs } from "@/components/ui/breadcrumbs"
import { Button } from "@/components/ui/button"
import { Avatar } from "@/components/ui/avatar"
import { Badge } from "@/components/ui/badge"
import { Toaster, toast } from "@/components/ui/toast"
import type { Meta } from "@/lib/meta"

export const meta = {
  title: "App Shell",
  description: "Opinionated application layout: inset sidebar, sticky header with breadcrumbs, search and actions, and a scrollable main area.",
  category: "Layout",
  tags: ["layout", "app", "shell", "dashboard", "sidebar", "header", "scaffold"],
  agent: "Use as the root of any app page (CRM, dashboard, settings). Slots: \`sidebar\` (SidebarHeader/SidebarContent/SidebarFooter from sidebar), \`breadcrumbs\`, \`search\` (AppShellSearch with onPress), \`actions\`, children = page. \`sidebarProps\` sets variant/collapsible; \`defaultOpen\`/\`onOpenChange\` persist state; pass a height class via className when embedding (default h-svh). Build from Sidebar primitives directly for unusual layouts.",
} satisfies Meta

const NAV = [
  { label: "Overview", icon: <LayoutDashboard /> },
  { label: "Pipeline", icon: <CircleDollarSign />, badge: 8 },
  { label: "Companies", icon: <Building2 /> },
  { label: "Contacts", icon: <Contact /> },
  { label: "Reports", icon: <LineChart /> },
]

const DEALS = [
  { company: "Northwind Traders", owner: "Priya Raman", stage: "Negotiation", value: "$48,000", tone: "warning" as const },
  { company: "Lumen Health", owner: "Theo Lindqvist", stage: "Proposal", value: "$22,500", tone: "info" as const },
  { company: "Fieldnote", owner: "Maya Okafor", stage: "Won", value: "$61,200", tone: "success" as const },
  { company: "Orbit Logistics", owner: "Daniel Cho", stage: "Discovery", value: "$15,000", tone: "secondary" as const },
]

export default function Example() {
  const [active, setActive] = React.useState("Pipeline")
  const [deals, setDeals] = React.useState(DEALS)
  // In a narrow frame (a tile, a split screen) start with the sidebar collapsed to icons so the page keeps its room.
  const frame = React.useRef<HTMLDivElement>(null)
  const [open, setOpen] = React.useState(true)
  React.useLayoutEffect(() => {
    if (frame.current && frame.current.clientWidth < 600) setOpen(false)
  }, [])
  const addDeal = () => {
    const n = deals.length - DEALS.length + 1
    setDeals((d) => [{ company: \`New deal \${n}\`, owner: "Jordan Reyes", stage: "Discovery", value: "$0", tone: "secondary" as const }, ...d])
    toast.success("Deal created", { description: \`“New deal \${n}” added to Discovery. Fill in the company and value.\` })
  }
  return (
    <div ref={frame} className="w-full max-w-5xl overflow-hidden rounded-xl border shadow-sm">
      <AppShell
        className="h-[560px]"
        open={open}
        onOpenChange={setOpen}
        sidebar={
          <>
            <SidebarHeader>
              <SidebarMenu>
                <SidebarMenuItem>
                  <SidebarMenuButton size="lg" tooltip="Acme Sales" onPress={() => toast("Switch workspace", { description: "You'd choose between Acme Sales and Acme Support here." })}>
                    <span className="flex size-8 shrink-0 items-center justify-center rounded-lg bg-primary text-sm font-semibold text-primary-foreground">A</span>
                    <span className="grid flex-1 leading-tight group-data-[collapsible=icon]/sidebar:hidden">
                      <span className="truncate font-semibold text-sidebar-foreground">Acme Sales</span>
                      <span className="truncate text-xs text-sidebar-foreground/60">Pro plan</span>
                    </span>
                    <ChevronsUpDown className="size-4 text-sidebar-foreground/50 group-data-[collapsible=icon]/sidebar:hidden" />
                  </SidebarMenuButton>
                </SidebarMenuItem>
              </SidebarMenu>
            </SidebarHeader>
            <SidebarContent>
              <SidebarGroup>
                <SidebarGroupLabel>CRM</SidebarGroupLabel>
                <SidebarMenu>
                  {NAV.map((n) => (
                    <SidebarMenuItem key={n.label}>
                      <SidebarMenuButton icon={n.icon} badge={n.badge} isActive={active === n.label} onPress={() => setActive(n.label)}>
                        {n.label}
                      </SidebarMenuButton>
                    </SidebarMenuItem>
                  ))}
                </SidebarMenu>
              </SidebarGroup>
              <SidebarGroup>
                <SidebarGroupLabel>Account</SidebarGroupLabel>
                <SidebarMenu>
                  <SidebarMenuItem>
                    <SidebarMenuButton icon={<Settings />} isActive={active === "Settings"} onPress={() => setActive("Settings")}>Settings</SidebarMenuButton>
                  </SidebarMenuItem>
                </SidebarMenu>
              </SidebarGroup>
            </SidebarContent>
            <SidebarFooter>
              <div className="rounded-xl border border-sidebar-border bg-background p-3 text-xs group-data-[collapsible=icon]/sidebar:hidden">
                <div className="flex items-center gap-1.5 font-medium text-sidebar-foreground"><Sparkles className="size-3.5 text-primary" /> Forecasting is here</div>
                <p className="mt-1 text-sidebar-foreground/60">Predict quarter-end revenue from your live pipeline.</p>
              </div>
              <SidebarMenu>
                <SidebarMenuItem>
                  <SidebarMenuButton size="lg" tooltip="Jordan Reyes" onPress={() => toast("Account menu", { description: "Profile, preferences and sign out for Jordan Reyes." })}>
                    <Avatar name="Jordan Reyes" size="sm" status="online" />
                    <span className="grid flex-1 leading-tight group-data-[collapsible=icon]/sidebar:hidden">
                      <span className="truncate font-medium text-sidebar-foreground">Jordan Reyes</span>
                      <span className="truncate text-xs text-sidebar-foreground/60">Account executive</span>
                    </span>
                  </SidebarMenuButton>
                </SidebarMenuItem>
              </SidebarMenu>
            </SidebarFooter>
          </>
        }
        breadcrumbs={<Breadcrumbs items={[{ label: "Acme Sales", href: "#acme" }, { label: active }]} />}
        search={<AppShellSearch placeholder="Search deals, people…" onPress={() => toast("Search", { description: "Find deals, companies and people. Press ⌘K from anywhere." })} />}
        actions={
          <>
            <Button variant="ghost" size="icon-sm" aria-label="Notifications" onPress={() => toast.info("2 new notifications", { description: "Northwind replied to your proposal · Fieldnote signed." })}><Bell /></Button>
            <Button size="sm" aria-label="New deal" onPress={addDeal}><Plus /> <span className="hidden @sm/app-header:inline">New deal</span></Button>
          </>
        }
      >
        <div className="@container flex flex-col gap-6">
        <div className="flex flex-wrap items-end justify-between gap-3">
          <div>
            <h1 className="text-2xl font-semibold tracking-tight">{active}</h1>
            <p className="mt-1 text-sm text-muted-foreground">Q4 · 37 open deals worth $1.2M</p>
          </div>
          <Badge variant="soft">Forecast $864k</Badge>
        </div>
        <div className="grid gap-3 @xs:grid-cols-3 @lg:gap-4">
          {[
            ["Win rate", "32.4%", "+2.1 pts"],
            ["Avg. deal size", "$31.8k", "+$1.2k"],
            ["Sales cycle", "41 days", "−3 days"],
          ].map(([k, v, d]) => (
            <div key={k} className="min-w-0 rounded-xl border bg-card p-3 @lg:p-4">
              <div className="truncate text-xs text-muted-foreground">{k}</div>
              <div className="mt-1 whitespace-nowrap text-xl font-semibold @lg:text-2xl tracking-tight tabular-nums">{v}</div>
              <div className="mt-1 flex items-center gap-1 text-xs text-success"><ArrowUpRight className="size-3" />{d}</div>
            </div>
          ))}
        </div>
        <div className="overflow-hidden rounded-xl border bg-card">
          <div className="border-b px-4 py-3 text-sm font-medium">Deals closing this month</div>
          {deals.map((d) => (
            <div key={d.company} className="flex items-center gap-3 border-b px-4 py-3 text-sm last:border-0">
              <Avatar name={d.company} size="sm" shape="square" />
              <div className="min-w-0 flex-1">
                <div className="truncate font-medium">{d.company}</div>
                <div className="truncate text-xs text-muted-foreground">{d.owner}</div>
              </div>
              <Badge variant={d.tone} className="hidden @md:inline-flex">{d.stage}</Badge>
              <div className="w-20 text-right font-medium tabular-nums">{d.value}</div>
            </div>
          ))}
        </div>
        </div>
      </AppShell>
      <Toaster />
    </div>
  )
}
`;export{e as default};