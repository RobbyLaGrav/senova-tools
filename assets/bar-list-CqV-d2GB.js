var e=`// SPDX-License-Identifier: MIT
// Copyright (c) 2026 Senova Systems LLC and contributors
import * as React from "react"
import { Globe, Search, Mail, MessageSquare, Newspaper } from "@/components/ui/icons"
import { BarList, type BarListItem } from "@/components/ui/bar-list"
import { GitHubIcon, XIcon } from "@/components/ui/brand-icons"
import type { Meta } from "@/lib/meta"

export const meta = {
  title: "Bar List",
  description: "Ranked horizontal bars with labels inside and values on the right, for top pages, referrers and countries.",
  category: "Charts",
  tags: ["bar list", "ranking", "top pages", "referrers", "leaderboard", "analytics"],
  agent: "Use for ranked categories with long labels (top N). Props: data ({name,value,icon?,href?,meta?}[]), valueFormat, nameLabel/valueLabel, limit, onSelect (row buttons), color. Use BarChart when comparing several series.",
} satisfies Meta

const PAGES: BarListItem[] = [
  { name: "/pricing", value: 18420 },
  { name: "/docs/getting-started", value: 12960 },
  { name: "/", value: 24810 },
  { name: "/blog/postgres-row-level-security", value: 8740 },
  { name: "/changelog", value: 5210 },
  { name: "/careers", value: 2380 },
]

const REFERRERS: BarListItem[] = [
  { name: "Google", value: 31240, icon: <Search />, meta: "42%" },
  { name: "Direct", value: 18760, icon: <Globe />, meta: "25%" },
  { name: "github.com", value: 9820, icon: <GitHubIcon />, meta: "13%" },
  { name: "x.com", value: 6410, icon: <XIcon />, meta: "9%" },
  { name: "Newsletter", value: 4980, icon: <Mail />, meta: "7%" },
  { name: "Hacker News", value: 2140, icon: <Newspaper />, meta: "3%" },
  { name: "Community forum", value: 860, icon: <MessageSquare />, meta: "1%" },
]

export default function Example() {
  const [picked, setPicked] = React.useState<string | null>(null)
  return (
    <div className="grid w-full max-w-4xl gap-6 @2xl:grid-cols-2">
      <div className="min-w-0 rounded-xl border bg-card p-5 shadow-xs">
        <h3 className="mb-4 text-sm font-medium">Top pages</h3>
        <BarList data={PAGES} nameLabel="Page" valueLabel="Visitors" aria-label="Top pages by visitors" />
      </div>
      <div className="min-w-0 rounded-xl border bg-card p-5 shadow-xs">
        <div className="mb-4 flex items-center justify-between">
          <h3 className="text-sm font-medium">Referrers</h3>
          <span className="text-xs text-muted-foreground">{picked ? \`Filtered: \${picked}\` : "Click a row to filter"}</span>
        </div>
        <BarList data={REFERRERS} limit={6} color="var(--color-chart-2)" onSelect={(i) => setPicked(i.name)} aria-label="Top referrers" />
      </div>
    </div>
  )
}
`;export{e as default};