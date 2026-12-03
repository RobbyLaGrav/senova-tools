var e=`// SPDX-License-Identifier: MIT
// Copyright (c) 2026 Senova Systems LLC and contributors
"use client"
import * as React from "react"
import { Form } from "react-aria-components"
import { Download, KeyRound, Mail, ShieldCheck, Trash2, UserPlus, Users, UserX } from "@/components/ui/icons"
import { DataGrid, type DataGridColumn } from "@/components/ui/data-grid"
import { Dialog, DialogContent, DialogHeader, DialogTitle, DialogDescription, DialogFooter } from "@/components/ui/dialog"
import { Button } from "@/components/ui/button"
import { Badge } from "@/components/ui/badge"
import { Avatar } from "@/components/ui/avatar"
import { TextField } from "@/components/ui/text-field"
import { Select, SelectItem } from "@/components/ui/select"
import { Stat } from "@/components/ui/stat"
import type { Meta } from "@/lib/meta"

export const meta = {
  title: "Dashboard: user administration",
  description: "Admin console for user management: seat stats, a searchable and sortable users grid with role and status filters, bulk actions and an invite dialog that adds pending users.",
  category: "Dashboard",
  tags: ["admin", "users", "data grid", "invite", "roles", "permissions", "user management"],
  agent: "Use for internal admin panels or B2B workspace admin. Replace USERS with your API and wire onSubmit of the invite form and the bulk actions. Role and status selects filter rows client-side.",
  height: 900,
} satisfies Meta

type Role = "Owner" | "Admin" | "Member" | "Viewer"
type Status = "Active" | "Invited" | "Suspended"

interface User {
  id: string
  name: string
  email: string
  role: Role
  status: Status
  lastActive: string
  mfa: boolean
  team: string
}

const USERS: User[] = [
  { id: "u1", name: "Maya Chen", email: "maya@northwind.io", role: "Owner", status: "Active", lastActive: "Now", mfa: true, team: "Leadership" },
  { id: "u2", name: "Jonah Ward", email: "jonah@northwind.io", role: "Admin", status: "Active", lastActive: "12m ago", mfa: true, team: "Engineering" },
  { id: "u3", name: "Ava Lin", email: "ava@northwind.io", role: "Member", status: "Active", lastActive: "1h ago", mfa: true, team: "Design" },
  { id: "u4", name: "Theo Park", email: "theo@northwind.io", role: "Member", status: "Active", lastActive: "3h ago", mfa: false, team: "Engineering" },
  { id: "u5", name: "Ruth Okafor", email: "ruth@northwind.io", role: "Admin", status: "Active", lastActive: "Yesterday", mfa: true, team: "Design" },
  { id: "u6", name: "Sam Ito", email: "sam@northwind.io", role: "Viewer", status: "Invited", lastActive: "—", mfa: false, team: "Finance" },
  { id: "u7", name: "Lena Fox", email: "lena@northwind.io", role: "Member", status: "Active", lastActive: "2d ago", mfa: true, team: "Marketing" },
  { id: "u8", name: "Omar Haddad", email: "omar@northwind.io", role: "Member", status: "Suspended", lastActive: "Oct 3", mfa: false, team: "Sales" },
  { id: "u9", name: "Kim Seo", email: "kim@northwind.io", role: "Member", status: "Active", lastActive: "5d ago", mfa: true, team: "Engineering" },
  { id: "u10", name: "Dev Patel", email: "dev@northwind.io", role: "Viewer", status: "Active", lastActive: "1w ago", mfa: false, team: "Sales" },
  { id: "u11", name: "Grace Moyo", email: "grace@northwind.io", role: "Member", status: "Invited", lastActive: "—", mfa: false, team: "Support" },
  { id: "u12", name: "Felix Grant", email: "felix@northwind.io", role: "Member", status: "Active", lastActive: "2w ago", mfa: true, team: "Marketing" },
]

const STATUS_VARIANT: Record<Status, "success" | "warning" | "destructive"> = { Active: "success", Invited: "warning", Suspended: "destructive" }
const ROLE_VARIANT: Record<Role, "default" | "soft" | "secondary" | "outline"> = { Owner: "default", Admin: "soft", Member: "secondary", Viewer: "outline" }

const columns: DataGridColumn<User>[] = [
  {
    id: "name",
    header: "User",
    sortable: true,
    value: (u) => u.name,
    cell: (u) => (
      <span className="flex min-w-0 items-center gap-3">
        <Avatar name={u.name} size="sm" />
        <span className="min-w-0">
          <span className="block truncate font-medium">{u.name}</span>
          <span className="block truncate text-xs text-muted-foreground">{u.email}</span>
        </span>
      </span>
    ),
  },
  { id: "email", header: "Email", defaultHidden: true },
  { id: "team", header: "Team", sortable: true },
  { id: "role", header: "Role", sortable: true, cell: (u) => <Badge variant={ROLE_VARIANT[u.role]} size="sm">{u.role}</Badge> },
  { id: "status", header: "Status", sortable: true, cell: (u) => <Badge variant={STATUS_VARIANT[u.status]} dot size="sm">{u.status}</Badge> },
  { id: "mfa", header: "2FA", align: "center", cell: (u) => (u.mfa ? <ShieldCheck className="mx-auto size-4 text-success" aria-label="Enabled" /> : <span className="text-xs text-muted-foreground">Off</span>) },
  { id: "lastActive", header: "Last active", align: "end", cell: (u) => <span className="text-muted-foreground">{u.lastActive}</span> },
]

export default function DashboardAdminUsers() {
  const [users, setUsers] = React.useState(USERS)
  const [role, setRole] = React.useState<string>("all")
  const [status, setStatus] = React.useState<string>("all")
  const [inviteOpen, setInviteOpen] = React.useState(false)
  const rows = users.filter((u) => (role === "all" || u.role === role) && (status === "all" || u.status === status))

  const invite = (e: React.FormEvent<HTMLFormElement>) => {
    e.preventDefault()
    const data = new FormData(e.currentTarget)
    const email = String(data.get("email") ?? "")
    const name = email.split("@")[0].replace(/[._]/g, " ").replace(/\\b\\w/g, (c) => c.toUpperCase()) || "New user"
    setUsers((u) => [{ id: \`u\${Date.now()}\`, name, email, role: (String(data.get("role") || "Member") as Role), status: "Invited", lastActive: "—", mfa: false, team: String(data.get("team") || "Unassigned") }, ...u])
    setInviteOpen(false)
  }

  return (
    <div className="min-h-svh bg-background">
      <div className="mx-auto flex max-w-7xl flex-col gap-6 p-4 sm:p-6 lg:p-8">
        <header className="flex flex-col gap-4 sm:flex-row sm:items-end sm:justify-between">
          <div>
            <h1 className="text-2xl font-semibold tracking-tight">Users</h1>
            <p className="mt-1 text-sm text-muted-foreground">Manage who can access the Northwind workspace and what they can do.</p>
          </div>
          <div className="flex gap-2">
            <Button variant="outline" size="sm"><Download /> Export CSV</Button>
            <Dialog isOpen={inviteOpen} onOpenChange={setInviteOpen}>
              <Button size="sm"><UserPlus /> Invite users</Button>
              <DialogContent>
                <DialogHeader>
                  <DialogTitle>Invite a teammate</DialogTitle>
                  <DialogDescription>They will get an email with a link to join. Invites expire after 7 days.</DialogDescription>
                </DialogHeader>
                <Form onSubmit={invite} className="grid gap-4">
                  <TextField name="email" label="Email address" type="email" placeholder="name@northwind.io" isRequired autoFocus />
                  <div className="grid gap-4 sm:grid-cols-2">
                    <Select name="role" label="Role" defaultSelectedKey="Member">
                      <SelectItem id="Admin">Admin</SelectItem>
                      <SelectItem id="Member">Member</SelectItem>
                      <SelectItem id="Viewer">Viewer</SelectItem>
                    </Select>
                    <Select name="team" label="Team" defaultSelectedKey="Engineering">
                      {["Engineering", "Design", "Marketing", "Sales", "Support", "Finance"].map((t) => <SelectItem key={t} id={t}>{t}</SelectItem>)}
                    </Select>
                  </div>
                  <DialogFooter>
                    <Button variant="outline" slot="close">Cancel</Button>
                    <Button type="submit"><Mail /> Send invite</Button>
                  </DialogFooter>
                </Form>
              </DialogContent>
            </Dialog>
          </div>
        </header>

        <div className="grid gap-4 sm:grid-cols-3">
          <Stat variant="muted" label="Seats used" value={\`\${users.filter((u) => u.status !== "Suspended").length} / 25\`} icon={<Users />} footnote="Business plan · 13 seats left" />
          <Stat variant="muted" label="Pending invites" value={users.filter((u) => u.status === "Invited").length} icon={<Mail />} footnote="Oldest sent 4 days ago" />
          <Stat variant="muted" label="2FA adoption" value={\`\${Math.round((users.filter((u) => u.mfa).length / users.length) * 100)}%\`} icon={<KeyRound />} footnote="Require 2FA in Security settings" />
        </div>

        <DataGrid
          aria-label="Workspace users"
          columns={columns}
          rows={rows}
          searchPlaceholder="Search by name or email…"
          defaultPageSize={8}
          pageSizeOptions={[8, 16, 32]}
          defaultSort={{ column: "name", direction: "ascending" }}
          toolbar={
            <>
              <Select aria-label="Role" selectedKey={role} onSelectionChange={(k) => setRole(String(k))} className="w-[7.5rem] sm:w-40 [&_button]:min-w-0">
                <SelectItem id="all">All roles</SelectItem>
                <SelectItem id="Owner">Owner</SelectItem>
                <SelectItem id="Admin">Admin</SelectItem>
                <SelectItem id="Member">Member</SelectItem>
                <SelectItem id="Viewer">Viewer</SelectItem>
              </Select>
              <Select aria-label="Status" selectedKey={status} onSelectionChange={(k) => setStatus(String(k))} className="w-[7.5rem] sm:w-40 [&_button]:min-w-0">
                <SelectItem id="all">Any status</SelectItem>
                <SelectItem id="Active">Active</SelectItem>
                <SelectItem id="Invited">Invited</SelectItem>
                <SelectItem id="Suspended">Suspended</SelectItem>
              </Select>
            </>
          }
          bulkActions={(selected, clear) => (
            <>
              <Button size="xs" variant="ghost" onPress={() => { setUsers((u) => u.map((x) => (selected.includes(x) ? { ...x, status: "Suspended" } : x))); clear() }}><UserX /> Suspend</Button>
              <Button size="xs" variant="ghost" className="text-destructive" onPress={() => { setUsers((u) => u.filter((x) => !selected.includes(x))); clear() }}><Trash2 /> Remove</Button>
            </>
          )}
        />
      </div>
    </div>
  )
}
`;export{e as default};