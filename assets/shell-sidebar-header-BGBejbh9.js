var e=`// SPDX-License-Identifier: MIT
// Copyright (c) 2026 Senova Systems LLC and contributors
"use client"
import * as React from "react"
import { Activity, Bell, BookOpen, ChartColumn, ChevronsUpDown, CircleHelp, FolderKanban, GitBranch, Globe, LayoutDashboard, LogOut, MoreHorizontal, Plus, Rocket, Settings, Star, User } from "@/components/ui/icons"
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
import { AlertDialog } from "@/components/ui/alert-dialog"
import { Dialog, DialogContent, DialogHeader, DialogTitle, DialogDescription, DialogFooter } from "@/components/ui/dialog"
import { Popover, PopoverTrigger } from "@/components/ui/popover"
import { SearchField } from "@/components/ui/search-field"
import { Select, SelectItem } from "@/components/ui/select"
import { TextField } from "@/components/ui/text-field"
import { Toaster, toast } from "@/components/ui/toast"
import { Badge } from "@/components/ui/badge"
import { Avatar } from "@/components/ui/avatar"
import { StatusDot } from "@/components/ui/status-dot"
import { Sparkline } from "@/components/ui/sparkline"
import { Menu, MenuItem, MenuPopover, MenuSeparator, MenuTrigger } from "@/components/ui/menu"
import { Button as AriaButton } from "react-aria-components"
import { cn } from "@/lib/utils"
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

const NOTIFICATIONS = [
  { title: "admin-console build failed", detail: "feat/audit-log · 38m ago", time: "38m" },
  { title: "billing-api is deploying", detail: "release/2.14", time: "Just now" },
  { title: "Build minutes at 80%", detail: "4,820 of 6,000 used", time: "Today" },
]

/** The notifications panel opened by the bell: a short feed with Mark all read, which also clears the bell's dot. */
function NotificationsPanel({ read, onMarkRead }: { read: boolean; onMarkRead: () => void }) {
  return (
    <Popover placement="bottom end" aria-label="Notifications" className="w-80 max-w-[calc(100vw-2rem)] p-0">
      <div className="flex items-center justify-between border-b px-4 py-3">
        <p className="text-sm font-semibold">Notifications</p>
        <Button variant="ghost" size="xs" isDisabled={read} onPress={onMarkRead}>Mark all read</Button>
      </div>
      <ul className="divide-y">
        {NOTIFICATIONS.map((n) => (
          <li key={n.title} className="flex gap-3 px-4 py-3 text-sm">
            <span aria-hidden className={read ? "mt-1.5 size-2 shrink-0 rounded-full" : "mt-1.5 size-2 shrink-0 rounded-full bg-primary"} />
            <span className="min-w-0">
              <span className="block font-medium">{n.title}</span>
              <span className="block text-xs text-muted-foreground">{n.detail} · {n.time}</span>
            </span>
          </li>
        ))}
      </ul>
    </Popover>
  )
}

/** A quick-find dialog: type to filter, Enter or click opens a result. */
function SearchDialog({ trigger, items, placeholder, onPick }: { trigger: React.ReactElement; items: { id: string; label: string; hint?: string }[]; placeholder: string; onPick: (id: string) => void }) {
  const [q, setQ] = React.useState("")
  const results = items.filter((i) => \`\${i.label} \${i.hint ?? ""}\`.toLowerCase().includes(q.toLowerCase())).slice(0, 8)
  return (
    <Dialog onOpenChange={(o) => o && setQ("")}>
      {trigger}
      <DialogContent size="md" aria-label={placeholder} hideClose className="mt-[10vh] self-start">
        {({ close }) => (
          <>
            <SearchField aria-label={placeholder} placeholder={placeholder} value={q} onChange={setQ} autoFocus onSubmit={() => { if (results[0]) { onPick(results[0].id); close() } }} />
            <ul className="-mx-2 max-h-72 overflow-y-auto">
              {results.map((r) => (
                <li key={r.id}>
                  <AriaButton onPress={() => { onPick(r.id); close() }} className="flex w-full items-center justify-between gap-3 rounded-md px-2 py-2 text-left text-sm outline-none data-[hovered]:bg-accent data-[focus-visible]:bg-accent">
                    <span className="truncate">{r.label}</span>
                    {r.hint ? <span className="shrink-0 text-xs text-muted-foreground">{r.hint}</span> : null}
                  </AriaButton>
                </li>
              ))}
              {!results.length ? <li className="px-2 py-6 text-center text-sm text-muted-foreground">No results for “{q}”</li> : null}
            </ul>
          </>
        )}
      </DialogContent>
    </Dialog>
  )
}

export default function ShellSidebarHeader() {
  const [active, setActive] = React.useState<NavId>("projects")
  const current = NAV.find((n) => n.id === active)!
  const [team, setTeam] = React.useState({ name: "Northwind", plan: "Pro team" })
  const [projects, setProjects] = React.useState(PROJECTS)
  const [favorites, setFavorites] = React.useState(FAVORITES)
  const [focus, setFocus] = React.useState<string | null>(null)
  const [read, setRead] = React.useState(false)
  const [deleting, setDeleting] = React.useState<string | null>(null)
  const [favPick, setFavPick] = React.useState("admin-console")
  const [newName, setNewName] = React.useState("")
  const [repo, setRepo] = React.useState("")
  const [help, setHelp] = React.useState("")
  const addProject = (name: string, repoName: string) => {
    setProjects((ps) => [{ name, repo: repoName, branch: "main", status: "building", updated: "Just now", framework: "Next.js", traffic: [0, 0, 1, 2, 3, 3, 4, 5, 6, 8] }, ...ps])
    setActive("projects")
    setFocus(name)
    toast.success(\`\${name} is deploying\`, { description: \`First build from \${repoName} started.\` })
  }

  return (
    <SidebarProvider>
      <Sidebar collapsible="icon" aria-label="Main navigation">
        <SidebarHeader>
          <SidebarMenu>
            <SidebarMenuItem>
              <MenuTrigger>
                <SidebarMenuButton size="lg" tooltip={team.name}>
                  <span className="flex size-8 shrink-0 items-center justify-center rounded-lg bg-gradient-to-br from-brand-from to-brand-to text-sm font-bold text-white">{team.name[0]}</span>
                  <span className="grid min-w-0 flex-1 leading-tight">
                    <span className="truncate font-semibold text-sidebar-foreground">{team.name}</span>
                    <span className="truncate text-xs text-sidebar-foreground/60">{team.plan}</span>
                  </span>
                  <ChevronsUpDown className="ml-auto size-4 text-sidebar-foreground/50" />
                </SidebarMenuButton>
                <MenuPopover placement="bottom start" className="min-w-56">
                  <Menu aria-label="Switch team" selectionMode="single" selectedKeys={[team.name]} onAction={(k) => { const t = { Northwind: "Pro team", "Maya Chen": "Personal · Hobby", "Acme Retail": "Enterprise" }[String(k)] ?? ""; setTeam({ name: String(k), plan: t }); toast(\`Switched to \${k}\`) }}>
                    <MenuItem id="Northwind">Northwind</MenuItem>
                    <MenuItem id="Acme Retail">Acme Retail</MenuItem>
                    <MenuItem id="Maya Chen">Maya Chen (personal)</MenuItem>
                  </Menu>
                </MenuPopover>
              </MenuTrigger>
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
            <Dialog>
              <SidebarGroupAction aria-label="Add favorite">
                <Plus />
              </SidebarGroupAction>
              <DialogContent size="sm">
                {({ close }) => (
                  <>
                    <DialogHeader>
                      <DialogTitle>Add a favorite</DialogTitle>
                      <DialogDescription>Favorites stay pinned in the sidebar.</DialogDescription>
                    </DialogHeader>
                    <Select label="Project" selectedKey={favPick} onSelectionChange={(k) => setFavPick(String(k))}>
                      {projects.filter((p) => !favorites.some((f) => f.name === p.name)).map((p) => <SelectItem key={p.name} id={p.name}>{p.name}</SelectItem>)}
                    </Select>
                    <DialogFooter>
                      <Button variant="outline" onPress={close}>Cancel</Button>
                      <Button isDisabled={favorites.some((f) => f.name === favPick)} onPress={() => { setFavorites((f) => [...f, { name: favPick, color: "bg-chart-3" }]); close(); toast.success(\`\${favPick} added to favorites\`) }}>Add favorite</Button>
                    </DialogFooter>
                  </>
                )}
              </DialogContent>
            </Dialog>
            <SidebarMenu>
              {favorites.map((f) => (
                <SidebarMenuItem key={f.name}>
                  <SidebarMenuButton tooltip={f.name} isActive={focus === f.name} onPress={() => { setActive("projects"); setFocus(f.name) }} icon={<span className={\`ml-1 mr-1 size-2 shrink-0 rounded-full \${f.color}\`} />}>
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
              <SidebarMenuButton icon={<BookOpen />} onPress={() => toast.info("Opening documentation", { description: "docs.northwind.dev opens in a new tab." })}>Documentation</SidebarMenuButton>
            </SidebarMenuItem>
            <SidebarMenuItem>
              <Dialog onOpenChange={(o) => o && setHelp("")}>
                <SidebarMenuButton icon={<CircleHelp />}>Help &amp; support</SidebarMenuButton>
                <DialogContent size="sm">
                  {({ close }) => (
                    <form className="flex flex-col gap-4" onSubmit={(e) => { e.preventDefault(); close(); toast.success("Message sent to support", { description: "We usually reply within 2 hours." }) }}>
                      <DialogHeader>
                        <DialogTitle>Help &amp; support</DialogTitle>
                        <DialogDescription>Search the guides at docs.northwind.dev or ask the support team.</DialogDescription>
                      </DialogHeader>
                      <TextField label="How can we help?" multiline rows={4} value={help} onChange={setHelp} isRequired autoFocus />
                      <DialogFooter>
                        <Button variant="outline" onPress={close}>Cancel</Button>
                        <Button type="submit" isDisabled={!help.trim()}>Send message</Button>
                      </DialogFooter>
                    </form>
                  )}
                </DialogContent>
              </Dialog>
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
          breadcrumbs={<Breadcrumbs items={[{ id: "team", label: team.name, href: "#" }, { id: "page", label: current.label }]} onAction={(k) => k === "team" && setActive("overview")} />}
          search={
            <SearchDialog
              placeholder="Search projects"
              items={projects.map((p) => ({ id: p.name, label: p.name, hint: p.repo }))}
              onPick={(name) => { setActive("projects"); setFocus(name) }}
              trigger={<AppShellSearch placeholder="Search projects…" />}
            />
          }
          actions={
            <>
              <PopoverTrigger>
                <Button variant="ghost" size="icon-sm" aria-label="Notifications" className="relative">
                  <Bell />
                  {!read ? <span className="absolute right-1.5 top-1.5 size-1.5 rounded-full bg-primary" /> : null}
                </Button>
                <NotificationsPanel read={read} onMarkRead={() => setRead(true)} />
              </PopoverTrigger>
              <MenuTrigger>
                <AriaButton aria-label="Account" className="ml-1 rounded-full outline-none data-[focus-visible]:ring-[3px] data-[focus-visible]:ring-ring">
                  <Avatar name="Maya Chen" size="sm" status="online" />
                </AriaButton>
                <MenuPopover placement="bottom end">
                  <Menu aria-label="Account" onAction={(k) => { if (k === "settings") setActive("settings"); else if (k === "profile") toast.info("Maya Chen", { description: "maya@northwind.dev · Owner" }); else toast("Signed out", { description: "See you soon, Maya." }) }}>
                    <MenuItem id="profile" icon={<User className="size-4" />}>Profile</MenuItem>
                    <MenuItem id="settings" icon={<Settings className="size-4" />} shortcut="⌘,">Settings</MenuItem>
                    <MenuSeparator />
                    <MenuItem id="signout" icon={<LogOut className="size-4" />}>Sign out</MenuItem>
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
                <Dialog onOpenChange={(o) => o && setRepo("")}>
                  <Button variant="outline" size="sm">
                    <GitBranch /> Import repo
                  </Button>
                  <DialogContent size="sm">
                    {({ close }) => (
                      <form className="flex flex-col gap-4" onSubmit={(e) => { e.preventDefault(); const r = repo.trim().replace(/^https?:\\/\\/github\\.com\\//, ""); addProject(r.split("/").pop() || r, r); close() }}>
                        <DialogHeader>
                          <DialogTitle>Import a Git repository</DialogTitle>
                          <DialogDescription>We detect the framework and deploy every push to main.</DialogDescription>
                        </DialogHeader>
                        <TextField label="Repository" value={repo} onChange={setRepo} placeholder="northwind/new-app" isRequired autoFocus />
                        <DialogFooter>
                          <Button variant="outline" onPress={close}>Cancel</Button>
                          <Button type="submit" isDisabled={!repo.includes("/")}>Import</Button>
                        </DialogFooter>
                      </form>
                    )}
                  </DialogContent>
                </Dialog>
                <Dialog onOpenChange={(o) => o && setNewName("")}>
                  <Button size="sm">
                    <Plus /> New project
                  </Button>
                  <DialogContent size="sm">
                    {({ close }) => (
                      <form className="flex flex-col gap-4" onSubmit={(e) => { e.preventDefault(); const n = newName.trim().toLowerCase().replace(/\\s+/g, "-"); addProject(n, \`northwind/\${n}\`); close() }}>
                        <DialogHeader>
                          <DialogTitle>New project</DialogTitle>
                          <DialogDescription>Starts from the Next.js template in a new repository.</DialogDescription>
                        </DialogHeader>
                        <TextField label="Project name" value={newName} onChange={setNewName} placeholder="status-page" isRequired autoFocus />
                        <DialogFooter>
                          <Button variant="outline" onPress={close}>Cancel</Button>
                          <Button type="submit" isDisabled={!newName.trim()}>Create project</Button>
                        </DialogFooter>
                      </form>
                    )}
                  </DialogContent>
                </Dialog>
              </>
            }
          />
          <div className="grid gap-4 sm:grid-cols-2 xl:grid-cols-3">
            {projects.map((p) => (
              <article key={p.name} className={cn("group flex flex-col rounded-xl border bg-card p-4 shadow-xs transition-shadow hover:shadow-md", focus === p.name && "ring-2 ring-ring")}>
                <div className="flex items-start gap-3">
                  <span className="flex size-9 shrink-0 items-center justify-center rounded-lg border bg-muted/50 font-mono text-xs font-semibold uppercase text-muted-foreground">
                    {p.name.slice(0, 2)}
                  </span>
                  <div className="min-w-0 flex-1">
                    <div className="flex items-center gap-2">
                      <h3 className="truncate text-sm font-semibold tracking-tight">{p.name}</h3>
                      {favorites.some((f) => f.name === p.name) ? <Star className="size-3.5 shrink-0 fill-warning text-warning" aria-label="Favorite" /> : null}
                    </div>
                    <p className="truncate text-xs text-muted-foreground">{p.repo}</p>
                  </div>
                  <MenuTrigger>
                    <Button variant="ghost" size="icon-xs" aria-label={\`More actions for \${p.name}\`}>
                      <MoreHorizontal />
                    </Button>
                    <MenuPopover placement="bottom end">
                      <Menu
                        aria-label={\`Actions for \${p.name}\`}
                        onAction={(k) => {
                          if (k === "delete") setDeleting(p.name)
                          else if (k === "redeploy") { setProjects((ps) => ps.map((x) => (x.name === p.name ? { ...x, status: "building", updated: "Just now" } : x))); toast.success(\`Redeploying \${p.name}\`) }
                          else if (k === "favorite") { setFavorites((f) => (f.some((x) => x.name === p.name) ? f.filter((x) => x.name !== p.name) : [...f, { name: p.name, color: "bg-chart-3" }])) }
                          else toast.info(\`Opening \${p.name}\`, { description: \`\${p.name}.northwind.app opens in a new tab.\` })
                        }}
                      >
                        <MenuItem id="visit">Visit</MenuItem>
                        <MenuItem id="redeploy">Redeploy</MenuItem>
                        <MenuItem id="favorite">{favorites.some((f) => f.name === p.name) ? "Remove from favorites" : "Add to favorites"}</MenuItem>
                        <MenuSeparator />
                        <MenuItem id="delete" variant="destructive">Delete project</MenuItem>
                      </Menu>
                    </MenuPopover>
                  </MenuTrigger>
                </div>
                <div className="mt-4">
                  <Sparkline data={p.traffic} width="100%" height={36} color={p.status === "error" ? "var(--color-destructive)" : "var(--color-chart-1)"} label={\`\${p.name} traffic\`} />
                </div>
                <div className="mt-4 flex items-center justify-between gap-2 border-t pt-3 text-xs text-muted-foreground">
                  <StatusDot tone={STATUS[p.status].tone} pulse={p.status === "building"} label={STATUS[p.status].label} />
                  <span className="flex min-w-0 items-center gap-1.5">
                    <GitBranch className="size-3 shrink-0" />
                    <span className="min-w-0 break-all font-mono">{p.branch}</span>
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
      <Toaster />
      <AlertDialog
        isOpen={!!deleting}
        onOpenChange={(o) => !o && setDeleting(null)}
        title={\`Delete \${deleting}?\`}
        description="This permanently deletes the project, its deployments, domains and environment variables. This can't be undone."
        confirmLabel="Delete project"
        confirmText={deleting ?? undefined}
        onConfirm={() => {
          const name = deleting
          setProjects((ps) => ps.filter((x) => x.name !== name))
          setFavorites((f) => f.filter((x) => x.name !== name))
          toast(\`\${name} deleted\`)
        }}
      />
    </SidebarProvider>
  )
}
`;export{e as default};