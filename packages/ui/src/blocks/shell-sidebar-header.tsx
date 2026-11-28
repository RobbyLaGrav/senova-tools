// SPDX-License-Identifier: MIT
// Copyright (c) 2026 Senova Systems LLC and contributors
"use client"
import * as React from "react"
import {
  Activity,
  Bell,
  BookOpen,
  ChartColumn,
  ChevronsUpDown,
  CircleHelp,
  FolderKanban,
  GitBranch,
  Globe,
  LayoutDashboard,
  LogOut,
  MoreHorizontal,
  Plus,
  Rocket,
  Settings,
  Star,
  User,
} from "lucide-react"
import {
  Sidebar,
  SidebarContent,
  SidebarFooter,
  SidebarGroup,
  SidebarGroupAction,
  SidebarGroupLabel,
  SidebarHeader,
  SidebarInset,
  SidebarMenu,
  SidebarMenuButton,
  SidebarMenuItem,
  SidebarProvider,
  SidebarRail,
} from "@/components/ui/sidebar"
import { AppShellHeader, AppShellSearch } from "@/components/ui/app-shell"
import { Breadcrumbs } from "@/components/ui/breadcrumbs"
import { PageHeader } from "@/components/ui/page-header"
import { Button } from "@/components/ui/button"
import { Badge } from "@/components/ui/badge"
import { Avatar } from "@/components/ui/avatar"
import { StatusDot } from "@/components/ui/status-dot"
import { Sparkline } from "@/components/ui/sparkline"
import { Menu, MenuItem, MenuPopover, MenuSeparator, MenuTrigger } from "@/components/ui/menu"
import { Button as AriaButton } from "react-aria-components"
import type { Meta } from "@/lib/meta"

export const meta = {
  title: "Shell: sidebar with top bar",
  description: "Classic SaaS layout: collapsible sidebar with grouped navigation, sticky top bar with breadcrumbs, search and account menu, and a project grid.",
  category: "Application Shells",
  tags: ["app shell", "sidebar", "layout", "navigation", "header", "dashboard"],
  agent: "Use as the root layout of a SaaS app. Replace NAV with your routes (wire SidebarMenuButton href), PROJECTS with your data and the account menu actions. ⌘B collapses; below md the sidebar becomes a sheet.",
  height: 820,
} satisfies Meta

type NavId = "overview" | "projects" | "deployments" | "analytics" | "domains" | "settings"

const NAV: { id: NavId; label: string; icon: React.ReactNode; badge?: number }[] = [
  { id: "overview", label: "Overview", icon: <LayoutDashboard /> },
  { id: "projects", label: "Projects", icon: <FolderKanban />, badge: 6 },
  { id: "deployments", label: "Deployments", icon: <Rocket /> },
  { id: "analytics", label: "Analytics", icon: <ChartColumn /> },
  { id: "domains", label: "Domains", icon: <Globe /> },
  { id: "settings", label: "Settings", icon: <Settings /> },
]

const FAVORITES = [
  { name: "storefront-web", color: "bg-chart-1" },
  { name: "billing-api", color: "bg-chart-2" },
  { name: "docs-site", color: "bg-chart-4" },
]

interface Project {
  name: string
  repo: string
  branch: string
  status: "ready" | "building" | "error"
  updated: string
  framework: string
  traffic: number[]
}

const PROJECTS: Project[] = [
  { name: "storefront-web", repo: "northwind/storefront", branch: "main", status: "ready", updated: "4m ago", framework: "Next.js", traffic: [12, 18, 15, 22, 28, 26, 34, 31, 38, 44] },
  { name: "billing-api", repo: "northwind/billing", branch: "release/2.14", status: "building", updated: "Just now", framework: "Hono", traffic: [30, 28, 31, 29, 33, 35, 32, 36, 34, 37] },
  { name: "docs-site", repo: "northwind/docs", branch: "main", status: "ready", updated: "2h ago", framework: "Astro", traffic: [8, 9, 12, 11, 10, 14, 16, 15, 19, 21] },
  { name: "admin-console", repo: "northwind/admin", branch: "feat/audit-log", status: "error", updated: "38m ago", framework: "Vite", traffic: [6, 7, 6, 8, 7, 9, 8, 7, 6, 5] },
  { name: "marketing", repo: "northwind/www", branch: "main", status: "ready", updated: "Yesterday", framework: "Next.js", traffic: [40, 42, 38, 45, 50, 48, 55, 60, 58, 64] },
  { name: "image-worker", repo: "northwind/media", branch: "main", status: "ready", updated: "3d ago", framework: "Rust", traffic: [20, 22, 21, 25, 24, 23, 27, 26, 29, 28] },
]

