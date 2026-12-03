var e=`// SPDX-License-Identifier: MIT
// Copyright (c) 2026 Senova Systems LLC and contributors
import * as React from "react"
import { ArrowRight, MessageSquare, Paperclip, Trophy, UserPlus } from "@/components/ui/icons"
import { ActivityFeed, type Activity } from "@/components/ui/activity-feed"
import { Badge } from "@/components/ui/badge"
import type { Meta } from "@/lib/meta"

export const meta = {
  title: "Activity Feed",
  description: "Avatar-led activity stream grouped by day with relative times, event badges, comment bubbles and rich attachments.",
  category: "Data Display",
  tags: ["activity", "feed", "stream", "history", "audit", "comments", "notifications", "crm"],
  agent: "Use on record pages and dashboards to show who did what. \`items\` newest first: {id, actor {name}, action (ReactNode verb phrase, wrap names in <b>), timestamp, type: 'comment' + comment, icon, children}. \`groupByDay\` adds Today/Yesterday headers. For a milestone history use Timeline.",
} satisfies Meta

const MIN = 60_000

export default function Example() {
  // Build timestamps relative to now so the groups always read Today / Yesterday.
  const [base] = React.useState(() => Date.now())
  const items: Activity[] = [
    {
      id: "a1",
      actor: { name: "Maya Chen" },
      icon: <Trophy />,
      action: <>moved <b>Northwind renewal</b> to <Badge variant="success" size="sm">Won</Badge></>,
      timestamp: base - 4 * MIN,
    },
    {
      id: "a2",
      actor: { name: "Jonah Okafor" },
      type: "comment",
      icon: <MessageSquare />,
      action: <>commented on <b>Kestrel Bank SSO</b></>,
      comment: <>Security review is scheduled for Thursday. <span className="font-medium text-primary">@Priya</span> can you send them the SOC 2 report?</>,
      timestamp: base - 52 * MIN,
    },
    {
      id: "a3",
      actor: { name: "Priya Patel" },
      icon: <Paperclip />,
      action: <>attached a file to <b>Vantage AI</b></>,
      timestamp: base - 3 * 60 * MIN,
      children: (
        <span className="inline-flex items-center gap-2 rounded-lg border bg-card px-2.5 py-1.5 text-xs shadow-xs">
          <span className="rounded bg-destructive/10 px-1 font-mono text-[10px] font-semibold text-destructive">PDF</span> usage-tier-pricing.pdf <span className="text-muted-foreground">· 284 KB</span>
        </span>
      ),
    },
    {
      id: "a4",
      actor: { name: "Theo Garcia" },
      icon: <ArrowRight />,
      action: <>changed stage of <b>Tidal Health</b> from Lead to <b>Qualified</b></>,
      timestamp: base - 26 * 60 * MIN,
    },
    {
      id: "a5",
      actor: { name: "Elena Rossi" },
      icon: <UserPlus />,
      action: <>added <b>3 contacts</b> from Orbit Freight</>,
      timestamp: base - 29 * 60 * MIN,
    },
  ]
  return (
    <div className="w-[560px] max-w-full rounded-xl border bg-card p-5 shadow-xs">
      <ActivityFeed items={items} />
    </div>
  )
}
`;export{e as default};