var e=`// SPDX-License-Identifier: MIT
// Copyright (c) 2026 Senova Systems LLC and contributors
import { ReactionsBar } from "@/components/ui/reactions-bar"
import { Avatar } from "@/components/ui/avatar"
import type { Meta } from "@/lib/meta"

export const meta = {
  title: "Reactions Bar",
  description: "Emoji reaction chips with live counts, one-press toggle, a who-reacted tooltip and an add-reaction picker.",
  category: "Collaboration",
  tags: ["emoji", "reactions", "react", "like", "slack", "comments", "social"],
  agent: "Put under a message, comment or update. \`defaultReactions\` (or controlled \`reactions\` + \`onReactionsChange\`) is a list of { emoji, users }; \`currentUser\` decides which chips are yours. \`quickOnly\` hides the full picker; size=\\"sm\\" for dense threads.",
} satisfies Meta

export default function Example() {
  return (
    <div className="flex w-full max-w-xl flex-col gap-4">
      <article className="rounded-2xl border bg-card p-5 shadow-xs">
        <header className="flex items-center gap-3">
          <Avatar name="Rosa Delgado" size="sm" />
          <div className="leading-tight">
            <p className="text-sm font-semibold">Rosa Delgado</p>
            <p className="text-xs text-muted-foreground">Operations · Brightside Cleaning Co. · 9:42</p>
          </div>
        </header>
        <p className="mt-3 text-sm leading-relaxed text-foreground/90">
          We just signed Harbor View Dental for twice-weekly evening cleans 🦷 That makes 40 recurring commercial clients this quarter. Huge thanks to the
          Eastside crew for the walkthrough on Tuesday.
        </p>
        <ReactionsBar
          className="mt-4"
          currentUser="Jordan Lee"
          defaultReactions={[
            { emoji: "🎉", users: ["Theo Park", "Jordan Lee", "Amara Okafor", "Lena Fischer", "Sam Rivera"] },
            { emoji: "🙌", users: ["Amara Okafor", "Marcus Bell"] },
            { emoji: "🦷", users: ["Lena Fischer"] },
            { emoji: "❤️", users: ["Theo Park", "Priya Nair", "Sam Rivera"] },
          ]}
        />
      </article>
      <div className="flex items-center gap-3 rounded-xl border bg-card px-4 py-3 shadow-xs">
        <Avatar name="Theo Park" size="xs" />
        <p className="min-w-0 flex-1 truncate text-sm"><span className="font-medium">Theo Park</span> <span className="text-muted-foreground">shipped the new quote template</span></p>
        <ReactionsBar size="sm" quickOnly currentUser="Jordan Lee" defaultReactions={[{ emoji: "👀", users: ["Priya Nair"] }, { emoji: "🚀", users: ["Jordan Lee", "Rosa Delgado"] }]} />
      </div>
    </div>
  )
}
`;export{e as default};