const STATUS = {
  ready: { tone: "success", label: "Ready" },
  building: { tone: "warning", label: "Building" },
  error: { tone: "destructive", label: "Failed" },
} as const

export default function ShellSidebarHeader() {
  const [active, setActive] = React.useState<NavId>("projects")
  const current = NAV.find((n) => n.id === active)!

  return (
    <SidebarProvider>
      <Sidebar collapsible="icon" aria-label="Main navigation">
        <SidebarHeader>
          <SidebarMenu>
            <SidebarMenuItem>
              <SidebarMenuButton size="lg" tooltip="Northwind">
                <span className="flex size-8 shrink-0 items-center justify-center rounded-lg bg-gradient-to-br from-brand-from to-brand-to text-sm font-bold text-white">N</span>
                <span className="grid min-w-0 flex-1 leading-tight">
                  <span className="truncate font-semibold text-sidebar-foreground">Northwind</span>
                  <span className="truncate text-xs text-sidebar-foreground/60">Pro team</span>
                </span>
                <ChevronsUpDown className="ml-auto size-4 text-sidebar-foreground/50" />
              </SidebarMenuButton>
            </SidebarMenuItem>
          </SidebarMenu>
        </SidebarHeader>
        <SidebarContent>
          <SidebarGroup>
            <SidebarGroupLabel>Platform</SidebarGroupLabel>
            <SidebarMenu>
              {NAV.map((n) => (
                <SidebarMenuItem key={n.id}>
                  <SidebarMenuButton icon={n.icon} isActive={active === n.id} badge={n.badge} onPress={() => setActive(n.id)}>
                    {n.label}
                  </SidebarMenuButton>
                </SidebarMenuItem>
              ))}
            </SidebarMenu>
          </SidebarGroup>
          <SidebarGroup>
            <SidebarGroupLabel>Favorites</SidebarGroupLabel>
            <SidebarGroupAction aria-label="Add favorite">
              <Plus />
            </SidebarGroupAction>
            <SidebarMenu>
              {FAVORITES.map((f) => (
                <SidebarMenuItem key={f.name}>
                  <SidebarMenuButton tooltip={f.name} icon={<span className={`ml-1 mr-1 size-2 shrink-0 rounded-full ${f.color}`} />}>
                    {f.name}
                  </SidebarMenuButton>
                </SidebarMenuItem>
              ))}
            </SidebarMenu>
          </SidebarGroup>
        </SidebarContent>
        <SidebarFooter>
          <SidebarMenu>
            <SidebarMenuItem>
              <SidebarMenuButton icon={<BookOpen />}>Documentation</SidebarMenuButton>
            </SidebarMenuItem>
            <SidebarMenuItem>
              <SidebarMenuButton icon={<CircleHelp />}>Help &amp; support</SidebarMenuButton>
            </SidebarMenuItem>
          </SidebarMenu>
          <div className="rounded-lg border border-sidebar-border bg-background/60 p-3 group-data-[collapsible=icon]/sidebar:hidden">
            <div className="flex items-center justify-between text-xs font-medium">
              <span>Build minutes</span>
              <span className="tabular-nums text-sidebar-foreground/60">4,820 / 6,000</span>
            </div>
            <div className="mt-2 h-1.5 overflow-hidden rounded-full bg-sidebar-border">
              <div className="h-full w-[80%] rounded-full bg-primary" />
            </div>
          </div>
        </SidebarFooter>
        <SidebarRail />
      </Sidebar>
      <SidebarInset>
        <AppShellHeader
          breadcrumbs={<Breadcrumbs items={[{ label: "Northwind", href: "#" }, { label: current.label }]} />}
          search={<AppShellSearch placeholder="Search projects…" />}
          actions={
            <>
              <Button variant="ghost" size="icon-sm" aria-label="Notifications" className="relative">
                <Bell />
                <span className="absolute right-1.5 top-1.5 size-1.5 rounded-full bg-primary" />
              </Button>
              <MenuTrigger>
                <AriaButton aria-label="Account" className="ml-1 rounded-full outline-none data-[focus-visible]:ring-[3px] data-[focus-visible]:ring-ring">
                  <Avatar name="Maya Chen" size="sm" status="online" />
                </AriaButton>
                <MenuPopover placement="bottom end">
                  <Menu aria-label="Account">
                    <MenuItem icon={<User className="size-4" />}>Profile</MenuItem>
                    <MenuItem icon={<Settings className="size-4" />} shortcut="⌘,">Settings</MenuItem>
                    <MenuSeparator />
                    <MenuItem icon={<LogOut className="size-4" />}>Sign out</MenuItem>
                  </Menu>
                </MenuPopover>
              </MenuTrigger>
            </>
          }
        />
        <div className="mx-auto flex w-full max-w-6xl flex-1 flex-col gap-6 p-4 sm:p-6 lg:p-8">
          <PageHeader
            title={current.label}
            description="Every app deployed from your Git repositories, with live status and traffic."
            actions={
              <>
                <Button variant="outline" size="sm">
                  <GitBranch /> Import repo
                </Button>
                <Button size="sm">
                  <Plus /> New project
                </Button>
              </>
            }
          />
          <div className="grid gap-4 sm:grid-cols-2 xl:grid-cols-3">
            {PROJECTS.map((p) => (
              <article key={p.name} className="group flex flex-col rounded-xl border bg-card p-4 shadow-xs transition-shadow hover:shadow-md">
                <div className="flex items-start gap-3">
                  <span className="flex size-9 shrink-0 items-center justify-center rounded-lg border bg-muted/50 font-mono text-xs font-semibold uppercase text-muted-foreground">
                    {p.name.slice(0, 2)}
                  </span>
                  <div className="min-w-0 flex-1">
                    <div className="flex items-center gap-2">
                      <h3 className="truncate text-sm font-semibold tracking-tight">{p.name}</h3>
                      {p.name === "storefront-web" ? <Star className="size-3.5 shrink-0 fill-warning text-warning" aria-label="Favorite" /> : null}
                    </div>
                    <p className="truncate text-xs text-muted-foreground">{p.repo}</p>
                  </div>
                  <Button variant="ghost" size="icon-xs" aria-label={`More actions for ${p.name}`}>
                    <MoreHorizontal />
                  </Button>
                </div>
                <div className="mt-4">
                  <Sparkline data={p.traffic} width="100%" height={36} color={p.status === "error" ? "var(--color-destructive)" : "var(--color-chart-1)"} label={`${p.name} traffic`} />
                </div>
                <div className="mt-4 flex items-center justify-between gap-2 border-t pt-3 text-xs text-muted-foreground">
                  <StatusDot tone={STATUS[p.status].tone} pulse={p.status === "building"} label={STATUS[p.status].label} />
                  <span className="flex min-w-0 items-center gap-1.5">
                    <GitBranch className="size-3 shrink-0" />
                    <span className="truncate font-mono">{p.branch}</span>
                  </span>
                  <span className="shrink-0">{p.updated}</span>
                </div>
              </article>
            ))}
          </div>
          <div className="flex flex-wrap items-center gap-3 rounded-xl border border-dashed p-4 text-sm text-muted-foreground">
            <Activity className="size-4" />
            <span>All systems operational</span>
            <Badge variant="outline" size="sm">99.99% uptime · 90 days</Badge>
          </div>
        </div>
      </SidebarInset>
    </SidebarProvider>
  )
}
