var e=`// SPDX-License-Identifier: MIT
// Copyright (c) 2026 Senova Systems LLC and contributors
"use client"
import * as React from "react"
import { Button as AriaButton, Dialog, DialogTrigger, Heading, Popover as AriaPopover, Tab, TabList, TabPanel, Tabs, type Key } from "react-aria-components"
import { Bell, BellOff, CheckCheck } from "@/components/ui/icons"
import { cn } from "@/lib/utils"
import { popoverSurface } from "@/components/ui/popover"
import { Avatar } from "@/components/ui/avatar"

export interface NotificationItem {
  id: string
  title: React.ReactNode
  description?: React.ReactNode
  /** Display time, e.g. "2m ago". */
  time: string
  read?: boolean
  /** A person's name: renders their avatar. */
  actor?: string
  /** Or any icon element. */
  icon?: React.ReactNode
}

export interface NotificationCenterProps {
  /** Controlled list. Pair with onNotificationsChange. */
  notifications?: NotificationItem[]
  defaultNotifications?: NotificationItem[]
  onNotificationsChange?: (items: NotificationItem[]) => void
  /** Called when a notification is opened (clicked or Enter). It is marked read automatically. */
  onOpen?: (item: NotificationItem) => void
  title?: React.ReactNode
  /** Footer link or button, e.g. "View all". */
  footer?: React.ReactNode
  className?: string
}

/**
 * A bell button with an unread badge that opens a popover feed with All / Unread tabs and "Mark all as read".
 * The button's label announces the unread count. Use for in-app activity; use Toast for transient feedback.
 */
export function NotificationCenter({ notifications, defaultNotifications = [], onNotificationsChange, onOpen, title = "Notifications", footer, className }: NotificationCenterProps) {
  const [inner, setInner] = React.useState(defaultNotifications)
  const items = notifications ?? inner
  const update = (next: NotificationItem[]) => {
    setInner(next)
    onNotificationsChange?.(next)
  }
  const unread = items.filter((n) => !n.read).length
  const [tab, setTab] = React.useState<Key>("all")

  const list = (filtered: NotificationItem[], empty: string) =>
    filtered.length ? (
      <ul className="max-h-[22rem] divide-y overflow-y-auto">
        {filtered.map((n) => (
          <li key={n.id}>
            <AriaButton
              onPress={() => {
                update(items.map((x) => (x.id === n.id ? { ...x, read: true } : x)))
                onOpen?.(n)
              }}
              className={cn(
                "relative flex w-full cursor-default items-start gap-3 px-4 py-3 text-left outline-none transition-colors",
                "data-[hovered]:bg-accent/60 data-[focus-visible]:bg-accent data-[focus-visible]:ring-2 data-[focus-visible]:ring-inset data-[focus-visible]:ring-ring",
              )}
            >
              {n.actor ? (
                <Avatar name={n.actor} size="sm" />
              ) : (
                <span className="flex size-8 shrink-0 items-center justify-center rounded-full bg-muted text-muted-foreground [&_svg]:size-4">{n.icon ?? <Bell />}</span>
              )}
              <span className="flex min-w-0 flex-1 flex-col gap-0.5">
                <span className={cn("text-sm leading-snug", n.read ? "text-foreground/80" : "font-medium text-foreground")}>{n.title}</span>
                {n.description ? <span className="line-clamp-2 text-xs leading-relaxed text-muted-foreground">{n.description}</span> : null}
                <span className="text-[11px] text-muted-foreground">{n.time}</span>
              </span>
              {!n.read ? <span aria-label="Unread" className="mt-1.5 size-2 shrink-0 rounded-full bg-primary" /> : null}
            </AriaButton>
          </li>
        ))}
      </ul>
    ) : (
      <div className="flex flex-col items-center gap-2 px-6 py-12 text-center">
        <span className="flex size-10 items-center justify-center rounded-full bg-muted text-muted-foreground"><BellOff className="size-4" /></span>
        <p className="text-sm font-medium">{empty}</p>
        <p className="text-xs text-muted-foreground">We'll let you know when something needs you.</p>
      </div>
    )

  const tabClass = cn(
    "relative cursor-default px-1 pb-2.5 pt-1 text-sm text-muted-foreground outline-none transition-colors",
    "data-[hovered]:text-foreground data-[selected]:font-medium data-[selected]:text-foreground data-[focus-visible]:rounded-sm data-[focus-visible]:ring-2 data-[focus-visible]:ring-ring",
    "after:absolute after:inset-x-0 after:-bottom-px after:h-0.5 after:rounded-full after:bg-primary after:opacity-0 data-[selected]:after:opacity-100",
  )

  return (
    <DialogTrigger>
      <AriaButton
        aria-label={unread ? \`\${title as string}, \${unread} unread\` : String(title)}
        className={cn(
          "relative inline-flex size-9 cursor-default items-center justify-center rounded-lg text-foreground/80 outline-none transition-colors",
          "data-[hovered]:bg-accent data-[pressed]:bg-accent data-[focus-visible]:ring-[3px] data-[focus-visible]:ring-ring",
          className,
        )}
      >
        <Bell className={cn("size-[18px]", unread && "origin-top animate-wiggle")} />
        {unread ? (
          <span aria-hidden className="absolute -right-0.5 -top-0.5 flex h-[18px] min-w-[18px] items-center justify-center rounded-full bg-destructive px-1 text-[10px] font-semibold tabular-nums text-destructive-foreground ring-2 ring-background">
            {unread > 9 ? "9+" : unread}
          </span>
        ) : null}
      </AriaButton>
      <AriaPopover placement="bottom end" offset={8} className={cn(popoverSurface, "w-[min(24rem,calc(100vw-2rem))] overflow-hidden")}>
        <Dialog aria-label={String(title)} className="outline-none">
          <Tabs selectedKey={tab} onSelectionChange={setTab}>
            <div className="flex items-center justify-between px-4 pt-3">
              <Heading slot="title" className="text-sm font-semibold tracking-tight">{title}</Heading>
              <AriaButton
                isDisabled={!unread}
                onPress={() => update(items.map((n) => ({ ...n, read: true })))}
                className="inline-flex cursor-default items-center gap-1.5 rounded-md px-2 py-1 text-xs font-medium text-primary outline-none transition-colors data-[hovered]:bg-primary/10 data-[disabled]:text-muted-foreground data-[disabled]:opacity-60 data-[focus-visible]:ring-2 data-[focus-visible]:ring-ring"
              >
                <CheckCheck className="size-3.5" /> Mark all as read
              </AriaButton>
            </div>
            <TabList aria-label="Filter notifications" className="mt-2 flex gap-5 border-b px-4">
              <Tab id="all" className={tabClass}>All</Tab>
              <Tab id="unread" className={tabClass}>
                <span className="flex items-center gap-1.5">
                  Unread
                  {unread ? <span className="rounded-full bg-primary/10 px-1.5 text-[11px] font-medium tabular-nums text-primary">{unread}</span> : null}
                </span>
              </Tab>
            </TabList>
            <TabPanel id="all" className="outline-none">{list(items, "You're all caught up")}</TabPanel>
            <TabPanel id="unread" className="outline-none">{list(items.filter((n) => !n.read), "No unread notifications")}</TabPanel>
          </Tabs>
          {footer ? <div className="border-t px-4 py-2.5 text-center text-sm">{footer}</div> : null}
        </Dialog>
      </AriaPopover>
    </DialogTrigger>
  )
}
`;export{e as default};