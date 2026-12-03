var e=`// SPDX-License-Identifier: MIT
// Copyright (c) 2026 Senova Systems LLC and contributors
import * as React from "react"
import { BarChart3, CalendarDays, Code2, Mail, Plane, Receipt, Sparkles } from "@/components/ui/icons"
import { PromptInput } from "@/components/ui/prompt-input"
import { SegmentedControl, SegmentedControlItem } from "@/components/ui/segmented-control"
import { SuggestionChips, type Suggestion } from "@/components/ui/suggestion-chips"
import { Toaster, toast } from "@/components/ui/toast"
import type { Meta } from "@/lib/meta"

export const meta = {
  title: "Suggestion Chips",
  description: "Prompt starters as chips or cards that fill the composer, with two-dimensional keyboard navigation from a React Aria GridList.",
  category: "AI",
  tags: ["prompt starters", "empty state", "examples", "quick replies", "chips", "llm"],
  agent: "Use in an empty chat or under an answer as follow-ups. Pass \`suggestions\` (label, optional prompt, description, icon) and \`onSelect\` to fill your composer (controlled PromptInput \`value\`). variant=\\"chips\\" for follow-ups, \\"cards\\" for an empty state. Keep them specific and few (3-8).",
} satisfies Meta

const CARDS: Suggestion[] = [
  { id: "trip", label: "Plan a long weekend", description: "in Lisbon for two, mid-May, under $1,500", prompt: "Plan a long weekend in Lisbon for two in mid-May. Budget is $1,500 including flights from Boston.", icon: <Plane /> },
  { id: "inbox", label: "Clear my inbox", description: "draft replies to anything waiting on me", prompt: "Go through my unread email from this week and draft replies to anything that's waiting on me.", icon: <Mail /> },
  { id: "spend", label: "Explain last month's spend", description: "where did the extra $2,300 go?", prompt: "Compare October spending with September and explain where the extra $2,300 went.", icon: <BarChart3 /> },
  { id: "code", label: "Review a pull request", description: "find bugs and risky changes", prompt: "Review my latest pull request for bugs, missing tests and risky changes.", icon: <Code2 /> },
]

const CHIPS: Suggestion[] = [
  { id: "c1", label: "Make it shorter", icon: <Sparkles /> },
  { id: "c2", label: "Add a calendar hold", prompt: "Add a calendar hold for Thursday at 10am and invite the team.", icon: <CalendarDays /> },
  { id: "c3", label: "Turn into an invoice", prompt: "Turn this into an invoice for Northwind, net 30.", icon: <Receipt /> },
  { id: "c4", label: "Translate to Spanish" },
  { id: "c5", label: "What are the risks?" },
]

export default function Example() {
  const [text, setText] = React.useState("")
  const [variant, setVariant] = React.useState<"cards" | "chips">("cards")
  const fill = (s: Suggestion) => setText(s.prompt ?? s.label)
  return (
    <div className="flex w-full max-w-2xl flex-col gap-4">
      <div className="flex items-end justify-between gap-4">
        <div>
          <h3 className="font-display text-2xl tracking-tight">Good afternoon, Maya</h3>
          <p className="text-sm text-muted-foreground">Pick a starter or type your own. Arrow keys move between them.</p>
        </div>
        <SegmentedControl size="sm" aria-label="Layout" value={variant} onChange={(v) => setVariant(v as "cards" | "chips")}>
          <SegmentedControlItem value="cards">Cards</SegmentedControlItem>
          <SegmentedControlItem value="chips">Chips</SegmentedControlItem>
        </SegmentedControl>
      </div>
      {variant === "cards" ? <SuggestionChips variant="cards" suggestions={CARDS} onSelect={fill} className="sm:grid-cols-1 @lg:grid-cols-2" /> : <SuggestionChips suggestions={CHIPS} onSelect={fill} />}
      <PromptInput
        value={text}
        onChange={setText}
        allowAttachments={false}
        placeholder="Message Senova…"
        onSubmit={(m) => { toast.success("Sent", { description: m.text.length > 80 ? \`\${m.text.slice(0, 80)}…\` : m.text }) }}
      />
      <Toaster />
    </div>
  )
}
`;export{e as default};