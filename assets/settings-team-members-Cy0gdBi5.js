var e=`// SPDX-License-Identifier: MIT
// Copyright (c) 2026 Senova Systems LLC and contributors
"use client"
import * as React from "react"
import { Button as AriaButton } from "react-aria-components"
import { Link2, Mail, MoreHorizontal, RotateCw, Send, UserMinus, X } from "@/components/ui/icons"
import { TagField } from "@/components/ui/tag-field"
import { Select, SelectItem } from "@/components/ui/select"
import { SearchField } from "@/components/ui/search-field"
import { Button } from "@/components/ui/button"
import { Toaster, toast } from "@/components/ui/toast"
import { Badge } from "@/components/ui/badge"
import { Avatar } from "@/components/ui/avatar"
import { CopyButton } from "@/components/ui/copy-button"
import { AlertDialog } from "@/components/ui/alert-dialog"
import { ConfirmPopover } from "@/components/ui/confirm-popover"
import { Menu, MenuItem, MenuPopover, MenuSeparator, MenuTrigger } from "@/components/ui/menu"
import type { Meta } from "@/lib/meta"

export const meta = {
  title: "Settings: team members and invites",
  description: "Team settings with a multi-email invite composer and role picker, a searchable member list with inline role selects, and pending invites that can be resent or revoked.",
  category: "Settings",
  tags: ["settings", "team", "members", "invite", "roles", "permissions", "seats"],
  agent: "Use at /settings/members. Replace MEMBERS and INVITES; wire invite, role change and remove handlers to your API. Emails are validated as tags; invited addresses move to the pending list.",
  height: 920,
} satisfies Meta

type Role = "owner" | "admin" | "member" | "guest"

const ROLES: { id: Role; label: string; desc: string }[] = [
  { id: "admin", label: "Admin", desc: "Manage members, billing and settings" },
  { id: "member", label: "Member", desc: "Create and edit everything" },
  { id: "guest", label: "Guest", desc: "Access only shared spaces" },
]

const MEMBERS: { id: string; name: string; email: string; role: Role; joined: string; you?: boolean }[] = [
  { id: "m1", name: "Priya Raman", email: "priya@lumen.so", role: "owner", joined: "Founder", you: true },
  { id: "m2", name: "Marcus Bell", email: "marcus@lumen.so", role: "admin", joined: "Jan 2025" },
  { id: "m3", name: "Elena Duarte", email: "elena@lumen.so", role: "member", joined: "Mar 2025" },
  { id: "m4", name: "Kenji Watanabe", email: "kenji@lumen.so", role: "member", joined: "Jun 2025" },
  { id: "m5", name: "Aisha Bello", email: "aisha@lumen.so", role: "member", joined: "Sep 2025" },
  { id: "m6", name: "Noah Kent", email: "noah@copperline.co", role: "guest", joined: "Oct 2026" },
]

const INVITES = [
  { email: "tom@lumen.so", role: "member" as Role, sent: "2 days ago", by: "Marcus Bell" },
  { email: "lena.fox@studio.io", role: "guest" as Role, sent: "5 days ago", by: "Priya Raman" },
]

const EMAIL = /^[^\\s@]+@[^\\s@]+\\.[^\\s@]+$/

export default function SettingsTeamMembers() {
  const [members, setMembers] = React.useState(MEMBERS)
  const [invites, setInvites] = React.useState(INVITES)
  const [emails, setEmails] = React.useState<string[]>([])
  const [role, setRole] = React.useState<Role>("member")
  const [query, setQuery] = React.useState("")
  const [sent, setSent] = React.useState<string | null>(null)
  const [removing, setRemoving] = React.useState<(typeof MEMBERS)[number] | null>(null)
  const rows = members.filter((m) => (m.name + m.email).toLowerCase().includes(query.toLowerCase()))

  const send = () => {
    if (!emails.length) return
    setInvites((i) => [...emails.map((email) => ({ email, role, sent: "Just now", by: "Priya Raman" })), ...i])
    setSent(\`\${emails.length} invite\${emails.length > 1 ? "s" : ""} sent\`)
    setEmails([])
  }

  return (
    <div className="min-h-svh bg-background">
      <div className="mx-auto flex max-w-4xl flex-col gap-8 p-4 sm:p-8">
        <header className="flex flex-col gap-2 sm:flex-row sm:items-end sm:justify-between">
          <div>
            <h1 className="text-2xl font-semibold tracking-tight">Members</h1>
            <p className="mt-1 text-sm text-muted-foreground">{members.length} members · {invites.length} pending · 25 seats on the Team plan</p>
          </div>
          <CopyButton value="https://lumen.so/join/7Hq2-kx9P" label="Copy invite link" variant="outline" size="sm" />
        </header>

        <section className="rounded-2xl border bg-gradient-to-b from-muted/50 to-card p-5 shadow-xs">
          <h2 className="font-semibold tracking-tight">Invite people</h2>
          <p className="mt-0.5 text-sm text-muted-foreground">Paste a list of emails. Each person gets a link that expires in 7 days.</p>
          <div className="mt-4 flex flex-col gap-3 md:flex-row md:items-start">
            <TagField
              aria-label="Email addresses"
              placeholder="name@company.com, …"
              value={emails}
              onChange={(t) => { setEmails(t); setSent(null) }}
              delimiters={[",", " ", ";"]}
              validateTag={(t, all) => (!EMAIL.test(t) ? "Enter a valid email" : all.includes(t) || members.some((m) => m.email === t) ? "Already added" : null)}
              className="min-w-0 flex-1"
            />
            <div className="flex gap-2">
              <Select aria-label="Role for new members" selectedKey={role} onSelectionChange={(k) => setRole(k as Role)} className="w-40" description={ROLES.find((r) => r.id === role)?.desc}>
                {ROLES.map((r) => <SelectItem key={r.id} id={r.id}>{r.label}</SelectItem>)}
              </Select>
              <Button onPress={send} isDisabled={!emails.length}><Send /> Invite</Button>
            </div>
          </div>
          {sent ? <p role="status" className="mt-3 text-sm text-success">{sent}</p> : null}
        </section>

        <section>
          <div className="mb-3 flex flex-col gap-3 sm:flex-row sm:items-center sm:justify-between">
            <h2 className="font-semibold tracking-tight">Team</h2>
            <SearchField aria-label="Search members" placeholder="Search members" value={query} onChange={setQuery} size="sm" className="sm:w-64" />
          </div>
          <ul className="divide-y rounded-2xl border bg-card shadow-xs">
            {rows.map((m) => (
              <li key={m.id} className="flex flex-wrap items-center gap-3 px-4 py-3 sm:flex-nowrap sm:px-5">
                <Avatar name={m.name} size="sm" />
                <div className="min-w-48 flex-1 sm:min-w-0">
                  <p className="flex flex-wrap items-center gap-x-2 gap-y-1 text-sm font-medium">{m.name}{m.you ? <Badge size="sm" variant="outline">You</Badge> : null}</p>
                  <p className="truncate text-xs text-muted-foreground">{m.email}</p>
                </div>
                <span className="hidden w-20 text-xs text-muted-foreground md:block">{m.joined}</span>
                {m.role === "owner" ? (
                  <span className="flex h-9 w-36 items-center px-3 text-sm text-muted-foreground">Owner</span>
                ) : (
                  <Select aria-label={\`Role for \${m.name}\`} selectedKey={m.role} onSelectionChange={(k) => setMembers((all) => all.map((x) => (x.id === m.id ? { ...x, role: k as Role } : x)))} className="w-36 [&_button]:min-w-0">
                    {ROLES.map((r) => <SelectItem key={r.id} id={r.id}>{r.label}</SelectItem>)}
                  </Select>
                )}
                <MenuTrigger>
                  <Button variant="ghost" size="icon-sm" aria-label={\`More actions for \${m.name}\`} isDisabled={m.role === "owner"}><MoreHorizontal /></Button>
                  <MenuPopover placement="bottom end">
                    <Menu
                      aria-label="Member actions"
                      onAction={(k) => {
                        if (k === "remove") setRemoving(m)
                        else if (k === "email") toast.success(\`Email drafted to \${m.name}\`, { description: m.email })
                        else if (k === "transfer") {
                          setMembers((all) => all.map((x) => (x.id === m.id ? { ...x, role: "owner" } : x.role === "owner" ? { ...x, role: "admin" } : x)))
                          toast.success(\`\${m.name} is now the owner\`, { description: "You're now an admin." })
                        }
                      }}
                    >
                      <MenuItem id="email" icon={<Mail className="size-4" />}>Send email</MenuItem>
                      <MenuItem id="transfer">Make owner</MenuItem>
                      <MenuSeparator />
                      <MenuItem id="remove" variant="destructive" icon={<UserMinus className="size-4" />}>Remove from workspace</MenuItem>
                    </Menu>
                  </MenuPopover>
                </MenuTrigger>
              </li>
            ))}
          </ul>
        </section>

        <section>
          <h2 className="mb-3 font-semibold tracking-tight">Pending invites</h2>
          {invites.length ? (
            <ul className="divide-y rounded-2xl border border-dashed">
              {invites.map((i) => (
                <li key={i.email} className="flex items-center gap-3 px-4 py-3 sm:px-5">
                  <span className="flex size-8 shrink-0 items-center justify-center rounded-full border border-dashed text-muted-foreground"><Mail className="size-3.5" /></span>
                  <div className="min-w-0 flex-1">
                    <p className="truncate text-sm font-medium">{i.email}</p>
                    <p className="truncate text-xs text-muted-foreground">Invited as {i.role} by {i.by} · {i.sent}</p>
                  </div>
                  <AriaButton onPress={() => { setInvites((all) => all.map((x) => (x.email === i.email ? { ...x, sent: "just now" } : x))); toast.success(\`Invite resent to \${i.email}\`) }} className="hidden items-center gap-1 rounded-md px-2 py-1 text-xs text-muted-foreground outline-none data-[hovered]:bg-accent data-[hovered]:text-foreground data-[focus-visible]:ring-2 data-[focus-visible]:ring-ring sm:flex"><RotateCw className="size-3" /> Resend</AriaButton>
                  <ConfirmPopover
                    title="Revoke this invite?"
                    description={\`The link sent to \${i.email} stops working.\`}
                    confirmLabel="Revoke"
                    placement="left"
                    onConfirm={() => { setInvites((all) => all.filter((x) => x.email !== i.email)); toast(\`Invite for \${i.email} revoked\`) }}
                  >
                    <Button variant="ghost" size="icon-xs" aria-label={\`Revoke invite for \${i.email}\`}><X /></Button>
                  </ConfirmPopover>
                </li>
              ))}
            </ul>
          ) : (
            <p className="flex items-center gap-2 rounded-2xl border border-dashed p-6 text-sm text-muted-foreground"><Link2 className="size-4" /> No pending invites. Share the invite link to add people faster.</p>
          )}
        </section>
      </div>
      <Toaster />
      <AlertDialog
        isOpen={!!removing}
        onOpenChange={(o) => !o && setRemoving(null)}
        title={\`Remove \${removing?.name ?? "member"}?\`}
        description="They lose access to every space right away. Their docs stay in the workspace."
        confirmLabel="Remove member"
        onConfirm={() => {
          const m = removing
          if (!m) return
          setMembers((all) => all.filter((x) => x.id !== m.id))
          toast(\`\${m.name} removed\`, { action: { label: "Undo", onAction: () => setMembers((all) => [...all, m]) } })
        }}
      />
    </div>
  )
}
`;export{e as default};