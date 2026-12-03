var e=`// SPDX-License-Identifier: MIT
// Copyright (c) 2026 Senova Systems LLC and contributors
import * as React from "react"
import { Link } from "react-aria-components"
import { CalendarDays, GitPullRequest, MapPin, Star } from "@/components/ui/icons"
import { Avatar, AvatarGroup } from "@/components/ui/avatar"
import { Badge } from "@/components/ui/badge"
import { Button } from "@/components/ui/button"
import { HoverCardContent, HoverCardTrigger } from "@/components/ui/hover-card"
import type { Meta } from "@/lib/meta"

export const meta = {
  title: "Hover Card",
  description: "Rich preview on hover, focus or long press (user profile, repository) that you can Tab into, built on React Aria PreviewTrigger.",
  category: "Overlays",
  tags: ["preview", "profile card", "popover on hover", "link preview", "mention"],
  agent: "Use to preview a linked entity (person, repo, issue) without navigating. Wrap a Link and <HoverCardContent> in <HoverCardTrigger delay>. Content may include buttons; keyboard users Tab into it. Never hide essential actions only here. Plain text hints: Tooltip.",
} satisfies Meta

const link = "rounded-sm font-medium text-primary underline-offset-4 outline-none data-[hovered]:underline data-[focus-visible]:ring-2 data-[focus-visible]:ring-ring"

export default function Example() {
  const [following, setFollowing] = React.useState(false)
  return (
    <div className="max-w-md rounded-xl border bg-card p-5 text-sm leading-relaxed shadow-xs">
      <p>
        <HoverCardTrigger>
          <Link href="#maya" className={link} onPress={() => {}}>@maya</Link>
          <HoverCardContent placement="bottom">
            <div className="flex items-start justify-between gap-3">
              <Avatar name="Maya Chen" size="lg" status="online" />
              <Button size="sm" variant={following ? "outline" : "default"} onPress={() => setFollowing((f) => !f)}>
                {following ? "Following" : "Follow"}
              </Button>
            </div>
            <div className="mt-3">
              <p className="font-semibold tracking-tight">Maya Chen</p>
              <p className="text-muted-foreground">Design lead at Lumen · she/her</p>
            </div>
            <p className="mt-2 text-sm">Building calm, fast interfaces. Previously design systems at Northwind.</p>
            <div className="mt-3 flex flex-wrap gap-x-4 gap-y-1 text-xs text-muted-foreground">
              <span className="flex items-center gap-1"><MapPin className="size-3.5" /> Lisbon</span>
              <span className="flex items-center gap-1"><CalendarDays className="size-3.5" /> Joined March 2021</span>
            </div>
            <div className="mt-3 flex items-center gap-2 border-t pt-3 text-xs text-muted-foreground">
              <AvatarGroup size="xs" people={[{ name: "Omar Haddad" }, { name: "Lena Fischer" }, { name: "Aiko Tanaka" }]} />
              Followed by Omar, Lena and 14 others
            </div>
          </HoverCardContent>
        </HoverCardTrigger>{" "}
        shipped the new navigation in{" "}
        <HoverCardTrigger>
          <Link href="#repo" className={link} onPress={() => {}}>lumen/web</Link>
          <HoverCardContent placement="top" className="w-72">
            <div className="flex items-center justify-between">
              <p className="font-mono text-sm font-medium">lumen/web</p>
              <Badge variant="success" size="sm" dot>Passing</Badge>
            </div>
            <p className="mt-1.5 text-sm text-muted-foreground">The Lumen marketing site and docs, built with React Server Components.</p>
            <div className="mt-3 flex gap-4 text-xs text-muted-foreground">
              <span className="flex items-center gap-1"><span className="size-2 rounded-full bg-info" /> TypeScript</span>
              <span className="flex items-center gap-1"><Star className="size-3.5" /> 2.4k</span>
              <span className="flex items-center gap-1"><GitPullRequest className="size-3.5" /> 18 open</span>
            </div>
          </HoverCardContent>
        </HoverCardTrigger>
        . Hover, focus with Tab, or long-press the links to preview them.
      </p>
    </div>
  )
}
`;export{e as default};