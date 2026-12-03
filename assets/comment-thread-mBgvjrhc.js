var e=`// SPDX-License-Identifier: MIT
// Copyright (c) 2026 Senova Systems LLC and contributors
import { CommentThread } from "@/components/ui/comment-thread"
import type { Meta } from "@/lib/meta"

export const meta = {
  title: "Comment Thread",
  description: "Threaded comments anchored to a quote, with reactions, replies, resolve and reopen, and an @mention composer.",
  category: "Collaboration",
  tags: ["comments", "thread", "discussion", "replies", "mentions", "review", "annotations"],
  agent: "Use beside a document, design or record for anchored discussion. Pass \`defaultComments\` (with nested \`replies\`), \`currentUser\`, \`people\` for @mentions and \`anchor\` for the quoted text; listen with \`onCommentsChange\` and \`onResolvedChange\`. For a flat chat use a message list instead.",
} satisfies Meta

const NOW = Date.parse("2026-11-28T15:00:00Z")
const ago = (min: number) => NOW - min * 60_000

const PEOPLE = [
  { id: "rosa", name: "Rosa Delgado", handle: "rosa", description: "Operations" },
  { id: "theo", name: "Theo Park", handle: "theo", description: "Crew lead, Eastside" },
  { id: "amara", name: "Amara Okafor", handle: "amara", description: "Account manager" },
  { id: "dana", name: "Dana Whitfield", handle: "dana", description: "Harbor View Dental" },
]

export default function Example() {
  return (
    <div className="grid w-full max-w-4xl items-start gap-4 @2xl:grid-cols-[1.35fr_1fr]">
      <CommentThread
        now={NOW}
        anchor="Deep clean of all four operatories every second Friday, after 18:00."
        currentUser={{ name: "Amara Okafor", role: "Account manager" }}
        people={PEOPLE}
        defaultComments={[
          {
            id: "c1",
            author: { name: "Dana Whitfield", role: "Client" },
            body: "Could we move this to Thursdays? We start surgery at 7:30 on Fridays and the floors are sometimes still drying.",
            createdAt: ago(185),
            reactions: [{ emoji: "👀", users: ["Rosa Delgado"] }],
            replies: [
              { id: "c2", author: { name: "Theo Park", role: "Crew lead" }, body: "Thursdays work for the Eastside crew. We'd arrive at 18:30 and be out by 21:00.", createdAt: ago(122), reactions: [{ emoji: "👍", users: ["Dana Whitfield", "Amara Okafor"] }] },
              { id: "c3", author: { name: "Amara Okafor", role: "Account manager" }, body: "@Rosa Delgado can you update the schedule and the recurring invoice? Same price.", createdAt: ago(18) },
            ],
          },
        ]}
      />
      <div className="flex flex-col gap-4">
        <CommentThread
          now={NOW}
          defaultResolved
          anchor="Supplies surcharge: $45 per visit"
          currentUser={{ name: "Amara Okafor" }}
          people={PEOPLE}
          defaultComments={[
            { id: "r1", author: { name: "Rosa Delgado" }, body: "Waived for the first three months as agreed.", createdAt: ago(60 * 26) },
            { id: "r2", author: { name: "Dana Whitfield" }, body: "Thank you!", createdAt: ago(60 * 25), reactions: [{ emoji: "🙏", users: ["Rosa Delgado"] }] },
          ]}
        />
        <CommentThread
          now={NOW}
          currentUser={{ name: "Amara Okafor" }}
          people={PEOPLE}
          defaultComments={[
            { id: "n1", author: { name: "Theo Park", role: "Crew lead" }, body: "Alarm code changed on Monday, new one is in the site notes.", createdAt: ago(42), reactions: [{ emoji: "✅", users: ["Amara Okafor", "Rosa Delgado"] }] },
          ]}
        />
      </div>
    </div>
  )
}
`;export{e as default};