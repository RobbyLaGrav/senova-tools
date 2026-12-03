var e=`// SPDX-License-Identifier: MIT
// Copyright (c) 2026 Senova Systems LLC and contributors
"use client"
import * as React from "react"
import { PresenceAvatars, TypingIndicator, type PresenceUser } from "@/components/ui/presence-avatars"
import { Button } from "@/components/ui/button"
import { Badge } from "@/components/ui/badge"
import { Toaster, toast } from "@/components/ui/toast"
import { FileText, Share2 } from "@/components/ui/icons"
import type { Meta } from "@/lib/meta"

export const meta = {
  title: "Presence Avatars",
  description: "Who's here: an avatar stack with live status rings, typing bubbles, name tooltips and a +N viewing list.",
  category: "Collaboration",
  tags: ["presence", "multiplayer", "online", "avatars", "typing", "realtime", "facepile"],
  agent: "Put in a document or board header to show who else is here. Pass \`users\` ({ id, name, status: active|idle|away, typing, location }); \`max\` sets how many avatars before the +N chip; \`onUserPress\` to follow someone. Use AvatarGroup for a static list of members instead.",
} satisfies Meta

const BASE: PresenceUser[] = [
  { id: "1", name: "Maya Chen", status: "active", location: "Editing Scope of work" },
  { id: "2", name: "Theo Park", status: "active", location: "Viewing Pricing" },
  { id: "3", name: "Amara Okafor", status: "active", location: "Commenting on Schedule" },
  { id: "4", name: "Lena Fischer", status: "idle", location: "Idle for 4 min" },
  { id: "5", name: "Sam Rivera", status: "active", location: "Viewing Pricing" },
  { id: "6", name: "Priya Nair", status: "away", location: "Away · back at 14:00" },
  { id: "7", name: "Marcus Bell", status: "idle" },
]

export default function Example() {
  const [tick, setTick] = React.useState(0)
  React.useEffect(() => {
    const t = setInterval(() => setTick((n) => n + 1), 2600)
    return () => clearInterval(t)
  }, [])
  const typers = [["1"], ["1", "3"], [], ["2"]][tick % 4]!
  const users = BASE.map((u) => ({ ...u, typing: typers.includes(u.id) }))
  const [followed, setFollowed] = React.useState<string | null>(null)

  return (
    <div className="flex w-full max-w-2xl flex-col gap-5">
      <div className="overflow-hidden rounded-2xl border bg-card shadow-xs">
        <div className="flex flex-wrap items-center gap-3 border-b px-4 py-3">
          <span className="flex size-8 items-center justify-center rounded-lg bg-primary/10 text-primary"><FileText className="size-4" /></span>
          <div className="min-w-0 flex-1 basis-48 leading-tight">
            <p className="truncate text-sm font-semibold">Harbor View Dental proposal</p>
            <p className="text-xs text-muted-foreground">Brightside Cleaning Co. · edited just now</p>
          </div>
          <PresenceAvatars users={users} max={4} showTyping={false} onUserPress={(u) => setFollowed(u.name)} />
          <Button
            size="sm"
            variant="outline"
            onPress={() => {
              navigator.clipboard?.writeText("https://app.brightside.example/docs/harbor-view-proposal").catch(() => {})
              toast.success("Link copied", { description: "Anyone at Brightside with the link can view." })
            }}
          >
            <Share2 /> Share
          </Button>
        </div>
        <div className="flex flex-wrap items-center justify-between gap-3 px-4 py-2.5">
          <TypingIndicator names={users.filter((u) => u.typing).map((u) => u.name)} />
          {followed ? <Badge variant="soft" dot>Following {followed}</Badge> : <span className="text-xs text-muted-foreground">Press an avatar to follow</span>}
        </div>
      </div>
      <div className="flex flex-wrap items-center justify-between gap-4 rounded-2xl border bg-card px-4 py-3 shadow-xs">
        <PresenceAvatars users={users.slice(1, 6)} size="sm" max={3} overflowVerb="here" />
        <span className="text-xs text-muted-foreground">Compact, with the typing line</span>
      </div>
      <Toaster />
    </div>
  )
}
`;export{e as default};