// SPDX-License-Identifier: MIT
// Copyright (c) 2026 Senova Systems LLC and contributors
import { Mail, MessageSquare, MoreHorizontal, UserPlus } from "@/components/ui/icons"
import { UserCard } from "@/components/ui/user-card"
import { Badge } from "@/components/ui/badge"
import { Button } from "@/components/ui/button"
import type { Meta } from "@/lib/meta"

export const meta = {
  title: "User Card",
  description: "Profile card with avatar, presence, role, location, tags, bio, stats and actions, in default, cover and horizontal layouts.",
  category: "Data Display",
  tags: ["profile", "user", "person", "contact", "team member", "card", "avatar"],
  agent: "Use for people: team directories, contact sidebars, hover cards. Props `name`, `role`, `status`, `location`, `bio`, `stats` [{label,value}], `tags`, `actions`, `menu`. `variant` default/cover/horizontal (compact row).",
} satisfies Meta

export default function Example() {
  return (
    <div className="grid w-[860px] max-w-full grid-cols-[1fr_1fr_1.15fr] items-start gap-5">
      <UserCard
        variant="cover"
        name="Maya Chen"
        role="Head of Sales · Lumen"
        status="online"
        location="Lisbon, Portugal"
        tags={<><Badge variant="soft" size="sm">Enterprise</Badge><Badge size="sm">EMEA</Badge></>}
        stats={[{ label: "Deals won", value: 48 }, { label: "Win rate", value: "34%" }, { label: "Quota", value: "112%" }]}
        actions={<><Button size="sm"><MessageSquare /> Message</Button><Button size="sm" variant="outline"><Mail /> Email</Button></>}
        menu={<Button variant="ghost" size="icon-xs" aria-label="More"><MoreHorizontal /></Button>}
      />
      <UserCard
        name="Jonah Okafor"
        role="Solutions Engineer"
        status="away"
        location="Lagos · GMT+1"
        bio="Helps fintech teams roll out SSO and audit logging. Previously at Kestrel Bank."
        stats={[{ label: "Accounts", value: 21 }, { label: "CSAT", value: "4.9" }]}
        actions={<Button size="sm" variant="outline"><UserPlus /> Follow</Button>}
      />
      <div className="flex flex-col gap-3">
        <UserCard variant="horizontal" name="Priya Patel" role="Account Executive" status="online" tags={<Badge variant="success" size="sm">On target</Badge>} actions={<Button size="xs" variant="outline">View</Button>} />
        <UserCard variant="horizontal" name="Theo Garcia" role="SDR · joined Oct" status="offline" actions={<Button size="xs" variant="outline">View</Button>} />
        <UserCard variant="horizontal" name="Elena Rossi" role="Customer Success" status="busy" tags={<Badge variant="warning" size="sm">3 at-risk</Badge>} actions={<Button size="xs" variant="outline">View</Button>} />
      </div>
    </div>
  )
}
