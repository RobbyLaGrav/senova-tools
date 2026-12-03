var e=`// SPDX-License-Identifier: MIT
// Copyright (c) 2026 Senova Systems LLC and contributors
"use client"
import * as React from "react"
import { AtSign, Bell, BellOff, Check, CheckCheck, GitPullRequest, MessageSquare, MoreHorizontal, Settings, ShieldAlert, UserPlus, Archive } from "@/components/ui/icons"
import { Button } from "@/components/ui/button"
import { Avatar } from "@/components/ui/avatar"
import { Badge } from "@/components/ui/badge"
import { Tabs, TabList, Tab } from "@/components/ui/tabs"
import { Switch } from "@/components/ui/switch"
import { Menu, MenuItem, MenuPopover, MenuTrigger } from "@/components/ui/menu"
import { EmptyState } from "@/components/ui/empty-state"
import { cn } from "@/lib/utils"
import type { Meta } from "@/lib/meta"

export const meta = {
  title: "Notifications: grouped inbox with filters",
  description: "A full notifications page: filter tabs with counts, day-grouped items with actor avatars and type icons, inline actions (accept invite, view PR), mark read on click, mark all read and preferences.",
  category: "Communication",
  tags: ["notifications", "inbox", "activity", "alerts", "mentions", "mark as read"],
  agent: "Use as /notifications. Replace ITEMS with your notification feed (type, actor, text, group). Clicking an item marks it read; wire the inline actions to your API.",
  height: 820,
} satisfies Meta

type Kind = "mention" | "comment" | "invite" | "pr" | "security" | "follow"
interface Item { id: number; kind: Kind; actor: string; text: React.ReactNode; target?: string; time: string; group: "Today" | "Yesterday" | "Earlier this week"; read?: boolean; action?: "invite" | "pr" }

const ICONS: Record<Kind, { icon: typeof Bell; tone: string }> = {
  mention: { icon: AtSign, tone: "bg-info text-white" },
  comment: { icon: MessageSquare, tone: "bg-chart-5 text-white" },
  invite: { icon: UserPlus, tone: "bg-success text-white" },
  pr: { icon: GitPullRequest, tone: "bg-chart-1 text-white" },
  security: { icon: ShieldAlert, tone: "bg-destructive text-white" },
  follow: { icon: UserPlus, tone: "bg-primary text-primary-foreground" },
}

const ITEMS: Item[] = [
  { id: 1, kind: "mention", actor: "Lena Kovač", text: "mentioned you in", target: "Pricing page v3", time: "12m", group: "Today" },
  { id: 2, kind: "invite", actor: "Marcus Webb", text: "invited you to join the workspace", target: "Parallel Health", time: "1h", group: "Today", action: "invite" },
  { id: 3, kind: "pr", actor: "Omar Haddad", text: "requested your review on", target: "#1284 Usage-based billing meters", time: "2h", group: "Today", action: "pr" },
  { id: 4, kind: "comment", actor: "Grace Kim", text: "replied to your comment on", target: "Q1 launch checklist", time: "5h", group: "Today", read: true },
  { id: 5, kind: "security", actor: "Orbit Security", text: "New sign-in from Chrome on Windows in Lisbon, Portugal", time: "Yesterday", group: "Yesterday" },
  { id: 6, kind: "follow", actor: "Aiko Tanaka", text: "started following", target: "Design system", time: "Yesterday", group: "Yesterday", read: true },
  { id: 7, kind: "comment", actor: "Daniel Okafor", text: "commented on", target: "Onboarding flow v2 · “Can we skip step 3 for SSO users?”", time: "Tue", group: "Earlier this week", read: true },
  { id: 8, kind: "mention", actor: "Priya Shah", text: "mentioned you in", target: "#customers", time: "Mon", group: "Earlier this week", read: true },
]
const FILTERS = [{ id: "all", label: "All" }, { id: "unread", label: "Unread" }, { id: "mention", label: "Mentions" }, { id: "pr", label: "Reviews" }]

export default function CommsNotificationsPage() {
  const [items, setItems] = React.useState(ITEMS)
  const [filter, setFilter] = React.useState("all")
  const [handled, setHandled] = React.useState<Record<number, string>>({})
  const visible = items.filter((i) => (filter === "unread" ? !i.read : filter === "all" ? true : i.kind === filter))
  const unread = items.filter((i) => !i.read).length
  const groups = ["Today", "Yesterday", "Earlier this week"] as const
  const markRead = (id: number) => setItems((all) => all.map((x) => (x.id === id ? { ...x, read: true } : x)))

  return (
    <div className="min-h-[820px] bg-background px-4 py-8 sm:px-8 sm:py-12">
      <div className="mx-auto grid max-w-5xl gap-10 lg:grid-cols-[minmax(0,1fr)_260px]">
        <main className="min-w-0">
          <div className="flex flex-wrap items-center gap-3">
            <h1 className="text-2xl font-semibold tracking-tight">Notifications</h1>
            {unread ? <Badge variant="soft">{unread} new</Badge> : null}
            <Button variant="ghost" size="sm" className="ml-auto" isDisabled={!unread} onPress={() => setItems((all) => all.map((x) => ({ ...x, read: true })))}><CheckCheck /> Mark all read</Button>
          </div>
          <Tabs variant="underline" selectedKey={filter} onSelectionChange={(k) => setFilter(String(k))} className="mt-6">
            <TabList aria-label="Filter notifications" className="overflow-x-auto [scrollbar-width:none]">
              {FILTERS.map((f) => <Tab key={f.id} id={f.id} count={f.id === "unread" ? unread : f.id === "all" ? undefined : items.filter((i) => i.kind === f.id && !i.read).length || undefined}>{f.label}</Tab>)}
            </TabList>
          </Tabs>

          {visible.length === 0 ? (
            <EmptyState icon={<Bell />} title="You're all caught up" description="New mentions, reviews and invites will show up here." className="py-20" />
          ) : groups.map((g) => {
            const list = visible.filter((i) => i.group === g)
            if (!list.length) return null
            return (
              <section key={g} aria-label={g} className="mt-6">
                <h2 className="mb-1 text-xs font-medium uppercase tracking-wider text-muted-foreground">{g}</h2>
                <ul>
                  {list.map((n) => {
                    const I = ICONS[n.kind]
                    return (
                      <li key={n.id} className="group relative -mx-3 flex gap-3 rounded-xl px-3 py-3 transition-colors hover:bg-muted/60">
                        <button type="button" aria-label={\`Open notification from \${n.actor}\`} onClick={() => markRead(n.id)} className="absolute inset-0 rounded-xl outline-none focus-visible:ring-2 focus-visible:ring-ring" />
                        <span className="relative h-fit">
                          <Avatar name={n.actor} size="md" />
                          <span className={cn("absolute -bottom-1 -right-1 flex size-5 items-center justify-center rounded-full ring-2 ring-background", I.tone)}><I.icon className="size-3" /></span>
                        </span>
                        <div className="min-w-0 flex-1">
                          <p className={cn("text-sm leading-snug", n.read ? "text-muted-foreground" : "text-foreground")}>
                            <span className="font-semibold text-foreground">{n.actor}</span> {n.text}{n.target ? <> <span className="font-medium text-foreground">{n.target}</span></> : null}
                          </p>
                          <p className="mt-0.5 text-xs text-muted-foreground">{n.time}</p>
                          {n.action && !handled[n.id] ? (
                            <div className="relative mt-2.5 flex gap-2">
                              {n.action === "invite" ? (
                                <><Button size="xs" onPress={() => { setHandled({ ...handled, [n.id]: "Joined Parallel Health" }); markRead(n.id) }}>Accept</Button><Button size="xs" variant="outline" onPress={() => { setHandled({ ...handled, [n.id]: "Invite declined" }); markRead(n.id) }}>Decline</Button></>
                              ) : (
                                <><Button size="xs" variant="outline" onPress={() => markRead(n.id)}><GitPullRequest /> Review changes</Button><Badge variant="secondary" size="sm" className="self-center">+412 −88</Badge></>
                              )}
                            </div>
                          ) : handled[n.id] ? <p className="mt-2 flex items-center gap-1.5 text-xs font-medium text-success"><Check className="size-3.5" />{handled[n.id]}</p> : null}
                        </div>
                        <div className="relative flex items-start gap-1">
                          {!n.read ? <span className="mt-1.5 size-2 rounded-full bg-primary" aria-label="Unread" /> : null}
                          <MenuTrigger>
                            <Button variant="ghost" size="icon-xs" aria-label="Notification options" className="opacity-100 sm:opacity-0 sm:group-hover:opacity-100 sm:data-[focus-visible]:opacity-100 sm:data-[pressed]:opacity-100"><MoreHorizontal /></Button>
                            <MenuPopover placement="bottom end">
                              <Menu aria-label="Options" onAction={(k) => { if (k === "read") markRead(n.id); if (k === "archive") setItems((all) => all.filter((x) => x.id !== n.id)) }}>
                                <MenuItem id="read" icon={<Check className="size-4" />}>Mark as read</MenuItem>
                                <MenuItem id="archive" icon={<Archive className="size-4" />}>Archive</MenuItem>
                                <MenuItem id="mute" icon={<BellOff className="size-4" />}>Mute this thread</MenuItem>
                              </Menu>
                            </MenuPopover>
                          </MenuTrigger>
                        </div>
                      </li>
                    )
                  })}
                </ul>
              </section>
            )
          })}
        </main>

        <aside className="h-fit rounded-2xl border bg-card p-5 lg:sticky lg:top-8">
          <h2 className="flex items-center gap-2 text-sm font-semibold"><Settings className="size-4 text-muted-foreground" />Delivery</h2>
          <div className="mt-4 grid gap-4">
            <Switch defaultSelected labelPosition="start" size="sm">Mentions & replies</Switch>
            <Switch defaultSelected labelPosition="start" size="sm">Review requests</Switch>
            <Switch labelPosition="start" size="sm">New followers</Switch>
            <Switch defaultSelected labelPosition="start" size="sm">Security alerts</Switch>
          </div>
          <div className="mt-5 border-t pt-4 text-xs text-muted-foreground">Email digest: <span className="font-medium text-foreground">Daily at 9:00 AM</span></div>
        </aside>
      </div>
    </div>
  )
}
`;export{e as default};