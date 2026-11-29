// SPDX-License-Identifier: MIT
// Copyright (c) 2026 Senova Systems LLC and contributors
import { Mail, MessageSquare, MoreHorizontal, UserPlus } from "@/components/ui/icons"
import { UserCard } from "@/components/ui/user-card"
import { Badge } from "@/components/ui/badge"
import * as React from "react"
import { Button } from "@/components/ui/button"
import { Menu, MenuItem, MenuPopover, MenuTrigger } from "@/components/ui/menu"
import { Toaster, toast } from "@/components/ui/toast"
import type { Meta } from "@/lib/meta"

export const meta = {
  title: "User Card",
  description: "Profile card with avatar, presence, role, location, tags, bio, stats and actions, in default, cover and horizontal layouts.",
  category: "Data Display",
  tags: ["profile", "user", "person", "contact", "team member", "card", "avatar"],
  agent: "Use for people: team directories, contact sidebars, hover cards. Props `name`, `role`, `status`, `location`, `bio`, `stats` [{label,value}], `tags`, `actions`, `menu`. `variant` default/cover/horizontal (compact row).",
} satisfies Meta

export default function Example() {
  const [following, setFollowing] = React.useState(false)
  const view = (name: string) => toast.info(`Opening ${name}'s profile`)
  return (
    <div className="grid w-[860px] max-w-full grid-cols-1 items-start gap-5 @xl:grid-cols-2 @4xl:grid-cols-[1fr_1fr_1.15fr]">
      <UserCard
        variant="cover"
        name="Maya Chen"
        role="Head of Sales · Lumen"
        status="online"
        location="Lisbon, Portugal"
        tags={<><Badge variant="soft" size="sm">Enterprise</Badge><Badge size="sm">EMEA</Badge></>}
        stats={[{ label: "Deals won", value: 48 }, { label: "Win rate", value: "34%" }, { label: "Quota", value: "112%" }]}
        actions={<><Button size="sm" onPress={() => toast.info("New message to Maya Chen", { description: "A chat opens with Maya in Lumen Messages." })}><MessageSquare /> Message</Button><Button size="sm" variant="outline" onPress={() => toast.info("Opening email to maya@lumen.io")}><Mail /> Email</Button></>}
        menu={
          <MenuTrigger>
            <Button variant="ghost" size="icon-xs" aria-label="More"><MoreHorizontal /></Button>
            <MenuPopover placement="bottom end">
              <Menu aria-label="Actions for Maya Chen" onAction={(k) => (k === "copy" ? (void navigator.clipboard?.writeText("maya@lumen.io").catch(() => {}), toast.success("Email copied", { description: "maya@lumen.io" })) : view("Maya Chen"))}>
                <MenuItem id="profile">View profile</MenuItem>
                <MenuItem id="copy">Copy email</MenuItem>
              </Menu>
            </MenuPopover>
          </MenuTrigger>
        }
      />
      <UserCard
        name="Jonah Okafor"
        role="Solutions Engineer"
        status="away"
        location="Lagos · GMT+1"
        bio="Helps fintech teams roll out SSO and audit logging. Previously at Kestrel Bank."
        stats={[{ label: "Accounts", value: 21 }, { label: "CSAT", value: "4.9" }]}
        actions={<Button size="sm" variant={following ? "secondary" : "outline"} aria-pressed={following} onPress={() => setFollowing((f) => !f)}><UserPlus /> {following ? "Following" : "Follow"}</Button>}
      />
      <div className="flex flex-col gap-3">
        <UserCard variant="horizontal" name="Priya Patel" role="Account Executive" status="online" tags={<Badge variant="success" size="sm">On target</Badge>} actions={<Button size="xs" variant="outline" onPress={() => view("Priya Patel")}>View</Button>} />
        <UserCard variant="horizontal" name="Theo Garcia" role="SDR · joined Oct" status="offline" actions={<Button size="xs" variant="outline" onPress={() => view("Theo Garcia")}>View</Button>} />
        <UserCard variant="horizontal" name="Elena Rossi" role="Customer Success" status="busy" tags={<Badge variant="warning" size="sm">3 at-risk</Badge>} actions={<Button size="xs" variant="outline" onPress={() => view("Elena Rossi")}>View</Button>} />
      </div>
      <Toaster />
    </div>
  )
}
