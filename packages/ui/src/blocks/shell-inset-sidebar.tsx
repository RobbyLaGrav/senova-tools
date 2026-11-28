// SPDX-License-Identifier: MIT
// Copyright (c) 2026 Senova Systems LLC and contributors
"use client"
import * as React from "react"
import { Button as AriaButton } from "react-aria-components"
import {
  Building2,
  Calendar,
  ChevronsUpDown,
  Download,
  Inbox,
  LayoutGrid,
  LifeBuoy,
  ListFilter,
  LogOut,
  Mail,
  Plus,
  Settings,
  Sparkles,
  Target,
  Users,
} from "lucide-react"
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
  SidebarMenuSub,
  SidebarMenuSubButton,
  SidebarMenuSubItem,
} from "@/components/ui/sidebar"
import { Breadcrumbs } from "@/components/ui/breadcrumbs"
import { Button } from "@/components/ui/button"
import { Badge } from "@/components/ui/badge"
import { Avatar, AvatarGroup } from "@/components/ui/avatar"
import { Tabs, TabList, Tab } from "@/components/ui/tabs"
import { Menu, MenuItem, MenuPopover, MenuSeparator, MenuTrigger } from "@/components/ui/menu"
import type { Meta } from "@/lib/meta"

export const meta = {
  title: "Shell: inset sidebar with floating content",
  description: "Inset layout where the sidebar sits on a tinted canvas and the page floats as a raised rounded card, with nested navigation and a CRM accounts view.",
  category: "Application Shells",
  tags: ["app shell", "inset", "sidebar", "crm", "layout", "floating"],
  agent: "Root layout for CRM or back-office apps. Built on AppShell (variant inset, collapses to icons). Replace the sidebar groups, ACCOUNTS rows and the user menu handlers.",
  height: 820,
} satisfies Meta

type Stage = "Lead" | "Qualified" | "Proposal" | "Customer"

interface Account {
  name: string
  domain: string
  owner: string
  stage: Stage
  arr: number
  contacts: string[]
  lastTouch: string
}

const ACCOUNTS: Account[] = [
  { name: "Halcyon Labs", domain: "halcyon.io", owner: "Priya Raman", stage: "Customer", arr: 84000, contacts: ["Jonah Ward", "Ava Lin", "Theo Park"], lastTouch: "Today" },
  { name: "Fieldnote", domain: "fieldnote.app", owner: "Marcus Bell", stage: "Proposal", arr: 36000, contacts: ["Ruth Okafor", "Sam Ito"], lastTouch: "Yesterday" },
  { name: "Brightwave Energy", domain: "brightwave.com", owner: "Priya Raman", stage: "Qualified", arr: 120000, contacts: ["Lena Fox", "Omar Haddad", "Kim Seo", "Ida Berg"], lastTouch: "2 days ago" },
  { name: "Copperline", domain: "copperline.co", owner: "Elena Duarte", stage: "Lead", arr: 18000, contacts: ["Noah Kent"], lastTouch: "4 days ago" },
  { name: "Mosaic Health", domain: "mosaichealth.org", owner: "Marcus Bell", stage: "Customer", arr: 210000, contacts: ["Grace Moyo", "Ben Adler", "Lucia Ortiz"], lastTouch: "Today" },
  { name: "Tidepool", domain: "tidepool.dev", owner: "Elena Duarte", stage: "Proposal", arr: 54000, contacts: ["Hana Sato", "Felix Grant"], lastTouch: "1 week ago" },
  { name: "Quarry & Co", domain: "quarry.co", owner: "Priya Raman", stage: "Qualified", arr: 42000, contacts: ["Dev Patel"], lastTouch: "3 days ago" },
]

const STAGE_VARIANT: Record<Stage, "secondary" | "info" | "warning" | "success"> = {
  Lead: "secondary",
  Qualified: "info",
  Proposal: "warning",
  Customer: "success",
}

const money = (n: number) => new Intl.NumberFormat("en", { style: "currency", currency: "USD", maximumFractionDigits: 0 }).format(n)

