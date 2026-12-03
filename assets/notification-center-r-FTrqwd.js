var e=`// SPDX-License-Identifier: MIT
// Copyright (c) 2026 Senova Systems LLC and contributors
import * as React from "react"
import { Link } from "react-aria-components"
import { CreditCard, Rocket, ShieldAlert } from "@/components/ui/icons"
import { NotificationCenter, type NotificationItem } from "@/components/ui/notification-center"
import type { Meta } from "@/lib/meta"

export const meta = {
  title: "Notification Center",
  description: "Bell button with an unread badge that opens an activity feed with All / Unread tabs and mark-all-as-read.",
  category: "Overlays",
  tags: ["notifications", "inbox", "bell", "activity", "feed", "badge"],
  agent: "Place in the app header. Pass notifications (id, title, description, time, read, actor or icon) controlled with onNotificationsChange, or defaultNotifications. onOpen fires when one is clicked. For transient feedback use Toast.",
} satisfies Meta

const initial: NotificationItem[] = [
  { id: "1", actor: "Maya Chen", title: "Maya mentioned you in Launch plan", description: "“@ada can you sanity-check the pricing table before Thursday?”", time: "2m ago" },
  { id: "2", icon: <Rocket />, title: "Deployment succeeded", description: "northwind-web · production · 1m 12s", time: "18m ago" },
  { id: "3", actor: "Omar Haddad", title: "Omar requested your review", description: "PR #482: Move billing webhooks to the queue", time: "1h ago" },
  { id: "4", icon: <ShieldAlert />, title: "New sign-in from Lisbon, PT", description: "Chrome on macOS. Not you? Secure your account.", time: "Yesterday", read: true },
  { id: "5", icon: <CreditCard />, title: "Invoice INV-2041 paid", description: "$1,240.00 from Halcyon Studio", time: "Mon", read: true },
]

export default function Example() {
  const [items, setItems] = React.useState(initial)
  const [opened, setOpened] = React.useState<string | null>(null)
  return (
    <div className="flex w-full max-w-xl flex-col gap-4">
      <header className="flex h-14 items-center justify-between rounded-xl border bg-card px-4 shadow-xs">
        <span className="font-semibold tracking-tight">Northwind</span>
        <div className="flex items-center gap-2">
          <NotificationCenter
            notifications={items}
            onNotificationsChange={setItems}
            onOpen={(n) => setOpened(String(n.title))}
            footer={<Link href="#" onPress={() => {}} className="font-medium text-primary outline-none data-[hovered]:underline data-[focus-visible]:ring-2 data-[focus-visible]:ring-ring">View all activity</Link>}
          />
          <span className="flex size-8 items-center justify-center rounded-full bg-gradient-to-br from-brand-from to-brand-to text-xs font-semibold text-white">AO</span>
        </div>
      </header>
      <p className="text-sm text-muted-foreground" aria-live="polite">
        {opened ? <>Opened “{opened}”</> : \`\${items.filter((n) => !n.read).length} unread. Open the bell to read them.\`}
      </p>
    </div>
  )
}
`;export{e as default};