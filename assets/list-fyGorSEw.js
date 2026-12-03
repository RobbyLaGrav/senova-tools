var e=`// SPDX-License-Identifier: MIT
// Copyright (c) 2026 Senova Systems LLC and contributors
import { CreditCard, FileText, MoreHorizontal, ShieldCheck, Smartphone } from "@/components/ui/icons"
import { List, ListItem, ListIcon } from "@/components/ui/list"
import { Avatar } from "@/components/ui/avatar"
import { Badge } from "@/components/ui/badge"
import * as React from "react"
import { Button } from "@/components/ui/button"
import { AlertDialog } from "@/components/ui/alert-dialog"
import { Menu, MenuItem, MenuPopover, MenuSeparator, MenuTrigger } from "@/components/ui/menu"
import { Toaster, toast } from "@/components/ui/toast"
import type { Meta } from "@/lib/meta"

export const meta = {
  title: "List",
  description: "Semantic list rows with leading avatar or icon, title, subtitle, trailing meta and an action, in card, divided, inset and plain styles.",
  category: "Data Display",
  tags: ["list", "rows", "items", "contacts", "settings", "stacked list"],
  agent: "Use for read-only rows (team members, devices, invoices). ListItem takes \`leading\`, \`title\`, \`subtitle\`, \`meta\`, \`action\`; ListIcon wraps an icon. \`variant\` card/divided/inset/plain. For selectable or reorderable rows use GridList; for huge lists VirtualList.",
} satisfies Meta

const TEAM = [
  { name: "Maya Chen", email: "maya@lumen.io", role: "Owner", status: "online" as const },
  { name: "Jonah Okafor", email: "jonah@lumen.io", role: "Admin", status: "away" as const },
  { name: "Priya Patel", email: "priya@lumen.io", role: "Member", status: "offline" as const },
  { name: "Lucas Moreau", email: "lucas@lumen.io", role: "Member", status: "online" as const },
]

export default function Example() {
  const [team, setTeam] = React.useState(TEAM)
  const [removing, setRemoving] = React.useState<string | null>(null)
  const [signedOut, setSignedOut] = React.useState(false)
  const setRole = (name: string, role: string) => {
    setTeam((t) => t.map((p) => (p.name === name ? { ...p, role } : p)))
    toast.success(\`\${name} is now \${role === "Admin" ? "an admin" : "a member"}\`)
  }
  return (
    <div className="grid w-[820px] max-w-full grid-cols-1 items-start gap-6 @2xl:grid-cols-2">
      <List heading={\`Team · \${team.length} \${team.length === 1 ? "member" : "members"}\`}>
        {team.map((p) => (
          <ListItem
            key={p.email}
            leading={<Avatar name={p.name} size="sm" status={p.status} />}
            title={p.name}
            subtitle={p.email}
            meta={<Badge variant={p.role === "Owner" ? "soft" : "secondary"} size="sm">{p.role}</Badge>}
            action={
              <MenuTrigger>
                <Button variant="ghost" size="icon-xs" aria-label={\`Options for \${p.name}\`}><MoreHorizontal /></Button>
                <MenuPopover placement="bottom end">
                  <Menu
                    aria-label={\`Actions for \${p.name}\`}
                    disabledKeys={p.role === "Owner" ? ["role", "remove"] : []}
                    onAction={(k) => {
                      if (k === "email") { void navigator.clipboard?.writeText(p.email).catch(() => {}); toast.success("Email copied", { description: p.email }) }
                      else if (k === "role") setRole(p.name, p.role === "Admin" ? "Member" : "Admin")
                      else if (k === "remove") setRemoving(p.name)
                    }}
                  >
                    <MenuItem id="email">Copy email</MenuItem>
                    <MenuItem id="role">{p.role === "Admin" ? "Make member" : "Make admin"}</MenuItem>
                    <MenuSeparator />
                    <MenuItem id="remove" variant="destructive">Remove from team</MenuItem>
                  </Menu>
                </MenuPopover>
              </MenuTrigger>
            }
          />
        ))}
      </List>
      <div className="flex flex-col gap-6">
        <List heading="Security" variant="inset">
          <ListItem leading={<ListIcon className="bg-success/12 text-success"><ShieldCheck /></ListIcon>} title="Two-factor authentication" subtitle="Authenticator app · enabled Mar 2026" meta="On" />
          <ListItem leading={<ListIcon><Smartphone /></ListIcon>} title="iPhone 17 Pro" subtitle={signedOut ? "Lisbon, Portugal · signed out just now" : "Lisbon, Portugal · active now"} action={<Button variant="outline" size="xs" isDisabled={signedOut} onPress={() => { setSignedOut(true); toast.success("iPhone 17 Pro signed out", { description: "It will need your password and 2FA code to sign in again." }) }}>{signedOut ? "Signed out" : "Sign out"}</Button>} />
        </List>
        <List heading="Recent invoices" variant="divided" className="px-1">
          <ListItem leading={<ListIcon><FileText /></ListIcon>} title="INV-2093" subtitle="Nov 24, 2026" meta={<span className="font-medium text-foreground">$1,890.00</span>} />
          <ListItem leading={<ListIcon><CreditCard /></ListIcon>} title="INV-2071" subtitle="Oct 24, 2026" meta={<span className="font-medium text-foreground">$1,890.00</span>} />
        </List>
      </div>
      <AlertDialog
        isOpen={removing != null}
        onOpenChange={(open) => { if (!open) setRemoving(null) }}
        title={\`Remove \${removing ?? ""} from the team?\`}
        description="They lose access to every Lumen workspace right away. Their documents stay with the team."
        confirmLabel="Remove"
        onConfirm={() => {
          setTeam((t) => t.filter((p) => p.name !== removing))
          toast.success(\`\${removing} was removed\`)
          setRemoving(null)
        }}
      />
      <Toaster />
    </div>
  )
}
`;export{e as default};