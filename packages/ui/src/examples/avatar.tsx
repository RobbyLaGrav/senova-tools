// SPDX-License-Identifier: AGPL-3.0-or-later
// Copyright (c) 2026 Senova Systems LLC and contributors
import { Avatar, AvatarGroup } from "@/components/ui/avatar"
import type { Meta } from "@/lib/meta"

export const meta = {
  title: "Avatar",
  description: "User avatar with image, name-coloured initials fallback, presence status and overlapping groups.",
  category: "Data Display",
  tags: ["user", "profile", "picture", "presence", "group"],
  agent: "Always pass name (alt text + initials). Use AvatarGroup with max for lists of people (assignees, collaborators).",
} satisfies Meta

const team = ["Ada Lovelace", "Grace Hopper", "Alan Turing", "Katherine Johnson", "Linus Torvalds", "Margaret Hamilton", "Dennis Ritchie"]

export default function Example() {
  return (
    <div className="flex flex-col items-center gap-6">
      <div className="flex items-end gap-3">
        <Avatar name="Ada Lovelace" size="xs" /><Avatar name="Grace Hopper" size="sm" status="online" /><Avatar name="Alan Turing" status="away" />
        <Avatar name="Katherine Johnson" size="lg" status="busy" /><Avatar name="Margaret Hamilton" size="xl" shape="square" />
      </div>
      <AvatarGroup people={team.map((name) => ({ name }))} max={5} size="md" />
    </div>
  )
}