export default function ShellInsetSidebar() {
  const [tab, setTab] = React.useState<string>("all")
  const rows = tab === "all" ? ACCOUNTS : ACCOUNTS.filter((a) => (tab === "customers" ? a.stage === "Customer" : a.stage !== "Customer"))

  const sidebar = (
    <>
      <SidebarHeader>
        <SidebarMenu>
          <SidebarMenuItem>
            <SidebarMenuButton size="lg" tooltip="Lumen CRM">
              <span className="flex size-8 shrink-0 items-center justify-center rounded-lg bg-foreground text-background">
                <Sparkles className="size-4" />
              </span>
              <span className="grid min-w-0 flex-1 leading-tight">
                <span className="truncate font-semibold text-sidebar-foreground">Lumen</span>
                <span className="truncate text-xs text-sidebar-foreground/60">Sales workspace</span>
              </span>
              <ChevronsUpDown className="ml-auto size-4 text-sidebar-foreground/50" />
            </SidebarMenuButton>
          </SidebarMenuItem>
        </SidebarMenu>
      </SidebarHeader>
      <SidebarContent>
        <SidebarGroup>
          <SidebarMenu>
            <SidebarMenuItem>
              <SidebarMenuButton icon={<Inbox />} badge={12}>Inbox</SidebarMenuButton>
            </SidebarMenuItem>
            <SidebarMenuItem>
              <SidebarMenuButton icon={<Calendar />}>Meetings</SidebarMenuButton>
            </SidebarMenuItem>
            <SidebarMenuItem>
              <SidebarMenuButton icon={<Mail />}>Sequences</SidebarMenuButton>
            </SidebarMenuItem>
          </SidebarMenu>
        </SidebarGroup>
        <SidebarGroup>
          <SidebarGroupLabel>Records</SidebarGroupLabel>
          <SidebarMenu>
            <SidebarMenuSub label="Companies" icon={<Building2 />} isActive defaultExpanded>
              <SidebarMenuSubItem>
                <SidebarMenuSubButton isActive>All accounts</SidebarMenuSubButton>
              </SidebarMenuSubItem>
              <SidebarMenuSubItem>
                <SidebarMenuSubButton>Enterprise</SidebarMenuSubButton>
              </SidebarMenuSubItem>
              <SidebarMenuSubItem>
                <SidebarMenuSubButton>Renewals in Q1</SidebarMenuSubButton>
              </SidebarMenuSubItem>
            </SidebarMenuSub>
            <SidebarMenuItem>
              <SidebarMenuButton icon={<Users />}>People</SidebarMenuButton>
            </SidebarMenuItem>
            <SidebarMenuSub label="Deals" icon={<Target />}>
              <SidebarMenuSubItem>
                <SidebarMenuSubButton>Pipeline</SidebarMenuSubButton>
              </SidebarMenuSubItem>
              <SidebarMenuSubItem>
                <SidebarMenuSubButton>Forecast</SidebarMenuSubButton>
              </SidebarMenuSubItem>
            </SidebarMenuSub>
            <SidebarMenuItem>
              <SidebarMenuButton icon={<LayoutGrid />}>Reports</SidebarMenuButton>
            </SidebarMenuItem>
          </SidebarMenu>
        </SidebarGroup>
      </SidebarContent>
      <SidebarFooter>
        <SidebarMenu>
          <SidebarMenuItem>
            <SidebarMenuButton icon={<LifeBuoy />}>Support</SidebarMenuButton>
          </SidebarMenuItem>
          <SidebarMenuItem>
            <MenuTrigger>
              <SidebarMenuButton size="lg" tooltip="Priya Raman">
                <Avatar name="Priya Raman" size="sm" />
                <span className="grid min-w-0 flex-1 leading-tight">
                  <span className="truncate text-sm font-medium text-sidebar-foreground">Priya Raman</span>
                  <span className="truncate text-xs text-sidebar-foreground/60">priya@lumen.so</span>
                </span>
                <ChevronsUpDown className="ml-auto size-4 text-sidebar-foreground/50" />
              </SidebarMenuButton>
              <MenuPopover placement="top start" className="w-56">
                <Menu aria-label="Account">
                  <MenuItem icon={<Settings className="size-4" />}>Account settings</MenuItem>
                  <MenuItem icon={<Sparkles className="size-4" />}>What's new</MenuItem>
                  <MenuSeparator />
                  <MenuItem icon={<LogOut className="size-4" />}>Log out</MenuItem>
                </Menu>
              </MenuPopover>
            </MenuTrigger>
          </SidebarMenuItem>
        </SidebarMenu>
      </SidebarFooter>
    </>
  )

  const total = rows.reduce((s, a) => s + a.arr, 0)

  return (
    <AppShell
      sidebar={sidebar}
      breadcrumbs={<Breadcrumbs items={[{ label: "Companies", href: "#" }, { label: "All accounts" }]} />}
      search={<AppShellSearch placeholder="Search records…" />}
      actions={
        <Button size="sm" className="hidden sm:inline-flex">
          <Plus /> New company
        </Button>
      }
      contentClassName="gap-5"
    >
      <div className="flex flex-col gap-4 sm:flex-row sm:items-end sm:justify-between">
        <div>
          <h1 className="text-2xl font-semibold tracking-tight">All accounts</h1>
          <p className="mt-1 text-sm text-muted-foreground">
            {rows.length} companies · <span className="tabular-nums text-foreground">{money(total)}</span> in annual revenue
          </p>
        </div>
        <div className="flex items-center gap-2">
          <Button variant="outline" size="sm">
            <ListFilter /> Filter
          </Button>
          <Button variant="outline" size="sm">
            <Download /> Export
          </Button>
        </div>
      </div>
      <Tabs selectedKey={tab} onSelectionChange={(k) => setTab(String(k))}>
        <TabList aria-label="Account segments">
          <Tab id="all" count={ACCOUNTS.length}>All</Tab>
          <Tab id="customers" count={ACCOUNTS.filter((a) => a.stage === "Customer").length}>Customers</Tab>
          <Tab id="pipeline" count={ACCOUNTS.filter((a) => a.stage !== "Customer").length}>In pipeline</Tab>
        </TabList>
      </Tabs>
      <div className="-mt-2 overflow-hidden rounded-xl border">
        <div className="hidden grid-cols-[minmax(0,2fr)_minmax(0,1.2fr)_110px_110px_120px_100px] gap-4 border-b bg-muted/40 px-4 py-2.5 text-xs font-medium text-muted-foreground lg:grid">
          <span>Company</span>
          <span>Owner</span>
          <span>Stage</span>
          <span className="text-right">ARR</span>
          <span>Contacts</span>
          <span className="text-right">Last touch</span>
        </div>
        <ul className="divide-y">
          {rows.map((a) => (
            <li key={a.name}>
              <AriaButton className="grid w-full grid-cols-[minmax(0,1fr)_auto] items-center gap-x-4 gap-y-2 px-4 py-3 text-left text-sm outline-none transition-colors data-[hovered]:bg-muted/40 data-[focus-visible]:bg-muted/60 lg:grid-cols-[minmax(0,2fr)_minmax(0,1.2fr)_110px_110px_120px_100px]">
                <span className="flex min-w-0 items-center gap-3">
                  <Avatar name={a.name} size="sm" shape="square" />
                  <span className="min-w-0">
                    <span className="block truncate font-medium">{a.name}</span>
                    <span className="block truncate text-xs text-muted-foreground">{a.domain}</span>
                  </span>
                </span>
                <span className="flex items-center gap-2 justify-self-end lg:hidden">
                  <Badge variant={STAGE_VARIANT[a.stage]} size="sm">{a.stage}</Badge>
                  <span className="font-medium tabular-nums">{money(a.arr)}</span>
                </span>
                <span className="hidden min-w-0 items-center gap-2 lg:flex">
                  <Avatar name={a.owner} size="xs" />
                  <span className="truncate text-muted-foreground">{a.owner}</span>
                </span>
                <span className="hidden lg:block">
                  <Badge variant={STAGE_VARIANT[a.stage]} dot>{a.stage}</Badge>
                </span>
                <span className="hidden text-right font-medium tabular-nums lg:block">{money(a.arr)}</span>
                <span className="hidden lg:block">
                  <AvatarGroup people={a.contacts.map((name) => ({ name }))} max={3} size="xs" />
                </span>
                <span className="hidden text-right text-muted-foreground lg:block">{a.lastTouch}</span>
              </AriaButton>
            </li>
          ))}
        </ul>
      </div>
    </AppShell>
  )
}
