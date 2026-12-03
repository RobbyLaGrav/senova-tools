var e=`// SPDX-License-Identifier: MIT
// Copyright (c) 2026 Senova Systems LLC and contributors
import * as React from "react"
import { CalendarDays, Database } from "@/components/ui/icons"
import { AIMessage } from "@/components/ui/ai-message"
import { ChatDaySeparator, ChatThread, UserMessage } from "@/components/ui/chat-thread"
import { SourcesList } from "@/components/ui/citation"
import { PromptInput, type PromptSubmit } from "@/components/ui/prompt-input"
import { ReasoningTrace, type ReasoningStep } from "@/components/ui/reasoning-trace"
import { ToolCallCard } from "@/components/ui/tool-call-card"
import { Toaster, toast } from "@/components/ui/toast"
import type { Meta } from "@/lib/meta"

export const meta = {
  title: "Chat Thread",
  description: "A scrolling conversation that composes user messages, assistant replies, reasoning and tool calls with day separators, follows new output and offers Jump to latest.",
  category: "AI",
  tags: ["chat", "conversation", "messages", "assistant", "log", "scroll", "agent"],
  agent: "Use as the message area of an assistant. Give ChatThread a height and render ChatDaySeparator, UserMessage and AIMessage (with ReasoningTrace / ToolCallCard in \`before\`) as children; it sticks to the bottom while streaming unless the reader scrolls up, then shows Jump to latest. Put PromptInput below it.",
} satisfies Meta

const DAY = 86_400_000
const now = new Date(2026, 10, 29, 15, 10)

const STEPS: ReasoningStep[] = [
  { id: "s1", title: "Finding Thursday's free slots", detail: "Maya, Omar and Dana all have calendars shared with you." },
  { id: "s2", title: "Checking time zones", detail: "Dana is in Lisbon, so slots after 17:00 her time are out." },
  { id: "s3", title: "Picking the earliest slot that works for everyone" },
]

const ANSWER = \`Thursday at **10:30 AM** works for all three of you (3:30 PM for Dana in Lisbon). I've held 30 minutes and called it *Q4 pricing review*.

Want me to send the invites, or keep it as a hold for now?\`

type Turn =
  | { id: string; kind: "day"; label: string }
  | { id: string; kind: "user"; text: string; at: Date; attachments?: PromptSubmit["attachments"] }
  | { id: string; kind: "ai"; at: Date; phase: "thinking" | "tool" | "answer" | "done"; steps: number; startedAt: number; run: number }

const HISTORY: Turn[] = [
  { id: "d1", kind: "day", label: "Yesterday" },
  { id: "u1", kind: "user", text: "Which competitors changed pricing this quarter?", at: new Date(now.getTime() - DAY) },
  { id: "d2", kind: "day", label: "Today" },
  { id: "u2", kind: "user", text: "How many accounts churned in October, by plan?", at: new Date(now.getTime() - 3_600_000), attachments: [{ id: "x", name: "churn-oct.csv", size: 88_000 }] },
]

export default function Example() {
  const [turns, setTurns] = React.useState<Turn[]>([])
  const timers = React.useRef<ReturnType<typeof setTimeout>[]>([])
  React.useEffect(() => () => timers.current.forEach(clearTimeout), [])

  const live = turns.find((t) => t.kind === "ai" && t.phase !== "done") as Extract<Turn, { kind: "ai" }> | undefined
  const update = (id: string, patch: Partial<Extract<Turn, { kind: "ai" }>>) =>
    setTurns((ts) => ts.map((t) => (t.id === id && t.kind === "ai" ? { ...t, ...patch } : t)))

  const play = (id: string) => {
    const at = (ms: number, fn: () => void) => timers.current.push(setTimeout(fn, ms))
    at(1200, () => update(id, { steps: 2 }))
    at(2400, () => update(id, { steps: 3 }))
    at(3400, () => update(id, { phase: "tool", startedAt: Date.now() }))
    at(5200, () => update(id, { phase: "answer" }))
    at(9000, () => update(id, { phase: "done" }))
  }

  const send = (m: PromptSubmit) => {
    const id = \`ai-\${Date.now()}\`
    setTurns((ts) => [
      ...ts,
      { id: \`u-\${Date.now()}\`, kind: "user", text: m.text || "(attachment)", at: new Date(), attachments: m.attachments },
      { id, kind: "ai", at: new Date(), phase: "thinking", steps: 1, startedAt: Date.now(), run: 0 },
    ])
    play(id)
  }

  const regenerate = (id: string) => {
    setTurns((ts) => ts.map((t) => (t.id === id && t.kind === "ai" ? { ...t, phase: "thinking", steps: 1, startedAt: Date.now(), at: new Date(), run: t.run + 1 } : t)))
    play(id)
  }

  const stop = () => {
    timers.current.forEach(clearTimeout)
    timers.current = []
    if (live) update(live.id, { phase: "done" })
    toast("Stopped", { description: "The assistant stopped where it was." })
  }

  return (
    <div className="flex h-[560px] w-full min-w-0 max-w-3xl flex-col overflow-hidden rounded-2xl border bg-background shadow-sm">
      <div className="flex h-12 shrink-0 items-center gap-2 border-b px-4 text-sm">
        <span className="font-medium">Q4 planning</span>
        <span className="text-muted-foreground">· Atlas 2 Pro</span>
      </div>
      <ChatThread className="flex-1" contentClassName="px-3 @md:px-5">
        {HISTORY.map((t) =>
          t.kind === "day" ? <ChatDaySeparator key={t.id} date={t.label} /> : t.kind === "user" ? <UserMessage key={t.id} content={t.text} timestamp={t.at} attachments={t.attachments} /> : null,
        ).slice(0, 2)}
        <AIMessage
          name="Senova"
          timestamp={new Date(now.getTime() - DAY + 40_000)}
          content="Two did. **Brightline** raised its Team plan from $12 to $15 per seat on Sept 2, and **Fieldnote** dropped its free tier on Oct 14. Orbit's pricing is unchanged."
          after={<SourcesList sources={[
            { title: "Brightline pricing update", url: "https://brightline.example/blog/pricing-2026", site: "brightline.example" },
            { title: "Fieldnote: changes to our free plan", url: "https://fieldnote.example/changelog/free-plan", site: "fieldnote.example" },
          ]} />}
        />
        {HISTORY.slice(2).map((t) =>
          t.kind === "day" ? <ChatDaySeparator key={t.id} date={t.label} /> : t.kind === "user" ? <UserMessage key={t.id} content={t.text} timestamp={t.at} attachments={t.attachments} /> : null,
        )}
        <AIMessage
          name="Senova"
          timestamp={new Date(now.getTime() - 3_540_000)}
          meta="6.2s"
          before={
            <>
              <ReasoningTrace steps={[{ id: "a", title: "Reading churn-oct.csv" }, { id: "b", title: "Grouping cancellations by plan" }]} durationSec={4} />
              <ToolCallCard name="sql.query" title="Queried analytics" icon={<Database />} status="done" durationMs={1240} args={{ query: "SELECT plan, count(*) FROM cancellations WHERE month = '2026-10' GROUP BY plan" }} result={{ "Starter (legacy)": 151, Team: 44, Business: 17 }} />
            </>
          }
          content={"**212 accounts** churned in October:\\n\\n- Starter (legacy): 151\\n- Team: 44\\n- Business: 17\\n\\nMost Starter cancellations came within nine days of the first invoice at the new price."}
        />
        {turns.map((t) => {
          if (t.kind === "user") return <UserMessage key={t.id} content={t.text} timestamp={t.at} attachments={t.attachments} />
          if (t.kind !== "ai") return null
          const answering = t.phase === "answer" || t.phase === "done"
          return (
            <AIMessage
              key={\`\${t.id}-\${t.run}\`}
              name="Senova"
              timestamp={t.at}
              streaming={t.phase !== "done"}
              before={
                <>
                  <ReasoningTrace steps={STEPS.slice(0, t.steps)} thinking={t.phase === "thinking"} durationSec={t.phase === "thinking" ? undefined : 3} defaultExpanded />
                  {t.phase !== "thinking" ? (
                    <ToolCallCard
                      name="calendar.find_slot"
                      title={t.phase === "tool" ? "Checking calendars" : "Checked calendars"}
                      summary="Maya, Omar, Dana · Thursday"
                      icon={<CalendarDays />}
                      status={t.phase === "tool" ? "running" : "done"}
                      startedAt={t.startedAt}
                      durationMs={t.phase === "tool" ? undefined : 1800}
                      args={{ attendees: ["maya@halcyon.co", "omar@halcyon.co", "dana@halcyon.co"], day: "2026-12-03", duration_min: 30 }}
                      result={{ slot: "2026-12-03T10:30:00-05:00", conflicts: 0 }}
                    />
                  ) : null}
                </>
              }
              content={answering ? ANSWER : ""}
              onRegenerate={live ? undefined : () => regenerate(t.id)}
            />
          )
        })}
      </ChatThread>
      <div className="shrink-0 px-4 pb-4">
        <PromptInput
          placeholder="Ask Senova to schedule, research or analyse…"
          defaultValue="Find 30 minutes on Thursday for me, Omar and Dana"
          onSubmit={send}
          isGenerating={!!live}
          onStop={stop}
        />
      </div>
      <Toaster />
    </div>
  )
}
`;export{e as default};