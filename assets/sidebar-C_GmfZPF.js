var e=`// SPDX-License-Identifier: MIT
// Copyright (c) 2026 Senova Systems LLC and contributors
import * as React from "react"
import { ToggleButton, ToggleButtonGroup, type Key } from "react-aria-components"
import { BarChart3, Bell, ChevronsUpDown, CircleHelp, FolderKanban, Inbox, LayoutDashboard, MoreHorizontal, Plus, Search, Settings, Users } from "@/components/ui/icons"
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
  SidebarMenuAction,
  SidebarMenuButton,
  SidebarMenuItem,
  SidebarMenuSub,
  SidebarMenuSubButton,
  SidebarMenuSubItem,
  SidebarProvider,
  SidebarRail,
  SidebarSeparator,
  SidebarTrigger,
  useSidebar,
  type SidebarProps,
} from "@/components/ui/sidebar"
import { Avatar } from "@/components/ui/avatar"
import { Badge } from "@/components/ui/badge"
import { cn } from "@/lib/utils"
import { Toaster, toast } from "@/components/ui/toast"
import type { Meta } from "@/lib/meta"

export const meta = {
  title: "Sidebar",
  description: "A complete, composable app sidebar: collapsible to icons or off canvas, three visual variants, nested menus, tooltips, ⌘B and a mobile sheet.",
  category: "Navigation",
  tags: ["sidebar", "app shell", "navigation", "drawer", "side nav", "collapsible", "layout"],
  agent: "Wrap the app in <SidebarProvider> (pass a height class when embedding; persist with onOpenChange), then <Sidebar variant collapsible> and <SidebarInset> as siblings. Inside Sidebar: SidebarHeader, SidebarContent > SidebarGroup > SidebarGroupLabel + SidebarMenu > SidebarMenuItem > SidebarMenuButton (href, isActive, icon, badge), SidebarMenuSub for nested items, SidebarFooter. Put <SidebarTrigger> in the inset's top bar. useSidebar() reads state. For a ready-made layout with header and search use AppShell.",
} satisfies Meta

const PROJECTS = [
  { name: "Website relaunch", color: "bg-chart-1", items: ["Roadmap", "Design QA", "Launch checklist"] },
  { name: "Mobile app 2.0", color: "bg-chart-2", items: ["Sprint 14", "Bug triage"] },
  { name: "Q4 planning", color: "bg-chart-3", items: ["OKRs", "Budget"] },
]

function Segmented({ label, value, onChange, options }: { label: string; value: string; onChange: (v: string) => void; options: string[] }) {
  return (
    <ToggleButtonGroup
      aria-label={label}
      selectionMode="single"
      disallowEmptySelection
      selectedKeys={[value]}
      onSelectionChange={(keys: Set<Key>) => onChange(String([...keys][0]))}
      className="inline-flex rounded-lg bg-muted p-0.5"
    >
      {options.map((o) => (
        <ToggleButton
          key={o}
          id={o}
          className="rounded-md px-2.5 py-1 text-xs font-medium capitalize text-muted-foreground outline-none transition-colors data-[hovered]:text-foreground data-[selected]:bg-background data-[selected]:text-foreground data-[selected]:shadow-sm data-[focus-visible]:ring-2 data-[focus-visible]:ring-ring"
        >
          {o}
        </ToggleButton>
      ))}
    </ToggleButtonGroup>
  )
}

function TopBar() {
  const { state } = useSidebar()
  return (
    <header className="sticky top-0 z-10 flex h-12 shrink-0 items-center gap-2 border-b bg-background/80 px-3 backdrop-blur">
      <SidebarTrigger />
      <div className="h-4 w-px bg-border" />
      <nav aria-label="Breadcrumb" className="flex items-center gap-1.5 text-sm text-muted-foreground">
        <span>Projects</span>
        <span aria-hidden>/</span>
        <span className="font-medium text-foreground">Website relaunch</span>
      </nav>
      <span className="ml-auto hidden text-xs text-muted-foreground @xl:inline">
        Sidebar {state} · <kbd className="font-mono">⌘B</kbd>
      </span>
    </header>
  )
}

export default function Example() {
  const [variant, setVariant] = React.useState<NonNullable<SidebarProps["variant"]>>("sidebar")
  const [collapsible, setCollapsible] = React.useState<NonNullable<SidebarProps["collapsible"]>>("icon")
  const [active, setActive] = React.useState("Roadmap")

  return (
    <div className="flex w-full max-w-5xl flex-col gap-3">
      <div className="flex flex-wrap items-center gap-3">
        <Segmented label="Variant" value={variant} onChange={(v) => setVariant(v as typeof variant)} options={["floating", "sidebar", "inset"]} />
        <Segmented label="Collapsible" value={collapsible} onChange={(v) => setCollapsible(v as typeof collapsible)} options={["offcanvas", "icon", "none"]} />
      </div>
      <div className="overflow-hidden rounded-xl border shadow-sm">
        <SidebarProvider className="h-[560px]">
          <Sidebar variant={variant} collapsible={collapsible} aria-label="Halcyon">
            <SidebarHeader>
              <SidebarMenu>
                <SidebarMenuItem>
                  <SidebarMenuButton size="lg" tooltip="Halcyon Labs" aria-label="Switch workspace" onPress={() => toast("Switch workspace", { description: "You'd pick between Halcyon Labs and your other workspaces." })}>
                    <span className="flex size-8 shrink-0 items-center justify-center rounded-lg bg-gradient-to-br from-brand-from to-brand-to text-sm font-semibold text-white shadow-sm">H</span>
                    <span className="grid flex-1 text-left leading-tight">
                      <span className="truncate text-sm font-semibold text-sidebar-foreground">Halcyon Labs</span>
                      <span className="truncate text-xs text-sidebar-foreground/60">Business · 24 seats</span>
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
                    <SidebarMenuButton icon={<Search />} onPress={() => toast("Search", { description: "Find tasks, docs and people. Press ⌘K from anywhere." })}>Search</SidebarMenuButton>
                  </SidebarMenuItem>
                  {[
                    { label: "Dashboard", icon: <LayoutDashboard /> },
                    { label: "Inbox", icon: <Inbox />, badge: 12 },
                    { label: "Notifications", icon: <Bell />, badge: 3 },
                  ].map((item) => (
                    <SidebarMenuItem key={item.label}>
                      <SidebarMenuButton icon={item.icon} badge={item.badge} isActive={active === item.label} onPress={() => setActive(item.label)}>
                        {item.label}
                      </SidebarMenuButton>
                    </SidebarMenuItem>
                  ))}
                </SidebarMenu>
              </SidebarGroup>
              <SidebarGroup>
                <SidebarGroupLabel>Projects</SidebarGroupLabel>
                <SidebarGroupAction aria-label="New project" onPress={() => toast.success("Project created", { description: "“Untitled project” was added to Projects." })}><Plus /></SidebarGroupAction>
                <SidebarMenu>
                  {PROJECTS.map((p, i) => (
                    <SidebarMenuSub
                      key={p.name}
                      label={p.name}
                      defaultExpanded={i === 0}
                      icon={<FolderKanban />}
                    >
                      {p.items.map((it) => (
                        <SidebarMenuSubItem key={it}>
                          <SidebarMenuSubButton
                            isActive={active === it}
                            onPress={() => setActive(it)}
                            icon={<span aria-hidden className={cn("size-1.5 shrink-0 rounded-full", p.color)} />}
                          >
                            {it}
                          </SidebarMenuSubButton>
                        </SidebarMenuSubItem>
                      ))}
                    </SidebarMenuSub>
                  ))}
                </SidebarMenu>
              </SidebarGroup>
              <SidebarGroup>
                <SidebarGroupLabel>Workspace</SidebarGroupLabel>
                <SidebarMenu>
                  {[
                    { label: "Analytics", icon: <BarChart3 /> },
                    { label: "Members", icon: <Users /> },
                    { label: "Settings", icon: <Settings /> },
                  ].map((item) => (
                    <SidebarMenuItem key={item.label}>
                      <SidebarMenuButton icon={item.icon} isActive={active === item.label} onPress={() => setActive(item.label)}>
                        {item.label}
                      </SidebarMenuButton>
                      {item.label === "Members" ? <SidebarMenuAction aria-label="Member options" onPress={() => toast("Member options", { description: "Invite people, change roles or remove members." })}><MoreHorizontal /></SidebarMenuAction> : null}
                    </SidebarMenuItem>
                  ))}
                </SidebarMenu>
              </SidebarGroup>
            </SidebarContent>
            <SidebarFooter>
              <SidebarMenu>
                <SidebarMenuItem>
                  <SidebarMenuButton icon={<CircleHelp />} onPress={() => toast.info("Opening the help center", { description: "Guides, shortcuts and chat with support." })}>Help &amp; support</SidebarMenuButton>
                </SidebarMenuItem>
              </SidebarMenu>
              <SidebarSeparator className="mx-0" />
              <SidebarMenu>
                <SidebarMenuItem>
                  <SidebarMenuButton size="lg" tooltip="Maya Okafor" aria-label="Account menu" onPress={() => toast("Account menu", { description: "Profile, preferences and sign out for Maya Okafor." })}>
                    <Avatar name="Maya Okafor" size="sm" shape="square" />
                    <span className="grid flex-1 text-left leading-tight">
                      <span className="truncate text-sm font-medium text-sidebar-foreground">Maya Okafor</span>
                      <span className="truncate text-xs text-sidebar-foreground/60">maya@halcyon.io</span>
                    </span>
                    <ChevronsUpDown className="ml-auto size-4 text-sidebar-foreground/50" />
                  </SidebarMenuButton>
                </SidebarMenuItem>
              </SidebarMenu>
            </SidebarFooter>
            <SidebarRail />
          </Sidebar>
          <SidebarInset>
            <TopBar />
            <div className="@container flex flex-col gap-6 p-6">
              <div className="flex flex-wrap items-start justify-between gap-4">
                <div className="min-w-0">
                  <h2 className="text-xl font-semibold tracking-tight">{active}</h2>
                  <p className="mt-1 text-sm text-muted-foreground">Website relaunch · updated 12 minutes ago</p>
                </div>
                <Badge variant="success" dot>On track</Badge>
              </div>
              <div className="grid gap-4 @md:grid-cols-3">
                {[
                  ["Open tasks", "38", "−6 this week"],
                  ["In review", "11", "+3 today"],
                  ["Shipped", "142", "since kickoff"],
                ].map(([k, v, d]) => (
                  <div key={k} className="rounded-xl border bg-card p-4">
                    <div className="text-xs text-muted-foreground">{k}</div>
                    <div className="mt-1 text-2xl font-semibold tracking-tight tabular-nums">{v}</div>
                    <div className="mt-1 text-xs text-muted-foreground">{d}</div>
                  </div>
                ))}
              </div>
              <div className="rounded-xl border bg-card">
                {[
                  ["Finalize pricing page copy", "Maya Okafor", "Today"],
                  ["Audit image weights on landing", "Theo Lindqvist", "Tomorrow"],
                  ["Hand off nav components to eng", "Priya Raman", "Fri"],
                  ["Set up redirects for legacy blog", "Daniel Cho", "Mon"],
                ].map(([t, who, due]) => (
                  <div key={t} className="flex items-center gap-3 border-b px-4 py-3 text-sm last:border-0">
                    <span className="size-4 shrink-0 rounded-full border-2 border-muted-foreground/40" aria-hidden />
                    <span className="min-w-0 flex-1">{t}</span>
                    <Avatar name={who} size="xs" className="shrink-0" />
                    <span className="w-16 shrink-0 text-right text-xs text-muted-foreground">{due}</span>
                  </div>
                ))}
              </div>
            </div>
          </SidebarInset>
        </SidebarProvider>
      </div>
      <Toaster />
    </div>
  )
}
`;export{e as default};