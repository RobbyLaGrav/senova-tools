var e=`// SPDX-License-Identifier: MIT
// Copyright (c) 2026 Senova Systems LLC and contributors
import * as React from "react"
import { Avatar, AvatarGroup } from "@/components/ui/avatar"
import { cn } from "@/lib/utils"
import type { Meta } from "@/lib/meta"

export const meta = {
  title: "Avatar",
  description: "User avatar with image, name-coloured initials fallback, presence status and overlapping groups.",
  category: "Data Display",
  tags: ["user", "profile", "picture", "presence", "group"],
  agent: "Always pass name (alt text + initials). Use AvatarGroup with max for lists of people (assignees, collaborators).",
} satisfies Meta

const team = ["Ada Lovelace", "Grace Hopper", "Alan Turing", "Katherine Johnson", "Linus Torvalds", "Margaret Hamilton", "Dennis Ritchie"]

function Group({ label, children, className }: { label: string; children: React.ReactNode; className?: string }) {
  return (
    <div className={cn("flex flex-col items-center gap-3", className)}>
      <div className="flex min-h-16 items-center gap-3">{children}</div>
      <span className="text-xs text-muted-foreground">{label}</span>
    </div>
  )
}

export default function Example() {
  return (
    <div className="grid w-full max-w-3xl grid-cols-1 gap-8 rounded-xl border bg-card px-6 py-8 shadow-xs @2xl:grid-cols-2 @2xl:gap-x-4">
      <Group label="Sizes xs → xl">
        <div className="flex items-end gap-2.5">
          <Avatar name="Ada Lovelace" size="xs" />
          <Avatar name="Grace Hopper" size="sm" />
          <Avatar name="Alan Turing" />
          <Avatar name="Katherine Johnson" size="lg" />
          <Avatar name="Margaret Hamilton" size="xl" />
        </div>
      </Group>
      <Group label="Online · away · busy · square">
        <Avatar name="Grace Hopper" size="lg" status="online" />
        <Avatar name="Alan Turing" size="lg" status="away" />
        <Avatar name="Katherine Johnson" size="lg" status="busy" />
        <Avatar name="Acme Robotics" size="lg" shape="square" />
      </Group>
      <Group label="Group · 7 people, 5 shown" className="@2xl:col-span-2">
        <AvatarGroup people={team.map((name) => ({ name }))} max={5} size="md" />
      </Group>
    </div>
  )
}
`;export{e as default};