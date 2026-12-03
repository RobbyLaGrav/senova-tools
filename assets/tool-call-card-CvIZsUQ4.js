var e=`// SPDX-License-Identifier: MIT
// Copyright (c) 2026 Senova Systems LLC and contributors
import * as React from "react"
import { CalendarPlus, Database, Globe, Mail, RotateCcw } from "@/components/ui/icons"
import { Button } from "@/components/ui/button"
import { ToolCallCard } from "@/components/ui/tool-call-card"
import type { Meta } from "@/lib/meta"

export const meta = {
  title: "Tool Call Card",
  description: "One agent tool invocation with its status (pending, running, done, error), live timing and collapsible arguments and result as coloured JSON.",
  category: "AI",
  tags: ["agent", "function call", "tool use", "mcp", "json", "llm"],
  agent: "Use inside an assistant turn (AIMessage \`before\`) for each tool the agent calls. Pass \`name\`, a human \`title\`, \`status\`, \`args\`, and \`result\` or \`error\`; \`durationMs\` when finished (running calls tick from \`startedAt\`). Many calls in a row: stack them with gap-2. For a step-by-step plan use AgentPlan instead.",
} satisfies Meta

const SQL_ARGS = { database: "analytics", query: "SELECT plan, count(*) AS churned\\nFROM subscriptions\\nWHERE cancelled_at >= '2026-10-01'\\nGROUP BY plan\\nORDER BY churned DESC;" }
const SQL_RESULT = { rows: [{ plan: "Starter (legacy)", churned: 151 }, { plan: "Team", churned: 44 }, { plan: "Business", churned: 17 }], rowCount: 3, elapsed_ms: 212 }

export default function Example() {
  const [run, setRun] = React.useState(0)
  const [sqlDone, setSqlDone] = React.useState(false)
  const [startedAt, setStartedAt] = React.useState<number | undefined>(undefined)

  React.useEffect(() => {
    setSqlDone(false)
    setStartedAt(Date.now())
    const t = setTimeout(() => setSqlDone(true), 3400)
    return () => clearTimeout(t)
  }, [run])

  return (
    <div className="flex w-full max-w-2xl flex-col gap-2">
      <ToolCallCard
        name="web.search"
        title="Searched the web"
        icon={<Globe />}
        status="done"
        durationMs={1840}
        args={{ query: "SaaS churn benchmarks 2026 SMB", max_results: 5 }}
        result={{ results: [{ title: "SMB SaaS retention report 2026", site: "fieldnote.io", rank: 1 }, { title: "Why legacy plans churn after repricing", site: "orbit.vc", rank: 2 }] }}
      />
      <ToolCallCard
        key={run}
        name="sql.query"
        title={sqlDone ? "Queried analytics" : "Querying analytics"}
        summary="churned accounts by plan since Oct 1"
        icon={<Database />}
        status={sqlDone ? "done" : "running"}
        startedAt={startedAt}
        durationMs={sqlDone ? 3400 : undefined}
        args={SQL_ARGS}
        result={SQL_RESULT}
        defaultExpanded
      />
      <ToolCallCard
        name="mail.send"
        title="Send summary"
        summary="to finance@halcyon.co"
        icon={<Mail />}
        status="error"
        durationMs={620}
        args={{ to: "finance@halcyon.co", subject: "October churn summary", attachments: ["churn-oct.csv"] }}
        error="403 insufficient_scope: the connected account can read mail but not send it. Reconnect with send permission."
      />
      <ToolCallCard name="calendar.create_event" title="Book review" summary="Thu 10:00, 30 min" icon={<CalendarPlus />} status="pending" args={{ title: "Churn review", start: "2026-12-03T10:00", attendees: 4 }} />
      <Button size="sm" variant="ghost" className="mt-1 self-start" onPress={() => setRun((r) => r + 1)}>
        <RotateCcw /> Run the query again
      </Button>
    </div>
  )
}
`;export{e as default};