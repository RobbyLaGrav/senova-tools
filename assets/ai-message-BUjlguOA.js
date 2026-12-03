var e=`// SPDX-License-Identifier: MIT
// Copyright (c) 2026 Senova Systems LLC and contributors
import * as React from "react"
import { AIMessage } from "@/components/ui/ai-message"
import type { Meta } from "@/lib/meta"

export const meta = {
  title: "AI Message",
  description: "An assistant reply with a streaming markdown body and soft caret, then an action row: copy, regenerate, thumbs up/down with a reason picker, model and time.",
  category: "AI",
  tags: ["assistant", "chat", "llm", "reply", "feedback", "markdown", "streaming"],
  agent: "Use for each assistant turn in a chat. Pass markdown \`content\`; while generating set \`streaming\` and keep passing the text so far. \`onRegenerate\` adds the retry action, \`feedback\`/\`onFeedbackChange\` control the thumbs. Put ReasoningTrace or ToolCallCard in \`before\`, SourcesList in \`after\`. User turns: UserMessage from chat-thread.",
} satisfies Meta

const REPLY = \`The **Lisbon offsite** fits the budget if you move it one week later. Here is what changes:

1. **Flights** drop from $612 to $438 per person once school holidays end.
2. The Alfama venue has the large room free on **May 21–23**.
3. Team dinners stay within the per-diem of \\\`€55\\\`.

| Item | May 12 week | May 19 week |
| --- | ---: | ---: |
| 14 flights | $8,568 | $6,132 |
| Venue, 3 days | €4,200 | €3,600 |

Want me to hold the venue and send a calendar poll to the team?\`

const REGEN = \`Here is a tighter version. Moving to **May 19** saves about **$3,000** overall:

- Flights: $6,132 instead of $8,568 for 14 people.
- Venue: €3,600, with the large room free all three days.

I can hold the room for 48 hours at no cost. Shall I do that and poll the team?\`

export default function Example() {
  const [version, setVersion] = React.useState(0)
  const [streaming, setStreaming] = React.useState(false)

  const regenerate = () => {
    setVersion((v) => v + 1)
    setStreaming(true)
    setTimeout(() => setStreaming(false), 2600)
  }

  return (
    <div className="flex w-full max-w-2xl flex-col gap-8 py-2">
      <div className="ml-auto max-w-md rounded-2xl rounded-br-md bg-muted px-4 py-2.5 text-[15px]">
        Can we afford the Lisbon offsite in May? Budget is $15k for flights and venue.
      </div>
      <AIMessage
        key={version}
        name="Senova"
        model="Atlas 2 Pro"
        timestamp={new Date(2026, 10, 28, 14, 32)}
        meta={version ? "2.4s" : "3.1s"}
        content={version % 2 ? REGEN : REPLY}
        streaming={streaming}
        onRegenerate={regenerate}
        actions="always"
        defaultFeedback={version ? null : "up"}
      />
    </div>
  )
}
`;export{e as default};