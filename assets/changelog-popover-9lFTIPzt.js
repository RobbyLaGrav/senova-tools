var e=`// SPDX-License-Identifier: MIT
// Copyright (c) 2026 Senova Systems LLC and contributors
"use client"
import * as React from "react"
import { ChangelogPopover, type Release } from "@/components/ui/changelog-popover"
import { Button } from "@/components/ui/button"
import { CalendarRepeat, Receipt, Route, Smartphone, RotateCcw } from "@/components/ui/icons"
import type { Meta } from "@/lib/meta"

export const meta = {
  title: "Changelog Popover",
  description: "A What's new button with an unread dot that opens recent releases with tags, gradient image placeholders and mark as read.",
  category: "Overlays",
  tags: ["changelog", "what's new", "release notes", "announcements", "updates", "unread", "product news"],
  agent: "Put in the app header or help menu. Pass \`releases\` ({ id, title, summary, date, version, tags: new|improved|fixed|beta, icon }) newest first; persist \`onReadChange\` per user and pass \`readIds\` back. \`changelogHref\` adds a footer link. For one-off announcements use Banner; for alerts use NotificationCenter.",
} satisfies Meta

const RELEASES: Release[] = [
  { id: "r4", title: "Recurring visits that skip holidays", summary: "Weekly and fortnightly schedules now move around public holidays automatically, and clients get a heads-up text.", date: "2026-11-26", version: "v4.12", tags: ["new"], icon: <CalendarRepeat /> },
  { id: "r3", title: "Route planning for crews", summary: "Order a day's jobs by drive time with one click. Crew leads see the route on their phone.", date: "2026-11-18", version: "v4.11", tags: ["new", "beta"], icon: <Route /> },
  { id: "r2", title: "Faster invoice sending", summary: "Batch-send a week of invoices in one go, with card and ACH links included.", date: "2026-11-07", version: "v4.10", tags: ["improved"], icon: <Receipt /> },
  { id: "r1", title: "Check-in on Android works offline", summary: "Clock-ins made without signal now sync when the phone reconnects.", date: "2026-10-29", version: "v4.9.2", tags: ["fixed"], icon: <Smartphone /> },
]

export default function Example() {
  const [read, setRead] = React.useState<string[]>(["r1"])
  const [opened, setOpened] = React.useState<string | null>(null)
  return (
    <div className="flex w-full max-w-xl flex-col rounded-2xl border bg-card shadow-xs">
      <header className="flex items-center justify-between gap-3 border-b px-4 py-3">
        <span className="text-sm font-semibold tracking-tight">Brightside Ops</span>
        <div className="flex items-center gap-2">
          <Button size="sm" variant="ghost" isDisabled={read.length === 1} onPress={() => setRead(["r1"])} aria-label="Reset demo"><RotateCcw /><span className="hidden @md:inline">Reset demo</span></Button>
          <ChangelogPopover releases={RELEASES} readIds={read} onReadChange={setRead} changelogHref="#changelog" onOpenRelease={(r) => setOpened(r.title)} />
        </div>
      </header>
      <p className="p-4 text-xs text-muted-foreground" aria-live="polite">
        {RELEASES.length - read.length} unread. Open What's new to read them{opened ? \` · last opened “\${opened}”\` : "."}
      </p>
    </div>
  )
}
`;export{e as default};