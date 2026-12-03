var e=`// SPDX-License-Identifier: MIT
// Copyright (c) 2026 Senova Systems LLC and contributors
import * as React from "react"
import { ArrowDown, Heart, MessageCircle, RotateCw } from "@/components/ui/icons"
import { PullToRefresh, PullToRefreshButton } from "@/components/ui/pull-to-refresh"
import { DeviceFrame } from "@/components/ui/device-frame"
import { Avatar } from "@/components/ui/avatar"
import { Badge } from "@/components/ui/badge"
import { Kbd } from "@/components/ui/kbd"
import { Switch } from "@/components/ui/switch"
import type { Meta } from "@/lib/meta"

export const meta = {
  title: "Pull to Refresh",
  description: "Pull-down refresh for phone scroll views: a spinner that follows the pull with resistance, holds while loading and springs back, with a refresh button for desktop and keyboard users.",
  category: "Mobile",
  tags: ["mobile", "pull to refresh", "refresh", "feed", "gesture", "swipe down", "ios", "android"],
  agent: "Wrap a phone-style scrolling list (feed, inbox) in <PullToRefresh onRefresh={async () => ...}> and give the parent a fixed height. onRefresh returns a promise; the spinner holds until it settles. Put a nav bar in \`header\` with <PullToRefreshButton/> and set showButton='never', or keep the built-in floating button. Not for desktop pages: use a plain refresh Button there.",
} satisfies Meta

interface Post {
  id: string
  name: string
  handle: string
  time: string
  text: string
  likes: number
  replies: number
  fresh?: boolean
}

const INITIAL: Post[] = [
  { id: "p1", name: "Maya Okafor", handle: "maya", time: "12m", text: "Shipped the new trail map offline mode. 40 MB for the whole Cascades region, works with zero bars.", likes: 48, replies: 9 },
  { id: "p2", name: "Jonas Weber", handle: "jonasw", time: "38m", text: "Sunrise at Lake Serene was worth the 4:30 alarm. Ice still on the upper switchbacks, bring microspikes.", likes: 112, replies: 21 },
  { id: "p3", name: "Priya Raman", handle: "priya", time: "1h", text: "Gear swap Saturday at the co-op, 10 to 2. I'm bringing two 30L packs and a stove I never use.", likes: 27, replies: 6 },
  { id: "p4", name: "Leo Martins", handle: "leo", time: "2h", text: "PSA: the Snow Lake trailhead lot was full by 7:15 today. Carpool from Issaquah if you can.", likes: 64, replies: 14 },
  { id: "p5", name: "Hana Sato", handle: "hana", time: "3h", text: "First 10k elevation week done. Legs are jelly, spirits are high.", likes: 89, replies: 17 },
]

// Each refresh brings the next two from here.
const INCOMING: Omit<Post, "time" | "fresh">[] = [
  { id: "n1", name: "Sam Whitaker", handle: "samw", text: "Ranger update: Mailbox Peak upper trail reopened this morning after the rockfall cleanup.", likes: 3, replies: 1 },
  { id: "n2", name: "Aiko Tanaka", handle: "aiko", text: "Anyone up for a sunset loop at Rattlesnake Ledge tonight? Leaving Seattle at 5.", likes: 1, replies: 0 },
  { id: "n3", name: "Diego Alvarez", handle: "diego", text: "Found a lost blue Osprey hip belt near the Heather Lake junction. DM me to claim it.", likes: 0, replies: 2 },
  { id: "n4", name: "Nora Lindqvist", handle: "nora", text: "Wildflowers at Paradise are peaking this week. Lupine everywhere.", likes: 5, replies: 0 },
  { id: "n5", name: "Kofi Mensah", handle: "kofi", text: "Trail crew needs four more volunteers for Sunday. Gloves and lunch provided.", likes: 2, replies: 1 },
  { id: "n6", name: "Elena Petrova", handle: "elena", text: "New personal best on Tiger Mountain: 52 minutes to the summit.", likes: 7, replies: 3 },
]

function FeedItem({ post }: { post: Post }) {
  return (
    <article className={post.fresh ? "animate-slide-in-top border-b bg-info/[0.06] px-4 py-3" : "border-b px-4 py-3"}>
      <div className="flex items-start gap-2.5">
        <Avatar name={post.name} size="sm" />
        <div className="min-w-0 flex-1">
          <p className="flex items-baseline gap-1.5 text-[13px] leading-tight">
            <span className="truncate font-semibold">{post.name}</span>
            <span className="shrink-0 text-xs text-muted-foreground">· {post.time}</span>
            {post.fresh ? <Badge variant="info" size="sm" className="ml-auto shrink-0">New</Badge> : null}
          </p>
          <p className="mt-1 text-[13px] leading-snug text-foreground/90">{post.text}</p>
          <p className="mt-2 flex gap-4 text-xs tabular-nums text-muted-foreground [&_svg]:size-3.5">
            <span className="flex items-center gap-1"><Heart aria-hidden /> {post.likes}<span className="sr-only">likes</span></span>
            <span className="flex items-center gap-1"><MessageCircle aria-hidden /> {post.replies}<span className="sr-only">replies</span></span>
          </p>
        </div>
      </div>
    </article>
  )
}

const clock = () => new Date().toLocaleTimeString([], { hour: "numeric", minute: "2-digit", second: "2-digit", hour12: false })

export default function Example() {
  const [posts, setPosts] = React.useState<Post[]>(INITIAL)
  const [next, setNext] = React.useState(0)
  const [slow, setSlow] = React.useState(false)
  const [log, setLog] = React.useState<{ at: string; text: string }[]>([])

  const refresh = async () => {
    await new Promise((r) => setTimeout(r, slow ? 2600 : 1200))
    const batch = INCOMING.slice(next, next + 2)
    setPosts((cur) => [...batch.map((p) => ({ ...p, time: "now", fresh: true })), ...cur.map((p) => ({ ...p, fresh: false }))])
    setNext((n) => n + batch.length)
    setLog((l) => [{ at: clock(), text: batch.length ? \`\${batch.length} new posts\` : "No new posts" }, ...l].slice(0, 3))
  }

  return (
    <div className="@container w-full">
      <div className="mx-auto flex w-fit items-center gap-10">
        <DeviceFrame width={300}>
          <PullToRefresh
            onRefresh={refresh}
            showButton="never"
            scrollLabel="Following feed"
            className="size-full bg-background"
            header={
              <header className="flex items-end justify-between border-b px-4 pb-2 pt-11">
                <div>
                  <p className="text-[11px] font-medium uppercase tracking-wide text-muted-foreground">Trailhead</p>
                  <h3 className="text-xl font-semibold tracking-tight">Following</h3>
                </div>
                <PullToRefreshButton />
              </header>
            }
          >
            {posts.map((p) => <FeedItem key={p.id} post={p} />)}
            <p className="px-4 py-6 text-center text-xs text-muted-foreground">You're all caught up</p>
          </PullToRefresh>
        </DeviceFrame>

        <aside className="hidden w-64 flex-col gap-5 @[720px]:flex">
          <div>
            <h4 className="text-sm font-semibold tracking-tight">Three ways to refresh</h4>
            <ul className="mt-3 flex flex-col gap-3 text-[13px] text-muted-foreground">
              <li className="flex gap-2.5"><span className="flex w-9 shrink-0 justify-center"><ArrowDown aria-hidden className="mt-0.5 size-4 text-foreground" /></span><span><span className="font-medium text-foreground">Pull down</span> on the feed with a finger or a mouse drag, past the line where the ring fills.</span></li>
              <li className="flex gap-2.5"><span className="flex w-9 shrink-0 justify-center"><RotateCw aria-hidden className="mt-0.5 size-4 text-foreground" /></span><span><span className="font-medium text-foreground">Press the refresh button</span> in the header (on touch screens it stays available to screen readers).</span></li>
              <li className="flex gap-2.5"><span className="flex w-9 shrink-0 justify-center"><Kbd className="h-fit">Tab</Kbd></span><span>Reach the button by keyboard; screen readers hear "Refreshing" and "Updated just now".</span></li>
            </ul>
          </div>
          <Switch isSelected={slow} onChange={setSlow} size="sm" description="Holds the spinner for 2.6 s instead of 1.2 s.">Slow network</Switch>
          <div className="rounded-xl border bg-card p-3">
            <p className="text-xs font-medium text-muted-foreground">Refresh log</p>
            {log.length ? (
              <ul className="mt-2 flex flex-col gap-1.5 text-[13px]">
                {log.map((e, i) => (
                  <li key={e.at + i} className="flex justify-between gap-3"><span>{e.text}</span><span className="tabular-nums text-muted-foreground">{e.at}</span></li>
                ))}
              </ul>
            ) : (
              <p className="mt-2 text-[13px] text-muted-foreground">Nothing yet. Pull the feed down.</p>
            )}
          </div>
        </aside>
      </div>
    </div>
  )
}
`;export{e as default};