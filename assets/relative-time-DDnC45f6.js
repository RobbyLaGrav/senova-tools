var e=`// SPDX-License-Identifier: MIT
// Copyright (c) 2026 Senova Systems LLC and contributors
import * as React from "react"
import { RelativeTime } from "@/components/ui/relative-time"
import { Avatar } from "@/components/ui/avatar"
import type { Meta } from "@/lib/meta"

export const meta = {
  title: "Relative Time",
  description: "A live “3 minutes ago” timestamp built on Intl.RelativeTimeFormat, with the full date on hover.",
  category: "Typography",
  tags: ["time ago", "timestamp", "date", "intl", "live", "fromNow"],
  agent: "Use <RelativeTime date={...} /> for activity feeds, comments and lists. It updates itself (fast for fresh times, rarely for old ones). format: long/short/narrow; numeric='always' to avoid 'yesterday'; locale for other languages. formatRelativeTime() for strings.",
} satisfies Meta

export default function Example() {
  const [base] = React.useState(() => Date.now())
  const events = [
    { who: "Amara Chen", what: "deployed web-app to production", at: base - 12_000 },
    { who: "Leo Martins", what: "commented on “Billing v2”", at: base - 4 * 60_000 },
    { who: "Sofia Novak", what: "merged #2481", at: base - 3 * 3_600_000 },
    { who: "Kenji Watanabe", what: "created the Q1 roadmap", at: base - 26 * 3_600_000 },
    { who: "Priya Raman", what: "invited 4 people", at: base - 9 * 86_400_000 },
  ]
  return (
    <div className="grid w-full max-w-3xl grid-cols-1 gap-6 @2xl:grid-cols-[1.5fr_1fr]">
      <ul className="divide-y rounded-xl border bg-card shadow-xs">
        {events.map((e) => (
          <li key={e.who} className="flex items-center gap-3 px-4 py-3 text-sm">
            <Avatar size="sm" name={e.who} />
            <p className="min-w-0 flex-1"><span className="font-medium">{e.who}</span> <span className="text-muted-foreground">{e.what}</span></p>
            <RelativeTime date={e.at} className="shrink-0 text-xs text-muted-foreground" />
          </li>
        ))}
      </ul>
      <div className="flex flex-col gap-3 rounded-xl border bg-card p-4 text-sm shadow-xs">
        <p className="text-xs font-medium uppercase tracking-wider text-muted-foreground">Formats</p>
        <div className="flex justify-between"><span className="text-muted-foreground">Short</span><RelativeTime date={base - 4 * 60_000} format="short" /></div>
        <div className="flex justify-between"><span className="text-muted-foreground">Narrow</span><RelativeTime date={base - 3 * 3_600_000} format="narrow" /></div>
        <div className="flex justify-between"><span className="text-muted-foreground">Future</span><RelativeTime date={base + 2 * 86_400_000} /></div>
        <div className="flex justify-between"><span className="text-muted-foreground">Always numeric</span><RelativeTime date={base - 86_400_000} numeric="always" /></div>
        <div className="flex justify-between"><span className="text-muted-foreground">Français</span><RelativeTime date={base - 26 * 3_600_000} locale="fr" /></div>
        <div className="flex justify-between"><span className="text-muted-foreground">日本語</span><RelativeTime date={base - 9 * 86_400_000} locale="ja" /></div>
      </div>
    </div>
  )
}
`;export{e as default};