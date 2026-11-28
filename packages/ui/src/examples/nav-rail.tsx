// SPDX-License-Identifier: MIT
// Copyright (c) 2026 Senova Systems LLC and contributors
import * as React from "react"
import { CalendarDays, CircleHelp, Hash, Home, Inbox, Plus, Search, Settings } from "@/components/ui/icons"
import { NavRail, NavRailContent, NavRailFooter, NavRailHeader, NavRailItem, NavRailSeparator } from "@/components/ui/nav-rail"
import { Avatar } from "@/components/ui/avatar"
import type { Meta } from "@/lib/meta"

export const meta = {
  title: "Nav Rail",
  description: "A narrow icon rail with tooltips, active indicators and unread badges, for switching between top-level spaces like Discord or Linear.",
  category: "Navigation",
  tags: ["nav rail", "icon bar", "activity bar", "server list", "spaces", "side rail"],
  agent: "Use as the outermost column for top-level spaces/apps, often next to a Sidebar for second-level nav. Compose NavRail > NavRailHeader, NavRailContent (NavRailItem label icon isActive badge variant='icon'|'avatar'), NavRailSeparator, NavRailFooter. label is required: it is the tooltip and accessible name.",
} satisfies Meta

const SPACES = [
  { id: "halcyon", name: "Halcyon Labs", badge: 3 },
  { id: "fieldnote", name: "Fieldnote", badge: true as const },
  { id: "orbit", name: "Orbit Design" },
]

export default function Example() {
  const [nav, setNav] = React.useState("inbox")
  const [space, setSpace] = React.useState("halcyon")
  return (
    <div className="flex h-[420px] w-full max-w-3xl overflow-hidden rounded-xl border shadow-xs">
      <NavRail>
        <NavRailHeader>
          <NavRailItem asListItem={false} label="Home" icon={<Home />} isActive={nav === "home"} onPress={() => setNav("home")} />
        </NavRailHeader>
        <NavRailSeparator />
        <NavRailContent>
          {SPACES.map((s) => (
            <NavRailItem key={s.id} variant="avatar" label={s.name} badge={s.badge} isActive={space === s.id} onPress={() => setSpace(s.id)} icon={<Avatar name={s.name} shape="square" size="lg" className="[&>span]:size-full [&>span]:rounded-none" />} />
          ))}
          <NavRailItem label="Create a space" icon={<Plus />} onPress={() => {}} className="border border-dashed border-sidebar-border" />
        </NavRailContent>
        <NavRailFooter>
          <NavRailItem asListItem={false} label="Help" icon={<CircleHelp />} onPress={() => {}} />
          <NavRailItem asListItem={false} label="Settings" icon={<Settings />} isActive={nav === "settings"} onPress={() => setNav("settings")} />
          <Avatar name="Maya Okafor" size="sm" status="online" className="mt-1" />
        </NavRailFooter>
      </NavRail>
      <div className="flex w-56 shrink-0 flex-col gap-1 border-r bg-sidebar/50 p-3 text-sm">
        <div className="px-2 pb-2 font-semibold tracking-tight">{SPACES.find((s) => s.id === space)!.name}</div>
        {[
          { id: "inbox", label: "Inbox", icon: <Inbox className="size-4" />, n: 12 },
          { id: "search", label: "Search", icon: <Search className="size-4" /> },
          { id: "calendar", label: "Calendar", icon: <CalendarDays className="size-4" /> },
        ].map((i) => (
          <button key={i.id} onClick={() => setNav(i.id)} className={`flex items-center gap-2 rounded-md px-2 py-1.5 text-left outline-none focus-visible:ring-2 focus-visible:ring-ring ${nav === i.id ? "bg-sidebar-accent font-medium" : "text-muted-foreground hover:bg-sidebar-accent"}`}>
            {i.icon}
            <span className="flex-1">{i.label}</span>
            {i.n ? <span className="text-xs text-muted-foreground">{i.n}</span> : null}
          </button>
        ))}
        <div className="px-2 pb-1 pt-4 text-xs font-medium text-muted-foreground">Channels</div>
        {["general", "design-crit", "launch-q4"].map((c) => (
          <div key={c} className="flex items-center gap-2 rounded-md px-2 py-1.5 text-muted-foreground"><Hash className="size-4" />{c}</div>
        ))}
      </div>
      <div className="flex flex-1 items-center justify-center bg-background p-6 text-center text-sm text-muted-foreground">
        Hover the rail for tooltips. Tab into it and use Enter to switch spaces.
      </div>
    </div>
  )
}
