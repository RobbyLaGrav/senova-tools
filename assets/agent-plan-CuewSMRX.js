var e=`// SPDX-License-Identifier: MIT
// Copyright (c) 2026 Senova Systems LLC and contributors
import * as React from "react"
import { RotateCcw } from "@/components/ui/icons"
import { AgentPlan, type PlanStep } from "@/components/ui/agent-plan"
import { Button } from "@/components/ui/button"
import type { Meta } from "@/lib/meta"

export const meta = {
  title: "Agent Plan",
  description: "A live checklist of an agent's plan with queued, running, done, failed and skipped steps, nested sub-steps, timers and retry.",
  category: "AI",
  tags: ["agent", "todo", "task list", "progress", "steps", "autonomous", "checklist"],
  agent: "Use when an agent works through several steps so people can follow and intervene. Pass \`steps\` (status queued|running|done|failed|skipped, optional detail, durationMs, startedAt, substeps) and update them as events arrive; \`startedAt\` runs the total timer; \`onRetry\` adds Retry on failures. Individual tool calls: ToolCallCard.",
} satisfies Meta

type Spec = { id: string; title: string; ms: number; detail?: string; fail?: string; skip?: string; subs?: { id: string; title: string }[] }

const SPECS: Spec[] = [
  { id: "read", title: "Read the bug report and logs", ms: 1400, detail: "Checkout fails for coupons that expire at midnight." },
  { id: "repro", title: "Reproduce with a failing test", ms: 2600, subs: [{ id: "r1", title: "Freeze the clock at 23:30 UTC" }, { id: "r2", title: "Run checkout.spec.ts" }, { id: "r3", title: "Confirm the timeout" }] },
  { id: "fix", title: "Fix the expiry check to use UTC", ms: 2000, detail: "Edited src/coupons/expiry.ts (+6 −3)" },
  { id: "preview", title: "Deploy a preview", ms: 1600, fail: "Build cache is locked by another deploy. Try again in a moment." },
  { id: "notify", title: "Post the summary in #payments", ms: 900 },
  { id: "docs", title: "Update the changelog", ms: 0, skip: "Not needed for patch releases." },
]

export default function Example() {
  const [run, setRun] = React.useState(0)
  const [idx, setIdx] = React.useState(0)
  const [failedOnce, setFailedOnce] = React.useState(true)
  const [blocked, setBlocked] = React.useState(false)
  const [stepStart, setStepStart] = React.useState<number>(0)
  const [runStart, setRunStart] = React.useState<number>(0)
  const [times, setTimes] = React.useState<Record<string, number>>({})
  const [subIdx, setSubIdx] = React.useState(0)
  const [end, setEnd] = React.useState<number | undefined>(undefined)

  React.useEffect(() => {
    const now = Date.now()
    setIdx(0); setBlocked(false); setFailedOnce(true); setTimes({}); setSubIdx(0); setEnd(undefined); setStepStart(now); setRunStart(now)
  }, [run])

  React.useEffect(() => {
    const spec = SPECS[idx]
    if (!spec || blocked) return
    if (spec.skip) { setIdx((i) => i + 1); return }
    if (spec.subs && subIdx < spec.subs.length) {
      const t = setTimeout(() => setSubIdx((s) => s + 1), spec.ms / spec.subs.length)
      return () => clearTimeout(t)
    }
    const t = setTimeout(() => {
      const now = Date.now()
      setTimes((x) => ({ ...x, [spec.id]: now - stepStart }))
      if (spec.fail && failedOnce) { setBlocked(true); return }
      setStepStart(now)
      setSubIdx(0)
      setIdx((i) => i + 1)
    }, spec.subs ? 200 : spec.ms)
    return () => clearTimeout(t)
  }, [idx, subIdx, blocked, failedOnce, stepStart, run])

  React.useEffect(() => {
    if (idx >= SPECS.length && !end) setEnd(Date.now() - runStart)
  }, [idx, end, runStart])

  const steps: PlanStep[] = SPECS.map((s, i) => {
    const status: PlanStep["status"] = s.skip && i < idx ? "skipped" : i < idx ? "done" : i === idx ? (blocked ? "failed" : "running") : "queued"
    return {
      id: s.id,
      title: s.title,
      status,
      detail: status === "failed" ? s.fail : status === "skipped" ? s.skip : status === "done" ? s.detail : undefined,
      durationMs: status === "done" || status === "failed" ? times[s.id] : undefined,
      startedAt: status === "running" ? stepStart : undefined,
      substeps: s.subs?.map((sub, j) => ({ id: sub.id, title: sub.title, status: i < idx || (i === idx && j < subIdx) ? "done" : i === idx && j === subIdx ? "running" : "queued" })),
    }
  })

  return (
    <div className="flex w-full max-w-lg flex-col gap-3">
      <AgentPlan
        key={run}
        title="Fix coupon expiry bug (PAY-2214)"
        steps={steps}
        startedAt={runStart || undefined}
        durationMs={end}
        onRetry={() => { setFailedOnce(false); setBlocked(false); setStepStart(Date.now()) }}
      />
      <Button size="sm" variant="ghost" className="self-start" onPress={() => setRun((r) => r + 1)}><RotateCcw /> Restart run</Button>
    </div>
  )
}
`;export{e as default};