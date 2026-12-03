var e=`// SPDX-License-Identifier: MIT
// Copyright (c) 2026 Senova Systems LLC and contributors
import * as React from "react"
import { Archive, Trash2 } from "@/components/ui/icons"
import { Avatar } from "@/components/ui/avatar"
import { Badge } from "@/components/ui/badge"
import { Button } from "@/components/ui/button"
import { ConfirmPopover } from "@/components/ui/confirm-popover"
import type { Meta } from "@/lib/meta"

export const meta = {
  title: "Confirm Popover",
  description: "A small inline 'Are you sure?' popover anchored to the button, with arrow, safe default focus and async pending.",
  category: "Overlays",
  tags: ["confirm", "are you sure", "inline confirmation", "popconfirm", "delete"],
  agent: "Wrap the trigger Button: <ConfirmPopover title description onConfirm><Button/></ConfirmPopover>. Use for light, local actions (remove a member, discard a draft). Return a promise for pending. For irreversible or high-impact actions use AlertDialog.",
} satisfies Meta

const initial = [
  { name: "Maya Chen", email: "maya@lumen.app", role: "Admin" },
  { name: "Omar Haddad", email: "omar@lumen.app", role: "Member" },
  { name: "Lena Fischer", email: "lena@lumen.app", role: "Member" },
]

export default function Example() {
  const [members, setMembers] = React.useState(initial)
  return (
    <div className="w-[30rem] max-w-full rounded-xl border bg-card shadow-xs">
      <div className="flex items-center justify-between border-b px-4 py-3">
        <p className="text-sm font-semibold tracking-tight">Team members</p>
        {members.length < initial.length ? <Button size="xs" variant="ghost" onPress={() => setMembers(initial)}>Restore all</Button> : null}
      </div>
      <ul className="divide-y">
        {members.map((m) => (
          <li key={m.email} className="flex animate-fade-in items-center gap-3 px-4 py-3">
            <Avatar name={m.name} size="sm" />
            <div className="min-w-0 flex-1">
              <p className="truncate text-sm font-medium">{m.name}</p>
              <p className="truncate text-xs text-muted-foreground">{m.email}</p>
            </div>
            <Badge variant={m.role === "Admin" ? "soft" : "outline"} size="sm">{m.role}</Badge>
            <ConfirmPopover
              title={\`Remove \${m.name.split(" ")[0]}?\`}
              description="They lose access to all projects right away. You can invite them again later."
              confirmLabel="Remove"
              onConfirm={() => new Promise((r) => setTimeout(r, 500)).then(() => setMembers((ms) => ms.filter((x) => x.email !== m.email)))}
            >
              <Button size="icon-sm" variant="ghost" aria-label={\`Remove \${m.name}\`}><Trash2 /></Button>
            </ConfirmPopover>
          </li>
        ))}
        {members.length === 0 ? <li className="px-4 py-8 text-center text-sm text-muted-foreground">No members left.</li> : null}
      </ul>
      <div className="flex justify-end border-t px-4 py-3">
        <ConfirmPopover placement="bottom end" variant="default" title="Archive this team?" description="Projects become read-only." confirmLabel="Archive">
          <Button size="sm" variant="outline"><Archive /> Archive team</Button>
        </ConfirmPopover>
      </div>
    </div>
  )
}
`;export{e as default};