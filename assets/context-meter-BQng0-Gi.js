var e=`// SPDX-License-Identifier: MIT
// Copyright (c) 2026 Senova Systems LLC and contributors
import * as React from "react"
import { FilePlus, MessageSquarePlus, RotateCcw } from "@/components/ui/icons"
import { Button } from "@/components/ui/button"
import { ContextMeter, type ContextSegment } from "@/components/ui/context-meter"
import { Toaster, toast } from "@/components/ui/toast"
import type { Meta } from "@/lib/meta"

export const meta = {
  title: "Context Meter",
  description: "How full the context window is, split into system prompt, history, files and tools, with a warning and a Compact action near the limit.",
  category: "AI",
  tags: ["tokens", "context window", "usage", "llm", "limit", "meter"],
  agent: "Use in chat headers, composers and agent panels so people see why a long chat slows down or forgets. Pass \`segments\` (label + tokens) and the model's \`limit\`; \`onCompact\` adds the action to the warning. variant=\\"compact\\" is a tiny ring button that opens the breakdown, for toolbars. For plan or quota usage use UsageMeter.",
} satisfies Meta

const LIMIT = 200_000
const START = { system: 3_200, history: 111_400, files: 41_800, tools: 12_600 }

export default function Example() {
  const [t, setT] = React.useState(START)
  const segments: ContextSegment[] = [
    { id: "system", label: "System prompt", tokens: t.system },
    { id: "history", label: "Conversation", tokens: t.history },
    { id: "files", label: "Files", tokens: t.files },
    { id: "tools", label: "Tool results", tokens: t.tools },
  ]
  const compact = () => {
    const saved = Math.round(t.history * 0.75) + Math.round(t.tools * 0.6)
    setT((x) => ({ ...x, history: Math.round(x.history * 0.25), tools: Math.round(x.tools * 0.4) }))
    toast.success("Conversation compacted", { description: \`Freed \${Math.round(saved / 1000)}K tokens. Key facts were kept in a summary.\` })
  }
  const add = (key: "files" | "history", n: number) => setT((x) => ({ ...x, [key]: Math.min(x[key] + n, LIMIT - (x.system + x.history + x.files + x.tools - x[key])) }))

  return (
    <div className="flex w-full min-w-0 max-w-3xl flex-col gap-4">
      <div className="grid gap-4 *:min-w-0 @2xl:grid-cols-[1.15fr_1fr]">
        <div className="rounded-2xl border bg-card p-5 shadow-xs">
          <ContextMeter segments={segments} limit={LIMIT} onCompact={compact} />
        </div>
        <div className="flex flex-col gap-4 rounded-2xl border bg-card p-5 shadow-xs">
          <ContextMeter variant="bar" segments={segments} limit={LIMIT} label="Atlas 2 Pro · 200K" />
          <div className="mt-auto flex flex-wrap items-center justify-between gap-x-2 rounded-xl border bg-background px-3 py-1.5">
            <span className="text-sm text-muted-foreground">Composer toolbar</span>
            <ContextMeter variant="compact" segments={segments} limit={LIMIT} onCompact={compact} />
          </div>
        </div>
      </div>
      <div className="flex flex-wrap items-center gap-2">
        <Button size="sm" variant="outline" onPress={() => add("files", 24_000)}><FilePlus /> Attach Q3 report (24K)</Button>
        <Button size="sm" variant="outline" onPress={() => add("history", 9_000)}><MessageSquarePlus /> Send a long message (9K)</Button>
        <Button size="sm" variant="ghost" onPress={() => setT(START)}><RotateCcw /> Reset</Button>
      </div>
      <Toaster />
    </div>
  )
}
`;export{e as default};