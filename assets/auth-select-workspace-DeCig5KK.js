var e=`// SPDX-License-Identifier: MIT
// Copyright (c) 2026 Senova Systems LLC and contributors
"use client"
import * as React from "react"
import { GridList, GridListItem } from "react-aria-components"
import { ChevronRight, LogOut, Plus, Search } from "@/components/ui/icons"
import { Button } from "@/components/ui/button"
import { Badge } from "@/components/ui/badge"
import { Avatar, AvatarGroup } from "@/components/ui/avatar"
import { SearchField } from "@/components/ui/search-field"
import { Spinner } from "@/components/ui/spinner"
import { AlertDialog, AlertDialogTrigger } from "@/components/ui/alert-dialog"
import { cn } from "@/lib/utils"
import { Toaster, toast } from "@/components/ui/toast"
import type { Meta } from "@/lib/meta"

export const meta = {
  title: "Workspace picker: choose an organization",
  description: "Post-login organization chooser with search, per-workspace plan, role, member avatars and last activity, pending invitations and a create-workspace action.",
  category: "Auth",
  tags: ["workspace", "organization", "team picker", "tenant", "multi-tenant", "switch org"],
  agent: "Show after sign-in when a user belongs to several orgs. Replace WORKSPACES/INVITES from your membership API; route on select.",
  height: 780,
} satisfies Meta

interface Workspace { id: string; name: string; domain: string; plan: "Enterprise" | "Pro" | "Free"; role: string; members: string[]; memberCount: number; lastActive: string; hue: string }

const WORKSPACES: Workspace[] = [
  { id: "relay", name: "Relay Logistics", domain: "relay.app/logistics", plan: "Enterprise", role: "Admin", members: ["Ines Duarte", "Kai Brennan", "Mo Farah", "Ana Lima"], memberCount: 248, lastActive: "Active now", hue: "from-chart-1 to-chart-2" },
  { id: "north", name: "Northbeam Design", domain: "relay.app/northbeam", plan: "Pro", role: "Member", members: ["Lily Chen", "Omar Haddad", "Grace Kim"], memberCount: 17, lastActive: "2 hours ago", hue: "from-chart-3 to-chart-4" },
  { id: "side", name: "Weekend Labs", domain: "relay.app/weekend", plan: "Free", role: "Owner", members: ["Jules Moreau"], memberCount: 2, lastActive: "Last week", hue: "from-chart-5 to-chart-1" },
  { id: "ops", name: "Harbor Ops Council", domain: "relay.app/harbor", plan: "Pro", role: "Guest", members: ["Tom Ruiz", "Ada Park"], memberCount: 9, lastActive: "3 days ago", hue: "from-chart-2 to-chart-5" },
]
const INVITES = [{ name: "Cobalt Freight", from: "Priya Shah", hue: "from-chart-4 to-chart-1" }]

const planVariant = { Enterprise: "gradient", Pro: "soft", Free: "secondary" } as const

export default function AuthSelectWorkspace() {
  const [q, setQ] = React.useState("")
  const [opening, setOpening] = React.useState<string | null>(null)
  const [invites, setInvites] = React.useState(INVITES)
  const [workspaces, setWorkspaces] = React.useState(WORKSPACES)
  const [signedOut, setSignedOut] = React.useState(false)
  const list = workspaces.filter((w) => w.name.toLowerCase().includes(q.toLowerCase()))

  return (
    <div className="flex min-h-[780px] justify-center bg-background px-4 py-12 sm:py-16">
      <div className="w-full max-w-xl">
        <div className="flex items-center justify-between">
          <div className="flex items-center gap-2 text-sm font-semibold tracking-tight"><span className="flex size-6 items-center justify-center rounded-md bg-primary text-[11px] font-bold text-primary-foreground">R</span>Relay</div>
          <div className="flex items-center gap-2 text-sm text-muted-foreground"><Avatar name="Ines Duarte" size="xs" /><span className="hidden sm:inline">ines@duarte.co</span><AlertDialogTrigger><Button variant="ghost" size="icon-sm" aria-label="Sign out"><LogOut /></Button><AlertDialog variant="default" title="Sign out of Relay?" description="You'll need to sign in again to open your workspaces." confirmLabel="Sign out" onConfirm={() => { setSignedOut(true); toast("Signed out of ines@duarte.co") }} /></AlertDialogTrigger></div>
        </div>

        {signedOut ? (
          <div className="mt-12 animate-fade-in rounded-2xl border bg-card p-8 text-center shadow-sm">
            <p className="font-medium">You're signed out</p>
            <p className="mt-1 text-sm text-muted-foreground">Sign in again to choose a workspace.</p>
            <Button className="mt-5" onPress={() => setSignedOut(false)}>Sign in again</Button>
          </div>
        ) : <>
        <h1 className="mt-12 text-3xl font-semibold tracking-tight">Choose a workspace</h1>
        <p className="mt-2 text-sm text-muted-foreground">You're a member of {workspaces.length} workspaces. Pick one to continue.</p>

        {WORKSPACES.length > 3 ? <SearchField aria-label="Search workspaces" placeholder="Search workspaces" value={q} onChange={setQ} className="mt-6" /> : null}

        <GridList
          aria-label="Your workspaces"
          items={list}
          onAction={(key) => { setOpening(String(key)); setTimeout(() => setOpening(null), 1500) }}
          className="mt-4 overflow-hidden rounded-2xl border bg-card shadow-sm"
          renderEmptyState={() => <div className="flex flex-col items-center gap-2 p-10 text-sm text-muted-foreground"><Search className="size-5" />No workspace matches “{q}”</div>}
        >
          {(w) => (
            <GridListItem
              id={w.id}
              textValue={w.name}
              className="group flex cursor-default items-center gap-4 border-b px-4 py-4 outline-none transition-colors last:border-b-0 data-[hovered]:bg-accent/60 data-[focus-visible]:bg-accent data-[focus-visible]:ring-2 data-[focus-visible]:ring-inset data-[focus-visible]:ring-ring sm:px-5"
            >
              <span className={cn("flex size-11 shrink-0 items-center justify-center rounded-xl bg-gradient-to-br text-base font-semibold text-white shadow-sm", w.hue)}>{w.name[0]}</span>
              <div className="min-w-0 flex-1">
                <div className="flex flex-wrap items-center gap-2">
                  <span className="truncate font-medium">{w.name}</span>
                  <Badge size="sm" variant={planVariant[w.plan]}>{w.plan}</Badge>
                </div>
                <p className="mt-0.5 truncate text-xs text-muted-foreground">{w.role} · {w.memberCount} members · {w.lastActive}</p>
              </div>
              <AvatarGroup people={w.members.map((name) => ({ name }))} max={3} size="xs" className="hidden sm:flex" />
              {opening === w.id ? <Spinner /> : <ChevronRight className="size-4 text-muted-foreground transition-transform group-data-[hovered]:translate-x-0.5" />}
            </GridListItem>
          )}
        </GridList>

        {invites.length ? (
          <div className="mt-8">
            <h2 className="text-xs font-medium uppercase tracking-wider text-muted-foreground">Pending invitations</h2>
            {invites.map((inv) => (
              <div key={inv.name} className="mt-3 flex flex-wrap items-center gap-4 rounded-2xl border border-dashed p-4">
                <span className={cn("flex size-10 items-center justify-center rounded-xl bg-gradient-to-br font-semibold text-white", inv.hue)}>{inv.name[0]}</span>
                <div className="min-w-0 flex-1"><p className="text-sm font-medium">{inv.name}</p><p className="text-xs text-muted-foreground">{inv.from} invited you to join</p></div>
                <div className="flex gap-2">
                  <Button size="sm" variant="ghost" onPress={() => setInvites([])}>Decline</Button>
                  <Button size="sm" onPress={() => setInvites([])}>Accept</Button>
                </div>
              </div>
            ))}
          </div>
        ) : null}

        <Button variant="outline" className="mt-8 w-full" size="lg" onPress={() => { const n = workspaces.length - WORKSPACES.length + 1; setWorkspaces((ws) => [...ws, { id: \`new-\${n}\`, name: n > 1 ? \`Untitled workspace \${n}\` : "Untitled workspace", domain: \`relay.app/untitled-\${n}\`, plan: "Free", role: "Owner", members: ["Ines Duarte"], memberCount: 1, lastActive: "Just created", hue: "from-chart-1 to-chart-3" }]); toast.success("Workspace created", { description: "Rename it and invite your team from settings." }) }}><Plus /> Create a new workspace</Button>
        </>}
      </div>
      <Toaster />
    </div>
  )
}
`;export{e as default};