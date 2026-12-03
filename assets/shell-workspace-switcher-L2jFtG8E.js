var e=`// SPDX-License-Identifier: MIT
// Copyright (c) 2026 Senova Systems LLC and contributors
"use client"
import * as React from "react"
import { Button as AriaButton } from "react-aria-components"
import { Clock, FileText, Folder, Hash, Home, Inbox, Plus, Search, Settings, Star, Trash2, Users } from "@/components/ui/icons"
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
  SidebarSeparator,
} from "@/components/ui/sidebar"
import { AppShellHeader } from "@/components/ui/app-shell"
import { WorkspaceSwitcher, type Workspace } from "@/components/ui/workspace-switcher"
import { SearchField } from "@/components/ui/search-field"
import { Button } from "@/components/ui/button"
import { Dialog, DialogContent, DialogHeader, DialogTitle, DialogDescription, DialogFooter } from "@/components/ui/dialog"
import { Select, SelectItem } from "@/components/ui/select"
import { TextField } from "@/components/ui/text-field"
import { Toaster, toast } from "@/components/ui/toast"
import { Avatar, AvatarGroup } from "@/components/ui/avatar"
import { Badge } from "@/components/ui/badge"
import type { Meta } from "@/lib/meta"

export const meta = {
  title: "Shell: multi-workspace sidebar",
  description: "Sidebar with a workspace switcher, filterable navigation search and per-workspace spaces; switching workspaces swaps the whole sidebar and home page.",
  category: "Application Shells",
  tags: ["workspace switcher", "multi-tenant", "sidebar", "search", "teams", "app shell"],
  agent: "Use for multi-tenant apps where users belong to several organisations. Replace WORKSPACES and DATA (spaces and recent docs per workspace). The search box filters the sidebar items live.",
  height: 820,
} satisfies Meta

const WORKSPACES: Workspace[] = [
  { id: "fieldnote", name: "Fieldnote", plan: "Business", description: "42 members" },
  { id: "acme", name: "Acme Studio", plan: "Pro", description: "9 members" },
  { id: "personal", name: "Maya's space", plan: "Free", description: "Just you" },
]

interface WorkspaceData {
  spaces: { name: string; color: string; count: number }[]
  docs: { title: string; space: string; editedBy: string; when: string; starred?: boolean }[]
  people: string[]
}

const DATA: Record<string, WorkspaceData> = {
  fieldnote: {
    spaces: [
      { name: "Product", color: "bg-chart-1", count: 128 },
      { name: "Engineering", color: "bg-chart-2", count: 342 },
      { name: "Research", color: "bg-chart-4", count: 57 },
      { name: "Go-to-market", color: "bg-chart-5", count: 89 },
      { name: "People ops", color: "bg-chart-3", count: 24 },
    ],
    docs: [
      { title: "Q1 2027 roadmap", space: "Product", editedBy: "Priya Raman", when: "12 min ago", starred: true },
      { title: "Sync engine RFC", space: "Engineering", editedBy: "Theo Park", when: "1 hour ago" },
      { title: "Interview synthesis: field teams", space: "Research", editedBy: "Ruth Okafor", when: "Yesterday", starred: true },
      { title: "Pricing page experiments", space: "Go-to-market", editedBy: "Marcus Bell", when: "2 days ago" },
      { title: "Onboarding checklist", space: "People ops", editedBy: "Elena Duarte", when: "Last week" },
    ],
    people: ["Priya Raman", "Theo Park", "Ruth Okafor", "Marcus Bell", "Elena Duarte", "Jonah Ward"],
  },
  acme: {
    spaces: [
      { name: "Clients", color: "bg-chart-2", count: 31 },
      { name: "Brand", color: "bg-chart-5", count: 18 },
      { name: "Ops", color: "bg-chart-3", count: 12 },
    ],
    docs: [
      { title: "Northwind rebrand brief", space: "Clients", editedBy: "Ava Lin", when: "3 hours ago", starred: true },
      { title: "Type scale v4", space: "Brand", editedBy: "Sam Ito", when: "Yesterday" },
      { title: "Invoicing workflow", space: "Ops", editedBy: "Ava Lin", when: "Mon" },
    ],
    people: ["Ava Lin", "Sam Ito", "Kim Seo"],
  },
  personal: {
    spaces: [{ name: "Journal", color: "bg-chart-4", count: 64 }, { name: "Reading list", color: "bg-chart-1", count: 22 }],
    docs: [
      { title: "Weekly review: Nov 24", space: "Journal", editedBy: "Maya Chen", when: "Today" },
      { title: "Books for 2027", space: "Reading list", editedBy: "Maya Chen", when: "Sun", starred: true },
    ],
    people: ["Maya Chen"],
  },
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

export default function ShellWorkspaceSwitcher() {
  const [ws, setWs] = React.useState("fieldnote")
  const [filter, setFilter] = React.useState("")
  const [db, setDb] = React.useState(DATA)
  const [nav, setNav] = React.useState("Home")
  const [refresh, setRefresh] = React.useState(0)
  const [spaceName, setSpaceName] = React.useState("")
  const [docDraft, setDocDraft] = React.useState({ title: "", space: "" })
  const [invite, setInvite] = React.useState("")
  const data = db[ws]
  // Clicking the item you're on reloads it; a space also filters the recent docs to that space.
  const go = (id: string) => (id === nav ? setRefresh((n) => n + 1) : setNav(id))
  const isSpace = data.spaces.some((s) => s.name === nav)
  const docs = isSpace ? data.docs.filter((d) => d.space === nav) : data.docs
  const update = (fn: (d: WorkspaceData) => WorkspaceData) => setDb((all) => ({ ...all, [ws]: fn(all[ws]) }))
  const workspace = WORKSPACES.find((w) => w.id === ws)!
  const q = filter.toLowerCase()
  const match = (s: string) => s.toLowerCase().includes(q)
  const main = [
    { label: "Home", icon: <Home /> },
    { label: "Inbox", icon: <Inbox />, badge: ws === "fieldnote" ? 5 : undefined },
    { label: "Recent", icon: <Clock /> },
    { label: "Members", icon: <Users /> },
  ].filter((m) => match(m.label))
  const spaces = data.spaces.filter((s) => match(s.name))

  return (
    <SidebarProvider>
      <Sidebar collapsible="offcanvas" aria-label="Workspace navigation">
        <SidebarHeader className="gap-3">
          <WorkspaceSwitcher workspaces={WORKSPACES} value={ws} onChange={(id) => { setWs(id); setFilter(""); setNav("Home") }} shortcuts />
          <SearchField aria-label="Filter navigation" placeholder="Search" size="sm" value={filter} onChange={setFilter} shortcut="/" />
        </SidebarHeader>
        <SidebarContent>
          {main.length ? (
            <SidebarGroup>
              <SidebarMenu>
                {main.map((m) => (
                  <SidebarMenuItem key={m.label}>
                    <SidebarMenuButton icon={m.icon} isActive={nav === m.label} badge={m.badge} onPress={() => go(m.label)}>{m.label}</SidebarMenuButton>
                  </SidebarMenuItem>
                ))}
              </SidebarMenu>
            </SidebarGroup>
          ) : null}
          <SidebarGroup>
            <SidebarGroupLabel>Spaces</SidebarGroupLabel>
            <Dialog onOpenChange={(o) => o && setSpaceName("")}>
              <SidebarGroupAction aria-label="New space"><Plus /></SidebarGroupAction>
              <DialogContent size="sm">
                {({ close }) => (
                  <form
                    className="flex flex-col gap-4"
                    onSubmit={(e) => {
                      e.preventDefault()
                      const name = spaceName.trim()
                      const colors = ["bg-chart-1", "bg-chart-2", "bg-chart-3", "bg-chart-4", "bg-chart-5"]
                      update((d) => ({ ...d, spaces: [...d.spaces, { name, color: colors[d.spaces.length % colors.length], count: 0 }] }))
                      setNav(name)
                      close()
                      toast.success(\`Space “\${name}” created\`)
                    }}
                  >
                    <DialogHeader>
                      <DialogTitle>New space</DialogTitle>
                      <DialogDescription>Spaces group docs for a team or topic in {workspace.name}.</DialogDescription>
                    </DialogHeader>
                    <TextField label="Name" value={spaceName} onChange={setSpaceName} placeholder="Design" isRequired autoFocus />
                    <DialogFooter>
                      <Button variant="outline" onPress={close}>Cancel</Button>
                      <Button type="submit" isDisabled={!spaceName.trim() || data.spaces.some((s) => s.name === spaceName.trim())}>Create space</Button>
                    </DialogFooter>
                  </form>
                )}
              </DialogContent>
            </Dialog>
            <SidebarMenu>
              {spaces.map((s) => (
                <SidebarMenuItem key={s.name}>
                  <SidebarMenuButton icon={<span className={\`flex size-4 items-center justify-center rounded text-[9px] font-bold text-white \${s.color}\`}>{s.name[0]}</span>} badge={s.count} isActive={nav === s.name} onPress={() => go(s.name)}>
                    {s.name}
                  </SidebarMenuButton>
                </SidebarMenuItem>
              ))}
              {!spaces.length && !main.length ? <li className="px-2 py-6 text-center text-xs text-sidebar-foreground/60">No matches for “{filter}”</li> : null}
            </SidebarMenu>
          </SidebarGroup>
        </SidebarContent>
        <SidebarSeparator />
        <SidebarFooter className="mt-0">
          <SidebarMenu>
            <SidebarMenuItem><SidebarMenuButton icon={<Trash2 />} isActive={nav === "Trash"} onPress={() => go("Trash")}>Trash</SidebarMenuButton></SidebarMenuItem>
            <SidebarMenuItem><SidebarMenuButton icon={<Settings />} isActive={nav === "Workspace settings"} onPress={() => go("Workspace settings")}>Workspace settings</SidebarMenuButton></SidebarMenuItem>
          </SidebarMenu>
        </SidebarFooter>
      </Sidebar>
      <SidebarInset>
        <AppShellHeader
          breadcrumbs={<span className="text-sm font-medium">{workspace.name}{nav !== "Home" ? <span className="text-muted-foreground"> / {nav}</span> : null}</span>}
          actions={
            <>
              <AvatarGroup people={data.people.map((name) => ({ name }))} max={4} size="xs" className="mr-2 hidden sm:flex" />
              <Dialog onOpenChange={(o) => o && setInvite("")}>
                <Button variant="outline" size="sm">Share</Button>
                <DialogContent size="sm">
                  {({ close }) => (
                    <form
                      className="flex flex-col gap-4"
                      onSubmit={(e) => {
                        e.preventDefault()
                        update((d) => ({ ...d, people: [...d.people, invite.trim().split("@")[0]] }))
                        close()
                        toast.success(\`Invite sent to \${invite.trim()}\`, { description: \`They can edit everything in \${workspace.name}.\` })
                      }}
                    >
                      <DialogHeader>
                        <DialogTitle>Share {workspace.name}</DialogTitle>
                        <DialogDescription>{data.people.length} people have access.</DialogDescription>
                      </DialogHeader>
                      <TextField label="Invite by email" type="email" value={invite} onChange={setInvite} placeholder="name@company.com" isRequired autoFocus />
                      <DialogFooter className="sm:justify-between">
                        <Button variant="ghost" onPress={() => { void navigator.clipboard?.writeText(\`https://fieldnote.app/join/\${ws}\`).catch(() => {}); toast.success("Invite link copied") }}>Copy link</Button>
                        <Button type="submit" isDisabled={!invite.includes("@")}>Send invite</Button>
                      </DialogFooter>
                    </form>
                  )}
                </DialogContent>
              </Dialog>
              <Dialog onOpenChange={(o) => o && setDocDraft({ title: "", space: isSpace ? nav : data.spaces[0]?.name ?? "" })}>
                <Button size="sm"><Plus /> New doc</Button>
                <DialogContent size="sm">
                  {({ close }) => (
                    <form
                      className="flex flex-col gap-4"
                      onSubmit={(e) => {
                        e.preventDefault()
                        update((d) => ({ ...d, docs: [{ title: docDraft.title.trim(), space: docDraft.space, editedBy: "Maya Chen", when: "Just now" }, ...d.docs], spaces: d.spaces.map((s) => (s.name === docDraft.space ? { ...s, count: s.count + 1 } : s)) }))
                        close()
                        toast.success(\`“\${docDraft.title.trim()}” created\`, { description: \`In \${docDraft.space}\` })
                      }}
                    >
                      <DialogHeader>
                        <DialogTitle>New doc</DialogTitle>
                      </DialogHeader>
                      <TextField label="Title" value={docDraft.title} onChange={(title) => setDocDraft((d) => ({ ...d, title }))} placeholder="Untitled" isRequired autoFocus />
                      <Select label="Space" selectedKey={docDraft.space} onSelectionChange={(k) => setDocDraft((d) => ({ ...d, space: String(k) }))}>
                        {data.spaces.map((s) => <SelectItem key={s.name} id={s.name}>{s.name}</SelectItem>)}
                      </Select>
                      <DialogFooter>
                        <Button variant="outline" onPress={close}>Cancel</Button>
                        <Button type="submit" isDisabled={!docDraft.title.trim() || !docDraft.space}>Create doc</Button>
                      </DialogFooter>
                    </form>
                  )}
                </DialogContent>
              </Dialog>
            </>
          }
        />
        <div key={\`\${ws}-\${nav}-\${refresh}\`} className="mx-auto w-full max-w-4xl animate-fade-in px-4 py-8 sm:px-8 sm:py-10">
          <p className="text-sm text-muted-foreground">Good afternoon, Maya</p>
          <h1 className="mt-1 text-3xl font-semibold tracking-tight">{workspace.name}</h1>
          <div className="mt-6 grid grid-cols-2 gap-3 sm:grid-cols-4">
            {data.spaces.slice(0, 4).map((s) => (
              <div key={s.name} className="rounded-xl border bg-card p-4 shadow-xs">
                <span className={\`flex size-8 items-center justify-center rounded-lg text-white \${s.color}\`}><Folder className="size-4" /></span>
                <p className="mt-3 truncate text-sm font-medium">{s.name}</p>
                <p className="text-xs text-muted-foreground">{s.count} docs</p>
              </div>
            ))}
          </div>
          <div className="mt-10 flex items-center justify-between">
            <h2 className="text-sm font-semibold">{isSpace ? \`Recently edited in \${nav}\` : "Recently edited"}</h2>
            <SearchDialog
              placeholder={\`Search \${workspace.name}\`}
              items={data.docs.map((d) => ({ id: d.title, label: d.title, hint: d.space }))}
              onPick={(title) => toast.info(\`Opening “\${title}”\`, { description: \`Last edited by \${data.docs.find((d) => d.title === title)?.editedBy}\` })}
              trigger={<Button variant="ghost" size="xs"><Search /> Search all</Button>}
            />
          </div>
          <ul className="mt-3 divide-y rounded-xl border bg-card shadow-xs">
            {docs.map((d) => (
              <li key={d.title} className="flex items-center gap-3 px-4 py-3">
                <FileText className="size-4 shrink-0 text-muted-foreground" />
                <div className="min-w-0 flex-1">
                  <p className="flex items-center gap-1.5 truncate text-sm font-medium">
                    {d.title}
                    {d.starred ? <Star className="size-3 shrink-0 fill-warning text-warning" aria-label="Starred" /> : null}
                  </p>
                  <p className="flex items-center gap-1 text-xs text-muted-foreground"><Hash className="size-3" />{d.space}</p>
                </div>
                <Badge variant="outline" size="sm" className="hidden sm:inline-flex">{d.when}</Badge>
                <Avatar name={d.editedBy} size="xs" />
              </li>
            ))}
          </ul>
        </div>
      </SidebarInset>
      <Toaster />
    </SidebarProvider>
  )
}
`;export{e as default};