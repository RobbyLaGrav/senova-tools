var e=`// SPDX-License-Identifier: MIT
// Copyright (c) 2026 Senova Systems LLC and contributors
import * as React from "react"
import { RotateCcw } from "@/components/ui/icons"
import { Button } from "@/components/ui/button"
import { ReasoningTrace, type ReasoningStep } from "@/components/ui/reasoning-trace"
import type { Meta } from "@/lib/meta"

export const meta = {
  title: "Reasoning Trace",
  description: "A collapsible \\"Thought for 12s\\" disclosure whose steps stream onto a rail while the label shimmers and a timer runs.",
  category: "AI",
  tags: ["thinking", "chain of thought", "reasoning", "llm", "agent", "disclosure"],
  agent: "Use above an assistant answer (AIMessage \`before\`) to show what the model considered. Pass \`steps\` as they arrive and \`thinking\` while it works; set \`durationSec\` when done. Collapsed by default; \`defaultExpanded\` to open. For actions the agent takes use ToolCallCard or AgentPlan, not this.",
} satisfies Meta

const LIVE: ReasoningStep[] = [
  { id: "a", title: "Reading the two vendor quotes", detail: "Brightline quotes $18,400 for 400 seats; Fieldnote quotes $21,000 but includes SSO." },
  { id: "b", title: "Normalising to cost per seat per year", detail: "Brightline is $46.00, Fieldnote $52.50. SSO from Brightline is a $2,400 add-on." },
  { id: "c", title: "Checking contract terms", detail: "Fieldnote allows cancelling at 12 months; Brightline locks in for 24." },
  { id: "d", title: "Weighing total cost against flexibility" },
]

const DONE: ReasoningStep[] = [
  { id: "1", title: "Finding the failing test", detail: "checkout.spec.ts times out on the payment step only in CI." },
  { id: "2", title: "Comparing CI and local environments", detail: "CI runs with TZ=UTC; the coupon expiry check uses local midnight." },
  { id: "3", title: "Confirming with a fixed clock", detail: "Freezing time at 23:30 UTC reproduces the failure locally." },
]

export default function Example() {
  const [run, setRun] = React.useState(0)
  const [count, setCount] = React.useState(1)

  React.useEffect(() => {
    setCount(1)
    const id = setInterval(() => setCount((c) => (c >= LIVE.length + 1 ? c : c + 1)), 1700)
    return () => clearInterval(id)
  }, [run])

  const thinking = count <= LIVE.length
  return (
    <div className="grid w-full max-w-3xl gap-5 @2xl:grid-cols-2">
      <div className="rounded-2xl border bg-card p-4 shadow-xs">
        <p className="mb-2 text-xs font-medium text-muted-foreground">Live</p>
        <ReasoningTrace key={run} steps={LIVE.slice(0, Math.min(count, LIVE.length))} thinking={thinking} durationSec={thinking ? undefined : 7} defaultExpanded />
        {!thinking ? (
          <p className="mt-3 animate-fade-in text-[15px] leading-relaxed">
            Go with <strong>Fieldnote</strong>. It costs about $1,000 more a year once SSO is included, but you can leave after 12 months.
          </p>
        ) : null}
        <Button size="sm" variant="ghost" className="mt-3" onPress={() => setRun((r) => r + 1)}><RotateCcw /> Replay</Button>
      </div>
      <div className="flex flex-col gap-5 rounded-2xl border bg-card p-4 shadow-xs">
        <div>
          <p className="mb-2 text-xs font-medium text-muted-foreground">Finished, collapsed</p>
          <ReasoningTrace steps={DONE} durationSec={12} />
          <p className="mt-2 text-[15px] leading-relaxed">The test fails because coupon expiry uses local midnight, and CI runs in UTC.</p>
        </div>
        <div>
          <p className="mb-2 text-xs font-medium text-muted-foreground">Finished, expanded</p>
          <ReasoningTrace steps={DONE} durationSec={12} defaultExpanded />
        </div>
      </div>
    </div>
  )
}
`;export{e as default};