// SPDX-License-Identifier: MIT
// Copyright (c) 2026 Senova Systems LLC and contributors
import { CreditCard, FileText, MoreHorizontal, ShieldCheck, Smartphone } from "@/components/ui/icons"
import { List, ListItem, ListIcon } from "@/components/ui/list"
import { Avatar } from "@/components/ui/avatar"
import { Badge } from "@/components/ui/badge"
import { Button } from "@/components/ui/button"
import type { Meta } from "@/lib/meta"

export const meta = {
  title: "List",
  description: "Semantic list rows with leading avatar or icon, title, subtitle, trailing meta and an action, in card, divided, inset and plain styles.",
  category: "Data Display",
  tags: ["list", "rows", "items", "contacts", "settings", "stacked list"],
  agent: "Use for read-only rows (team members, devices, invoices). ListItem takes `leading`, `title`, `subtitle`, `meta`, `action`; ListIcon wraps an icon. `variant` card/divided/inset/plain. For selectable or reorderable rows use GridList; for huge lists VirtualList.",
} satisfies Meta

const TEAM = [
  { name: "Maya Chen", email: "maya@lumen.io", role: "Owner", status: "online" as const },
  { name: "Jonah Okafor", email: "jonah@lumen.io", role: "Admin", status: "away" as const },
  { name: "Priya Patel", email: "priya@lumen.io", role: "Member", status: "offline" as const },
  { name: "Lucas Moreau", email: "lucas@lumen.io", role: "Member", status: "online" as const },
]

export default function Example() {
  return (
    <div className="grid w-[820px] max-w-full grid-cols-2 items-start gap-6">
      <List heading="Team · 4 members">
        {TEAM.map((p) => (
          <ListItem
            key={p.email}
            leading={<Avatar name={p.name} size="sm" status={p.status} />}
            title={p.name}
            subtitle={p.email}
            meta={<Badge variant={p.role === "Owner" ? "soft" : "secondary"} size="sm">{p.role}</Badge>}
            action={<Button variant="ghost" size="icon-xs" aria-label={`Options for ${p.name}`}><MoreHorizontal /></Button>}
          />
        ))}
      </List>
      <div className="flex flex-col gap-6">
        <List heading="Security" variant="inset">
          <ListItem leading={<ListIcon className="bg-success/12 text-success"><ShieldCheck /></ListIcon>} title="Two-factor authentication" subtitle="Authenticator app · enabled Mar 2026" meta="On" />
          <ListItem leading={<ListIcon><Smartphone /></ListIcon>} title="iPhone 17 Pro" subtitle="Lisbon, Portugal · active now" action={<Button variant="outline" size="xs">Sign out</Button>} />
        </List>
        <List heading="Recent invoices" variant="divided" className="px-1">
          <ListItem leading={<ListIcon><FileText /></ListIcon>} title="INV-2093" subtitle="Nov 24, 2026" meta={<span className="font-medium text-foreground">$1,890.00</span>} />
          <ListItem leading={<ListIcon><CreditCard /></ListIcon>} title="INV-2071" subtitle="Oct 24, 2026" meta={<span className="font-medium text-foreground">$1,890.00</span>} />
        </List>
      </div>
    </div>
  )
}
