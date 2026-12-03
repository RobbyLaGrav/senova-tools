var e=`// SPDX-License-Identifier: MIT
// Copyright (c) 2026 Senova Systems LLC and contributors
import { useMemo, useState } from "react"
import { Leaderboard, type LeaderboardEntry, type LeaderboardMetric } from "@/components/ui/leaderboard"
import { SegmentedControl, SegmentedControlItem } from "@/components/ui/segmented-control"
import type { Meta } from "@/lib/meta"

export const meta = {
  title: "Leaderboard",
  description: "A ranked list with medal tints for the top 3, avatars, bars against the leader, change in rank since last period and the current user's row highlighted and pinned when outside the top N.",
  category: "Data Display",
  tags: ["leaderboard", "ranking", "top performers", "sales", "scoreboard", "rank", "gamification"],
  agent: "Use to rank people or teams by one metric at a time (sales reps by revenue, agents by tickets solved). Pass \`entries\` with \`values\` and \`previousValues\` per metric id, \`metrics\` (two or more adds a Rank by select), \`currentUserId\` and \`topN\`; put a period switch in \`actions\`. For plain comparisons without ranks use BarList.",
} satisfies Meta

const METRICS: LeaderboardMetric[] = [
  { id: "revenue", label: "Revenue", format: "currency" },
  { id: "deals", label: "Deals won" },
  { id: "calls", label: "Calls" },
]

type Row = [id: string, name: string, team: string, rev: number, deals: number, calls: number]

// [id, name, team, revenue, deals, calls] for each month
const NOVEMBER: Row[] = [
  ["mk", "Maya Kowalski", "Enterprise · West", 184200, 9, 212],
  ["do", "Daniel Okafor", "Enterprise · East", 171900, 8, 188],
  ["sl", "Sofia Lindqvist", "Mid-market", 158400, 14, 264],
  ["rt", "Ravi Thakur", "Enterprise · West", 149800, 7, 176],
  ["ah", "Amara Haddad", "Mid-market", 131250, 12, 241],
  ["tn", "Tomás Navarro", "SMB", 118600, 19, 318],
  ["ec", "Emily Chen", "Mid-market", 104300, 11, 199],
  ["bw", "Ben Whitaker", "SMB", 97100, 16, 287],
  ["ln", "Lena Novak", "Enterprise · East", 91800, 4, 142],
  ["je", "Jordan Ellis", "SMB", 86450, 13, 336],
  ["kf", "Kofi Mensah", "Mid-market", 109700, 10, 205],
  ["ip", "Isla Park", "SMB", 54200, 8, 251],
]

const OCTOBER: Row[] = [
  ["mk", "Maya Kowalski", "Enterprise · West", 162500, 8, 198],
  ["do", "Daniel Okafor", "Enterprise · East", 176300, 9, 201],
  ["sl", "Sofia Lindqvist", "Mid-market", 139900, 12, 249],
  ["rt", "Ravi Thakur", "Enterprise · West", 121400, 6, 164],
  ["ah", "Amara Haddad", "Mid-market", 136800, 13, 232],
  ["tn", "Tomás Navarro", "SMB", 102300, 17, 301],
  ["ec", "Emily Chen", "Mid-market", 111900, 12, 214],
  ["bw", "Ben Whitaker", "SMB", 84700, 15, 270],
  ["ln", "Lena Novak", "Enterprise · East", 98200, 5, 150],
  ["je", "Jordan Ellis", "SMB", 79800, 12, 309],
]

const SEPTEMBER: Row[] = [
  ["mk", "Maya Kowalski", "Enterprise · West", 149100, 7, 181],
  ["do", "Daniel Okafor", "Enterprise · East", 158700, 8, 190],
  ["sl", "Sofia Lindqvist", "Mid-market", 144200, 13, 238],
  ["rt", "Ravi Thakur", "Enterprise · West", 104600, 5, 158],
  ["ah", "Amara Haddad", "Mid-market", 118900, 11, 225],
  ["tn", "Tomás Navarro", "SMB", 96800, 18, 296],
  ["ec", "Emily Chen", "Mid-market", 120400, 12, 220],
  ["bw", "Ben Whitaker", "SMB", 71300, 13, 262],
  ["ln", "Lena Novak", "Enterprise · East", 87500, 5, 139],
]

function toEntries(current: Row[], previous: Row[]): LeaderboardEntry[] {
  const prev = new Map(previous.map((r) => [r[0], r]))
  return current.map(([id, name, team, revenue, deals, calls]) => {
    const p = prev.get(id)
    return {
      id,
      name,
      team,
      values: { revenue, deals, calls },
      previousValues: p ? { revenue: p[3], deals: p[4], calls: p[5] } : undefined,
    }
  })
}

export default function Example() {
  const [period, setPeriod] = useState("this")
  const [metric, setMetric] = useState("revenue")
  const entries = useMemo(() => (period === "this" ? toEntries(NOVEMBER, OCTOBER) : toEntries(OCTOBER, SEPTEMBER)), [period])
  const total = entries.reduce((s, e) => s + (e.values[metric] ?? 0), 0)
  const m = METRICS.find((x) => x.id === metric)!

  return (
    <div className="w-[560px] max-w-full">
      <Leaderboard
        title={
          <span className="flex flex-col">
            <span>Sales leaderboard</span>
            <span className="text-xs font-normal tabular-nums text-muted-foreground">
              {period === "this" ? "November 2026" : "October 2026"} · {entries.length} reps ·{" "}
              {new Intl.NumberFormat(undefined, m.format === "currency" ? { style: "currency", currency: "USD", notation: "compact", maximumFractionDigits: 1 } : {}).format(total)} {m.format === "currency" ? "closed" : m.label.toLowerCase()}
            </span>
          </span>
        }
        entries={entries}
        metrics={METRICS}
        metric={metric}
        onMetricChange={setMetric}
        currentUserId="je"
        topN={8}
        actions={
          <SegmentedControl aria-label="Period" size="sm" value={period} onChange={setPeriod}>
            <SegmentedControlItem value="this">This month</SegmentedControlItem>
            <SegmentedControlItem value="last">Last month</SegmentedControlItem>
          </SegmentedControl>
        }
      />
    </div>
  )
}
`;export{e as default};