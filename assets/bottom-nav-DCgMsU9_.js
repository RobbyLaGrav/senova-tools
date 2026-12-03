var e=`// SPDX-License-Identifier: MIT
// Copyright (c) 2026 Senova Systems LLC and contributors
import * as React from "react"
import { Bell, Compass, Home, MessageCircle, User } from "@/components/ui/icons"
import { BottomNav } from "@/components/ui/bottom-nav"
import type { Meta } from "@/lib/meta"

export const meta = {
  title: "Bottom Nav",
  description: "Mobile tab bar with icons, labels, a springy active pill and badges, respecting the iOS safe area.",
  category: "Navigation",
  tags: ["bottom navigation", "tab bar", "mobile nav", "bottom bar", "tabbar"],
  agent: "Use on phone layouts for 3-5 top-level destinations, hidden from md up (className='md:hidden'). Props: items [{ id, label, icon, href, badge }], value, onChange, position ('fixed' default, 'static' inside frames), hideInactiveLabels. Use Sidebar or Navbar on larger screens.",
} satisfies Meta

const ITEMS = [
  { id: "home", label: "Home", icon: <Home /> },
  { id: "explore", label: "Explore", icon: <Compass /> },
  { id: "inbox", label: "Inbox", icon: <MessageCircle />, badge: 4 },
  { id: "alerts", label: "Alerts", icon: <Bell />, badge: true },
  { id: "profile", label: "Profile", icon: <User /> },
]

function Phone({ children, title }: { children: React.ReactNode; title: string }) {
  return (
    <div className="flex h-[340px] w-[260px] flex-col overflow-hidden rounded-[2rem] border-[6px] border-foreground/90 bg-background shadow-xl">
      <div className="flex items-center justify-between px-5 pb-2 pt-3 text-[11px] font-semibold">
        <span>9:41</span>
        <span className="h-4 w-16 rounded-full bg-foreground/90" />
        <span>100%</span>
      </div>
      <div className="flex-1 space-y-2 overflow-hidden px-4 pt-2">
        <div className="text-lg font-semibold tracking-tight">{title}</div>
        {[0, 1, 2].map((i) => (
          <div key={i} className="flex items-center gap-3 rounded-xl border bg-card p-2.5">
            <div className="size-8 rounded-lg bg-muted" />
            <div className="flex-1 space-y-1.5">
              <div className="h-2 w-3/4 rounded-full bg-muted" />
              <div className="h-2 w-1/2 rounded-full bg-muted/70" />
            </div>
          </div>
        ))}
      </div>
      {children}
    </div>
  )
}

export default function Example() {
  const [a, setA] = React.useState("inbox")
  const [b, setB] = React.useState("explore")
  return (
    <div className="flex flex-wrap items-center justify-center gap-8">
      <Phone title={ITEMS.find((i) => i.id === a)!.label}>
        <BottomNav position="static" items={ITEMS} value={a} onChange={setA} />
      </Phone>
      <Phone title={ITEMS.find((i) => i.id === b)!.label}>
        <BottomNav position="static" items={ITEMS.slice(0, 4)} value={b} onChange={setB} hideInactiveLabels aria-label="App" />
      </Phone>
    </div>
  )
}
`;export{e as default};